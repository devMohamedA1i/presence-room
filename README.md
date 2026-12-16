# rt-presence-room

Ephemeral multiplayer presence store tracking online users, cursors, heartbeats, timeouts, and join/leave events. Written in TypeScript for realtime sync, state machines, and presence, it is framework-agnostic and can be exercised entirely offline in tests.

## Problem

Collaborative apps need who-is-here right now. This room store manages presence with heartbeat expiry and cursor positions, emitting lifecycle events.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { PresenceRoom } from 'rt-presence-room';

const room = new PresenceRoom(30000);
room.join({ id: 'u1', name: 'Ada' });
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Users join with `join`, refresh with `heartbeat`, and expire via `sweep` after the timeout. Cursor moves update presence and emit events. `online(now)` sweeps first so stale users never leak into renders.

## Usage

```ts
import { PresenceRoom } from 'rt-presence-room';

const room = new PresenceRoom();
room.subscribe((e) => console.log(e));
```

## License

Apache-2.0. See [LICENSE](LICENSE).
