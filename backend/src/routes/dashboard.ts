import { Router } from 'express';
import { prisma } from '../db';
import { authenticate } from '../middleware/auth';
import { decimalNumber } from '../utils';

const r = Router();

r.use(authenticate);

// Dashboard API
r.get('/', async (req, res, next) => {
  try {
    const now = new Date();

    const from = req.query.from
      ? new Date(String(req.query.from))
      : new Date(now.getFullYear(), now.getMonth(), 1);

    const to = req.query.to
      ? new Date(String(req.query.to) + 'T23:59:59.999')
      : now;

    const yearStart = new Date(now.getFullYear(), 0, 1);

    const [
      products,
      orders,
      lowStock,
      recent,
      periodOrders,
      allItems,
      yearOrders
    ] = await Promise.all([
      prisma.product.findMany({
        where: { active: true }
      }),

      prisma.customerOrder.count(),

      prisma.product.findMany({
        where: { active: true }
      }),

      prisma.customerOrder.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: { items: true }
      }),

      prisma.customerOrder.findMany({
        where: {
          createdAt: { gte: from, lte: to },
          status: { not: 'CANCELLED' }
        }
      }),

      prisma.orderItem.findMany({
        where: {
          order: { status: { not: 'CANCELLED' } }
        }
      }),

      prisma.customerOrder.findMany({
        where: {
          createdAt: { gte: yearStart, lte: now },
          status: { not: 'CANCELLED' }
        }
      })
    ]);

    const low = lowStock.filter(
      p => p.stock <= p.minStock
    );

    const inventoryUnits = products.reduce(
      (s, p) => s + p.stock,
      0
    );

    const inventoryValue = products.reduce(
      (s, p) => s + decimalNumber(p.costPrice) * p.stock,
      0
    );

    const sales = periodOrders.reduce(
      (s, o) => s + decimalNumber(o.total),
      0
    );

    const monthTotals = Array.from(
      { length: 12 },
      (_, m) => ({
        month: new Date(
          now.getFullYear(),
          m,
          1
        ).toLocaleString('en-US', {
          month: 'short'
        }),
        revenue: 0
      })
    );

    for (const o of yearOrders) {
      monthTotals[
        new Date(o.createdAt).getMonth()
      ].revenue += decimalNumber(o.total);
    }

    const counts = new Map<
      string,
      {
        name: string;
        sku: string;
        qty: number;
        revenue: number;
      }
    >();

    for (const i of allItems) {
      const v = counts.get(i.productName) || {
        name: i.productName,
        sku: i.sku,
        qty: 0,
        revenue: 0
      };

      v.qty += i.quantity;
      v.revenue += decimalNumber(i.lineTotal);

      counts.set(i.productName, v);
    }

    const top = [...counts.values()]
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    res.json({
      totalProducts: products.length,
      inventoryUnits,
      inventoryValue,
      totalOrders: orders,
      lowStockCount: low.length,
      lowStock: low.slice(0, 8),
      recentOrders: recent,

      sales: {
        from: from.toISOString(),
        to: to.toISOString(),
        orders: periodOrders.length,
        revenue: sales
      },

      monthlySales: monthTotals,
      topSelling: top
    });

  } catch (e) {
    next(e);
  }
});

export default r;