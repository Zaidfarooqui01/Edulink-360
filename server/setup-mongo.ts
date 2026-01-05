import { getDb, getMongoClient } from "./mongoClient";

async function setup() {
  const db = await getDb();

  // Create collections used by the app
  const collections = await db.listCollections().toArray();
  const names = collections.map((c: { name: string }) => c.name);

  const needed = [
    "users",
    "connections",
    "messages",
    "groups",
    "jobs",
    "events",
    "posts",
    "applications",
    "sessions"
  ];

  for (const name of needed) {
    if (!names.includes(name)) {
      await db.createCollection(name);
      console.log(`created collection ${name}`);
    } else {
      console.log(`collection ${name} already exists`);
    }
  }

  // create a sample user if no users
  const usersCount = await db.collection('users').countDocuments();
  if (usersCount === 0) {
    await db.collection('users').insertOne({
      username: 'local.user',
      email: 'local@local.test',
      password: '$hashed_password',
      fullName: 'Local User',
      role: 'student',
      createdAt: new Date()
    });
    console.log('inserted sample user');
  }

  const client = await getMongoClient();
  await client.close();
  console.log('setup complete');
}

setup().catch(err => {
  console.error(err);
  process.exit(1);
});
