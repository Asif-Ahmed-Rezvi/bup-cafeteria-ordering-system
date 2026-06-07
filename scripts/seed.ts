/* eslint-disable no-console */
/**
 * Seed script for the BUP Cafeteria platform.
 *
 * Usage:
 *   1. Download a service account key from the Firebase console
 *      (Project settings > Service accounts) and save as serviceAccountKey.json,
 *      or set GOOGLE_APPLICATION_CREDENTIALS to its path.
 *   2. Run: npm run seed
 *
 * Creates: a super admin, two cafeterias (each with a manager + kitchen staff),
 * categories, menu items, and the global system settings document.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { initializeApp, cert, type ServiceAccount } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";

const KEY_PATH =
  process.env.GOOGLE_APPLICATION_CREDENTIALS || "./serviceAccountKey.json";

function loadCredentials(): ServiceAccount {
  try {
    const raw = readFileSync(resolve(KEY_PATH), "utf8");
    return JSON.parse(raw) as ServiceAccount;
  } catch {
    console.error(
      `\n✖ Could not read service account key at "${KEY_PATH}".\n` +
        `  Download it from Firebase console > Project settings > Service accounts\n` +
        `  and save as serviceAccountKey.json (or set GOOGLE_APPLICATION_CREDENTIALS).\n`
    );
    process.exit(1);
  }
}

initializeApp({ credential: cert(loadCredentials()) });
const auth = getAuth();
const db = getFirestore();

const now = () => Timestamp.now();

async function ensureUser(opts: {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: "customer" | "manager" | "kitchen" | "superAdmin";
  cafeteriaId: string | null;
}): Promise<string> {
  let uid: string;
  try {
    const existing = await auth.getUserByEmail(opts.email);
    uid = existing.uid;
    await auth.updateUser(uid, {
      password: opts.password,
      displayName: opts.name,
    });
  } catch {
    const created = await auth.createUser({
      email: opts.email,
      password: opts.password,
      displayName: opts.name,
    });
    uid = created.uid;
  }
  await db
    .collection("users")
    .doc(uid)
    .set(
      {
        uid,
        name: opts.name,
        email: opts.email,
        phone: opts.phone,
        role: opts.role,
        cafeteriaId: opts.cafeteriaId,
        profileImage: null,
        notificationToken: null,
        isActive: true,
        createdAt: now(),
        updatedAt: now(),
      },
      { merge: true }
    );
  console.log(`  ✓ ${opts.role.padEnd(10)} ${opts.email}`);
  return uid;
}

async function createCafeteria(opts: {
  name: string;
  code: string;
  description: string;
  location: string;
}): Promise<string> {
  const ref = db.collection("cafeterias").doc();
  await ref.set({
    name: opts.name,
    code: opts.code,
    description: opts.description,
    location: opts.location,
    managerId: null,
    active: true,
    createdAt: now(),
    updatedAt: now(),
  });
  console.log(`  ✓ cafeteria ${opts.name} (${opts.code})`);
  return ref.id;
}

async function createCategory(
  cafeteriaId: string,
  name: string,
  sortOrder: number
): Promise<string> {
  const ref = db.collection("categories").doc();
  await ref.set({
    cafeteriaId,
    name,
    description: "",
    active: true,
    sortOrder,
    createdAt: now(),
    updatedAt: now(),
  });
  return ref.id;
}

async function createMenuItem(opts: {
  cafeteriaId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  prep: number;
}): Promise<void> {
  await db.collection("menuItems").add({
    cafeteriaId: opts.cafeteriaId,
    categoryId: opts.categoryId,
    name: opts.name,
    description: opts.description,
    imageUrl: null,
    price: opts.price,
    available: true,
    preparationTime: opts.prep,
    createdAt: now(),
    updatedAt: now(),
  });
}

async function main() {
  console.log("\nSeeding BUP Cafeteria platform…\n");

  console.log("Users:");
  await ensureUser({
    email: "admin@bup.edu.bd",
    password: "Admin@123",
    name: "Super Admin",
    phone: "01700000000",
    role: "superAdmin",
    cafeteriaId: null,
  });

  // Cafeteria 1: Main Cafeteria
  console.log("\nCafeterias:");
  const mcId = await createCafeteria({
    name: "Main Cafeteria",
    code: "MC",
    description: "The central cafeteria serving meals all day.",
    location: "Ground floor, Admin Building",
  });
  const bbcId = await createCafeteria({
    name: "Business Building Cafeteria",
    code: "BBC",
    description: "Snacks, coffee and quick bites for the business faculty.",
    location: "1st floor, Business Building",
  });

  console.log("\nStaff:");
  const mcManager = await ensureUser({
    email: "manager.mc@bup.edu.bd",
    password: "Manager@123",
    name: "Main Cafe Manager",
    phone: "01700000001",
    role: "manager",
    cafeteriaId: mcId,
  });
  await ensureUser({
    email: "kitchen.mc@bup.edu.bd",
    password: "Kitchen@123",
    name: "Main Cafe Kitchen",
    phone: "01700000002",
    role: "kitchen",
    cafeteriaId: mcId,
  });
  const bbcManager = await ensureUser({
    email: "manager.bbc@bup.edu.bd",
    password: "Manager@123",
    name: "Business Cafe Manager",
    phone: "01700000003",
    role: "manager",
    cafeteriaId: bbcId,
  });
  await ensureUser({
    email: "kitchen.bbc@bup.edu.bd",
    password: "Kitchen@123",
    name: "Business Cafe Kitchen",
    phone: "01700000004",
    role: "kitchen",
    cafeteriaId: bbcId,
  });

  await db.collection("cafeterias").doc(mcId).update({ managerId: mcManager });
  await db.collection("cafeterias").doc(bbcId).update({ managerId: bbcManager });

  // A sample customer.
  await ensureUser({
    email: "student@bup.edu.bd",
    password: "Student@123",
    name: "Karim Rahman",
    phone: "01800000000",
    role: "customer",
    cafeteriaId: null,
  });

  console.log("\nMenu:");
  // Main Cafeteria menu.
  const mcMeals = await createCategory(mcId, "Meals", 0);
  const mcSnacks = await createCategory(mcId, "Snacks", 1);
  const mcDrinks = await createCategory(mcId, "Drinks", 2);
  await createMenuItem({ cafeteriaId: mcId, categoryId: mcMeals, name: "Chicken Rice Bowl", description: "Steamed rice with grilled chicken and veggies.", price: 150, prep: 15 });
  await createMenuItem({ cafeteriaId: mcId, categoryId: mcMeals, name: "Beef Khichuri", description: "Comfort khichuri with tender beef.", price: 180, prep: 20 });
  await createMenuItem({ cafeteriaId: mcId, categoryId: mcSnacks, name: "Chicken Burger", description: "Crispy chicken patty with fresh salad.", price: 120, prep: 10 });
  await createMenuItem({ cafeteriaId: mcId, categoryId: mcSnacks, name: "French Fries", description: "Golden, crispy and salted.", price: 70, prep: 8 });
  await createMenuItem({ cafeteriaId: mcId, categoryId: mcDrinks, name: "Lemon Mint", description: "Refreshing lemon mint cooler.", price: 50, prep: 5 });
  console.log("  ✓ Main Cafeteria menu");

  // Business Building Cafeteria menu.
  const bbcCoffee = await createCategory(bbcId, "Coffee", 0);
  const bbcBites = await createCategory(bbcId, "Quick Bites", 1);
  await createMenuItem({ cafeteriaId: bbcId, categoryId: bbcCoffee, name: "Cappuccino", description: "Freshly brewed with steamed milk.", price: 110, prep: 6 });
  await createMenuItem({ cafeteriaId: bbcId, categoryId: bbcCoffee, name: "Cold Coffee", description: "Iced coffee blended with milk.", price: 130, prep: 6 });
  await createMenuItem({ cafeteriaId: bbcId, categoryId: bbcBites, name: "Club Sandwich", description: "Triple-decker with chicken and egg.", price: 160, prep: 12 });
  await createMenuItem({ cafeteriaId: bbcId, categoryId: bbcBites, name: "Samosa (2 pcs)", description: "Spiced potato samosas.", price: 40, prep: 5 });
  console.log("  ✓ Business Building Cafeteria menu");

  console.log("\nSettings:");
  await db.collection("systemSettings").doc("global").set({
    bkashNumber: "01700000010",
    nagadNumber: "01700000011",
    maintenanceMode: false,
    notificationsEnabled: true,
    serviceChargeEnabled: false,
    serviceChargeAmount: 0,
    updatedAt: FieldValue.serverTimestamp(),
  });
  console.log("  ✓ global settings");

  console.log("\n✅ Seed complete.\n");
  console.log("Login credentials:");
  console.log("  Super admin : admin@bup.edu.bd       / Admin@123");
  console.log("  MC manager  : manager.mc@bup.edu.bd  / Manager@123");
  console.log("  MC kitchen  : kitchen.mc@bup.edu.bd  / Kitchen@123");
  console.log("  Customer    : student@bup.edu.bd     / Student@123\n");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
