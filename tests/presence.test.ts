import { describe, expect, it } from 'vitest';
import { PresenceRoom } from '../src/presence';
import type { PresenceEvent } from '../src/presence';

describe('presence room', () => {
  it('tracks joins, cursors and expiry', () => {
    const room = new PresenceRoom(1000);
    const events: PresenceEvent[] = [];
    room.subscribe((e) => events.push(e));
    room.join({ id: 'u1', name: 'Ada' }, 0);
    room.join({ id: 'u2' }, 100);
    room.moveCursor('u1', { x: 10, y: 20 }, 200);
    expect(room.online(300).map((u) => u.id)).toEqual(['u1', 'u2']);
    expect(room.get('u1')?.cursor).toEqual({ x: 10, y: 20 });
    room.heartbeat('u2', 900);
    const expired = room.sweep(1500);
    expect(expired).toEqual(['u1']);
    expect(events.map((e) => e.type)).toEqual(['joined', 'joined', 'cursor', 'expired']);
  });

  it('leave removes presence', () => {
    const room = new PresenceRoom();
    room.join({ id: 'x' }, 0);
    expect(room.leave('x')).toBe(true);
    expect(room.online(0)).toEqual([]);
  });
});
