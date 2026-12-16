
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import {
  authenticate,
  allow
} from '../middleware/auth';

const r = Router();

r.use(authenticate);

// Supplier Validation Schema
const s = z.object({
  name: z.string().min(2),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional()
});

// Get All Suppliers
r.get('/', async (_q, res, next) => {
  try {
    res.json(
      await prisma.supplier.findMany({
        include: {
          _count: {
            select: {
              purchases: true
            }
          }
        },
        orderBy: {
          name: 'asc'
        }
      })
    );
  } catch (e) {
    next(e);
  }
});

// Add Supplier
r.post('/', allow('ADMIN'), async (req, res, next) => {
  try {
    res.status(201).json(
      await prisma.supplier.create({
        data: s.parse(req.body)
      })
    );
  } catch (e) {
    next(e);
  }
});

// Update Supplier
r.patch('/:id', allow('ADMIN'), async (req, res, next) => {
  try {
    res.json(
      await prisma.supplier.update({
        where: {
          id: String(req.params.id)
        },
        data: s.partial().parse(req.body)
      })
    );
  } catch (e) {
    next(e);
  }
});

// Delete Supplier
r.delete('/:id', allow('ADMIN'), async (req, res, next) => {
  try {
    const id = String(req.params.id);

    const count = await prisma.purchaseOrder.count({
      where: {
        supplierId: id
      }
    });

    if (count) {
      return res.status(409).json({
        message: 'Supplier has purchase history and cannot be deleted'
      });
    }

    await prisma.supplier.delete({
      where: {
        id
      }
    });

    res.json({
      message: 'Supplier deleted'
    });
  } catch (e) {
    next(e);
  }
});

export default r;
