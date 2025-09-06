import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, json, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const queries = pgTable("queries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  language: varchar("language", { length: 10 }).notNull().default("en"),
  imageBase64: text("image_base64"),
  location: json("location").$type<{
    district?: string;
    state?: string;
    coordinates?: { lat: number; lng: number };
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const responses = pgTable("responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  queryId: varchar("query_id").references(() => queries.id).notNull(),
  text: text("text").notNull(),
  language: varchar("language", { length: 10 }).notNull().default("en"),
  metadata: json("metadata").$type<{
    confidence?: number;
    category?: string;
    recommendations?: string[];
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertQuerySchema = createInsertSchema(queries).omit({
  id: true,
  createdAt: true,
});

export const insertResponseSchema = createInsertSchema(responses).omit({
  id: true,
  createdAt: true,
});

export type Query = typeof queries.$inferSelect;
export type InsertQuery = z.infer<typeof insertQuerySchema>;
export type Response = typeof responses.$inferSelect;
export type InsertResponse = z.infer<typeof insertResponseSchema>;

export interface QueryWithResponse extends Query {
  response?: Response;
}
