import { Request,Response,NextFunction } from 'express';
import { ZodError } from 'zod';
export function notFound(_req:Request,res:Response){res.status(404).json({message:'Route not found'});}
export function errorHandler(err:any,_req:Request,res:Response,_next:NextFunction){
  console.error(err); if(err instanceof ZodError) return res.status(400).json({message:'Validation failed',errors:err.flatten()});
  if(err?.code==='P2002') return res.status(409).json({message:'A record with this unique value already exists'});
  if(err?.code==='P2025') return res.status(404).json({message:'Record not found'});
  return res.status(err.status||500).json({message:err.message||'Internal server error'});
}
