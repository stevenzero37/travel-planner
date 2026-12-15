import { describe, expect, it, vi } from 'vitest';
import { LocalTripEditsRepository, SupabaseTripEditsRepository } from '../tripEditsRepo';

describe('TripEditsRepository', () => {
  it('stores, lists, and deletes trip changes in LocalTripEditsRepository', async () => {
    const repo = new LocalTripEditsRepository();
    expect(await repo.listChanges('bali-2026')).toEqual([]);

    const created = await repo.addChange({
      tripId: 'bali-2026',
      passcode: 'demo-pass',
      kind: 'explore_add',
      targetKey: 'exp-1',
      payload: { name: 'Revolver' },
    });

    expect(created.id).toBeTruthy();
    const list = await repo.listChanges('bali-2026');
    expect(list).toHaveLength(1);
    expect(list[0].payload).toEqual({ name: 'Revolver' });

    await repo.deleteChange({ tripId: 'bali-2026', passcode: 'demo-pass', changeId: created.id });
    expect(await repo.listChanges('bali-2026')).toEqual([]);
  });

  it('calls Supabase select and passcode-protected RPCs in SupabaseTripEditsRepository', async () => {
    const mockRow = {
      id: 'uuid-1',
      trip_id: 'bali-2026',
      kind: 'itinerary_add',
      target_key: 'day-2',
      payload: { title: 'Test' },
      created_at: '2026-12-15T12:00:00Z',
    };

    const order = vi.fn().mockResolvedValue({ data: [mockRow], error: null });
    const eq = vi.fn().mockReturnValue({ order });
    const select = vi.fn().mockReturnValue({ eq });
    const rpc = vi
      .fn()
      .mockResolvedValueOnce({ data: mockRow, error: null })
      .mockResolvedValueOnce({ data: null, error: { message: 'INVALID_PASSCODE' } })
      .mockResolvedValueOnce({ data: true, error: null });

    const fakeClient = {
      from: vi.fn().mockReturnValue({ select }),
      rpc,
      channel: vi.fn(),
      removeChannel: vi.fn(),
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const repo = new SupabaseTripEditsRepository(fakeClient as any);
    const list = await repo.listChanges('bali-2026');
    expect(list).toEqual([mockRow]);

    const added = await repo.addChange({
      tripId: 'bali-2026',
      passcode: 'valid-pass',
      kind: 'itinerary_add',
      targetKey: 'day-2',
      payload: { title: 'Test' },
    });
    expect(added.id).toBe('uuid-1');
    expect(rpc).toHaveBeenCalledWith('add_trip_change', {
      p_trip_id: 'bali-2026',
      p_passcode: 'valid-pass',
      p_kind: 'itinerary_add',
      p_target_key: 'day-2',
      p_payload: { title: 'Test' },
    });

    await expect(
      repo.addChange({
        tripId: 'bali-2026',
        passcode: 'bad-pass',
        kind: 'itinerary_add',
        targetKey: 'day-2',
        payload: {},
      }),
    ).rejects.toThrow('INVALID_PASSCODE');

    const deleted = await repo.deleteChange({
      tripId: 'bali-2026',
      passcode: 'valid-pass',
      changeId: 'uuid-1',
    });
    expect(deleted).toBe(true);
  });
});
