
"use client";

import { useState } from "react";
import { getInterventionRecommendations } from "@/ai/flows/adaptive-intervention-recommendations";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BrainCircuit, Loader2, Wand2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { useRealtimeData } from "@/context/realtime-data-provider";

const emotionalStates = ["Stressed", "Anxious", "Fatigued", "Sad", "Overwhelmed"];

export default function InterventionRecommender() {
  const [selectedState, setSelectedState] = useState("");
  const { setRecommendedInterventions, recommendations } = useRealtimeData();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGetRecommendations = async () => {
    if (!selectedState) return;

    setIsLoading(true);
    setError(null);
    setRecommendedInterventions([], "");

    try {
      const result = await getInterventionRecommendations({ emotionalState: selectedState });
      setRecommendedInterventions(result.recommendations, selectedState);
    } catch (e) {
      setError("Failed to get recommendations. Please try again.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personalized Recommendations</CardTitle>
        <CardDescription>
          Select your current emotional state to get AI-powered intervention suggestions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="emotional-state" className="text-sm font-medium">
              How are you feeling?
            </label>
            <Select onValueChange={setSelectedState} value={selectedState}>
              <SelectTrigger id="emotional-state">
                <SelectValue placeholder="Select an emotional state" />
              </SelectTrigger>
              <SelectContent>
                {emotionalStates.map((state) => (
                  <SelectItem key={state} value={state}>
                    {state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleGetRecommendations} disabled={isLoading || !selectedState}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="mr-2 h-4 w-4" />
            )}
            Get Suggestions
          </Button>
        </div>

        {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
        
        {recommendations.length > 0 && (
          <div className="mt-6">
            <Alert>
              <BrainCircuit className="h-4 w-4" />
              <AlertTitle>Here are some suggestions for you:</AlertTitle>
              <AlertDescription>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
