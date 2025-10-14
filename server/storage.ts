import { type User, type InsertUser, type Habit, type InsertHabit, type Completion, type InsertCompletion } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Habits
  getHabits(): Promise<Habit[]>;
  getHabit(id: string): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  updateHabit(id: string, habit: Partial<InsertHabit>): Promise<Habit | undefined>;
  deleteHabit(id: string): Promise<boolean>;
  
  // Completions
  getCompletions(habitId?: string): Promise<Completion[]>;
  createCompletion(completion: InsertCompletion): Promise<Completion>;
  deleteCompletion(habitId: string, date: string): Promise<boolean>;
  getCompletionsForDate(date: string): Promise<Completion[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private habits: Map<string, Habit>;
  private completions: Map<string, Completion>;

  constructor() {
    this.users = new Map();
    this.habits = new Map();
    this.completions = new Map();
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Habits
  async getHabits(): Promise<Habit[]> {
    return Array.from(this.habits.values());
  }

  async getHabit(id: string): Promise<Habit | undefined> {
    return this.habits.get(id);
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    const id = randomUUID();
    const habit: Habit = { 
      ...insertHabit, 
      id, 
      createdAt: new Date(),
      description: insertHabit.description ?? null
    };
    this.habits.set(id, habit);
    return habit;
  }

  async updateHabit(id: string, updateHabit: Partial<InsertHabit>): Promise<Habit | undefined> {
    const existing = this.habits.get(id);
    if (!existing) return undefined;
    
    const updated: Habit = { ...existing, ...updateHabit };
    this.habits.set(id, updated);
    return updated;
  }

  async deleteHabit(id: string): Promise<boolean> {
    // Also delete all completions for this habit
    const completionsToDelete = Array.from(this.completions.values())
      .filter(completion => completion.habitId === id);
    
    completionsToDelete.forEach(completion => {
      this.completions.delete(completion.id);
    });
    
    return this.habits.delete(id);
  }

  // Completions
  async getCompletions(habitId?: string): Promise<Completion[]> {
    const allCompletions = Array.from(this.completions.values());
    
    if (habitId) {
      return allCompletions.filter(completion => completion.habitId === habitId);
    }
    
    return allCompletions;
  }

  async createCompletion(insertCompletion: InsertCompletion): Promise<Completion> {
    const id = randomUUID();
    const completion: Completion = { ...insertCompletion, id, createdAt: new Date() };
    this.completions.set(id, completion);
    return completion;
  }

  async deleteCompletion(habitId: string, date: string): Promise<boolean> {
    const completion = Array.from(this.completions.values())
      .find(c => c.habitId === habitId && c.completionDate === date);
    
    if (!completion) return false;
    
    return this.completions.delete(completion.id);
  }

  async getCompletionsForDate(date: string): Promise<Completion[]> {
    return Array.from(this.completions.values())
      .filter(completion => completion.completionDate === date);
  }
}

export const storage = new MemStorage();
