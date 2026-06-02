import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { businesses, branches, inventoryTransfers } from "@db/schema";
import { eq } from "drizzle-orm";

export const businessRouter = createRouter({
  byId: publicQuery.input(z.object({ id: z.number().optional(), uuid: z.string().optional() })).query(async ({ input }) => {
    const db = getDb(); if (input.id) return db.query.businesses.findFirst({ where: eq(businesses.id, input.id) }); if (input.uuid) return db.query.businesses.findFirst({ where: eq(businesses.uuid, input.uuid) }); return null;
  }),
  get: publicQuery.input(z.object({ id: z.number() })).query(async ({ input }) => {
    return getDb().query.businesses.findFirst({ where: eq(businesses.id, input.id) });
  }),
  update: publicQuery.input(z.object({
    id: z.number(), name: z.string().optional(), email: z.string().optional(),
    phone: z.string().optional(), address: z.string().optional(), taxId: z.string().optional(),
    currency: z.string().optional(), taxRate: z.string().optional(),
    language: z.string().optional(), themeColor: z.string().optional(),
    receiptHeader: z.string().optional(), receiptFooter: z.string().optional(),
  })).mutation(async ({ input }) => {
    const { id, ...data } = input;
    const db = getDb();
    await db.update(businesses).set(data).where(eq(businesses.id, id));
    return db.query.businesses.findFirst({ where: eq(businesses.id, id) });
  }),
  getBranches: publicQuery.input(z.object({ businessId: z.number() })).query(async ({ input }) => {
    return getDb().query.branches.findMany({ where: eq(branches.businessId, input.businessId) });
  }),
  getTransfers: publicQuery.input(z.object({ businessId: z.number() })).query(async ({ input }) => {
    return getDb().query.inventoryTransfers.findMany({ where: eq(inventoryTransfers.businessId, input.businessId), orderBy: [inventoryTransfers.createdAt] });
  }),
});
