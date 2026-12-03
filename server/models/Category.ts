import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  key: string;
  label: string;
  description: string;
  bannerImage: string;
  cardImage: string;
  displayOrder: number;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    key: { type: String, required: true, unique: true, index: true },
    label: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    bannerImage: { type: String, required: true },
    cardImage: { type: String, required: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const CategoryModel =
  (mongoose.models.Category as mongoose.Model<ICategory>) ||
  mongoose.model<ICategory>('Category', CategorySchema);
