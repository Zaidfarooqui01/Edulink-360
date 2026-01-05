import { MongoClient } from "mongodb";

const url = process.env.MONGODB_URL || "mongodb://localhost:27017";
const dbName = process.env.MONGODB_DB || "edulinkconnect";

let client: MongoClient | null = null;

export async function getMongoClient() {
  if (!client) {
    client = new MongoClient(url);
    await client.connect();
  }
  return client;
}

export async function getDb() {
  const c = await getMongoClient();
  return c.db(dbName);
}
