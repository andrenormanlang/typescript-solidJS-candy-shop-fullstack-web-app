import { PrismaClient } from "@prisma/client";
import type { APIEvent } from "@solidjs/start/server";

// The database allows only 5 connections at a time, for all server instances together.
// So each instance uses one, closes it when no request needs it, and waits a moment if all are taken.

const url = process.env.DATABASE_URL;

const client = new PrismaClient({
  log: ["error", "warn"],
  ...(url && { datasourceUrl: `${url}${url.includes("?") ? "&" : "?"}connection_limit=1` }),
});

const isFull = (error: unknown) => /max_user_connections|Too many connections/.test(String((error as Error)?.message));

const prisma = client.$extends({
  query: {
    async $allOperations({ args, query }) {
      for (let attempt = 1; ; attempt++) {
        try {
          return await query(args);
        } catch (error) {
          if (!isFull(error) || attempt === 8) throw error;
          await new Promise((resolve) => setTimeout(resolve, 100 * attempt + Math.random() * 200));
        }
      }
    },
  },
});

let activeRequests = 0;

export const withDatabase = (handler: (event: APIEvent) => Promise<Response>) => async (event: APIEvent) => {
  activeRequests++;
  try {
    return await handler(event);
  } finally {
    if (--activeRequests === 0) await client.$disconnect();
  }
};

export default prisma;
