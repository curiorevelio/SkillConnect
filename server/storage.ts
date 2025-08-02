import {
  users,
  expertProfiles,
  services,
  bookings,
  reviews,
  seekerGoals,
  type User,
  type RegisterUser,
  type UpdateUser,
  type ExpertProfile,
  type InsertExpertProfile,
  type Service,
  type InsertService,
  type Booking,
  type InsertBooking,
  type Review,
  type InsertReview,
  type SeekerGoal,
  type InsertSeekerGoal,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, avg, count, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: RegisterUser): Promise<User>;
  updateUser(id: string, updates: UpdateUser): Promise<User>;
  verifyPassword(password: string, hash: string): Promise<boolean>;
  
  // Expert operations
  createExpertProfile(profile: InsertExpertProfile): Promise<ExpertProfile>;
  getExpertProfile(userId: string): Promise<ExpertProfile | undefined>;
  getExpertProfiles(limit?: number): Promise<ExpertProfile[]>;
  getExpertProfileWithUser(expertId: string): Promise<(ExpertProfile & { user: User }) | undefined>;
  updateExpertProfile(expertId: string, updates: Partial<InsertExpertProfile>): Promise<ExpertProfile>;
  
  // Service operations
  createService(service: InsertService): Promise<Service>;
  getServicesByExpert(expertId: string): Promise<Service[]>;
  getService(serviceId: string): Promise<Service | undefined>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBookingsBySeeker(seekerId: string): Promise<Booking[]>;
  getBookingsByExpert(expertId: string): Promise<Booking[]>;
  getBooking(bookingId: string): Promise<Booking | undefined>;
  updateBookingStatus(bookingId: string, status: string): Promise<Booking>;
  
  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByExpert(expertId: string): Promise<Review[]>;
  getReviewWithSeeker(reviewId: string): Promise<(Review & { seeker: User }) | undefined>;
  
  // Goals operations
  createSeekerGoal(goal: InsertSeekerGoal): Promise<SeekerGoal>;
  getSeekerGoals(seekerId: string): Promise<SeekerGoal[]>;
  updateSeekerGoal(goalId: string, updates: Partial<InsertSeekerGoal>): Promise<SeekerGoal>;
  
  // Stats operations
  getSeekerStats(seekerId: string): Promise<{
    totalSessions: number;
    hoursLearned: number;
    expertsMetCount: number;
    goalProgress: number;
  }>;
  getExpertStats(expertId: string): Promise<{
    totalEarnings: number;
    sessionsThisMonth: number;
    rating: number;
    profileViews: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: RegisterUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 12);
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        password: hashedPassword,
      })
      .returning();
    return user;
  }

  async updateUser(id: string, updates: UpdateUser): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  // Expert operations
  async createExpertProfile(profile: InsertExpertProfile): Promise<ExpertProfile> {
    const [expertProfile] = await db
      .insert(expertProfiles)
      .values(profile)
      .returning();
    return expertProfile;
  }

  async getExpertProfile(userId: string): Promise<ExpertProfile | undefined> {
    const [profile] = await db
      .select()
      .from(expertProfiles)
      .where(eq(expertProfiles.userId, userId));
    return profile;
  }

  async getExpertProfiles(limit = 20): Promise<ExpertProfile[]> {
    return await db
      .select()
      .from(expertProfiles)
      .where(eq(expertProfiles.isActive, true))
      .orderBy(desc(expertProfiles.rating))
      .limit(limit);
  }

  async getExpertProfileWithUser(expertId: string): Promise<(ExpertProfile & { user: User }) | undefined> {
    const [result] = await db
      .select()
      .from(expertProfiles)
      .innerJoin(users, eq(expertProfiles.userId, users.id))
      .where(eq(expertProfiles.id, expertId));
    
    if (!result) return undefined;
    
    return {
      ...result.expert_profiles,
      user: result.users,
    };
  }

  async updateExpertProfile(expertId: string, updates: Partial<InsertExpertProfile>): Promise<ExpertProfile> {
    const [updated] = await db
      .update(expertProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(expertProfiles.id, expertId))
      .returning();
    return updated;
  }

  // Service operations
  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db
      .insert(services)
      .values(service)
      .returning();
    return newService;
  }

  async getServicesByExpert(expertId: string): Promise<Service[]> {
    return await db
      .select()
      .from(services)
      .where(and(eq(services.expertId, expertId), eq(services.isActive, true)))
      .orderBy(desc(services.createdAt));
  }

  async getService(serviceId: string): Promise<Service | undefined> {
    const [service] = await db
      .select()
      .from(services)
      .where(eq(services.id, serviceId));
    return service;
  }

  // Booking operations
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db
      .insert(bookings)
      .values(booking)
      .returning();
    return newBooking;
  }

  async getBookingsBySeeker(seekerId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.seekerId, seekerId))
      .orderBy(desc(bookings.scheduledAt));
  }

  async getBookingsByExpert(expertId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.expertId, expertId))
      .orderBy(desc(bookings.scheduledAt));
  }

  async getBooking(bookingId: string): Promise<Booking | undefined> {
    const [booking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, bookingId));
    return booking;
  }

  async updateBookingStatus(bookingId: string, status: string): Promise<Booking> {
    const [updated] = await db
      .update(bookings)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(bookings.id, bookingId))
      .returning();
    return updated;
  }

  // Review operations
  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db
      .insert(reviews)
      .values(review)
      .returning();
    
    // Update expert rating
    const [stats] = await db
      .select({
        avgRating: avg(reviews.rating),
        reviewCount: count(),
      })
      .from(reviews)
      .where(eq(reviews.expertId, review.expertId));
    
    if (stats) {
      await db
        .update(expertProfiles)
        .set({
          rating: String(stats.avgRating || 0),
          reviewCount: stats.reviewCount,
        })
        .where(eq(expertProfiles.id, review.expertId));
    }
    
    return newReview;
  }

  async getReviewsByExpert(expertId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.expertId, expertId))
      .orderBy(desc(reviews.createdAt));
  }

  async getReviewWithSeeker(reviewId: string): Promise<(Review & { seeker: User }) | undefined> {
    const [result] = await db
      .select()
      .from(reviews)
      .innerJoin(users, eq(reviews.seekerId, users.id))
      .where(eq(reviews.id, reviewId));
    
    if (!result) return undefined;
    
    return {
      ...result.reviews,
      seeker: result.users,
    };
  }

  // Goals operations
  async createSeekerGoal(goal: InsertSeekerGoal): Promise<SeekerGoal> {
    const [newGoal] = await db
      .insert(seekerGoals)
      .values(goal)
      .returning();
    return newGoal;
  }

  async getSeekerGoals(seekerId: string): Promise<SeekerGoal[]> {
    return await db
      .select()
      .from(seekerGoals)
      .where(eq(seekerGoals.seekerId, seekerId))
      .orderBy(desc(seekerGoals.createdAt));
  }

  async updateSeekerGoal(goalId: string, updates: Partial<InsertSeekerGoal>): Promise<SeekerGoal> {
    const [updated] = await db
      .update(seekerGoals)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(seekerGoals.id, goalId))
      .returning();
    return updated;
  }

  // Stats operations
  async getSeekerStats(seekerId: string): Promise<{
    totalSessions: number;
    hoursLearned: number;
    expertsMetCount: number;
    goalProgress: number;
  }> {
    const [sessionStats] = await db
      .select({
        totalSessions: count(),
        hoursLearned: sql<number>`COALESCE(SUM(${bookings.duration}), 0) / 60`,
        expertsMetCount: sql<number>`COUNT(DISTINCT ${bookings.expertId})`,
      })
      .from(bookings)
      .where(and(eq(bookings.seekerId, seekerId), eq(bookings.status, "completed")));

    const [goalStats] = await db
      .select({
        avgProgress: avg(seekerGoals.progress),
      })
      .from(seekerGoals)
      .where(eq(seekerGoals.seekerId, seekerId));

    return {
      totalSessions: sessionStats?.totalSessions || 0,
      hoursLearned: Math.round(sessionStats?.hoursLearned || 0),
      expertsMetCount: sessionStats?.expertsMetCount || 0,
      goalProgress: Math.round(goalStats?.avgProgress || 0),
    };
  }

  async getExpertStats(expertId: string): Promise<{
    totalEarnings: number;
    sessionsThisMonth: number;
    rating: number;
    profileViews: number;
  }> {
    const currentMonth = new Date();
    currentMonth.setDate(1);

    const [sessionStats] = await db
      .select({
        totalEarnings: sql<number>`COALESCE(SUM(${bookings.totalAmount}), 0)`,
        sessionsThisMonth: count(),
      })
      .from(bookings)
      .where(
        and(
          eq(bookings.expertId, expertId),
          eq(bookings.status, "completed"),
          sql`${bookings.scheduledAt} >= ${currentMonth}`
        )
      );

    const [profile] = await db
      .select({
        rating: expertProfiles.rating,
      })
      .from(expertProfiles)
      .where(eq(expertProfiles.id, expertId));

    return {
      totalEarnings: Number(sessionStats?.totalEarnings || 0),
      sessionsThisMonth: sessionStats?.sessionsThisMonth || 0,
      rating: Number(profile?.rating || 0),
      profileViews: 847, // Mock value - would be tracked separately
    };
  }
}

export const storage = new DatabaseStorage();
