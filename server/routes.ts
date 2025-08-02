import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, generateToken } from "./auth";
import { 
  registerUserSchema,
  loginUserSchema,
  insertExpertProfileSchema,
  insertServiceSchema,
  insertBookingSchema,
  insertReviewSchema,
  insertSeekerGoalSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  setupAuth(app);

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = registerUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const user = await storage.createUser(userData);
      const token = generateToken(user.id);
      
      req.session!.token = token;
      
      // Return user without password
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      console.error("Error registering user:", error);
      res.status(400).json({ message: "Registration failed" });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const loginData = loginUserSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(loginData.email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValid = await storage.verifyPassword(loginData.password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = generateToken(user.id);
      req.session!.token = token;
      
      // Return user without password
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      console.error("Error logging in user:", error);
      res.status(400).json({ message: "Login failed" });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session?.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Could not log out" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get('/api/auth/user', isAuthenticated, async (req, res) => {
    try {
      const { password, ...userWithoutPassword } = req.user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Expert Profile Routes
  app.post('/api/expert/profile', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const profileData = insertExpertProfileSchema.parse({
        ...req.body,
        userId,
      });
      
      const profile = await storage.createExpertProfile(profileData);
      
      // Update user type to expert
      await storage.updateUser(userId, { userType: "expert" });
      
      res.json(profile);
    } catch (error) {
      console.error("Error creating expert profile:", error);
      res.status(400).json({ message: "Failed to create expert profile" });
    }
  });

  app.get('/api/expert/profile', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const profile = await storage.getExpertProfile(userId);
      res.json(profile);
    } catch (error) {
      console.error("Error fetching expert profile:", error);
      res.status(500).json({ message: "Failed to fetch expert profile" });
    }
  });

  app.put('/api/expert/profile', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.id;
      const profile = await storage.getExpertProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ message: "Expert profile not found" });
      }
      
      const updates = insertExpertProfileSchema.partial().parse(req.body);
      const updatedProfile = await storage.updateExpertProfile(profile.id, updates);
      res.json(updatedProfile);
    } catch (error) {
      console.error("Error updating expert profile:", error);
      res.status(400).json({ message: "Failed to update expert profile" });
    }
  });

  // Experts Discovery Routes
  app.get('/api/experts', async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const experts = await storage.getExpertProfiles(limit);
      res.json(experts);
    } catch (error) {
      console.error("Error fetching experts:", error);
      res.status(500).json({ message: "Failed to fetch experts" });
    }
  });

  app.get('/api/experts/:expertId', async (req, res) => {
    try {
      const { expertId } = req.params;
      const expert = await storage.getExpertProfileWithUser(expertId);
      
      if (!expert) {
        return res.status(404).json({ message: "Expert not found" });
      }
      
      res.json(expert);
    } catch (error) {
      console.error("Error fetching expert:", error);
      res.status(500).json({ message: "Failed to fetch expert" });
    }
  });

  // Services Routes
  app.post('/api/expert/services', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const expertProfile = await storage.getExpertProfile(userId);
      
      if (!expertProfile) {
        return res.status(404).json({ message: "Expert profile not found" });
      }
      
      const serviceData = insertServiceSchema.parse({
        ...req.body,
        expertId: expertProfile.id,
      });
      
      const service = await storage.createService(serviceData);
      res.json(service);
    } catch (error) {
      console.error("Error creating service:", error);
      res.status(400).json({ message: "Failed to create service" });
    }
  });

  app.get('/api/expert/services', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const expertProfile = await storage.getExpertProfile(userId);
      
      if (!expertProfile) {
        return res.status(404).json({ message: "Expert profile not found" });
      }
      
      const services = await storage.getServicesByExpert(expertProfile.id);
      res.json(services);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.get('/api/experts/:expertId/services', async (req, res) => {
    try {
      const { expertId } = req.params;
      const services = await storage.getServicesByExpert(expertId);
      res.json(services);
    } catch (error) {
      console.error("Error fetching expert services:", error);
      res.status(500).json({ message: "Failed to fetch expert services" });
    }
  });

  // Booking Routes
  app.post('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const seekerId = req.user.id;
      const bookingData = insertBookingSchema.parse({
        ...req.body,
        seekerId,
        status: "confirmed",
      });
      
      const booking = await storage.createBooking(bookingData);
      res.json(booking);
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(400).json({ message: "Failed to create booking" });
    }
  });

  app.get('/api/seeker/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const seekerId = req.user.id;
      const bookings = await storage.getBookingsBySeeker(seekerId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching seeker bookings:", error);
      res.status(500).json({ message: "Failed to fetch seeker bookings" });
    }
  });

  app.get('/api/expert/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const expertProfile = await storage.getExpertProfile(userId);
      
      if (!expertProfile) {
        return res.status(404).json({ message: "Expert profile not found" });
      }
      
      const bookings = await storage.getBookingsByExpert(expertProfile.id);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching expert bookings:", error);
      res.status(500).json({ message: "Failed to fetch expert bookings" });
    }
  });

  app.put('/api/bookings/:bookingId/status', isAuthenticated, async (req, res) => {
    try {
      const { bookingId } = req.params;
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      
      const booking = await storage.updateBookingStatus(bookingId, status);
      res.json(booking);
    } catch (error) {
      console.error("Error updating booking status:", error);
      res.status(400).json({ message: "Failed to update booking status" });
    }
  });

  // Reviews Routes
  app.post('/api/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const seekerId = req.user.id;
      const reviewData = insertReviewSchema.parse({
        ...req.body,
        seekerId,
      });
      
      const review = await storage.createReview(reviewData);
      res.json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(400).json({ message: "Failed to create review" });
    }
  });

  app.get('/api/experts/:expertId/reviews', async (req, res) => {
    try {
      const { expertId } = req.params;
      const reviews = await storage.getReviewsByExpert(expertId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  // Goals Routes
  app.post('/api/seeker/goals', isAuthenticated, async (req: any, res) => {
    try {
      const seekerId = req.user.id;
      const goalData = insertSeekerGoalSchema.parse({
        ...req.body,
        seekerId,
      });
      
      const goal = await storage.createSeekerGoal(goalData);
      res.json(goal);
    } catch (error) {
      console.error("Error creating goal:", error);
      res.status(400).json({ message: "Failed to create goal" });
    }
  });

  app.get('/api/seeker/goals', isAuthenticated, async (req: any, res) => {
    try {
      const seekerId = req.user.id;
      const goals = await storage.getSeekerGoals(seekerId);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ message: "Failed to fetch goals" });
    }
  });

  app.put('/api/seeker/goals/:goalId', isAuthenticated, async (req, res) => {
    try {
      const { goalId } = req.params;
      const updates = insertSeekerGoalSchema.partial().parse(req.body);
      
      const goal = await storage.updateSeekerGoal(goalId, updates);
      res.json(goal);
    } catch (error) {
      console.error("Error updating goal:", error);
      res.status(400).json({ message: "Failed to update goal" });
    }
  });

  // Stats Routes
  app.get('/api/seeker/stats', isAuthenticated, async (req: any, res) => {
    try {
      const seekerId = req.user.id;
      const stats = await storage.getSeekerStats(seekerId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching seeker stats:", error);
      res.status(500).json({ message: "Failed to fetch seeker stats" });
    }
  });

  app.get('/api/expert/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const expertProfile = await storage.getExpertProfile(userId);
      
      if (!expertProfile) {
        return res.status(404).json({ message: "Expert profile not found" });
      }
      
      const stats = await storage.getExpertStats(expertProfile.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching expert stats:", error);
      res.status(500).json({ message: "Failed to fetch expert stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
