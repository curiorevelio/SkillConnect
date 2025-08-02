import { sql, relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  userType: varchar("user_type", { enum: ["seeker", "expert"] }).notNull().default("seeker"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Expert profiles
export const expertProfiles = pgTable("expert_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  bio: text("bio"),
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }).notNull(),
  skills: text("skills").array(),
  experience: text("experience"),
  yearsOfExperience: integer("years_of_experience"),
  totalSessions: integer("total_sessions").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Services offered by experts
export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  expertId: varchar("expert_id").notNull().references(() => expertProfiles.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  description: text("description"),
  duration: integer("duration").notNull(), // in minutes
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Bookings/Sessions
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  seekerId: varchar("seeker_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expertId: varchar("expert_id").notNull().references(() => expertProfiles.id, { onDelete: "cascade" }),
  serviceId: varchar("service_id").notNull().references(() => services.id),
  scheduledAt: timestamp("scheduled_at").notNull(),
  duration: integer("duration").notNull(),
  status: varchar("status", { enum: ["pending", "confirmed", "completed", "cancelled"] }).default("pending"),
  topic: varchar("topic"),
  notes: text("notes"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Reviews
export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  seekerId: varchar("seeker_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expertId: varchar("expert_id").notNull().references(() => expertProfiles.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Seeker goals
export const seekerGoals = pgTable("seeker_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  seekerId: varchar("seeker_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  description: text("description"),
  targetDate: timestamp("target_date"),
  progress: integer("progress").default(0), // percentage
  isCompleted: boolean("is_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  expertProfile: one(expertProfiles, {
    fields: [users.id],
    references: [expertProfiles.userId],
  }),
  bookingsAsSeeker: many(bookings, { relationName: "seekerBookings" }),
  reviewsAsSeeker: many(reviews, { relationName: "seekerReviews" }),
  goals: many(seekerGoals),
}));

export const expertProfilesRelations = relations(expertProfiles, ({ one, many }) => ({
  user: one(users, {
    fields: [expertProfiles.userId],
    references: [users.id],
  }),
  services: many(services),
  bookings: many(bookings),
  reviews: many(reviews, { relationName: "expertReviews" }),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  expert: one(expertProfiles, {
    fields: [services.expertId],
    references: [expertProfiles.id],
  }),
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  seeker: one(users, {
    fields: [bookings.seekerId],
    references: [users.id],
    relationName: "seekerBookings",
  }),
  expert: one(expertProfiles, {
    fields: [bookings.expertId],
    references: [expertProfiles.id],
  }),
  service: one(services, {
    fields: [bookings.serviceId],
    references: [services.id],
  }),
  review: one(reviews, {
    fields: [bookings.id],
    references: [reviews.bookingId],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  booking: one(bookings, {
    fields: [reviews.bookingId],
    references: [bookings.id],
  }),
  seeker: one(users, {
    fields: [reviews.seekerId],
    references: [users.id],
    relationName: "seekerReviews",
  }),
  expert: one(expertProfiles, {
    fields: [reviews.expertId],
    references: [expertProfiles.id],
    relationName: "expertReviews",
  }),
}));

export const seekerGoalsRelations = relations(seekerGoals, ({ one }) => ({
  seeker: one(users, {
    fields: [seekerGoals.seekerId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users);
export const registerUserSchema = insertUserSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});
export const loginUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export const updateUserSchema = insertUserSchema.partial().omit({ 
  id: true, 
  password: true,
  createdAt: true, 
  updatedAt: true 
});

export const insertExpertProfileSchema = createInsertSchema(expertProfiles).omit({
  id: true,
  totalSessions: true,
  rating: true,
  reviewCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
  createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export const insertSeekerGoalSchema = createInsertSchema(seekerGoals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type RegisterUser = z.infer<typeof registerUserSchema>;
export type LoginUser = z.infer<typeof loginUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
export type User = typeof users.$inferSelect;
export type ExpertProfile = typeof expertProfiles.$inferSelect;
export type InsertExpertProfile = z.infer<typeof insertExpertProfileSchema>;
export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type SeekerGoal = typeof seekerGoals.$inferSelect;
export type InsertSeekerGoal = z.infer<typeof insertSeekerGoalSchema>;
