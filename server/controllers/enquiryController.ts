import { Request, Response } from 'express';
import { isDbConnected } from '../config/db.js';
import { EnquiryModel } from '../models/Enquiry.js';
import { inMemoryStore } from '../store/inMemoryStore.js';
import { logActivity } from './adminController.js';

export async function createEnquiry(req: Request, res: Response): Promise<void> {
  try {
    const {
      name = 'WhatsApp Visitor',
      phone = 'Via WhatsApp',
      email,
      productId,
      productName,
      category,
      color,
      size,
      message,
      channel = 'contact_form',
    } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ success: false, message: 'Enquiry message is required.' });
      return;
    }

    const cleanChannel = channel === 'whatsapp' ? 'whatsapp' : 'contact_form';
    if (cleanChannel === 'contact_form' && (!String(name).trim() || !String(phone).trim())) {
      res.status(400).json({ success: false, message: 'Please provide your name and phone number.' });
      return;
    }

    const id = `enq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const payload = {
      id,
      name: String(name).trim().slice(0, 80),
      phone: String(phone).trim().slice(0, 30),
      email: email ? String(email).trim().slice(0, 120) : undefined,
      productId: productId ? String(productId) : undefined,
      productName: productName ? String(productName) : undefined,
      category: category ? String(category) : undefined,
      color: color ? String(color) : undefined,
      size: size ? String(size) : undefined,
      message: message.trim().slice(0, 1000),
      channel: cleanChannel as 'whatsapp' | 'contact_form',
      status: 'New' as const,
    };

    const enquiry = isDbConnected()
      ? await EnquiryModel.create(payload)
      : inMemoryStore.createEnquiry(payload);

    await logActivity({
      action: 'ENQUIRY_RECEIVED',
      entityType: 'enquiry',
      entityId: id,
      summary: `New ${cleanChannel === 'whatsapp' ? 'WhatsApp' : 'Contact'} enquiry from ${payload.name}`,
    });

    res.status(201).json({ success: true, message: 'Enquiry submitted successfully.', enquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}
