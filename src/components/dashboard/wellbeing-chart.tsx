"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { wellBeingData } from "@/lib/data";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Legend } from "recharts";

const chartConfig = {
  Stress: {
    label: "Stress",
    color: "hsl(var(--destructive))",
  },
  Focus: {
    label: "Focus",
    color: "hsl(var(--primary))",
  },
  Mood: {
    label: "Mood",
    color: "hsl(var(--accent))",
  },
};

export default function WellbeingChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Well-being Trends</CardTitle>
        <CardDescription>Daily metrics over the last 7 days</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
            <AreaChart data={wellBeingData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <defs>
                    <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartConfig.Stress.color} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={chartConfig.Stress.color} stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartConfig.Focus.color} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={chartConfig.Focus.color} stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartConfig.Mood.color} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={chartConfig.Mood.color} stopOpacity={0.1}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                <ChartTooltip
                    cursor={{ stroke: "hsl(var(--border))", strokeWidth: 2, strokeDasharray: "3 3" }}
                    content={<ChartTooltipContent />}
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Area type="monotone" dataKey="Stress" stroke={chartConfig.Stress.color} fillOpacity={1} fill="url(#colorStress)" strokeWidth={2} />
                <Area type="monotone" dataKey="Focus" stroke={chartConfig.Focus.color} fillOpacity={1} fill="url(#colorFocus)" strokeWidth={2} />
                <Area type="monotone" dataKey="Mood" stroke={chartConfig.Mood.color} fillOpacity={1} fill="url(#colorMood)" strokeWidth={2} />
            </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
