export interface PresenceUser {
  id: string;
  name?: string;
  cursor?: { x: number; y: number };
  joinedAt: number;
  lastSeenAt: number;
}

export type PresenceEvent =
  | { type: 'joined'; user: PresenceUser }
  | { type: 'left'; userId: string }
  | { type: 'cursor'; userId: string; cursor: { x: number; y: number } }
  | { type: 'expired'; userId: string };

export class PresenceRoom {
  private users = new Map<string, PresenceUser>();
  private listeners = new Set<(event: PresenceEvent) => void>();

  constructor(private timeoutMs = 30000) {}

  subscribe(listener: (event: PresenceEvent) => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  private emit(event: PresenceEvent): void {
    for (const listener of this.listeners) listener(event);
  }

  join(user: { id: string; name?: string }, now = Date.now()): PresenceUser {
    const existing = this.users.get(user.id);
    const record: PresenceUser = existing ?? {
      id: user.id,
      name: user.name,
      joinedAt: now,
      lastSeenAt: now,
    };
    record.name = user.name ?? record.name;
    record.lastSeenAt = now;
    this.users.set(user.id, record);
    if (!existing) this.emit({ type: 'joined', user: { ...record } });
    return { ...record };
  }

  heartbeat(userId: string, now = Date.now()): boolean {
    const record = this.users.get(userId);
    if (!record) return false;
    record.lastSeenAt = now;
    return true;
  }

  moveCursor(userId: string, cursor: { x: number; y: number }, now = Date.now()): boolean {
    const record = this.users.get(userId);
    if (!record) return false;
    record.cursor = cursor;
    record.lastSeenAt = now;
    this.emit({ type: 'cursor', userId, cursor });
    return true;
  }

  leave(userId: string): boolean {
    if (!this.users.delete(userId)) return false;
    this.emit({ type: 'left', userId });
    return true;
  }

  sweep(now = Date.now()): string[] {
    const expired: string[] = [];
    for (const [id, record] of [...this.users.entries()]) {
      if (now - record.lastSeenAt > this.timeoutMs) {
        this.users.delete(id);
        expired.push(id);
        this.emit({ type: 'expired', userId: id });
      }
    }
    return expired;
  }

  online(now = Date.now()): PresenceUser[] {
    this.sweep(now);
    return [...this.users.values()]
      .map((u) => ({ ...u }))
      .sort((a, b) => a.joinedAt - b.joinedAt);
  }

  get(userId: string): PresenceUser | undefined {
    const record = this.users.get(userId);
    return record ? { ...record } : undefined;
  }
}
