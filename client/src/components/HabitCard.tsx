import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Trash2, Edit } from "lucide-react";
import type { Habit, Completion } from "@shared/schema";

interface HabitCardProps {
  habit: Habit;
  completions: Completion[];
  onToggleCompletion: (habitId: string, date: string, completed: boolean) => void;
  onDelete: (habitId: string) => void;
  onEdit: (habit: Habit) => void;
}

export function HabitCard({ 
  habit, 
  completions, 
  onToggleCompletion, 
  onDelete, 
  onEdit 
}: HabitCardProps) {
  const today = new Date().toISOString().split('T')[0];
  const isCompletedToday = completions.some(c => 
    c.habitId === habit.id && c.completionDate === today
  );

  // Calculate streak
  const calculateStreak = () => {
    const sortedCompletions = completions
      .filter(c => c.habitId === habit.id)
      .sort((a, b) => new Date(b.completionDate).getTime() - new Date(a.completionDate).getTime());

    if (sortedCompletions.length === 0) return 0;

    let streak = 0;
    const currentDate = new Date();
    
    for (let i = 0; i < sortedCompletions.length; i++) {
      const completionDate = new Date(sortedCompletions[i].completionDate);
      const expectedDate = new Date(currentDate);
      expectedDate.setDate(expectedDate.getDate() - i);
      
      if (habit.frequency === 'daily') {
        if (completionDate.toDateString() === expectedDate.toDateString()) {
          streak++;
        } else {
          break;
        }
      } else if (habit.frequency === 'weekly') {
        // For weekly habits, check if completion is within the current week
        const weekStart = new Date(expectedDate);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        
        if (completionDate >= weekStart && completionDate <= weekEnd) {
          streak++;
          currentDate.setDate(currentDate.getDate() - 7);
        } else {
          break;
        }
      }
    }
    
    return streak;
  };

  // Calculate progress for this week/month
  const calculateProgress = () => {
    if (habit.frequency === 'daily') {
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return date.toISOString().split('T')[0];
      });
      
      const completedDays = last7Days.filter(date =>
        completions.some(c => c.habitId === habit.id && c.completionDate === date)
      ).length;
      
      return (completedDays / 7) * 100;
    } else {
      // Weekly habits - check last 4 weeks
      const last4Weeks = Array.from({ length: 4 }, (_, i) => {
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - (weekStart.getDay() + (i * 7)));
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        return { start: weekStart, end: weekEnd };
      });
      
      const completedWeeks = last4Weeks.filter(week =>
        completions.some(c => {
          const completionDate = new Date(c.completionDate);
          return c.habitId === habit.id && 
                 completionDate >= week.start && 
                 completionDate <= week.end;
        })
      ).length;
      
      return (completedWeeks / 4) * 100;
    }
  };

  const streak = calculateStreak();
  const progress = calculateProgress();

  return (
    <Card className="w-full bg-card dark:bg-card border border-border" data-testid={`card-habit-${habit.id}`}>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            <Checkbox
              checked={isCompletedToday}
              onCheckedChange={(checked) => 
                onToggleCompletion(habit.id, today, checked as boolean)
              }
              className="mt-1"
              data-testid={`checkbox-completion-${habit.id}`}
            />
            <div className="flex-1 space-y-1">
              <h3 className="font-medium text-foreground" data-testid={`text-habit-name-${habit.id}`}>
                {habit.name}
              </h3>
              {habit.description && (
                <p className="text-sm text-muted-foreground" data-testid={`text-habit-description-${habit.id}`}>
                  {habit.description}
                </p>
              )}
              <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                <span data-testid={`text-frequency-${habit.id}`}>
                  {habit.frequency}
                </span>
                <span data-testid={`text-streak-${habit.id}`}>
                  🔥 {streak} day{streak !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(habit)}
              data-testid={`button-edit-${habit.id}`}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(habit.id)}
              data-testid={`button-delete-${habit.id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">
              {habit.frequency === 'daily' ? 'Last 7 days' : 'Last 4 weeks'}
            </span>
            <span className="text-xs text-muted-foreground" data-testid={`text-progress-${habit.id}`}>
              {Math.round(progress)}%
            </span>
          </div>
          <Progress value={progress} className="h-2" data-testid={`progress-bar-${habit.id}`} />
        </div>
      </CardContent>
    </Card>
  );
}