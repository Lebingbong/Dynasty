import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const connectionString = 'postgresql://postgres:DModifier040804@localhost:5432/hoops_gm?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// Type cast globalThis so TypeScript knows about globalThis.prisma
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;