
'use client';

import { useState } from 'react';
import { generateStructuredPsychologicalReport } from '@/ai/flows/generate-structured-psychological-reports';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, FileText, Calendar as CalendarIcon } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { useUser, addDocumentNonBlocking } from '@/firebase';
import { useFirestore } from '@/firebase/provider';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar } from '../ui/calendar';
import { DateRange } from 'react-day-picker';
import { addDays, format } from 'date-fns';
import { cn } from '@/lib/utils';

export default function ReportGenerator() {
  const [report, setReport] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [context, setContext] = useState('');
  const [date, setDate] = useState<DateRange | undefined>({
    from: addDays(new Date(), -7),
    to: new Date(),
  });

  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleGenerateReport = async () => {
    if (!user || !firestore || !date?.from || !date?.to) {
      setError(
        'User not logged in or date range is incomplete. Cannot save report.'
      );
      return;
    }
    setIsLoading(true);
    setError(null);
    setReport('');

    try {
      const result = await generateStructuredPsychologicalReport({
        emotionalStateTrends:
          'User has shown increasing stress levels over the past 3 days, with a drop in reported mood.',
        stressLevels: 'Elevated, peaking during high-workload periods.',
        wellBeingMetrics:
          'Overall well-being score decreased from 88 to 72 this week.',
        additionalContext: context,
      });
      setReport(result.report);

      const reportsColRef = collection(firestore, 'users', user.uid, 'reports');
      addDocumentNonBlocking(reportsColRef, {
        userId: user.uid,
        timestamp: serverTimestamp(),
        reportData: result.report,
        startDate: date.from,
        endDate: date.to,
        status: 'Generated',
      });

      toast({
        title: 'Report Generated & Saved',
        description: 'The new report has been saved to your profile.',
      });
    } catch (e) {
      setError('Failed to generate report. Please try again.');
      console.error(e);
      toast({
        variant: 'destructive',
        title: 'Report Generation Failed',
        description:
          'Could not get a response from the AI. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate New Report</CardTitle>
        <CardDescription>
          Create a structured psychological assessment based on recent data.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="date" className="text-sm font-medium">
                Report Period
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="date"
                    variant={'outline'}
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !date && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date?.from ? (
                      date.to ? (
                        <>
                          {format(date.from, 'LLL dd, y')} -{' '}
                          {format(date.to, 'LLL dd, y')}
                        </>
                      ) : (
                        format(date.from, 'LLL dd, y')
                      )
                    ) : (
                      <span>Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={setDate}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <label htmlFor="context" className="text-sm font-medium">
                Additional Context (Optional)
              </label>
              <Textarea
                id="context"
                placeholder="e.g., 'Observed fatigue during EVA prep.'"
                value={context}
                onChange={e => setContext(e.target.value)}
                className="h-[40px]"
              />
            </div>
          </div>
          <Button
            onClick={handleGenerateReport}
            disabled={isLoading || !date?.from || !date?.to}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileText className="mr-2 h-4 w-4" />
            )}
            Generate Report
          </Button>
        </div>

        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

        {report && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Generated Assessment Report</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="whitespace-pre-wrap rounded-md border bg-muted p-4 font-sans text-sm">
                {report}
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
