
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
import { Activity, Flame, HeartPulse, Loader2, Zap } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { getWorkoutsAction } from "../actions";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import type { RecoveryPlanInput } from "@/ai/flows/generate-recovery-plan";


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
  const [loadingWorkouts, setLoadingWorkouts] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const loggedIn = localStorage.getItem("loggedIn") === "true";
      const userId = localStorage.getItem("userId");
      if (!loggedIn || !userId) {
        router.replace("/login");
      } else {
        setIsCheckingAuth(false);
        fetchWorkouts(Number(userId));
      }
    }
  }, [router]);
  
  const fetchWorkouts = async (userId: number) => {
    setLoadingWorkouts(true);
    const fetchedWorkouts = await getWorkoutsAction(userId);
    setWorkouts(fetchedWorkouts);
    setLoadingWorkouts(false);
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


  if (isCheckingAuth || loadingWorkouts) {
    return (
      <div className="flex min-h-[calc(100vh-theme(spacing.14))] items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <Card>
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
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                  <BarChart data={chartData} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      tickMargin={10}
                      axisLine={false}
                    />
                     <YAxis tickFormatter={(value) => ['Low', 'Medium', 'High'][value - 1]} domain={[0, 3]}/>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar dataKey="intensity" fill="var(--color-intensity)" radius={4} />
                  </BarChart>
                </ChartContainer>
            ) : (
                <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                    No workout data for chart yet.
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
