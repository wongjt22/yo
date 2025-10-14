import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { HabitCard } from "@/components/HabitCard";
import { MotivationalMessage } from "@/components/MotivationalMessage";
import { AddHabitForm } from "@/components/AddHabitForm";
import { Calendar, TrendingUp } from "lucide-react";
import type { Habit, Completion } from "@shared/schema";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"all" | "daily" | "weekly">("all");
  const [showAddForm, setShowAddForm] = useState(false);

  // Mock data for now - will be replaced with real API calls
  const mockHabits: Habit[] = [
    {
      id: "1",
      name: "Drink 8 glasses of water",
      description: "Stay hydrated throughout the day",
      frequency: "daily",
      createdAt: new Date("2024-01-01")
    },
    {
      id: "2", 
      name: "Exercise for 30 minutes",
      description: "Get some physical activity",
      frequency: "daily",
      createdAt: new Date("2024-01-01")
    },
    {
      id: "3",
      name: "Read for 1 hour",
      description: "Read books or articles",
      frequency: "weekly", 
      createdAt: new Date("2024-01-01")
    }
  ];

  const mockCompletions: Completion[] = [
    {
      id: "c1",
      habitId: "1",
      completionDate: new Date().toISOString().split('T')[0],
      createdAt: new Date()
    },
    {
      id: "c2", 
      habitId: "2",
      completionDate: new Date().toISOString().split('T')[0],
      createdAt: new Date()
    }
  ];

  // Filter habits based on active tab
  const filteredHabits = mockHabits.filter(habit => {
    if (activeTab === "all") return true;
    return habit.frequency === activeTab;
  });

  // Calculate stats for motivational messages
  const today = new Date().toISOString().split('T')[0];
  const completedToday = mockCompletions.filter(c => c.completionDate === today).length;
  const dailyHabits = mockHabits.filter(h => h.frequency === "daily");
  const maxStreak = Math.max(...mockHabits.map(habit => {
    // Simple streak calculation for mock data
    const habitCompletions = mockCompletions.filter(c => c.habitId === habit.id);
    return habitCompletions.length;
  }), 0);

  const handleAddHabit = (data: any) => {
    console.log("Adding habit:", data);
    // TODO: Implement API call
    setShowAddForm(false);
  };

  const handleToggleCompletion = (habitId: string, date: string, completed: boolean) => {
    console.log("Toggle completion:", { habitId, date, completed });
    // TODO: Implement API call
  };

  const handleDeleteHabit = (habitId: string) => {
    console.log("Delete habit:", habitId);
    // TODO: Implement API call
  };

  const handleEditHabit = (habit: Habit) => {
    console.log("Edit habit:", habit);
    // TODO: Implement edit functionality
  };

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
          streakCount={maxStreak}
          completedToday={completedToday}
          totalHabits={dailyHabits.length}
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
                {completedToday}/{dailyHabits.length}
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
                {maxStreak}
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
                {mockHabits.length}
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
            isLoading={false}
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
            filteredHabits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                completions={mockCompletions}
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