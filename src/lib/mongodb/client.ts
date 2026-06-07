import { MongoClient, type Db } from "mongodb";

// ---------------------------------------------------------------------------
// Cached MongoClient. In development Next.js clears the module cache on every
// HMR reload, which would otherwise open a new connection pool each time, so
// the client is stashed on the global object.
// ---------------------------------------------------------------------------

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "bup_cafeteria";

if (!uri) {
  throw new Error("MONGODB_URI is not set. Add it to your .env.local file.");
}

const globalForMongo = globalThis as unknown as {
  _mongoClientPromise?: Promise<MongoClient>;
};

const clientPromise: Promise<MongoClient> =
  globalForMongo._mongoClientPromise ??
  (globalForMongo._mongoClientPromise = new MongoClient(uri).connect());

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db(dbName);
}
