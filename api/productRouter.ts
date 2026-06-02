import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { products, favorites } from "@db/schema";
import { eq, and, desc } from "drizzle-orm";

export const productRouter = createRouter({
  list: publicQuery.input(z.object({ businessId: z.number(), categoryId: z.number().optional(), search: z.string().optional() }).optional()).query(async ({ input }) => {
    const db = getDb();
    const where = input?.businessId ? (input.categoryId ? and(eq(products.businessId, input.businessId), eq(products.categoryId, input.categoryId)) : eq(products.businessId, input.businessId)) : undefined;
    const allProducts = await db.query.products.findMany({ where, with: { category: true }, orderBy: [desc(products.createdAt)] });
    if (input?.search) { const s = input.search.toLowerCase(); return allProducts.filter(p => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s)); }
    return allProducts;
  }),
  byId: publicQuery.input(z.object({ id: z.number() })).query(async ({ input }) => {
    return getDb().query.products.findFirst({ where: eq(products.id, input.id), with: { category: true } });
  }),
  toggleFavorite: publicQuery.input(z.object({ businessId: z.number(), userId: z.number(), productId: z.number() })).mutation(async ({ input }) => {
    const db = getDb();
    const existing = await db.query.favorites.findFirst({ where: and(eq(favorites.businessId, input.businessId), eq(favorites.userId, input.userId), eq(favorites.productId, input.productId)) });
    if (existing) { await db.delete(favorites).where(eq(favorites.id, existing.id)); return { favorited: false }; }
    else { await db.insert(favorites).values(input); return { favorited: true }; }
  }),
  getFavorites: publicQuery.input(z.object({ businessId: z.number(), userId: z.number() })).query(async ({ input }) => {
    return getDb().query.favorites.findMany({ where: and(eq(favorites.businessId, input.businessId), eq(favorites.userId, input.userId)), with: { product: true } });
  }),
});
