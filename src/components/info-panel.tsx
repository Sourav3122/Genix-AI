import type { InsurancePlan } from '@/lib/types';
import { PlanCard } from './plan-card';
import { ContactCard } from './contact-card';
import { ScrollArea } from './ui/scroll-area';

interface InfoPanelProps {
  plans: InsurancePlan[];
  selectedPlan: InsurancePlan;
  onSelectPlan: (plan: InsurancePlan) => void;
}

export default function InfoPanel({ plans, selectedPlan, onSelectPlan }: InfoPanelProps) {
  return (
    <aside className="hidden lg:block lg:w-1/3 bg-secondary/30">
      <ScrollArea className="h-full">
        <div className="space-y-6 p-6">
          <div>
            <h2 className="font-headline text-lg font-semibold text-foreground">
              Your Insurance Plan
            </h2>
            <p className="text-sm text-muted-foreground">
              Select a plan to see details and ask questions.
            </p>
          </div>
          <div className="space-y-4">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                isSelected={selectedPlan.id === plan.id}
                onSelect={() => onSelectPlan(plan)}
              />
            ))}
          </div>
          <ContactCard />
        </div>
      </ScrollArea>
    </aside>
  );
}
