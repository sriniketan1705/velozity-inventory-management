import crypto from 'crypto';
export const makeRef=(prefix:string)=>`${prefix}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
export const decimalNumber=(v:any)=>Number(v?.toString?.() ?? v ?? 0);
