import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, Star, Target, Zap } from "lucide-react";

interface MotivationalMessageProps {
  streakCount: number;
  completedToday: number;
  totalHabits: number;
}

interface Message {
  icon: React.ReactNode;
  title: string;
  message: string;
  type: 'streak' | 'completion' | 'perfect_day';
}

export function MotivationalMessage({ 
  streakCount, 
  completedToday, 
  totalHabits 
}: MotivationalMessageProps) {
  const [currentMessage, setCurrentMessage] = useState<Message | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let message: Message | null = null;

    // Perfect day achievement
    if (totalHabits > 0 && completedToday === totalHabits) {
      message = {
        icon: <Star className="h-5 w-5 text-yellow-500" />,
        title: "Perfect Day!",
        message: `Amazing! You've completed all ${totalHabits} habits today. You're building incredible momentum!`,
        type: 'perfect_day'
      };
    }
    // Streak milestones
    else if (streakCount > 0 && streakCount % 7 === 0) {
      message = {
        icon: <Zap className="h-5 w-5 text-orange-500" />,
        title: `${streakCount} Day Streak!`,
        message: "Consistency is the key to success. Keep up the excellent work!",
        type: 'streak'
      };
    }
    // Daily completion encouragement
    else if (completedToday > 0 && completedToday >= Math.ceil(totalHabits * 0.5)) {
      message = {
        icon: <Target className="h-5 w-5 text-green-500" />,
        title: "Great Progress!",
        message: `You've completed ${completedToday} out of ${totalHabits} habits today. You're doing fantastic!`,
        type: 'completion'
      };
    }

    if (message && (!currentMessage || currentMessage.type !== message.type)) {
      setCurrentMessage(message);
      setIsVisible(true);
    }
  }, [streakCount, completedToday, totalHabits, currentMessage]);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => setCurrentMessage(null), 300);
  };

  if (!currentMessage || !isVisible) return null;

  return (
    <Card 
      className={`w-full bg-success dark:bg-success border border-border transition-all duration-300 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
      }`}
      data-testid="motivational-message"
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            {currentMessage.icon}
            <div className="space-y-1">
              <h3 className="font-medium text-success-foreground" data-testid="motivational-title">
                {currentMessage.title}
              </h3>
              <p className="text-sm text-success-foreground/80" data-testid="motivational-content">
                {currentMessage.message}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            className="text-success-foreground/60 hover:text-success-foreground"
            data-testid="button-dismiss-message"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}