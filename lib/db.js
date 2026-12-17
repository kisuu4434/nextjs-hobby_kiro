// Shared by the app and scripts/seed.mjs. Uses Postgres (DATABASE_URL) or an
// embedded Postgres (PGlite) for local development when DATABASE_URL is unset.
export const DEFAULT_NAME = "Jireh Keith P. Delideli";
export const DEFAULT_CAPTION =
  "2nd Year CCC student exploring the world of programming and vibe coding.";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'admin' CHECK (role = 'admin'),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);
CREATE TABLE IF NOT EXISTS site_settings (
  id int PRIMARY KEY CHECK (id = 1),
  owner_name text NOT NULL,
  caption text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL CHECK (category IN ('project','event','certification')),
  caption text NOT NULL CHECK (char_length(caption) <= 300),
  image_url text NOT NULL,
  thumbnail_url text,
  image_alt text,
  display_order int NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS entries_cat_pub_order
  ON entries (category, is_published, display_order);
CREATE TABLE IF NOT EXISTS login_attempts (
  id bigserial PRIMARY KEY,
  ip text NOT NULL,
  attempted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_attempts_ip_time ON login_attempts (ip, attempted_at);
-- Block Supabase's public Data API (anon/publishable key) from these tables.
-- The app connects as the table owner, which bypasses RLS.
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE login_attempts ENABLE ROW LEVEL SECURITY;
`;

const g = globalThis;

async function connect() {
  let client;
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import("pg");
    const url = process.env.DATABASE_URL;
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    const pool = new pg.Pool({
      connectionString: url,
      // Serverless: one connection per instance; Supabase's pooler does the pooling.
      max: 1,
      // Encrypt remote connections. Supabase's CA isn't in Node's default trust
      // store, so the chain isn't verified.
      ssl: local ? false : { rejectUnauthorized: false },
    });
    client = {
      query: async (sql, params) => (await pool.query(sql, params)).rows,
      exec: async (sql) => {
        await pool.query(sql);
      },
      close: () => pool.end(),
    };
  } else {
    if (process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL is required in production");
    }
    const { PGlite } = await import("@electric-sql/pglite");
    const { mkdirSync } = await import("node:fs");
    mkdirSync(".data", { recursive: true });
    const db = new PGlite(".data/pglite");
    client = {
      query: async (sql, params) => (await db.query(sql, params)).rows,
      exec: async (sql) => {
        await db.exec(sql);
      },
      close: () => db.close(),
    };
  }
  await client.exec(SCHEMA);
  await client.query(
    `INSERT INTO site_settings (id, owner_name, caption) VALUES (1, $1, $2)
     ON CONFLICT (id) DO NOTHING`,
    [DEFAULT_NAME, DEFAULT_CAPTION],
  );
  return client;
}

/** @returns {Promise<{query:(sql:string,params?:unknown[])=>Promise<any[]>, exec:(sql:string)=>Promise<void>, close:()=>Promise<void>}>} */
export function getDb() {
  if (!g.__dbPromise) {
    g.__dbPromise = connect().catch((e) => {
      g.__dbPromise = undefined; // allow a retry on the next request
      console.error("DB connect failed:", e, e?.cause);
      throw e;
    });
  }
  return g.__dbPromise;
}

export async function query(sql, params = []) {
  const db = await getDb();
  return db.query(sql, params);
}

