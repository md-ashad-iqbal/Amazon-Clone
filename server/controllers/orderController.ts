import { Request, Response } from 'express';
import { isDbConnected } from '../config/db.js';
import { OrderModel } from '../models/Order.js';
import { ProductModel } from '../models/Product.js';
import { StoreSettingsModel } from '../models/StoreSettings.js';
import { inMemoryStore, StoreOrder } from '../store/inMemoryStore.js';
import { logActivity } from './adminController.js';

export async function createOrder(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized. Please log in.' });
      return;
    }

    const { items, shippingAddress, paymentMethod = 'COD' } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
      return;
    }

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.street || !shippingAddress.city || !shippingAddress.postalCode) {
      res.status(400).json({ success: false, message: 'Incomplete shipping address provided.' });
      return;
    }

    let freeThreshold = 1499;
    let flatDelivery = 79;
    if (isDbConnected()) {
      const s = await StoreSettingsModel.findOne({ key: 'primary' }).lean();
      if (s) {
        freeThreshold = s.freeDeliveryThreshold ?? 1499;
        flatDelivery = s.standardDeliveryCharge ?? 79;
      }
    } else {
      const s = inMemoryStore.getSettings();
      freeThreshold = s.freeDeliveryThreshold;
      flatDelivery = s.standardDeliveryCharge;
    }

    let verifiedSubtotal = 0;
    let verifiedSavings = 0;
    let maxDeliveryDays = 2;
    const verifiedItems = [];

    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity < 1) {
        res.status(400).json({ success: false, message: 'Invalid item data in cart.' });
        return;
      }

      const product = isDbConnected()
        ? await ProductModel.findOne({ id: item.productId })
        : inMemoryStore.getProductById(item.productId);

      if (!product || product.published === false) {
        res.status(400).json({ success: false, message: `Product not available: ${item.productId}` });
        return;
      }

      if (product.stock < item.quantity) {
        res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}`,
        });
        return;
      }

      const itemTotal = product.price * item.quantity;
      const itemSavings = Math.max(0, product.originalPrice - product.price) * item.quantity;

      verifiedSubtotal += itemTotal;
      verifiedSavings += itemSavings;
      maxDeliveryDays = Math.max(maxDeliveryDays, product.deliveryDays || 3);

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        originalPrice: product.originalPrice,
        quantity: item.quantity,
        selectedSize: item.selectedSize || '32',
        selectedColor: item.selectedColor || product.colors?.[0] || 'Classic Blue',
        image: product.images[0] || '',
      });
    }

    const chosenMethod = paymentMethod === 'STORE_PICKUP' ? 'STORE_PICKUP' : 'COD';
    const deliveryCharge =
      chosenMethod === 'STORE_PICKUP' || verifiedSubtotal >= freeThreshold ? 0 : flatDelivery;
    const total = verifiedSubtotal + deliveryCharge;

    const deliveryDateObj = new Date(Date.now() + maxDeliveryDays * 86400000);
    const estimatedDeliveryDate = deliveryDateObj.toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    const orderId = `KGN-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;

    for (const item of verifiedItems) {
      if (isDbConnected()) {
        await ProductModel.findOneAndUpdate({ id: item.productId }, { $inc: { stock: -item.quantity } });
      } else {
        inMemoryStore.updateProductStock(item.productId, -item.quantity);
      }
    }

    const orderPayload = {
      orderId,
      userId,
      customerName: req.user?.name || shippingAddress.fullName,
      customerEmail: req.user?.email || '',
      items: verifiedItems,
      shippingAddress: {
        fullName: shippingAddress.fullName,
        phone: shippingAddress.phone || '',
        street: shippingAddress.street,
        city: shippingAddress.city,
        state: shippingAddress.state || '',
        postalCode: shippingAddress.postalCode,
      },
      paymentMethod: chosenMethod as 'COD' | 'STORE_PICKUP',
      paymentStatus: 'Pending' as const,
      subtotal: verifiedSubtotal,
      deliveryCharge,
      savings: verifiedSavings,
      total,
      status: 'Processing' as const,
      estimatedDeliveryDate,
    };

    const order = isDbConnected()
      ? await OrderModel.create(orderPayload)
      : inMemoryStore.createOrder(orderPayload);

    await logActivity({
      action: 'ORDER_PLACED',
      entityType: 'order',
      entityId: orderId,
      summary: `New ${chosenMethod} order ${orderId} for ₹${total} by ${shippingAddress.fullName}`,
      actorEmail: req.user?.email,
    });

    res.status(201).json({
      success: true,
      message: 'Order request placed successfully. Pay on delivery or store pickup.',
      order,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getMyOrders(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized.' });
      return;
    }

    if (isDbConnected()) {
      const orders = await OrderModel.find({ userId }).sort({ createdAt: -1 }).lean();
      res.json({ success: true, orders });
    } else {
      const orders = inMemoryStore.getOrdersByUserId(userId);
      res.json({ success: true, orders });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function getOrderById(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const orderId = String(req.params.orderId || '');

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized.' });
      return;
    }

    const order = isDbConnected()
      ? ((await OrderModel.findOne({ orderId }).lean()) as unknown as (StoreOrder & { _id?: unknown }) | null)
      : inMemoryStore.getOrderByOrderId(orderId) || null;

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }

    if (order.userId !== userId && req.user?.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Access denied. You cannot view this order.' });
      return;
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}

export async function cancelOrder(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const orderId = String(req.params.orderId || '');

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized.' });
      return;
    }

    const order = isDbConnected()
      ? ((await OrderModel.findOne({ orderId })) as (StoreOrder & { _id?: unknown; save?: () => Promise<unknown> }) | null)
      : ((inMemoryStore.getOrderByOrderId(orderId) as (StoreOrder & { _id?: unknown; save?: () => Promise<unknown> })) || null);

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }

    if (order.userId !== userId && req.user?.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Access denied.' });
      return;
    }

    if (order.status !== 'Processing' && order.status !== 'Confirmed') {
      res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because it is already "${order.status}".`,
      });
      return;
    }

    for (const item of order.items) {
      if (isDbConnected()) {
        await ProductModel.findOneAndUpdate({ id: item.productId }, { $inc: { stock: item.quantity } });
      } else {
        inMemoryStore.updateProductStock(item.productId, item.quantity);
      }
    }

    if (isDbConnected() && order.save) {
      order.status = 'Cancelled';
      await order.save();
    } else {
      inMemoryStore.updateOrderStatus(orderId, 'Cancelled');
    }

    await logActivity({
      action: 'ORDER_CANCELLED',
      entityType: 'order',
      entityId: orderId,
      summary: `Order ${orderId} cancelled and stock restored`,
      actorEmail: req.user?.email,
    });

    res.json({
      success: true,
      message: 'Order cancelled successfully. Stock has been restored.',
      order: { ...order, status: 'Cancelled' },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
}
