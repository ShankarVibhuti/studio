"use client";

import { useEffect, useState } from "react";
import WorkoutForm from "@/components/WorkoutForm";
import RecoveryPlan from "@/components/RecoveryPlan";
import type { RecoveryPlanOutput } from "@/ai/flows/generate-recovery-plan";
import { Dumbbell, TriangleAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  const [plan, setPlan] = useState<RecoveryPlanOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    if(typeof window !== 'undefined'){
      const storedUserId = localStorage.getItem("userId");
      if(storedUserId){
        setUserId(Number(storedUserId));
      }
    }
  }, []);

  const handleReset = () => {
    setPlan(null);
    setError(null);
    setIsLoading(false);
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 md:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-start">
        <div className="space-y-6">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl lg:text-5xl font-bold font-headline text-primary">
              Your Personal Recovery Coach
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Tell us about your workout, and our AI will generate a
              personalized recovery plan to help you bounce back stronger.
            </p>
          </div>
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <WorkoutForm
                setPlan={setPlan}
                setIsLoading={setIsLoading}
                setError={setError}
                onNewPlan={handleReset}
                userId={userId}
              />
            </CardContent>
          </Card>
        </div>
        <div className="mt-8 lg:mt-0 lg:sticky lg:top-24">
          <h2 className="text-3xl font-bold text-center mb-4">Your Recovery Plan</h2>
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg h-full min-h-[400px] bg-card">
              <Dumbbell className="w-16 h-16 text-primary animate-bounce" />
              <p className="mt-4 text-lg font-semibold text-muted-foreground">
                Generating your personalized plan...
              </p>
              <p className="text-sm text-muted-foreground">
                This may take a moment.
              </p>
            </div>
          ) : error ? (
            <Card className="bg-destructive/10 border-destructive">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <TriangleAlert className="w-12 h-12 text-destructive mb-4" />
                <h3 className="text-lg font-semibold text-destructive-foreground">An Error Occurred</h3>
                <p className="text-destructive-foreground/80">{error}</p>
              </CardContent>
            </Card>
          ) : plan ? (
            <RecoveryPlan plan={plan} />
          ) : (
            <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg h-full min-h-[400px] bg-card">
              <Dumbbell className="w-16 h-16 text-muted-foreground/30" />
              <p className="mt-4 text-lg font-semibold text-muted-foreground">
                Your plan will appear here
              </p>
              <p className="text-sm text-muted-foreground">
                Fill out the form to get started.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
