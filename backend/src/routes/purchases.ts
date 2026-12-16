import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import {
  authenticate,
  allow,
  AuthRequest
} from '../middleware/auth';
import { makeRef } from '../utils';

const r = Router();

r.use(authenticate);

// Purchase Order Validation Schema
const body = z.object({
  supplierId: z.string(),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      productId: z.string(),
      quantity: z.coerce.number().int().positive(),
      unitCost: z.coerce.number().nonnegative()
    })
  ).min(1)
});

// Get All Purchase Orders
r.get('/', async (_q, res, next) => {
  try {
    res.json(
      await prisma.purchaseOrder.findMany({
        include: {
          supplier: true,
          items: {
            include: {
              product: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })
    );
  } catch (e) {
    next(e);
  }
});

// Create Purchase Order
r.post('/', allow('ADMIN'), async (req, res, next) => {
  try {
    const d = body.parse(req.body);

    const total = d.items.reduce(
      (s, i) => s + i.quantity * i.unitCost,
      0
    );

    const po = await prisma.purchaseOrder.create({
      data: {
        reference: makeRef('PO'),
        supplierId: d.supplierId,
        notes: d.notes,
        total,
        items: {
          create: d.items
        }
      },
      include: {
        supplier: true,
        items: true
      }
    });

    res.status(201).json(po);
  } catch (e) {
    next(e);
  }
});

// Receive Purchase Order
r.post('/:id/receive', allow('ADMIN'), async (req, res, next) => {
  try {
    const po = await prisma.$transaction(async tx => {
      const current = await tx.purchaseOrder.findUnique({
        where: {
          id: req.params.id
        },
        include: {
          items: true
        }
      });

      if (!current) {
        throw Object.assign(
          new Error('Purchase order not found'),
          { status: 404 }
        );
      }

      if (current.status !== 'DRAFT') {
        throw Object.assign(
          new Error('Only Draft purchase orders can be received'),
          { status: 409 }
        );
      }

      const claimed = await tx.purchaseOrder.updateMany({
        where: {
          id: current.id,
          status: 'DRAFT'
        },
        data: {
          status: 'RECEIVED',
          receivedAt: new Date()
        }
      });

      if (!claimed.count) {
        throw Object.assign(
          new Error('Purchase order has already been processed'),
          { status: 409 }
        );
      }

      // Update product stock
      for (const item of current.items) {
        const p = await tx.product.findUnique({
          where: {
            id: item.productId
          }
        });

        if (!p) {
          throw new Error('Purchase product no longer exists');
        }

        const after = p.stock + item.quantity;

        await tx.product.update({
          where: {
            id: p.id
          },
          data: {
            stock: after
          }
        });

        await tx.stockMovement.create({
          data: {
            productId: p.id,
            userId: (req as AuthRequest).user!.id,
            type: 'IN',
            quantity: item.quantity,
            before: p.stock,
            after,
            reason: 'Purchase order received',
            reference: current.reference
          }
        });
      }

      return tx.purchaseOrder.findUnique({
        where: {
          id: current.id
        },
        include: {
          supplier: true,
          items: true
        }
      });
    });

    res.json(po);
  } catch (e) {
    next(e);
  }
});

// Cancel Purchase Order
r.post('/:id/cancel', allow('ADMIN'), async (req, res, next) => {
  try {
    const po = await prisma.purchaseOrder.updateMany({
      where: {
        id: req.params.id,
        status: 'DRAFT'
      },
      data: {
        status: 'CANCELLED'
      }
    });

    if (!po.count) {
      return res.status(409).json({
        message: 'Only Draft purchase orders can be cancelled'
      });
    }

    res.json(
      await prisma.purchaseOrder.findUnique({
        where: {
          id: req.params.id
        },
        include: {
          supplier: true,
          items: true
        }
      })
    );
  } catch (e) {
    next(e);
  }
});

export default r;