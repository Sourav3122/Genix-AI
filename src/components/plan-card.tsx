import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { InsurancePlan } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CheckCircle2 } from 'lucide-react';

interface PlanCardProps {
  plan: InsurancePlan;
  isSelected: boolean;
  onSelect: () => void;
}

export function PlanCard({ plan, isSelected, onSelect }: PlanCardProps) {
  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        isSelected ? 'border-primary shadow-lg ring-2 ring-primary' : 'border-border'
      )}
      onClick={onSelect}
    >
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="font-headline text-xl">{plan.name}</CardTitle>
          {isSelected && <CheckCircle2 className="h-6 w-6 text-primary" />}
        </div>
        <CardDescription>{plan.provider}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-muted-foreground">Premium</p>
            <p className="font-semibold text-lg">${plan.premium}/mo</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Deductible</p>
            <p className="font-semibold text-lg">${plan.deductible}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Co-pay</p>
            <p className="font-semibold text-lg">${plan.copay}</p>
          </div>
        </div>
        <Accordion type="single" collapsible className="mt-4 w-full">
          <AccordionItem value="item-1" className="border-b-0">
            <AccordionTrigger className="text-sm hover:no-underline">Coverage Details</AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex justify-between items-center gap-2">
                  <span>Doctor Visits:</span>
                  <span className="font-medium text-right text-foreground">{plan.coverage.doctorVisits}</span>
                </li>
                <li className="flex justify-between items-center gap-2">
                  <span>Prescriptions:</span>
                  <span className="font-medium text-right text-foreground">{plan.coverage.prescriptions}</span>
                </li>
                <li className="flex justify-between items-center gap-2">
                  <span>Emergency:</span>
                  <span className="font-medium text-right text-foreground">{plan.coverage.emergency}</span>
                </li>
                <li className="flex justify-between items-center gap-2">
                  <span>Specialists:</span>
                  <span className="font-medium text-right text-foreground">{plan.coverage.specialists}</span>
                </li>
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
