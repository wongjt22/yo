import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertHabitSchema, insertCompletionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Habits API routes
  
  // GET /api/habits - Get all habits
  app.get("/api/habits", async (req, res) => {
    try {
      const habits = await storage.getHabits();
      res.json(habits);
    } catch (error) {
      console.error("Error fetching habits:", error);
      res.status(500).json({ error: "Failed to fetch habits" });
    }
  });

  // GET /api/habits/:id - Get specific habit
  app.get("/api/habits/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const habit = await storage.getHabit(id);
      
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }
      
      res.json(habit);
    } catch (error) {
      console.error("Error fetching habit:", error);
      res.status(500).json({ error: "Failed to fetch habit" });
    }
  });

  // POST /api/habits - Create new habit
  app.post("/api/habits", async (req, res) => {
    try {
      const validatedData = insertHabitSchema.parse(req.body);
      const habit = await storage.createHabit(validatedData);
      res.status(201).json(habit);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: error.errors 
        });
      }
      console.error("Error creating habit:", error);
      res.status(500).json({ error: "Failed to create habit" });
    }
  });

  // PUT /api/habits/:id - Update habit
  app.put("/api/habits/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertHabitSchema.partial().parse(req.body);
      
      const updatedHabit = await storage.updateHabit(id, validatedData);
      
      if (!updatedHabit) {
        return res.status(404).json({ error: "Habit not found" });
      }
      
      res.json(updatedHabit);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: error.errors 
        });
      }
      console.error("Error updating habit:", error);
      res.status(500).json({ error: "Failed to update habit" });
    }
  });

  // DELETE /api/habits/:id - Delete habit
  app.delete("/api/habits/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteHabit(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Habit not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting habit:", error);
      res.status(500).json({ error: "Failed to delete habit" });
    }
  });

  // Completions API routes

  // GET /api/completions - Get completions (optionally filtered by habit_id or date)
  app.get("/api/completions", async (req, res) => {
    try {
      const { habit_id, date } = req.query;
      
      if (date && typeof date === "string") {
        const completions = await storage.getCompletionsForDate(date);
        return res.json(completions);
      }
      
      if (habit_id && typeof habit_id === "string") {
        const completions = await storage.getCompletions(habit_id);
        return res.json(completions);
      }
      
      const completions = await storage.getCompletions();
      res.json(completions);
    } catch (error) {
      console.error("Error fetching completions:", error);
      res.status(500).json({ error: "Failed to fetch completions" });
    }
  });

  // POST /api/completions - Create completion
  app.post("/api/completions", async (req, res) => {
    try {
      const validatedData = insertCompletionSchema.parse(req.body);
      
      // Check if habit exists
      const habit = await storage.getHabit(validatedData.habitId);
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }
      
      const completion = await storage.createCompletion(validatedData);
      res.status(201).json(completion);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: error.errors 
        });
      }
      console.error("Error creating completion:", error);
      res.status(500).json({ error: "Failed to create completion" });
    }
  });

  // DELETE /api/completions - Delete completion by habit_id and date
  app.delete("/api/completions", async (req, res) => {
    try {
      const { habit_id, date } = req.query;
      
      if (!habit_id || !date) {
        return res.status(400).json({ 
          error: "Both habit_id and date parameters are required" 
        });
      }
      
      const deleted = await storage.deleteCompletion(
        habit_id as string, 
        date as string
      );
      
      if (!deleted) {
        return res.status(404).json({ error: "Completion not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting completion:", error);
      res.status(500).json({ error: "Failed to delete completion" });
    }
  });

  // GET /api/habits-with-completions - Get habits with their completions for dashboard
  app.get("/api/habits-with-completions", async (req, res) => {
    try {
      const habits = await storage.getHabits();
      const completions = await storage.getCompletions();
      
      res.json({
        habits,
        completions
      });
    } catch (error) {
      console.error("Error fetching habits with completions:", error);
      res.status(500).json({ error: "Failed to fetch data" });
    }
  });

  // GET /api/stats - Get statistics for dashboard
  app.get("/api/stats", async (req, res) => {
    try {
      const habits = await storage.getHabits();
      const completions = await storage.getCompletions();
      const today = new Date().toISOString().split('T')[0];
      
      const todayCompletions = completions.filter(c => c.completionDate === today);
      const dailyHabits = habits.filter(h => h.frequency === 'daily');
      
      // Calculate max streak (simplified for now)
      const maxStreak = Math.max(...habits.map(habit => {
        const habitCompletions = completions.filter(c => c.habitId === habit.id);
        return habitCompletions.length; // Simplified - should be actual streak calculation
      }), 0);
      
      res.json({
        totalHabits: habits.length,
        dailyHabits: dailyHabits.length,
        completedToday: todayCompletions.length,
        maxStreak
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
