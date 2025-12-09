'use client';

import { Quote } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { useLanguage } from '@/context/language-context';

interface InsuranceQuoteProps {
  quote: Quote;
}

export default function InsuranceQuote({ quote }: InsuranceQuoteProps) {
  const { t } = useLanguage();
  return (
    <Card className="bg-background">
      <CardHeader className="p-4">
        <CardTitle className="text-base">{quote.planName}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div>
            <p className="text-muted-foreground">{t('quote.premium')}</p>
            <p className="font-semibold">{quote.currency}{quote.premium}/mo</p>
          </div>
          <div>
            <p className="text-muted-foreground">{t('quote.deductible')}</p>
            <p className="font-semibold">{quote.currency}{quote.deductible}</p>
          </div>
          <div>
            <p className="text-muted-foreground">{t('quote.copay')}</p>
            <p className="font-semibold">{quote.currency}{quote.copay}</p>
          </div>
        </div>
        <Button className="w-full mt-4" size="sm">{t('quote.selectPlan')}</Button>
      </CardContent>
    </Card>
  );
}
