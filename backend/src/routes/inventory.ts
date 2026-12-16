import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import {
  authenticate,
  AuthRequest
} from '../middleware/auth';

const r = Router();

r.use(authenticate);

// Get Stock Movement History
r.get('/movements', async (req, res, next) => {
  try {
    const rows = await prisma.stockMovement.findMany({
      include: {
        product: {
          select: {
            name: true,
            sku: true
          }
        },
        user: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 250
    });

    res.json(rows);
  } catch (e) {
    next(e);
  }
});

// Get Low Stock Products
r.get('/low-stock', async (_req, res, next) => {
  try {
    res.json(
      await prisma.product.findMany({
        where: {
          active: true,
          stock: { lte: 0 }
        },
        orderBy: {
          stock: 'asc'
        }
      }).then(async zero => {
        const all = await prisma.product.findMany({
          where: {
            active: true
          },
          orderBy: {
            stock: 'asc'
          }
        });

        return all.filter(
          p => p.stock <= p.minStock
        );
      })
    );
  } catch (e) {
    next(e);
  }
});

// Create Stock Movement
r.post('/movements', async (req, res, next) => {
  try {
    const d = z.object({
      productId: z.string(),
      type: z.enum(['IN', 'OUT', 'ADJUSTMENT']),
      quantity: z.coerce.number().int().positive(),
      reason: z.string().min(3)
    }).parse(req.body);

    const result = await prisma.$transaction(async tx => {
      const p = await tx.product.findUnique({
        where: {
          id: d.productId
        }
      });

      if (!p || !p.active) {
        throw Object.assign(
          new Error('Active product not found'),
          { status: 404 }
        );
      }

      const before = p.stock;
      let after: number;

      if (d.type === 'IN') {
        await tx.product.update({
          where: { id: p.id },
          data: {
            stock: {
              increment: d.quantity
            }
          }
        });

        after = before + d.quantity;

      } else if (d.type === 'OUT') {
        const changed = await tx.product.updateMany({
          where: {
            id: p.id,
            stock: {
              gte: d.quantity
            }
          },
          data: {
            stock: {
              decrement: d.quantity
            }
          }
        });

        if (!changed.count) {
          throw Object.assign(
            new Error('Insufficient stock. Available: ' + before),
            { status: 409 }
          );
        }

        after = before - d.quantity;

      } else {
        after = d.quantity;

        await tx.product.update({
          where: { id: p.id },
          data: {
            stock: after
          }
        });
      }

      return tx.stockMovement.create({
        data: {
          productId: p.id,
          userId: (req as AuthRequest).user!.id,
          type: d.type,
          quantity: d.quantity,
          before,
          after,
          reason: d.reason
        }
      });
    });

    res.status(201).json(result);

  } catch (e) {
    next(e);
  }
});

export default r;