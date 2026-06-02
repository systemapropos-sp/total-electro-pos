import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { businessUsers, timeClock, payroll, employeeLoans } from "@db/schema";
import { eq, and, desc } from "drizzle-orm";

export const employeeRouter = createRouter({
  list: publicQuery.input(z.object({ businessId: z.number() }).optional()).query(async ({ input }) => {
    return getDb().query.businessUsers.findMany({ where: input?.businessId ? eq(businessUsers.businessId, input.businessId) : undefined, orderBy: [businessUsers.name] });
  }),
  clockIn: publicQuery.input(z.object({ businessId: z.number(), userId: z.number(), notes: z.string().optional() })).mutation(async ({ input }) => {
    const db = getDb(); const [{ id }] = await db.insert(timeClock).values(input).$returningId();
    return db.query.timeClock.findFirst({ where: eq(timeClock.id, id) });
  }),
  clockOut: publicQuery.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = getDb(); const entry = await db.query.timeClock.findFirst({ where: eq(timeClock.id, input.id) });
    if (!entry?.clockIn) throw new Error("No active clock in");
    const clockOut = new Date(); const hours = (clockOut.getTime() - entry.clockIn.getTime()) / (1000 * 60 * 60);
    await db.update(timeClock).set({ clockOut, totalHours: hours.toFixed(2) }).where(eq(timeClock.id, input.id));
    return db.query.timeClock.findFirst({ where: eq(timeClock.id, input.id) });
  }),
  getTimeClock: publicQuery.input(z.object({ userId: z.number().optional(), businessId: z.number() })).query(async ({ input }) => {
    const db = getDb(); const conditions = [eq(timeClock.businessId, input.businessId)]; if (input.userId) conditions.push(eq(timeClock.userId, input.userId));
    return db.query.timeClock.findMany({ where: and(...conditions), with: { user: true }, orderBy: [desc(timeClock.clockIn)] });
  }),
  getPayroll: publicQuery.input(z.object({ businessId: z.number(), userId: z.number().optional() })).query(async ({ input }) => {
    const db = getDb(); const conditions = [eq(payroll.businessId, input.businessId)]; if (input.userId) conditions.push(eq(payroll.userId, input.userId));
    return db.query.payroll.findMany({ where: and(...conditions), with: { user: true }, orderBy: [desc(payroll.createdAt)] });
  }),
  getLoans: publicQuery.input(z.object({ businessId: z.number(), userId: z.number().optional() })).query(async ({ input }) => {
    const db = getDb(); const conditions = [eq(employeeLoans.businessId, input.businessId)]; if (input.userId) conditions.push(eq(employeeLoans.userId, input.userId));
    return db.query.employeeLoans.findMany({ where: and(...conditions), with: { user: true }, orderBy: [desc(employeeLoans.createdAt)] });
  }),
});
