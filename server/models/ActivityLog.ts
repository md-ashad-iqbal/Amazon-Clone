import mongoose, { Schema, Document } from 'mongoose';

export interface IActivityLog extends Document {
  id: string;
  action: string;
  entityType: 'product' | 'category' | 'order' | 'enquiry' | 'settings' | 'auth';
  entityId?: string;
  summary: string;
  actorEmail?: string;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    id: { type: String, required: true, unique: true },
    action: { type: String, required: true },
    entityType: {
      type: String,
      enum: ['product', 'category', 'order', 'enquiry', 'settings', 'auth'],
      required: true,
    },
    entityId: { type: String },
    summary: { type: String, required: true },
    actorEmail: { type: String },
  },
  { timestamps: true }
);

export const ActivityLogModel =
  (mongoose.models.ActivityLog as mongoose.Model<IActivityLog>) ||
  mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);
