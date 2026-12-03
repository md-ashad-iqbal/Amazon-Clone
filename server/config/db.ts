import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { CategoryModel } from '../models/Category.js';
import { ProductModel } from '../models/Product.js';
import { StoreSettingsModel } from '../models/StoreSettings.js';
import { UserModel } from '../models/User.js';
import { INITIAL_CATEGORIES } from '../data/initialCategories.js';
import { INITIAL_PRODUCTS } from '../data/initialProducts.js';

let isConnected = false;
let seeded = false;

async function ensureDatabaseSeeded(): Promise<void> {
  if (seeded) return;
  seeded = true;

  try {
    const catCount = await CategoryModel.countDocuments();
    if (catCount === 0) {
      await CategoryModel.insertMany(INITIAL_CATEGORIES as never[]);
      console.log('[KGN GARMENTS DB] Seeded 6 jeans categories.');
    }

    const prodCount = await ProductModel.countDocuments();
    if (prodCount === 0) {
      await ProductModel.insertMany(INITIAL_PRODUCTS as never[]);
      console.log(`[KGN GARMENTS DB] Seeded ${INITIAL_PRODUCTS.length} initial jeans products.`);
    }

    const settingsCount = await StoreSettingsModel.countDocuments({ key: 'primary' });
    if (settingsCount === 0) {
      await StoreSettingsModel.create({ key: 'primary' });
    }

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@kgngarments.in').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'KgnAdmin@2026';
    const existingAdmin = await UserModel.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);
      await UserModel.create({
        name: 'KGN Store Owner',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        addresses: [],
      });
      console.log(`[KGN GARMENTS DB] Seeded admin account (${adminEmail}).`);
    }
  } catch (err) {
    console.warn('[KGN GARMENTS DB] Auto-seed skipped or failed:', (err as Error).message);
  }
}

export async function connectDB(): Promise<boolean> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('[KGN GARMENTS Database] No MONGODB_URI provided. Running in resilient In-Memory Store mode.');
    isConnected = false;
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    isConnected = true;
    await ensureDatabaseSeeded();
    return true;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[KGN GARMENTS Database] Connected to MongoDB: ${conn.connection.host}`);
    isConnected = true;
    await ensureDatabaseSeeded();
    return true;
  } catch (error) {
    console.warn(
      `[KGN GARMENTS Database] MongoDB connection failed: ${(error as Error).message}. Falling back to In-Memory Store.`
    );
    isConnected = false;
    return false;
  }
}

export function isDbConnected(): boolean {
  return isConnected && mongoose.connection.readyState === 1;
}
