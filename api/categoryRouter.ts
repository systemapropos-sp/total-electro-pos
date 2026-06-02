import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { categories } from "@db/schema";
import { eq } from "drizzle-orm";

export const categoryRouter = createRouter({
  list: publicQuery.input(z.object({ businessId: z.number() }).optional()).query(async ({ input }) => {
    const where = input?.businessId ? eq(categories.businessId, input.businessId) : undefined;
    return getDb().query.categories.findMany({ where, orderBy: [categories.sortOrder] });
  }),
});
