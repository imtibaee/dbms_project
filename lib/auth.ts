import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { prisma } from './prisma';
const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'development-secret-change-this-before-deploying-12345');
export async function createSession(userId:number){const token=await new SignJWT({userId}).setProtectedHeader({alg:'HS256'}).setIssuedAt().setExpirationTime('7d').sign(secret);(await cookies()).set('event_session',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:60*60*24*7});}
export async function currentUser(){try{const token=(await cookies()).get('event_session')?.value;if(!token)return null;const {payload}=await jwtVerify(token,secret);return await prisma.user.findUnique({where:{id:Number(payload.userId)},select:{id:true,name:true,email:true,role:true}});}catch{return null;}}
export async function clearSession(){(await cookies()).delete('event_session');}
