"use client";

import { useState } from "react";
import { generateStructuredPsychologicalReport } from "@/ai/flows/generate-structured-psychological-reports";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, FileText } from "lucide-react";
import { Textarea } from "../ui/textarea";

export default function ReportGenerator() {
  const [report, setReport] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [context, setContext] = useState("");

  const handleGenerateReport = async () => {
    setIsLoading(true);
    setError(null);
    setReport("");

    try {
      const result = await generateStructuredPsychologicalReport({
        emotionalStateTrends: "User has shown increasing stress levels over the past 3 days, with a drop in reported mood.",
        stressLevels: "Elevated, peaking during high-workload periods.",
        wellBeingMetrics: "Overall well-being score decreased from 88 to 72 this week.",
        additionalContext: context,
      });
      setReport(result.report);
    } catch (e) {
      setError("Failed to generate report. Please try again.");
      console.error(e);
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
            <div>
                <label htmlFor="context" className="text-sm font-medium">Additional Context (Optional)</label>
                <Textarea 
                    id="context"
                    placeholder="e.g., 'Observed fatigue during EVA prep on Day 5.'"
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                />
            </div>
            <Button onClick={handleGenerateReport} disabled={isLoading}>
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
              <div className="prose prose-sm max-w-none rounded-md border bg-muted p-4 text-sm">
                <pre className="whitespace-pre-wrap bg-transparent p-0 font-sans">{report}</pre>
              </div>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
