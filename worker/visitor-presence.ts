import { DurableObject } from 'cloudflare:workers';

const activeWindow = 90_000;
const avatarCount = 16;

function avatarFor(visitorId: string): number {
  return Number.parseInt(visitorId.substring(0, 8), 16) % avatarCount;
}

export class VisitorPresence extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS active_visitors (
        id TEXT PRIMARY KEY,
        expires_at INTEGER NOT NULL
      )
    `);
    ctx.storage.sql.exec('CREATE INDEX IF NOT EXISTS visitor_expiry ON active_visitors (expires_at)');
  }

  async heartbeat(visitorId: string) {
    const storage = this.ctx.storage;
    const now = Date.now();
    const expires = now + activeWindow;
    const snapshot = storage.transactionSync(() => {
      storage.sql.exec('DELETE FROM active_visitors WHERE expires_at <= ?', now);
      storage.sql.exec(
        'INSERT INTO active_visitors (id, expires_at) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET expires_at = excluded.expires_at',
        visitorId, expires,
      );
      const { count } = storage.sql.exec<{ count: number }>('SELECT COUNT(*) AS count FROM active_visitors').one();
      const peers = storage.sql.exec<{ id: string }>(
        'SELECT id FROM active_visitors WHERE id != ? ORDER BY id LIMIT 4', visitorId,
      ).toArray();
      return { count, avatar: avatarFor(visitorId), peers: peers.map(peer => avatarFor(peer.id)) };
    });

    if (await storage.getAlarm() === null) await storage.setAlarm(expires);
    return snapshot;
  }

  async alarm() {
    const storage = this.ctx.storage;
    storage.sql.exec('DELETE FROM active_visitors WHERE expires_at <= ?', Date.now());
    const { expires } = storage.sql.exec<{ expires: number | null }>(
      'SELECT MIN(expires_at) AS expires FROM active_visitors',
    ).one();
    if (expires !== null) await storage.setAlarm(expires);
  }
}
