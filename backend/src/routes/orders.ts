import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Get all orders (staff only)
router.get('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: {
            customizations: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Get single order
router.get('/:id', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        items: {
          include: {
            customizations: true
          }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// Create order (public for customer QR, authenticated for cashier)
router.post('/', async (req, res) => {
  try {
    const { items, source, tableNumber } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order items are required' });
    }

    if (!source) {
      return res.status(400).json({ error: 'Order source is required' });
    }

    // Calculate total price
    let totalPrice = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      });

      if (!product) {
        return res.status(400).json({ error: `Product ${item.productId} not found` });
      }

      let itemPrice = product.price * item.quantity;

      // Add customization prices
      if (item.customizations && Array.isArray(item.customizations)) {
        item.customizations.forEach((custom: any) => {
          itemPrice += (custom.price || 0) * item.quantity;
        });
      }

      totalPrice += itemPrice;

      orderItemsData.push({
        productId: item.productId,
        name: item.name || product.name,
        quantity: item.quantity,
        price: itemPrice / item.quantity, // Price per unit
        customizations: {
          create: item.customizations?.map((custom: any) => ({
            type: custom.type,
            choice: custom.choice,
            price: custom.price || 0
          })) || []
        }
      });
    }

    const order = await prisma.order.create({
      data: {
        source: source.toUpperCase(),
        tableNumber,
        totalPrice,
        status: 'PENDING',
        items: {
          create: orderItemsData
        }
      },
      include: {
        items: {
          include: {
            customizations: true
          }
        }
      }
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Update order status (staff only)
router.patch('/:id/status', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const validStatuses = ['PENDING', 'PREPARING', 'READY', 'COMPLETED'];
    if (!validStatuses.includes(status.toUpperCase())) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status: status.toUpperCase() },
      include: {
        items: {
          include: {
            customizations: true
          }
        }
      }
    });

    res.json(order);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

export default router;

