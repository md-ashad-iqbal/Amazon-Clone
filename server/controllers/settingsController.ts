import { Request, Response } from 'express';
import { isDbConnected } from '../config/db';
import { StoreSettingsModel } from '../models/StoreSettings';
import { inMemoryStore } from '../store/inMemoryStore';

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
