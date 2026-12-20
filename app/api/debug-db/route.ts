import { MongoClient } from "mongodb";

export const dynamic = "force-dynamic";

const names = [
  "MONGODB_URI",
  "DB_NAME",
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "NEXT_PUBLIC_SERVER_URL",
];

export async function GET() {
  // শুধু আছে কিনা দেখায়, মান দেখায় না
  const env = Object.fromEntries(names.map((name) => [name, Boolean(process.env[name])]));
  const client = new MongoClient(process.env.MONGODB_URI as string, { serverSelectionTimeoutMS: 8000 });

  try {
    await client.connect();
    await client.db(process.env.DB_NAME).command({ ping: 1 });
    return Response.json({ ok: true, env, authUrl: process.env.BETTER_AUTH_URL });
  } catch (error) {
    const e = error as Error;
    return Response.json(
      { ok: false, env, authUrl: process.env.BETTER_AUTH_URL, error: `${e.name}: ${e.message.slice(0, 200)}` },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}