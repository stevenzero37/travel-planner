import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ExploreSpot,
  FlightPublicInfo,
  ItineraryCategory,
  ItineraryItem,
  SpotLink,
  TripChangeRecord,
  TripPublicData,
} from '../types/trip';
import { applyTripChanges } from '../lib/tripChanges';
import { getDefaultTripEditsRepo, type TripEditsRepository } from '../lib/tripEditsRepo';
import { useTripSecurity } from './TripSecurityContext';
import { isAllowedGoogleMapsUrl } from '../lib/utils';

export interface NewItineraryInput {
  day: number;
  time: string;
  endTime?: string;
  title: string;
  category: ItineraryCategory;
  region?: string;
  description?: string;
  tips?: string;
  spotName?: string;
  spotMapInput?: string;
}

export interface UpdateItineraryInput {
  itemId: string;
  day: number;
  time: string;
  endTime?: string;
  title: string;
  category: ItineraryCategory;
  region?: string;
  description?: string;
  tips?: string;
}

export interface NewSpotInput {
  itemId: string;
  name: string;
  note?: string;
  mapInput?: string;
}

export interface UpdateSpotInput {
  itemId: string;
  originalSpot: SpotLink;
  name: string;
  note?: string;
  mapInput?: string;
}

export interface NewExploreInput {
  region: string;
  category: ExploreSpot['category'];
  name: string;
  description: string;
  mapInput?: string;
  url?: string;
  dayRef?: number;
}

export interface FlightMutationInput {
  direction: 'outbound' | 'return';
  date: string;
  airline: string;
  flightNo: string;
  fromCode: string;
  fromCity: string;
  fromTime: string;
  fromTerminal?: string;
  toCode: string;
  toCity: string;
  toTime: string;
  toTerminal?: string;
  cabin: string;
  baggage: string;
  aircraft?: string;
  groupId?: string;
  groupLabel?: string;
}

export interface UpdateFlightInput extends FlightMutationInput {
  flightId: string;
}

interface TripEditsContextValue {
  effectiveTrip: TripPublicData;
  syncMode: 'supabase' | 'local';
  isSyncing: boolean;
  syncError: string | null;
  clearSyncError: () => void;
  addItineraryItem: (input: NewItineraryInput) => Promise<void>;
  updateItineraryItem: (input: UpdateItineraryInput) => Promise<void>;
  deleteItineraryItem: (item: ItineraryItem) => Promise<void>;
  addSpotToItem: (input: NewSpotInput) => Promise<void>;
  updateSpotInItem: (input: UpdateSpotInput) => Promise<void>;
  deleteSpotFromItem: (itemId: string, spot: SpotLink) => Promise<void>;
  addExploreSpot: (input: NewExploreInput) => Promise<void>;
  deleteExploreSpot: (spot: ExploreSpot) => Promise<void>;
  addFlight: (input: FlightMutationInput) => Promise<void>;
  updateFlight: (input: UpdateFlightInput) => Promise<void>;
  deleteFlight: (flight: FlightPublicInfo) => Promise<void>;
}

const TripEditsContext = createContext<TripEditsContextValue | null>(null);

function parseMapInput(raw?: string, fallbackQuery?: string): { mapQuery?: string; mapUrl?: string } {
  const trimmed = raw?.trim();
  if (trimmed && isAllowedGoogleMapsUrl(trimmed)) {
    return { mapUrl: trimmed };
  }
  if (trimmed) {
    return { mapQuery: trimmed };
  }
  if (fallbackQuery) {
    return { mapQuery: fallbackQuery };
  }
  return {};
}

interface ProviderProps {
  baseTrip: TripPublicData;
  repo?: TripEditsRepository;
  children: React.ReactNode;
}

export function TripEditsProvider({ baseTrip, repo, children }: ProviderProps) {
  const activeRepo = useMemo(() => repo ?? getDefaultTripEditsRepo(), [repo]);
  const { passcode, openUnlockModal } = useTripSecurity();
  const [changes, setChanges] = useState<TripChangeRecord[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const tripId = baseTrip.summary.id;

  const refresh = useCallback(async () => {
    try {
      const list = await activeRepo.listChanges(tripId);
      setChanges(list);
      setSyncError(null);
    } catch (err) {
      // Keep baseTrip usable even if Supabase schema isn't initialized yet
      setSyncError(err instanceof Error ? err.message : '雲端同步讀取失敗');
    }
  }, [activeRepo, tripId]);

  useEffect(() => {
    refresh();
    const unsub = activeRepo.subscribe?.(tripId, () => {
      refresh();
    });
    return () => unsub?.();
  }, [activeRepo, tripId, refresh]);

  const effectiveTrip = useMemo(() => applyTripChanges(baseTrip, changes), [baseTrip, changes]);

  const requirePasscode = useCallback((): string => {
    if (!passcode) {
      openUnlockModal();
      throw new Error('UNLOCK_REQUIRED');
    }
    return passcode;
  }, [passcode, openUnlockModal]);

  const runMutation = useCallback(async (fn: () => Promise<void>) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      await fn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '儲存失敗，請稍後再試';
      if (msg !== 'UNLOCK_REQUIRED') {
        setSyncError(
          msg.includes('INVALID_PASSCODE')
            ? '雲端驗證通行碼失敗，請確認 Supabase 已設定相同的夥伴通行碼'
            : msg.includes('trip_custom_changes_kind_check')
              ? 'Supabase 資料表尚未升級支援「修改行程／地點／旅伴航班」，請至 Supabase SQL Editor 執行最新的 supabase/schema.sql 升級指令'
              : msg,
        );
      }
      throw err;
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const addItineraryItem = useCallback(
    async (input: NewItineraryInput) => {
      const code = requirePasscode();
      await runMutation(async () => {
        const dayObj = baseTrip.days.find((d) => d.day === input.day);
        const recommendations: SpotLink[] = [];
        if (input.spotName?.trim()) {
          const fallback = `${input.spotName.trim()}, ${dayObj?.region ?? baseTrip.summary.destination}, ${baseTrip.summary.countryEn}`;
          const mapFields = parseMapInput(input.spotMapInput, fallback);
          recommendations.push({
            name: input.spotName.trim(),
            ...mapFields,
          });
        }

        const itemId = `custom-it-${Date.now()}`;
        const record = await activeRepo.addChange({
          tripId,
          passcode: code,
          kind: 'itinerary_add',
          targetKey: `day-${input.day}`,
          payload: {
            id: itemId,
            time: input.time.trim(),
            endTime: input.endTime?.trim() || undefined,
            title: input.title.trim(),
            category: input.category,
            region: input.region?.trim() || dayObj?.region,
            description: input.description?.trim() || undefined,
            tips: input.tips?.trim() || undefined,
            recommendations: recommendations.length > 0 ? recommendations : undefined,
          },
        });
        setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
      });
    },
    [activeRepo, baseTrip.days, baseTrip.summary.countryEn, baseTrip.summary.destination, requirePasscode, runMutation, tripId],
  );

  const updateItineraryItem = useCallback(
    async (input: UpdateItineraryInput) => {
      const code = requirePasscode();
      await runMutation(async () => {
        const record = await activeRepo.addChange({
          tripId,
          passcode: code,
          kind: 'itinerary_update',
          targetKey: input.itemId,
          payload: {
            day: input.day,
            time: input.time.trim(),
            endTime: input.endTime?.trim() || null,
            title: input.title.trim(),
            category: input.category,
            region: input.region?.trim() || null,
            description: input.description?.trim() || null,
            tips: input.tips?.trim() || null,
          },
        });
        setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
      });
    },
    [activeRepo, requirePasscode, runMutation, tripId],
  );

  const deleteItineraryItem = useCallback(
    async (item: ItineraryItem) => {
      const code = requirePasscode();
      await runMutation(async () => {
        if (item.customChangeId) {
          await activeRepo.deleteChange({ tripId, passcode: code, changeId: item.customChangeId });
          setChanges((prev) => prev.filter((c) => c.id !== item.customChangeId));
        } else {
          const record = await activeRepo.addChange({
            tripId,
            passcode: code,
            kind: 'itinerary_delete',
            targetKey: item.id,
            payload: {},
          });
          setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
        }
      });
    },
    [activeRepo, requirePasscode, runMutation, tripId],
  );

  const addSpotToItem = useCallback(
    async (input: NewSpotInput) => {
      const code = requirePasscode();
      await runMutation(async () => {
        const fallback = `${input.name.trim()}, ${baseTrip.summary.destination}, ${baseTrip.summary.countryEn}`;
        const mapFields = parseMapInput(input.mapInput, fallback);
        const record = await activeRepo.addChange({
          tripId,
          passcode: code,
          kind: 'spot_add',
          targetKey: input.itemId,
          payload: {
            name: input.name.trim(),
            note: input.note?.trim() || undefined,
            ...mapFields,
          },
        });
        setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
      });
    },
    [activeRepo, baseTrip.summary.countryEn, baseTrip.summary.destination, requirePasscode, runMutation, tripId],
  );

  const updateSpotInItem = useCallback(
    async (input: UpdateSpotInput) => {
      const code = requirePasscode();
      await runMutation(async () => {
        const fallback = `${input.name.trim()}, ${baseTrip.summary.destination}, ${baseTrip.summary.countryEn}`;
        const mapFields = parseMapInput(input.mapInput, fallback);
        const record = await activeRepo.addChange({
          tripId,
          passcode: code,
          kind: 'spot_update',
          targetKey: input.itemId,
          payload: {
            matchName: input.originalSpot.name,
            matchChangeId: input.originalSpot.customChangeId,
            name: input.name.trim(),
            note: input.note?.trim() || null,
            mapUrl: mapFields.mapUrl ?? null,
            mapQuery: mapFields.mapQuery ?? null,
          },
        });
        setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
      });
    },
    [activeRepo, baseTrip.summary.countryEn, baseTrip.summary.destination, requirePasscode, runMutation, tripId],
  );

  const deleteSpotFromItem = useCallback(
    async (itemId: string, spot: SpotLink) => {
      const code = requirePasscode();
      await runMutation(async () => {
        if (spot.customChangeId) {
          await activeRepo.deleteChange({ tripId, passcode: code, changeId: spot.customChangeId });
          setChanges((prev) => prev.filter((c) => c.id !== spot.customChangeId));
        } else {
          const record = await activeRepo.addChange({
            tripId,
            passcode: code,
            kind: 'spot_delete',
            targetKey: itemId,
            payload: { name: spot.name },
          });
          setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
        }
      });
    },
    [activeRepo, requirePasscode, runMutation, tripId],
  );

  const addExploreSpot = useCallback(
    async (input: NewExploreInput) => {
      const code = requirePasscode();
      await runMutation(async () => {
        const fallback = `${input.name.trim()}, ${input.region.trim()}, ${baseTrip.summary.countryEn}`;
        const mapFields = parseMapInput(input.mapInput, fallback);
        const spotId = `exp-custom-${Date.now()}`;
        const record = await activeRepo.addChange({
          tripId,
          passcode: code,
          kind: 'explore_add',
          targetKey: spotId,
          payload: {
            id: spotId,
            region: input.region.trim(),
            category: input.category,
            name: input.name.trim(),
            description: input.description.trim(),
            ...mapFields,
            url: input.url?.trim() || undefined,
            dayRef: input.dayRef,
          },
        });
        setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
      });
    },
    [activeRepo, baseTrip.summary.countryEn, requirePasscode, runMutation, tripId],
  );

  const deleteExploreSpot = useCallback(
    async (spot: ExploreSpot) => {
      const code = requirePasscode();
      await runMutation(async () => {
        if (spot.customChangeId) {
          await activeRepo.deleteChange({ tripId, passcode: code, changeId: spot.customChangeId });
          setChanges((prev) => prev.filter((c) => c.id !== spot.customChangeId));
        } else {
          const record = await activeRepo.addChange({
            tripId,
            passcode: code,
            kind: 'explore_delete',
            targetKey: spot.id,
            payload: {},
          });
          setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
        }
      });
    },
    [activeRepo, requirePasscode, runMutation, tripId],
  );

  const addFlight = useCallback(
    async (input: FlightMutationInput) => {
      const code = requirePasscode();
      await runMutation(async () => {
        const flightId = `custom-fl-${Date.now()}`;
        const record = await activeRepo.addChange({
          tripId,
          passcode: code,
          kind: 'flight_add',
          targetKey: flightId,
          payload: {
            id: flightId,
            direction: input.direction,
            label: input.direction === 'outbound' ? '去程航班' : '回程航班',
            date: input.date.trim(),
            airline: input.airline.trim(),
            flightNo: input.flightNo.trim().toUpperCase(),
            fromCode: input.fromCode.trim().toUpperCase(),
            fromCity: input.fromCity.trim(),
            fromTime: input.fromTime.trim(),
            fromTerminal: input.fromTerminal?.trim() || undefined,
            toCode: input.toCode.trim().toUpperCase(),
            toCity: input.toCity.trim(),
            toTime: input.toTime.trim(),
            toTerminal: input.toTerminal?.trim() || undefined,
            cabin: input.cabin.trim() || '經濟艙',
            baggage: input.baggage.trim() || '託運 1 件 23kg',
            aircraft: input.aircraft?.trim() || undefined,
            groupId: input.groupId?.trim() || undefined,
            groupLabel: input.groupLabel?.trim() || undefined,
          },
        });
        setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
      });
    },
    [activeRepo, requirePasscode, runMutation, tripId],
  );

  const updateFlight = useCallback(
    async (input: UpdateFlightInput) => {
      const code = requirePasscode();
      await runMutation(async () => {
        const record = await activeRepo.addChange({
          tripId,
          passcode: code,
          kind: 'flight_update',
          targetKey: input.flightId,
          payload: {
            direction: input.direction,
            label: input.direction === 'outbound' ? '去程航班' : '回程航班',
            date: input.date.trim(),
            airline: input.airline.trim(),
            flightNo: input.flightNo.trim().toUpperCase(),
            fromCode: input.fromCode.trim().toUpperCase(),
            fromCity: input.fromCity.trim(),
            fromTime: input.fromTime.trim(),
            fromTerminal: input.fromTerminal?.trim() || null,
            toCode: input.toCode.trim().toUpperCase(),
            toCity: input.toCity.trim(),
            toTime: input.toTime.trim(),
            toTerminal: input.toTerminal?.trim() || null,
            cabin: input.cabin.trim() || '經濟艙',
            baggage: input.baggage.trim() || '託運 1 件 23kg',
            aircraft: input.aircraft?.trim() || null,
            groupId: input.groupId?.trim() || null,
            groupLabel: input.groupLabel?.trim() || null,
          },
        });
        setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
      });
    },
    [activeRepo, requirePasscode, runMutation, tripId],
  );

  const deleteFlight = useCallback(
    async (flight: FlightPublicInfo) => {
      const code = requirePasscode();
      await runMutation(async () => {
        if (flight.customChangeId) {
          await activeRepo.deleteChange({ tripId, passcode: code, changeId: flight.customChangeId });
          setChanges((prev) => prev.filter((c) => c.id !== flight.customChangeId));
        } else {
          const record = await activeRepo.addChange({
            tripId,
            passcode: code,
            kind: 'flight_delete',
            targetKey: flight.id,
            payload: {},
          });
          setChanges((prev) => [...prev.filter((c) => c.id !== record.id), record]);
        }
      });
    },
    [activeRepo, requirePasscode, runMutation, tripId],
  );

  return (
    <TripEditsContext.Provider
      value={{
        effectiveTrip,
        syncMode: activeRepo.mode,
        isSyncing,
        syncError,
        clearSyncError: () => setSyncError(null),
        addItineraryItem,
        updateItineraryItem,
        deleteItineraryItem,
        addSpotToItem,
        updateSpotInItem,
        deleteSpotFromItem,
        addExploreSpot,
        deleteExploreSpot,
        addFlight,
        updateFlight,
        deleteFlight,
      }}
    >
      {children}
    </TripEditsContext.Provider>
  );
}

export function useTripEdits() {
  const ctx = useContext(TripEditsContext);
  if (!ctx) {
    throw new Error('useTripEdits must be used inside TripEditsProvider');
  }
  return ctx;
}
