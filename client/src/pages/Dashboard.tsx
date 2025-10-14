import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { HabitCard } from "@/components/HabitCard";
import { MotivationalMessage } from "@/components/MotivationalMessage";
import { AddHabitForm } from "@/components/AddHabitForm";
import { Calendar, TrendingUp } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Habit, Completion, InsertHabit, InsertCompletion } from "@shared/schema";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"all" | "daily" | "weekly">("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const { toast } = useToast();

  // Fetch habits and completions
  const { data: habitsData, isLoading: habitsLoading } = useQuery({
    queryKey: ["/api/habits-with-completions"],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Fetch stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
    staleTime: 1000 * 60 * 1, // 1 minute
  });

  const habits = (habitsData as any)?.habits || [];
  const completions = (habitsData as any)?.completions || [];

  // Create habit mutation
  const createHabitMutation = useMutation({
    mutationFn: async (data: InsertHabit) => {
      const response = await fetch("/api/habits", {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        throw new Error("Failed to create habit");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits-with-completions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      setShowAddForm(false);
      toast({
        title: "Success",
        description: "Habit created successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create habit",
        variant: "destructive",
      });
    },
  });

  // Delete habit mutation
  const deleteHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      const response = await fetch(`/api/habits/${habitId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete habit");
      }
      return true; // DELETE returns 204 No Content
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits-with-completions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "Habit deleted successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete habit",
        variant: "destructive",
      });
    },
  });

  // Toggle completion mutation
  const toggleCompletionMutation = useMutation({
    mutationFn: async ({ habitId, date, completed }: { habitId: string; date: string; completed: boolean }) => {
      if (completed) {
        // Create completion
        const response = await fetch("/api/completions", {
          method: "POST",
          body: JSON.stringify({ habitId, completionDate: date }),
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (!response.ok) {
          throw new Error("Failed to create completion");
        }
        return response.json();
      } else {
        // Delete completion
        const response = await fetch(`/api/completions?habit_id=${habitId}&date=${date}`, {
          method: "DELETE",
        });
        if (!response.ok) {
          throw new Error("Failed to delete completion");
        }
        return true; // DELETE returns 204 No Content
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits-with-completions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update completion",
        variant: "destructive",
      });
    },
  });

  // Filter habits based on active tab
  const filteredHabits = habits.filter((habit: Habit) => {
    if (activeTab === "all") return true;
    return habit.frequency === activeTab;
  });

  const handleAddHabit = (data: InsertHabit) => {
    createHabitMutation.mutate(data);
  };

  const handleToggleCompletion = (habitId: string, date: string, completed: boolean) => {
    toggleCompletionMutation.mutate({ habitId, date, completed });
  };

  const handleDeleteHabit = (habitId: string) => {
    deleteHabitMutation.mutate(habitId);
  };

  const handleEditHabit = (habit: Habit) => {
    // TODO: Implement edit functionality
    console.log("Edit habit:", habit);
  };

  // Loading states
  if (habitsLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-6 space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground" data-testid="page-title">
            Habit Tracker
          </h1>
          <p className="text-muted-foreground" data-testid="page-subtitle">
            Build better habits, one day at a time
          </p>
        </div>

        {/* Motivational Message */}
        <MotivationalMessage
          streakCount={(stats as any)?.maxStreak || 0}
          completedToday={(stats as any)?.completedToday || 0}
          totalHabits={(stats as any)?.dailyHabits || 0}
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Progress</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stats-today-progress">
                {(stats as any)?.completedToday || 0}/{(stats as any)?.dailyHabits || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                habits completed today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stats-streak">
                {(stats as any)?.maxStreak || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                days in a row
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Habits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stats-total-habits">
                {(stats as any)?.totalHabits || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                active habits
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Add Habit Button */}
        <div className="flex justify-between items-center">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
            <TabsList>
              <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
              <TabsTrigger value="daily" data-testid="tab-daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly" data-testid="tab-weekly">Weekly</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button 
            onClick={() => setShowAddForm(!showAddForm)}
            data-testid="button-add-habit"
          >
            {showAddForm ? "Cancel" : "Add Habit"}
          </Button>
        </div>

        {/* Add Habit Form */}
        {showAddForm && (
          <AddHabitForm 
            onSubmit={handleAddHabit}
            isLoading={createHabitMutation.isPending}
          />
        )}

        {/* Habits List */}
        <div className="space-y-4">
          {filteredHabits.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground" data-testid="empty-state">
                  No {activeTab === "all" ? "" : activeTab} habits yet. Add your first habit to get started!
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredHabits.map((habit: Habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                completions={completions}
                onToggleCompletion={handleToggleCompletion}
                onDelete={handleDeleteHabit}
                onEdit={handleEditHabit}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}