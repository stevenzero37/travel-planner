import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { TripChangeKind, TripChangeRecord } from '../types/trip';

export interface AddTripChangeInput {
  tripId: string;
  passcode: string;
  kind: TripChangeKind;
  targetKey: string;
  payload: Record<string, unknown>;
}

export interface DeleteTripChangeInput {
  tripId: string;
  passcode: string;
  changeId: string;
}

export interface TripEditsRepository {
  readonly mode: 'supabase' | 'local';
  listChanges(tripId: string): Promise<TripChangeRecord[]>;
  addChange(input: AddTripChangeInput): Promise<TripChangeRecord>;
  deleteChange(input: DeleteTripChangeInput): Promise<boolean>;
  subscribe?(tripId: string, onChange: () => void): () => void;
}

const LOCAL_KEY_PREFIX = 'wandernote:edits:';

function readLocalChanges(tripId: string): TripChangeRecord[] {
  try {
    const raw = localStorage.getItem(`${LOCAL_KEY_PREFIX}${tripId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TripChangeRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalChanges(tripId: string, changes: TripChangeRecord[]): void {
  try {
    localStorage.setItem(`${LOCAL_KEY_PREFIX}${tripId}`, JSON.stringify(changes));
  } catch {
    // ignore storage quota errors
  }
}

export class LocalTripEditsRepository implements TripEditsRepository {
  readonly mode = 'local' as const;

  async listChanges(tripId: string): Promise<TripChangeRecord[]> {
    return readLocalChanges(tripId);
  }

  async addChange(input: AddTripChangeInput): Promise<TripChangeRecord> {
    const current = readLocalChanges(input.tripId);
    const record: TripChangeRecord = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      trip_id: input.tripId,
      kind: input.kind,
      target_key: input.targetKey,
      payload: input.payload,
      created_at: new Date().toISOString(),
    };
    writeLocalChanges(input.tripId, [...current, record]);
    return record;
  }

  async deleteChange(input: DeleteTripChangeInput): Promise<boolean> {
    const current = readLocalChanges(input.tripId);
    const next = current.filter((c) => c.id !== input.changeId);
    writeLocalChanges(input.tripId, next);
    return next.length !== current.length;
  }
}

export class SupabaseTripEditsRepository implements TripEditsRepository {
  readonly mode = 'supabase' as const;
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  async listChanges(tripId: string): Promise<TripChangeRecord[]> {
    const { data, error } = await this.client
      .from('trip_custom_changes')
      .select('id, trip_id, kind, target_key, payload, created_at')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: true });

    if (error) {
      // Fall back to cached copy if offline
      const cached = readLocalChanges(tripId);
      if (cached.length > 0) return cached;
      throw new Error(error.message);
    }

    const rows = (data ?? []) as TripChangeRecord[];
    writeLocalChanges(tripId, rows);
    return rows;
  }

  async addChange(input: AddTripChangeInput): Promise<TripChangeRecord> {
    const { data, error } = await this.client.rpc('add_trip_change', {
      p_trip_id: input.tripId,
      p_passcode: input.passcode,
      p_kind: input.kind,
      p_target_key: input.targetKey,
      p_payload: input.payload,
    });

    if (error) {
      throw new Error(error.message);
    }

    const record = data as TripChangeRecord;
    const cached = readLocalChanges(input.tripId);
    writeLocalChanges(input.tripId, [...cached.filter((c) => c.id !== record.id), record]);
    return record;
  }

  async deleteChange(input: DeleteTripChangeInput): Promise<boolean> {
    const { data, error } = await this.client.rpc('delete_trip_change', {
      p_trip_id: input.tripId,
      p_passcode: input.passcode,
      p_change_id: input.changeId,
    });

    if (error) {
      throw new Error(error.message);
    }

    const cached = readLocalChanges(input.tripId);
    writeLocalChanges(
      input.tripId,
      cached.filter((c) => c.id !== input.changeId),
    );
    return Boolean(data);
  }

  subscribe(tripId: string, onChange: () => void): () => void {
    const channel = this.client
      .channel(`trip-edits-${tripId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'trip_custom_changes',
          filter: `trip_id=eq.${tripId}`,
        },
        () => onChange(),
      )
      .subscribe();

    return () => {
      this.client.removeChannel(channel);
    };
  }
}

let cachedRepo: TripEditsRepository | null = null;

export function getDefaultTripEditsRepo(): TripEditsRepository {
  if (cachedRepo) return cachedRepo;

  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  if (url && key) {
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedRepo = new SupabaseTripEditsRepository(client);
  } else {
    cachedRepo = new LocalTripEditsRepository();
  }

  return cachedRepo;
}
