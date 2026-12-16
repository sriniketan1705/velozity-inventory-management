
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { authenticate } from '../middleware/auth';

const r = Router();
r.use(authenticate);

r.post('/ask', async (req, res, next) => {
  try {
    const { question } = z.object({
      question: z.string().min(3).max(1000)
    }).parse(req.body);

    const [products, orders, items, suppliers] = await Promise.all([
      prisma.product.findMany({
        where: { active: true },
        orderBy: { stock: 'asc' }
      }),
      prisma.customerOrder.findMany({
        where: { status: { not: 'CANCELLED' } },
        take: 100,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.orderItem.findMany({
        where: { order: { status: { not: 'CANCELLED' } } }
      }),
      prisma.supplier.count()
    ]);

    const lowStock = products
      .filter(p => p.stock <= p.minStock)
      .map(p => ({
        name: p.name,
        sku: p.sku,
        stock: p.stock,
        minimumStock: p.minStock
      }));

    const sales = new Map<string, number>();
    items.forEach(item => {
      sales.set(
        item.productName,
        (sales.get(item.productName) || 0) + item.quantity
      );
    });

    const context = {
      activeProducts: products.length,
      inventoryUnits: products.reduce((sum, p) => sum + p.stock, 0),
      lowStock,
      supplierCount: suppliers,
      recentOrders: orders.length,
      topSelling: [...sales.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5),
      salesHistoryAvailable: items.length > 0
    };

    const key = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    if (!key) {
      return res.status(503).json({
        error: 'Gemini API key is missing. Check backend .env file.'
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: 'You are an inventory management assistant. Answer the user using only the supplied business data. Do not invent stock, sales, supplier or order information. If data is unavailable, clearly say so. Give concise, useful recommendations. You cannot modify database records.'
            }]
          },
          contents: [{
            role: 'user',
            parts: [{
              text: `Business data:\n${JSON.stringify(context)}\n\nUser question: ${question}`
            }]
          }]
        }),
        signal: AbortSignal.timeout(30000)
      }
    );

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('Gemini API error:', response.status, errorBody);
      return res.status(502).json({
        error: 'Gemini API request failed',
        providerStatus: response.status
      });
    }

    const data: any = await response.json();
    const answer = data.candidates?.[0]?.content?.parts
      ?.map((part: any) => part.text || '')
      .join('')
      .trim();

    if (!answer) {
      return res.status(502).json({
        error: 'Gemini returned an empty response'
      });
    }

    return res.json({
      answer,
      source: 'gemini',
      context
    });

  } catch (error) {
    next(error);
  }
});

export default r;
