import { Request, Response } from 'express';
import { isDbConnected } from '../config/db.js';
import { ProductModel } from '../models/Product.js';
import { CategoryModel } from '../models/Category.js';
import { OrderModel } from '../models/Order.js';
import { EnquiryModel } from '../models/Enquiry.js';
import { MediaModel } from '../models/Media.js';
import { StoreSettingsModel } from '../models/StoreSettings.js';
import { ActivityLogModel } from '../models/ActivityLog.js';
import { inMemoryStore } from '../store/inMemoryStore.js';
import { loadAllProducts } from './productController.js';
import { INITIAL_CATEGORIES } from '../data/initialCategories.js';

export async function logActivity(entry: {
  action: string;
  entityType: 'product' | 'category' | 'order' | 'enquiry' | 'settings' | 'auth';
  entityId?: string;
  summary: string;
  actorEmail?: string;
}): Promise<void> {
  try {
    if (isDbConnected()) {
      await ActivityLogModel.create({
        id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        ...entry,
      });
    } else {
      inMemoryStore.addActivity(entry);
    }
  } catch {
    // Non-blocking activity log
  }
}

export async function getAnalytics(_req: Request, res: Response): Promise<void> {
  try {
    const products = await loadAllProducts(true);
    const categories = isDbConnected()
      ? await CategoryModel.find().sort({ displayOrder: 1 }).lean()
      : inMemoryStore.getAllCategories();

    const catList = categories.length ? categories : INITIAL_CATEGORIES;

    const productsByCategory = catList.map((c) => {
      const catProducts = products.filter((p) => p.category === c.key);
      return {
        key: c.key,
        label: c.label,
        count: catProducts.length,
        inStock: catProducts.filter((p) => p.stock > 0).length,
      };
    });

    const inStockCount = products.filter((p) => p.stock > 0).length;
    const outOfStockCount = products.filter((p) => p.stock <= 0).length;
    const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= 5);

    const orders = isDbConnected()
      ? await OrderModel.find().sort({ createdAt: -1 }).lean()
      : inMemoryStore.getAllOrders();

    const enquiries = isDbConnected()
      ? await EnquiryModel.find().sort({ createdAt: -1 }).lean()
      : inMemoryStore.getAllEnquiries();

    const recentActivity = isDbConnected()
      ? await ActivityLogModel.find().sort({ createdAt: -1 }).limit(15).lean()
      : inMemoryStore.getRecentActivity(15);

    res.json({
      success: true,
      analytics: {
        totalProducts: products.length,
        publishedProducts: products.filter((p) => p.published !== false).length,
        totalCategories: catList.length,
        inStockCount,
        outOfStockCount,
        lowStockCount: lowStockProducts.length,
        lowStockProducts: lowStockProducts.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          stock: p.stock,
        })),
        productsByCategory,
        totalOrders: orders.length,
        pendingOrders: orders.filter((o) => o.status === 'Processing' || o.status === 'Confirmed').length,
        completedOrders: orders.filter((o) => o.status === 'Delivered').length,
        totalEnquiries: enquiries.length,
        newEnquiries: enquiries.filter((e) => e.status === 'New').length,
        recentActivity,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getAdminProducts(_req: Request, res: Response): Promise<void> {
  try {
    const products = await loadAllProducts(true);
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export async function createProduct(req: Request, res: Response): Promise<void> {
  try {
    const {
      name,
      brand = 'KGN Denim',
      category,
      subcategory = 'Signature Denim',
      price,
      originalPrice,
      stock = 10,
      images = [],
      colors = ['Classic Blue'],
      sizes = ['28', '30', '32', '34', '36'],
      fabric = '100% Cotton Denim',
      fit = '',
      description,
      featured = false,
      bestSeller = false,
      newArrival = false,
      trending = false,
      published = true,
      deliveryDays = 3,
      specs = {},
      tags = [],
    } = req.body;

    if (!name || !category || price === undefined || !description) {
      res.status(400).json({
        success: false,
        message: 'Product name, category, price, and description are required.',
      });
      return;
    }

    const numPrice = Number(price);
    const numOrig = Number(originalPrice || numPrice);
    const numStock = Math.max(0, Number(stock));

    if (isNaN(numPrice) || numPrice < 0) {
      res.status(400).json({ success: false, message: 'Price must be a valid non-negative number.' });
      return;
    }

    const id = `kgn-${slugify(name)}-${Date.now().toString().slice(-4)}`;
    const cleanImages = Array.isArray(images) && images.length > 0 ? images : ['/images/jeans/pexels-10133274.jpg'];
    const cleanColors = Array.isArray(colors) && colors.length > 0 ? colors : ['Classic Blue'];
    const cleanSizes = Array.isArray(sizes) && sizes.length > 0 ? sizes : ['28', '30', '32', '34', '36'];
    const fitLabel = fit || category.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());

    const productPayload = {
      id,
      name: String(name).trim(),
      brand: String(brand).trim(),
      category,
      subcategory: String(subcategory).trim(),
      price: numPrice,
      originalPrice: Math.max(numPrice, numOrig),
      rating: 4.6,
      reviewCount: 0,
      stock: numStock,
      images: cleanImages,
      colors: cleanColors,
      sizes: cleanSizes,
      fabric: String(fabric).trim(),
      fit: fitLabel,
      description: String(description).trim(),
      specs: {
        Fit: fitLabel,
        Fabric: String(fabric).trim(),
        Colours: cleanColors.join(', '),
        Sizes: cleanSizes.join(', '),
        ...specs,
      },
      featured: Boolean(featured),
      bestSeller: Boolean(bestSeller),
      newArrival: Boolean(newArrival),
      trending: Boolean(trending),
      published: published !== false,
      deliveryDays: Number(deliveryDays) || 3,
      tags: Array.isArray(tags) ? tags : [...cleanColors.map((c: string) => c.toLowerCase()), fitLabel.toLowerCase()],
      createdAt: new Date().toISOString(),
    };

    const created = isDbConnected()
      ? await ProductModel.create(productPayload)
      : inMemoryStore.createProduct(productPayload);

    await logActivity({
      action: 'PRODUCT_CREATED',
      entityType: 'product',
      entityId: id,
      summary: `Added "${productPayload.name}" (₹${numPrice}, stock: ${numStock})`,
      actorEmail: req.user?.email,
    });

    res.status(201).json({ success: true, message: 'Product created successfully.', product: created });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function updateProduct(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || '');
    const updates = { ...req.body };
    delete updates.id;
    delete updates._id;

    if (updates.price !== undefined) {
      const p = Number(updates.price);
      if (isNaN(p) || p < 0) {
        res.status(400).json({ success: false, message: 'Invalid price value.' });
        return;
      }
      updates.price = p;
    }
    if (updates.originalPrice !== undefined) {
      updates.originalPrice = Math.max(0, Number(updates.originalPrice));
    }
    if (updates.stock !== undefined) {
      updates.stock = Math.max(0, Number(updates.stock));
    }

    const updated = isDbConnected()
      ? await ProductModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean()
      : inMemoryStore.updateProduct(id, updates);

    if (!updated) {
      res.status(404).json({ success: false, message: 'Product not found.' });
      return;
    }

    await logActivity({
      action: 'PRODUCT_UPDATED',
      entityType: 'product',
      entityId: id,
      summary: `Updated product "${(updated as { name?: string }).name || id}"`,
      actorEmail: req.user?.email,
    });

    res.json({ success: true, message: 'Product updated successfully.', product: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function bulkUpdatePrices(req: Request, res: Response): Promise<void> {
  try {
    const { category, mode, amount } = req.body as {
      category?: string;
      mode: 'percent' | 'flat';
      amount: number;
    };

    const num = Number(amount);
    if (isNaN(num) || num === 0) {
      res.status(400).json({ success: false, message: 'Provide a non-zero price adjustment amount.' });
      return;
    }

    const products = await loadAllProducts(true);
    const targets = category ? products.filter((p) => p.category === category) : products;

    let updatedCount = 0;
    for (const prod of targets) {
      const nextPrice =
        mode === 'percent'
          ? Math.max(99, Math.round(prod.price * (1 + num / 100)))
          : Math.max(99, Math.round(prod.price + num));
      const nextOriginal = Math.max(nextPrice, prod.originalPrice);

      if (isDbConnected()) {
        await ProductModel.findOneAndUpdate(
          { id: prod.id },
          { $set: { price: nextPrice, originalPrice: nextOriginal } }
        );
      } else {
        inMemoryStore.updateProduct(prod.id, { price: nextPrice, originalPrice: nextOriginal });
      }
      updatedCount++;
    }

    await logActivity({
      action: 'BULK_PRICE_UPDATE',
      entityType: 'product',
      summary: `Adjusted prices by ${num}${mode === 'percent' ? '%' : ' INR'} for ${updatedCount} products`,
      actorEmail: req.user?.email,
    });

    res.json({ success: true, message: `Updated prices for ${updatedCount} products.`, updatedCount });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function deleteProduct(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || '');
    const deleted = isDbConnected()
      ? await ProductModel.findOneAndDelete({ id })
      : inMemoryStore.deleteProduct(id);

    if (!deleted) {
      res.status(404).json({ success: false, message: 'Product not found.' });
      return;
    }

    await logActivity({
      action: 'PRODUCT_DELETED',
      entityType: 'product',
      entityId: id,
      summary: `Deleted product ${id}`,
      actorEmail: req.user?.email,
    });

    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function updateCategory(req: Request, res: Response): Promise<void> {
  try {
    const key = String(req.params.key || '');
    const { label, description, bannerImage, cardImage } = req.body;
    const updates: Record<string, string> = {};
    if (label) updates.label = String(label).trim();
    if (description) updates.description = String(description).trim();
    if (bannerImage) updates.bannerImage = String(bannerImage).trim();
    if (cardImage) updates.cardImage = String(cardImage).trim();

    const updated = isDbConnected()
      ? await CategoryModel.findOneAndUpdate({ key }, { $set: updates }, { new: true }).lean()
      : inMemoryStore.updateCategory(key, updates);

    if (!updated) {
      res.status(404).json({ success: false, message: 'Category not found.' });
      return;
    }

    await logActivity({
      action: 'CATEGORY_UPDATED',
      entityType: 'category',
      entityId: key,
      summary: `Updated category "${key}"`,
      actorEmail: req.user?.email,
    });

    res.json({ success: true, message: 'Category updated successfully.', category: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getAllOrders(_req: Request, res: Response): Promise<void> {
  try {
    const orders = isDbConnected()
      ? await OrderModel.find().sort({ createdAt: -1 }).lean()
      : inMemoryStore.getAllOrders();
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function adminUpdateOrderStatus(req: Request, res: Response): Promise<void> {
  try {
    const orderId = String(req.params.orderId || '');
    const { status } = req.body;
    const allowed = ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid order status.' });
      return;
    }

    if (isDbConnected()) {
      const order = await OrderModel.findOne({ orderId });
      if (!order) {
        res.status(404).json({ success: false, message: 'Order not found.' });
        return;
      }
      if (status === 'Cancelled' && order.status !== 'Cancelled') {
        for (const item of order.items) {
          await ProductModel.findOneAndUpdate({ id: item.productId }, { $inc: { stock: item.quantity } });
        }
      }
      order.status = status;
      await order.save();
      await logActivity({
        action: 'ORDER_STATUS_UPDATED',
        entityType: 'order',
        entityId: orderId,
        summary: `Order ${orderId} marked as ${status}`,
        actorEmail: req.user?.email,
      });
      res.json({ success: true, message: 'Order status updated.', order });
    } else {
      const existing = inMemoryStore.getOrderByOrderId(orderId);
      if (!existing) {
        res.status(404).json({ success: false, message: 'Order not found.' });
        return;
      }
      if (status === 'Cancelled' && existing.status !== 'Cancelled') {
        for (const item of existing.items) {
          inMemoryStore.updateProductStock(item.productId, item.quantity);
        }
      }
      const updated = inMemoryStore.updateOrderStatus(orderId, status);
      await logActivity({
        action: 'ORDER_STATUS_UPDATED',
        entityType: 'order',
        entityId: orderId,
        summary: `Order ${orderId} marked as ${status}`,
        actorEmail: req.user?.email,
      });
      res.json({ success: true, message: 'Order status updated.', order: updated });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getEnquiries(_req: Request, res: Response): Promise<void> {
  try {
    const enquiries = isDbConnected()
      ? await EnquiryModel.find().sort({ createdAt: -1 }).lean()
      : inMemoryStore.getAllEnquiries();
    res.json({ success: true, enquiries });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function updateEnquiryStatus(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || '');
    const { status, notes } = req.body;
    const updates: Record<string, string> = {};
    if (status && ['New', 'Contacted', 'Resolved'].includes(status)) updates.status = status;
    if (notes !== undefined) updates.notes = String(notes);

    const updated = isDbConnected()
      ? await EnquiryModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean()
      : inMemoryStore.updateEnquiry(id, updates);

    if (!updated) {
      res.status(404).json({ success: false, message: 'Enquiry not found.' });
      return;
    }

    await logActivity({
      action: 'ENQUIRY_UPDATED',
      entityType: 'enquiry',
      entityId: id,
      summary: `Enquiry ${id} updated (${updates.status || 'notes'})`,
      actorEmail: req.user?.email,
    });

    res.json({ success: true, message: 'Enquiry updated.', enquiry: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function uploadMedia(req: Request, res: Response): Promise<void> {
  try {
    const { filename = 'upload.jpg', dataUrl } = req.body as { filename?: string; dataUrl?: string };
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ success: false, message: 'Image data is required.' });
      return;
    }

    const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
    if (!match) {
      res.status(400).json({
        success: false,
        message: 'Only JPEG, PNG, and WebP images are allowed.',
      });
      return;
    }

    const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');

    // Keep uploaded images under 2.5 MB for serverless & MongoDB BSON safety
    if (buffer.length > 2.5 * 1024 * 1024) {
      res.status(400).json({
        success: false,
        message: 'Image exceeds 2.5 MB limit after compression. Please choose a smaller image.',
      });
      return;
    }

    const id = `med_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const cleanName = filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);

    if (isDbConnected()) {
      await MediaModel.create({
        id,
        filename: cleanName,
        mimeType,
        data: buffer,
        size: buffer.length,
      });
    } else {
      inMemoryStore.saveMedia({
        id,
        filename: cleanName,
        mimeType,
        data: buffer,
        size: buffer.length,
      });
    }

    const url = `/api/media/${id}`;
    res.status(201).json({ success: true, id, url, size: buffer.length });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function serveMedia(req: Request, res: Response): Promise<void> {
  try {
    const id = String(req.params.id || '');
    const item = isDbConnected()
      ? await MediaModel.findOne({ id }).lean()
      : inMemoryStore.getMedia(id);

    if (!item) {
      res.status(404).send('Image not found');
      return;
    }

    res.setHeader('Content-Type', item.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    const raw = item.data as unknown as { buffer?: Buffer } | Buffer;
    const buf = Buffer.isBuffer(raw) ? raw : Buffer.from((raw as { buffer: ArrayBuffer }).buffer || (raw as unknown as Uint8Array));
    res.send(buf);
  } catch (error) {
    res.status(500).send((error as Error).message);
  }
}

export async function updateStoreSettings(req: Request, res: Response): Promise<void> {
  try {
    const allowedFields = [
      'shopName',
      'tagline',
      'whatsappDisplay',
      'whatsappInternational',
      'address',
      'mapsAddress',
      'email',
      'hours',
      'announcement',
      'freeDeliveryThreshold',
      'standardDeliveryCharge',
    ];

    const updates: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updated = isDbConnected()
      ? await StoreSettingsModel.findOneAndUpdate(
          { key: 'primary' },
          { $set: updates },
          { new: true, upsert: true }
        ).lean()
      : inMemoryStore.updateSettings(updates);

    await logActivity({
      action: 'SETTINGS_UPDATED',
      entityType: 'settings',
      summary: 'Updated store configuration & contact details',
      actorEmail: req.user?.email,
    });

    res.json({ success: true, message: 'Store settings updated.', settings: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}
