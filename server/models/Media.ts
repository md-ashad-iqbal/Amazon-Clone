import mongoose, { Schema, Document } from 'mongoose';

export interface IMedia extends Document {
  id: string;
  filename: string;
  mimeType: string;
  data: Buffer;
  size: number;
  createdAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    id: { type: String, required: true, unique: true, index: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    data: { type: Buffer, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);

export const MediaModel =
  (mongoose.models.Media as mongoose.Model<IMedia>) ||
  mongoose.model<IMedia>('Media', MediaSchema);
