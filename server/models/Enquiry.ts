import mongoose, { Schema, Document } from 'mongoose';

export interface IEnquiry extends Document {
  id: string;
  name: string;
  phone: string;
  email?: string;
  productId?: string;
  productName?: string;
  category?: string;
  color?: string;
  size?: string;
  message: string;
  channel: 'whatsapp' | 'contact_form';
  status: 'New' | 'Contacted' | 'Resolved';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    productId: { type: String },
    productName: { type: String },
    category: { type: String },
    color: { type: String },
    size: { type: String },
    message: { type: String, required: true },
    channel: { type: String, enum: ['whatsapp', 'contact_form'], default: 'contact_form' },
    status: { type: String, enum: ['New', 'Contacted', 'Resolved'], default: 'New' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const EnquiryModel =
  (mongoose.models.Enquiry as mongoose.Model<IEnquiry>) ||
  mongoose.model<IEnquiry>('Enquiry', EnquirySchema);
