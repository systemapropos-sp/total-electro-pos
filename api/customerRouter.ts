import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { customers } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const customerRouter = createRouter({
  list: publicQuery.input(z.object({ businessId: z.number(), search: z.string().optional() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const where = input?.businessId ? eq(customers.businessId, input.businessId) : undefined;
    const all = await db.query.customers.findMany({ where, orderBy: [desc(customers.createdAt)] });
    if (input?.search) { const s = input.search.toLowerCase(); return all.filter(c => c.name.toLowerCase().includes(s) || c.email?.toLowerCase().includes(s) || c.phone?.includes(s)); }
    return all;
  }),
  create: publicQuery.input(z.object({ businessId: z.number(), name: z.string().min(1), email: z.string().optional(), phone: z.string().optional(), address: z.string().optional(), city: z.string().optional(), idNumber: z.string().optional() })).mutation(async ({ input }) => {
    const db = getDb(); const [{ id }] = await db.insert(customers).values(input).$returningId();
    return db.query.customers.findFirst({ where: eq(customers.id, id) });
  }),
});
