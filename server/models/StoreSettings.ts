import mongoose, { Schema, Document } from 'mongoose';

export interface IStoreSettings extends Document {
  key: string;
  shopName: string;
  tagline: string;
  whatsappDisplay: string;
  whatsappInternational: string;
  address: string;
  mapsAddress: string;
  email: string;
  hours: string;
  announcement: string;
  freeDeliveryThreshold: number;
  standardDeliveryCharge: number;
  updatedAt: Date;
}

const StoreSettingsSchema = new Schema<IStoreSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'primary' },
    shopName: { type: String, default: 'KGN GARMENTS' },
    tagline: { type: String, default: 'Premium Denim & Contemporary Jeans' },
    whatsappDisplay: { type: String, default: '+91 7838359013' },
    whatsappInternational: { type: String, default: '9197838359013' },
    address: { type: String, default: 'Muradi Road, Batla House, Okhla, New Delhi, Delhi 110025, India.' },
    mapsAddress: { type: String, default: 'Muradi Road, Batla House Chowk, Okhla, New Delhi, Delhi 110025, India.' },
    email: { type: String, default: 'care@kgngarments.in' },
    hours: { type: String, default: 'Mon – Sun, 10:30 AM – 9:30 PM IST' },
    announcement: { type: String, default: 'Batla House, Okhla, New Delhi • Free Delivery on orders ₹1,499+ • WhatsApp Orders Open' },
    freeDeliveryThreshold: { type: Number, default: 1499 },
    standardDeliveryCharge: { type: Number, default: 79 },
  },
  { timestamps: true }
);

export const StoreSettingsModel =
  (mongoose.models.StoreSettings as mongoose.Model<IStoreSettings>) ||
  mongoose.model<IStoreSettings>('StoreSettings', StoreSettingsSchema);
