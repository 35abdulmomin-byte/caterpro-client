import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { attachDatabasePool } from "@vercel/functions";
import { MongoClient } from "mongodb";

// client একবারই বানানো হয় এবং global-এ রাখা হয়
const globalForMongo = globalThis as unknown as { mongoClient?: MongoClient };

function getClient() {
  if (!globalForMongo.mongoClient) {
    const client = new MongoClient(process.env.MONGODB_URI as string, {
      serverSelectionTimeoutMS: 10000,
    });
    // Vercel-এ অলস সংযোগ suspend হওয়ার আগে ঠিকভাবে বন্ধ করা হয়
    if (process.env.VERCEL) attachDatabasePool(client);
    globalForMongo.mongoClient = client;
  }
  return globalForMongo.mongoClient;
}

const client = getClient();
const db = client.db(process.env.DB_NAME);

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "customer",
        input: false, // user নিজে role দিতে পারবে না
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
        }),
      },
    }),
  ],
});