import { Request, Response } from 'express';
import { isDbConnected } from '../config/db.js';
import { StoreSettingsModel } from '../models/StoreSettings.js';
import { inMemoryStore } from '../store/inMemoryStore.js';

export async function getPublicSettings(_req: Request, res: Response): Promise<void> {
  try {
    const settings = isDbConnected()
      ? (await StoreSettingsModel.findOne({ key: 'primary' }).lean()) || inMemoryStore.getSettings()
      : inMemoryStore.getSettings();
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}
