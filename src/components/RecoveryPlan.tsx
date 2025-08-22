import type { RecoveryPlanOutput } from "@/lib/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Apple, GlassWater, HeartPulse, Sparkles } from "lucide-react";

type RecoveryPlanProps = {
  plan: RecoveryPlanOutput;
};

const SectionCard = ({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-start gap-4">
    <div className="flex-shrink-0 mt-1">{icon}</div>
    <div>
      <h3 className="font-semibold text-lg">{title}</h3>
      <div className="text-muted-foreground">{children}</div>
    </div>
  </div>
);

export default function RecoveryPlan({ plan }: RecoveryPlanProps) {
  return (
    <Card className="w-full shadow-lg animate-in fade-in-50 duration-500">
      <CardHeader>
        <CardTitle>Your Personalized Plan</CardTitle>
        <CardDescription>
          Follow these steps to recover effectively.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {plan.stretches && plan.stretches.length > 0 && (
          <SectionCard
            icon={<HeartPulse className="h-6 w-6 text-primary" />}
            title="Stretches & Mobility"
          >
            <Accordion type="single" collapsible className="w-full">
              {plan.stretches.map((stretch, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger>{stretch.name}</AccordionTrigger>
                  <AccordionContent>{stretch.description}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </SectionCard>
        )}

        {plan.snackSuggestion && (
          <SectionCard
            icon={<Apple className="h-6 w-6 text-primary" />}
            title="Snack Suggestion"
          >
            <p>{plan.snackSuggestion}</p>
          </SectionCard>
        )}

        {plan.hydrationAdvice && (
          <SectionCard
            icon={<GlassWater className="h-6 w-6 text-primary" />}
            title="Hydration Advice"
          >
            <p>{plan.hydrationAdvice}</p>
          </SectionCard>
        )}

        {plan.additionalTips && plan.additionalTips.length > 0 && (
          <SectionCard
            icon={<Sparkles className="h-6 w-6 text-primary" />}
            title="Additional Tips"
          >
            <ul className="list-disc space-y-2 pl-5">
              {plan.additionalTips.map((tip, index) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
          </SectionCard>
        )}
      </CardContent>
    </Card>
  );
}
