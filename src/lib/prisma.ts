// In: src/lib/prisma.ts

import { PrismaClient } from '@prisma/client'

// This is a special trick for development.
// Next.js hot-reloading can create many new PrismaClient instances,
// which exhausts your database connections.
// This code stores the client on the 'globalThis' object,
// so it's only created once.

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'], // Optional: This will log all database queries to your terminal
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma