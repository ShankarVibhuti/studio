
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Activity, Dumbbell, Flame, HeartPulse, Lightbulb, Loader2, Zap, Award, Trophy, Star, Medal } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { getWorkoutsAction, getWorkoutSuggestionsAction, getAchievementsAction } from "../actions";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import type { RecoveryPlanInput, WorkoutSuggestionOutput } from "@/lib/types";
import type { Achievement } from "@/lib/achievements";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


type WorkoutEntry = {
    date: string;
    input: RecoveryPlanInput;
};

const chartConfig = {
  intensity: {
    label: "Intensity",
    color: "hsl(var(--primary))",
  },
};

export default function DashboardPage() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);
  const [suggestions, setSuggestions] = useState<WorkoutSuggestionOutput['suggestions']>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [suggestionError, setSuggestionError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const loggedIn = localStorage.getItem("loggedIn") === "true";
      const userId = localStorage.getItem("userId");
      if (!loggedIn || !userId) {
        router.replace("/login");
      } else {
        setIsCheckingAuth(false);
        fetchData(Number(userId));
      }
    }
  }, [router]);
  
  const fetchData = async (userId: number) => {
    setLoading(true);
    const [fetchedWorkouts, suggestionsResult, fetchedAchievements] = await Promise.all([
        getWorkoutsAction(userId),
        getWorkoutSuggestionsAction(userId),
        getAchievementsAction(userId)
    ]);
    
    setWorkouts(fetchedWorkouts);
    setAchievements(fetchedAchievements);

    if (suggestionsResult.success) {
        setSuggestions(suggestionsResult.suggestions.suggestions);
    } else {
        setSuggestionError(suggestionsResult.error);
    }

    setLoading(false);
  }

  const chartData = workouts
    .slice(0, 6) // Get last 6 workouts for chart
    .map(workout => ({
        month: format(parseISO(workout.date), 'MMM'),
        intensity: workout.input.intensity === 'high' ? 3 : workout.input.intensity === 'medium' ? 2 : 1
    }))
    .reverse();

    const summaryStats = {
        totalWorkouts: workouts.length,
        avgIntensity: workouts.length > 0 ? (
            ()=>{
                const total = workouts.reduce((acc, w) => acc + (w.input.intensity === 'high' ? 3 : w.input.intensity === 'medium' ? 2 : 1), 0);
                const avg = total / workouts.length;
                if (avg > 2.5) return 'High';
                if (avg > 1.5) return 'Medium';
                return 'Low';
            }
        )() : 'N/A',
        avgDuration: workouts.length > 0 ? (
            Math.round(workouts.reduce((acc, w) => acc + w.input.duration, 0) / workouts.length)
        ) : 0,
    }


  if (isCheckingAuth || loading) {
    return (
      <div className="flex min-h-[calc(100vh-theme(spacing.14))] items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  const iconMap: Record<string, React.ElementType> = {
    'First Workout!': Award,
    '5 Workouts!': Medal,
    '10 Workouts!': Trophy,
    'High Flyer': Flame,
    'Zen Master': Star,
  };

  return (
    <div className="container mx-auto max-w-7xl p-4 py-8 md:p-8">
      <h1 className="text-3xl font-bold font-headline mb-6">Dashboard</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Workouts</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.totalWorkouts}</div>
            <p className="text-xs text-muted-foreground">Keep going!</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Intensity</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.avgIntensity}</div>
            <p className="text-xs text-muted-foreground">Based on all workouts.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Duration</CardTitle>
            <HeartPulse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summaryStats.avgDuration} min</div>
            <p className="text-xs text-muted-foreground">Across all workouts.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Workout</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
                {workouts.length > 0 ? formatDistanceToNow(parseISO(workouts[0].date), {addSuffix: true}) : 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">Time to plan another!</p>
          </CardContent>
        </Card>
      </div>

       <Card className="mt-6">
            <CardHeader>
                <CardTitle>Achievements</CardTitle>
                <CardDescription>Badges you've earned from your hard work.</CardDescription>
            </CardHeader>
            <CardContent>
                {achievements.length > 0 ? (
                <TooltipProvider>
                    <div className="flex flex-wrap gap-4">
                        {achievements.map((badge) => {
                             const Icon = iconMap[badge.name] || Award;
                             return (
                                <Tooltip key={badge.name}>
                                    <TooltipTrigger>
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="p-3 rounded-full bg-primary/10 border-2 border-primary/20">
                                                <Icon className="h-8 w-8 text-primary" />
                                            </div>
                                            <p className="text-xs font-medium text-muted-foreground">{badge.name}</p>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{badge.description}</p>
                                    </TooltipContent>
                                </Tooltip>
                             )
                        })}
                    </div>
                </TooltipProvider>
                ) : (
                     <div className="flex flex-col items-center justify-center h-40 text-center border-2 border-dashed rounded-lg">
                        <Award className="w-10 h-10 text-muted-foreground/50 mb-2" />
                        <p className="font-semibold text-muted-foreground">
                            No badges yet!
                        </p>
                        <p className="text-sm text-muted-foreground/80 max-w-xs">
                             Keep logging your workouts to start earning badges.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Recent Workouts</CardTitle>
            <CardDescription>
              A log of your most recent activities.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Workout</TableHead>
                  <TableHead>Intensity</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workouts.slice(0, 5).map((workout, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{workout.input.workoutType}</TableCell>
                    <TableCell>
                      <Badge variant={workout.input.intensity === 'high' ? 'destructive' : workout.input.intensity === 'medium' ? 'secondary' : 'default'} className="capitalize">{workout.input.intensity}</Badge>
                    </TableCell>
                    <TableCell>{workout.input.duration} min</TableCell>
                    <TableCell>{formatDistanceToNow(parseISO(workout.date), {addSuffix: true})}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Workout Intensity Overview</CardTitle>
            <CardDescription>Your last {chartData.length} workouts.</CardDescription>
          </CardHeader>
          <CardContent>
             {chartData.length > 0 ? (
                <ChartContainer config={chartConfig} className="h-[280px] w-full">
                  <BarChart data={chartData} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                    />
                     <YAxis tickFormatter={(value) => ['Low', 'Medium', 'High'][value - 1]} domain={[0, 3]} ticks={[1,2,3]}/>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar dataKey="intensity" fill="var(--color-intensity)" radius={4} />
                  </BarChart>
                </ChartContainer>
            ) : (
                <div className="flex items-center justify-center h-[280px] text-muted-foreground">
                    No workout data for chart yet.
                </div>
            )}
          </CardContent>
        </Card>
      </div>

       <Card className="mt-6">
            <CardHeader>
                <CardTitle>Future Workout Suggestions</CardTitle>
                <CardDescription>AI-powered recommendations based on your recent activity.</CardDescription>
            </CardHeader>
            <CardContent>
                {suggestions.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {suggestions.map((s, i) => (
                            <div key={i} className="bg-card border rounded-lg p-4 flex flex-col">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="bg-primary/10 p-2 rounded-full">
                                        <Dumbbell className="h-5 w-5 text-primary" />
                                    </span>
                                    <h4 className="font-semibold">{s.workoutType}</h4>
                                </div>
                                <p className="text-sm text-muted-foreground mb-3 flex-grow">{s.reasoning}</p>
                                <div className="flex justify-between items-center text-sm border-t pt-3">
                                    <Badge variant="outline" className="capitalize">{s.intensity}</Badge>
                                    <span className="text-muted-foreground">{s.duration} min</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                     <div className="flex flex-col items-center justify-center h-48 text-center border-2 border-dashed rounded-lg">
                        <Lightbulb className="w-10 h-10 text-muted-foreground/50 mb-2" />
                        <p className="font-semibold text-muted-foreground">
                            {suggestionError ? "Couldn't generate suggestions" : "No suggestions yet"}
                        </p>
                        <p className="text-sm text-muted-foreground/80 max-w-xs">
                             {suggestionError || "Log a few more workouts and your personalized suggestions will appear here."}
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    </div>
  );
}
