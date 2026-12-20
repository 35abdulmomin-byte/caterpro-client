import { MongoClient } from "mongodb";
import { auth } from "@/lib/auth";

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

async function tryLogin() {
  try {
    await auth.api.signInEmail({ body: { email: "nobody@example.com", password: "Wrong1234" } });
    return { result: "unexpected success" };
  } catch (error) {
    const e = error as { name?: string; message?: string; status?: string | number; body?: { message?: string } };
    return {
      name: e.name,
      status: e.status,
      message: e.body?.message || e.message?.slice(0, 200),
    };
  }
}

export async function GET() {
  // শুধু আছে কিনা দেখায়, মান দেখায় না
  const env = Object.fromEntries(names.map((name) => [name, Boolean(process.env[name])]));
  const client = new MongoClient(process.env.MONGODB_URI as string, { serverSelectionTimeoutMS: 8000 });

  let database: string;
  try {
    await client.connect();
    await client.db(process.env.DB_NAME).command({ ping: 1 });
    database = "connected";
  } catch (error) {
    const e = error as Error;
    database = `${e.name}: ${e.message.slice(0, 200)}`;
  } finally {
    await client.close();
  }

  // একই অনুরোধে দুইবার চেষ্টা, যাতে প্রথম ও পরের অবস্থা আলাদা করে দেখা যায়
  const firstLogin = await tryLogin();
  const secondLogin = await tryLogin();

  return Response.json({ env, authUrl: process.env.BETTER_AUTH_URL, database, firstLogin, secondLogin });
}