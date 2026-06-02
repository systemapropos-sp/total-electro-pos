import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { suppliers, purchases } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const supplierRouter = createRouter({
  list: publicQuery.input(z.object({ businessId: z.number() }).optional()).query(async ({ input }) => {
    return getDb().query.suppliers.findMany({ where: input?.businessId ? eq(suppliers.businessId, input.businessId) : undefined, orderBy: [suppliers.name] });
  }),
  getPurchases: publicQuery.input(z.object({ businessId: z.number() })).query(async ({ input }) => {
    return getDb().query.purchases.findMany({ where: eq(purchases.businessId, input.businessId), with: { supplier: true, items: true }, orderBy: [desc(purchases.createdAt)] });
  }),
});
