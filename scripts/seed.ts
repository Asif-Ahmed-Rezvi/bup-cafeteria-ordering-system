/* eslint-disable no-console */
/**
 * Seed script for the BUP Cafeteria platform (MongoDB).
 *
 * Usage:
 *   1. Ensure MongoDB is running and MONGODB_URI / MONGODB_DB are set in
 *      .env.local (defaults: mongodb://127.0.0.1:27017, bup_cafeteria).
 *   2. Run: npm run seed
 *
 * Creates indexes, then: a super admin, two cafeterias (each with a manager +
 * kitchen staff), a sample customer, categories, menu items, and the global
 * system settings document. Re-running is idempotent (upserts by email/name).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { MongoClient, type Db } from "mongodb";
import bcrypt from "bcryptjs";

// Minimal .env.local loader (avoids adding a dotenv dependency).
function loadEnv() {
  try {
    const raw = readFileSync(resolve(".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
    }
  } catch {
    // No .env.local — rely on real environment variables.
  }
}
loadEnv();

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = process.env.MONGODB_DB || "bup_cafeteria";

const now = () => new Date();

async function ensureIndexes(db: Db) {
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("orders").createIndex({ cafeteriaId: 1, createdAt: -1 });
  await db.collection("orders").createIndex({ userId: 1, createdAt: -1 });
  await db.collection("notifications").createIndex({ userId: 1, createdAt: -1 });
  await db.collection("categories").createIndex({ cafeteriaId: 1 });
  await db.collection("menuItems").createIndex({ cafeteriaId: 1 });
  console.log("  ✓ indexes");
}

async function ensureUser(
  db: Db,
  opts: {
    email: string;
    password: string;
    name: string;
    phone: string;
    role: "customer" | "manager" | "kitchen" | "superAdmin";
    cafeteriaId: string | null;
  }
): Promise<string> {
  const users = db.collection("users");
  const passwordHash = await bcrypt.hash(opts.password, 10);
  await users.updateOne(
    { email: opts.email },
    {
      $set: {
        name: opts.name,
        email: opts.email,
        phone: opts.phone,
        role: opts.role,
        cafeteriaId: opts.cafeteriaId,
        profileImage: null,
        notificationToken: null,
        isActive: true,
        passwordHash,
        updatedAt: now(),
      },
      $setOnInsert: { createdAt: now() },
    },
    { upsert: true }
  );
  const doc = await users.findOne({ email: opts.email });
  console.log(`  ✓ ${opts.role.padEnd(10)} ${opts.email}`);
  return String(doc!._id);
}

async function ensureCafeteria(
  db: Db,
  opts: { name: string; code: string; description: string; location: string }
): Promise<string> {
  const cafeterias = db.collection("cafeterias");
  await cafeterias.updateOne(
    { code: opts.code },
    {
      $set: {
        name: opts.name,
        code: opts.code,
        description: opts.description,
        location: opts.location,
        active: true,
        updatedAt: now(),
      },
      $setOnInsert: { managerId: null, createdAt: now() },
    },
    { upsert: true }
  );
  const doc = await cafeterias.findOne({ code: opts.code });
  console.log(`  ✓ cafeteria ${opts.name} (${opts.code})`);
  return String(doc!._id);
}

async function ensureCategory(
  db: Db,
  cafeteriaId: string,
  name: string,
  sortOrder: number
): Promise<string> {
  const categories = db.collection("categories");
  await categories.updateOne(
    { cafeteriaId, name },
    {
      $set: { cafeteriaId, name, description: "", active: true, sortOrder, updatedAt: now() },
      $setOnInsert: { createdAt: now() },
    },
    { upsert: true }
  );
  const doc = await categories.findOne({ cafeteriaId, name });
  return String(doc!._id);
}

async function ensureMenuItem(
  db: Db,
  opts: {
    cafeteriaId: string;
    categoryId: string;
    name: string;
    description: string;
    price: number;
    prep: number;
  }
): Promise<void> {
  const menuItems = db.collection("menuItems");
  await menuItems.updateOne(
    { cafeteriaId: opts.cafeteriaId, name: opts.name },
    {
      $set: {
        cafeteriaId: opts.cafeteriaId,
        categoryId: opts.categoryId,
        name: opts.name,
        description: opts.description,
        imageUrl: null,
        price: opts.price,
        available: true,
        preparationTime: opts.prep,
        updatedAt: now(),
      },
      $setOnInsert: { createdAt: now() },
    },
    { upsert: true }
  );
}

async function main() {
  console.log("\nSeeding BUP Cafeteria platform (MongoDB)…\n");
  const client = new MongoClient(URI);
  await client.connect();
  const db = client.db(DB_NAME);

  console.log("Indexes:");
  await ensureIndexes(db);

  console.log("\nUsers:");
  await ensureUser(db, {
    email: "admin@bup.edu.bd",
    password: "Admin@123",
    name: "Super Admin",
    phone: "01700000000",
    role: "superAdmin",
    cafeteriaId: null,
  });

  console.log("\nCafeterias:");
  const mcId = await ensureCafeteria(db, {
    name: "Main Cafeteria",
    code: "MC",
    description: "The central cafeteria serving meals all day.",
    location: "Ground floor, Admin Building",
  });
  const bbcId = await ensureCafeteria(db, {
    name: "Business Building Cafeteria",
    code: "BBC",
    description: "Snacks, coffee and quick bites for the business faculty.",
    location: "1st floor, Business Building",
  });

  console.log("\nStaff:");
  const mcManager = await ensureUser(db, {
    email: "manager.mc@bup.edu.bd",
    password: "Manager@123",
    name: "Main Cafe Manager",
    phone: "01700000001",
    role: "manager",
    cafeteriaId: mcId,
  });
  await ensureUser(db, {
    email: "kitchen.mc@bup.edu.bd",
    password: "Kitchen@123",
    name: "Main Cafe Kitchen",
    phone: "01700000002",
    role: "kitchen",
    cafeteriaId: mcId,
  });
  const bbcManager = await ensureUser(db, {
    email: "manager.bbc@bup.edu.bd",
    password: "Manager@123",
    name: "Business Cafe Manager",
    phone: "01700000003",
    role: "manager",
    cafeteriaId: bbcId,
  });
  await ensureUser(db, {
    email: "kitchen.bbc@bup.edu.bd",
    password: "Kitchen@123",
    name: "Business Cafe Kitchen",
    phone: "01700000004",
    role: "kitchen",
    cafeteriaId: bbcId,
  });

  const { ObjectId } = await import("mongodb");
  await db
    .collection("cafeterias")
    .updateOne({ _id: new ObjectId(mcId) }, { $set: { managerId: mcManager } });
  await db
    .collection("cafeterias")
    .updateOne({ _id: new ObjectId(bbcId) }, { $set: { managerId: bbcManager } });

  await ensureUser(db, {
    email: "student@bup.edu.bd",
    password: "Student@123",
    name: "Karim Rahman",
    phone: "01800000000",
    role: "customer",
    cafeteriaId: null,
  });

  console.log("\nMenu:");
  const mcMeals = await ensureCategory(db, mcId, "Meals", 0);
  const mcSnacks = await ensureCategory(db, mcId, "Snacks", 1);
  const mcDrinks = await ensureCategory(db, mcId, "Drinks", 2);
  await ensureMenuItem(db, { cafeteriaId: mcId, categoryId: mcMeals, name: "Chicken Rice Bowl", description: "Steamed rice with grilled chicken and veggies.", price: 150, prep: 15 });
  await ensureMenuItem(db, { cafeteriaId: mcId, categoryId: mcMeals, name: "Beef Khichuri", description: "Comfort khichuri with tender beef.", price: 180, prep: 20 });
  await ensureMenuItem(db, { cafeteriaId: mcId, categoryId: mcSnacks, name: "Chicken Burger", description: "Crispy chicken patty with fresh salad.", price: 120, prep: 10 });
  await ensureMenuItem(db, { cafeteriaId: mcId, categoryId: mcSnacks, name: "French Fries", description: "Golden, crispy and salted.", price: 70, prep: 8 });
  await ensureMenuItem(db, { cafeteriaId: mcId, categoryId: mcDrinks, name: "Lemon Mint", description: "Refreshing lemon mint cooler.", price: 50, prep: 5 });
  console.log("  ✓ Main Cafeteria menu");

  const bbcCoffee = await ensureCategory(db, bbcId, "Coffee", 0);
  const bbcBites = await ensureCategory(db, bbcId, "Quick Bites", 1);
  await ensureMenuItem(db, { cafeteriaId: bbcId, categoryId: bbcCoffee, name: "Cappuccino", description: "Freshly brewed with steamed milk.", price: 110, prep: 6 });
  await ensureMenuItem(db, { cafeteriaId: bbcId, categoryId: bbcCoffee, name: "Cold Coffee", description: "Iced coffee blended with milk.", price: 130, prep: 6 });
  await ensureMenuItem(db, { cafeteriaId: bbcId, categoryId: bbcBites, name: "Club Sandwich", description: "Triple-decker with chicken and egg.", price: 160, prep: 12 });
  await ensureMenuItem(db, { cafeteriaId: bbcId, categoryId: bbcBites, name: "Samosa (2 pcs)", description: "Spiced potato samosas.", price: 40, prep: 5 });
  console.log("  ✓ Business Building Cafeteria menu");

  console.log("\nSettings:");
  await db.collection<{ _id: string }>("systemSettings").updateOne(
    { _id: "global" },
    {
      $set: {
        bkashNumber: "01700000010",
        nagadNumber: "01700000011",
        maintenanceMode: false,
        notificationsEnabled: true,
        serviceChargeEnabled: false,
        serviceChargeAmount: 0,
        updatedAt: now(),
      },
    },
    { upsert: true }
  );
  console.log("  ✓ global settings");

  console.log("\n✅ Seed complete.\n");
  console.log("Login credentials:");
  console.log("  Super admin : admin@bup.edu.bd       / Admin@123");
  console.log("  MC manager  : manager.mc@bup.edu.bd  / Manager@123");
  console.log("  MC kitchen  : kitchen.mc@bup.edu.bd  / Kitchen@123");
  console.log("  Customer    : student@bup.edu.bd     / Student@123\n");

  await client.close();
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
