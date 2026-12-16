import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import {
  authenticate,
  AuthRequest
} from '../middleware/auth';
import { makeRef } from '../utils';

const r = Router();

r.use(authenticate);

// Customer Order Validation
const createSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email().optional().or(z.literal('')),
  items: z.array(
    z.object({
      productId: z.string(),
      quantity: z.coerce.number().int().positive()
    })
  ).min(1)
});

// Get All Customer Orders
r.get('/', async (req, res, next) => {
  try {
    const rows = await prisma.customerOrder.findMany({
      include: {
        items: true,
        history: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 200
    });

    res.json(rows);
  } catch (e) {
    next(e);
  }
});

// Get Order By ID
r.get('/:id', async (req, res, next) => {
  try {
    const o = await prisma.customerOrder.findUnique({
      where: {
        id: req.params.id
      },
      include: {
        items: true,
        history: true
      }
    });

    if (!o) {
      return res.status(404).json({
        message: 'Order not found'
      });
    }

    res.json(o);
  } catch (e) {
    next(e);
  }
});

// Create Customer Order
r.post('/', async (req, res, next) => {
  try {
    const key = String(
      req.header('Idempotency-Key') ||
      req.body.idempotencyKey ||
      ''
    );

    if (key) {
      const prior = await prisma.customerOrder.findUnique({
        where: {
          idempotencyKey: key
        },
        include: {
          items: true
        }
      });

      if (prior) {
        return res.status(200).json(prior);
      }
    }

    const d = createSchema.parse(req.body);

    const order = await prisma.$transaction(async tx => {
      const items: any[] = [];
      let total = 0;

      for (const line of d.items) {
        const p = await tx.product.findUnique({
          where: {
            id: line.productId
          }
        });

        if (!p || !p.active) {
          throw Object.assign(
            new Error('One or more products are unavailable'),
            { status: 409 }
          );
        }

        const updated = await tx.product.updateMany({
          where: {
            id: p.id,
            active: true,
            stock: {
              gte: line.quantity
            }
          },
          data: {
            stock: {
              decrement: line.quantity
            }
          }
        });

        if (!updated.count) {
          throw Object.assign(
            new Error(`Insufficient stock for ${p.name}`),
            { status: 409 }
          );
        }

        const lineTotal =
          Number(p.sellingPrice) * line.quantity;

        total += lineTotal;

        items.push({
          productId: p.id,
          productName: p.name,
          sku: p.sku,
          quantity: line.quantity,
          unitPrice: p.sellingPrice,
          lineTotal
        });

        await tx.stockMovement.create({
          data: {
            productId: p.id,
            userId: (req as AuthRequest).user!.id,
            type: 'OUT',
            quantity: line.quantity,
            before: p.stock,
            after: p.stock - line.quantity,
            reason: 'Customer order created'
          }
        });
      }

      const o = await tx.customerOrder.create({
        data: {
          orderNumber: makeRef('ORD'),
          ...(key ? { idempotencyKey: key } : {}),
          customerName: d.customerName,
          customerEmail: d.customerEmail || null,
          subtotal: total,
          total,
          createdById: (req as AuthRequest).user!.id,

          items: {
            create: items
          },

          history: {
            create: {
              to: 'PENDING',
              note: 'Order created'
            }
          }
        },
        include: {
          items: true,
          history: true
        }
      });

      return o;
    });

    res.status(201).json(order);

  } catch (e: any) {
    if (
      e.code === 'P2002' &&
      req.header('Idempotency-Key')
    ) {
      const old = await prisma.customerOrder.findUnique({
        where: {
          idempotencyKey: req.header('Idempotency-Key')!
        },
        include: {
          items: true
        }
      });

      if (old) {
        return res.json(old);
      }
    }

    next(e);
  }
});

// Update Customer Order Status
r.post('/:id/status', async (req, res, next) => {
  try {
    const { status, note } = z.object({
      status: z.enum([
        'PENDING',
        'CONFIRMED',
        'FULFILLED',
        'CANCELLED'
      ]),
      note: z.string().optional()
    }).parse(req.body);

    const result = await prisma.$transaction(async tx => {
      const o = await tx.customerOrder.findUnique({
        where: {
          id: req.params.id
        },
        include: {
          items: true
        }
      });

      if (!o) {
        throw Object.assign(
          new Error('Order not found'),
          { status: 404 }
        );
      }

      if (o.status === status) {
        throw Object.assign(
          new Error('Order already has this status'),
          { status: 409 }
        );
      }

      if (
        o.status === 'CANCELLED' ||
        o.status === 'FULFILLED'
      ) {
        throw Object.assign(
          new Error('This order can no longer be changed'),
          { status: 409 }
        );
      }

      if (
        status === 'CONFIRMED' &&
        o.status !== 'PENDING'
      ) {
        throw Object.assign(
          new Error('Only Pending orders can be confirmed'),
          { status: 409 }
        );
      }

      if (
        status === 'FULFILLED' &&
        o.status !== 'CONFIRMED'
      ) {
        throw Object.assign(
          new Error('Confirm the order before fulfilling it'),
          { status: 409 }
        );
      }

      const changed = await tx.customerOrder.updateMany({
        where: {
          id: o.id,
          status: o.status
        },
        data: {
          status
        }
      });

      if (!changed.count) {
        throw Object.assign(
          new Error(
            'Order status was changed by another request. Refresh and try again.'
          ),
          { status: 409 }
        );
      }

      // Restore stock when order is cancelled
      if (status === 'CANCELLED') {
        for (const item of o.items) {
          if (item.productId) {
            const p = await tx.product.findUnique({
              where: {
                id: item.productId
              }
            });

            if (p) {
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
                  reason: 'Order cancellation restoration',
                  reference: o.orderNumber
                }
              });
            }
          }
        }
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: o.id,
          from: o.status,
          to: status,
          note
        }
      });

      return tx.customerOrder.findUnique({
        where: {
          id: o.id
        },
        include: {
          items: true,
          history: true
        }
      });
    });

    res.json(result);

  } catch (e) {
    next(e);
  }
});

export default r;