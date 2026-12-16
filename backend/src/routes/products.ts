
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import {
  authenticate,
  allow,
  AuthRequest
} from '../middleware/auth';

const r = Router();

r.use(authenticate);

// Product Validation Schema
const schema = z.object({
  name: z.string().min(2),
  description: z.string().optional().nullable(),
  sku: z.string().min(2).transform(v => v.toUpperCase()),
  category: z.string().min(2),
  costPrice: z.coerce.number().nonnegative(),
  sellingPrice: z.coerce.number().nonnegative(),
  stock: z.coerce.number().int().min(0).default(0),
  minStock: z.coerce.number().int().min(0).default(5)
});

// Get All Products with Search and Filter
r.get('/', async (req, res, next) => {
  try {
    const q = String(req.query.q || '');

    const active =
      req.query.active === 'all'
        ? undefined
        : req.query.active === 'false'
          ? false
          : true;

    const rows = await prisma.product.findMany({
      where: {
        ...(active === undefined ? {} : { active }),

        ...(q
          ? {
              OR: [
                {
                  name: {
                    contains: q,
                    mode: 'insensitive'
                  }
                },
                {
                  sku: {
                    contains: q,
                    mode: 'insensitive'
                  }
                },
                {
                  category: {
                    contains: q,
                    mode: 'insensitive'
                  }
                }
              ]
            }
          : {})
      },
      orderBy: {
        updatedAt: 'desc'
      },
      take: 200
    });

    res.json(rows);
  } catch (e) {
    next(e);
  }
});

// Add New Product
r.post('/', allow('ADMIN'), async (req, res, next) => {
  try {
    const data = schema.parse(req.body);

    const p = await prisma.product.create({
      data
    });

    if (data.stock > 0) {
      await prisma.stockMovement.create({
        data: {
          productId: p.id,
          userId: (req as AuthRequest).user!.id,
          type: 'IN',
          quantity: data.stock,
          before: 0,
          after: data.stock,
          reason: 'Opening stock'
        }
      });
    }

    res.status(201).json(p);
  } catch (e) {
    next(e);
  }
});

// Update Product
r.patch('/:id', allow('ADMIN'), async (req, res, next) => {
  try {
    const data = schema.partial().omit({
      stock: true
    }).parse(req.body);

    const p = await prisma.product.update({
      where: {
        id: String(req.params.id)
      },
      data
    });

    res.json(p);
  } catch (e) {
    next(e);
  }
});

// Deactivate Product
r.delete('/:id', allow('ADMIN'), async (req, res, next) => {
  try {
    const p = await prisma.product.update({
      where: {
        id: String(req.params.id)
      },
      data: {
        active: false
      }
    });

    res.json({
      message: 'Product deactivated',
      product: p
    });
  } catch (e) {
    next(e);
  }
});

export default r;
