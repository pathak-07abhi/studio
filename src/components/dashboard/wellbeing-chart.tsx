
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { useRealtimeData } from "@/context/realtime-data-provider";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { format } from 'date-fns';

const chartConfig = {
  stress: {
    label: "Stress",
    color: "hsl(var(--destructive))",
  },
  focus: {
    label: "Focus",
    color: "hsl(var(--primary))",
  },
  mood: {
    label: "Mood",
    color: "hsl(var(--accent))",
  },
};

export default function WellbeingChart() {
  const { history } = useRealtimeData();

  const formattedHistory = history.map(item => ({
    ...item,
    time: format(new Date(item.timestamp), 'HH:mm:ss')
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Well-being Trends</CardTitle>
        <CardDescription>
          {history.length > 0 
            ? "Live metrics from your monitoring session."
            : "Start a monitoring session to see your live data."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
            <AreaChart data={formattedHistory} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <defs>
                    <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartConfig.stress.color} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={chartConfig.stress.color} stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartConfig.focus.color} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={chartConfig.focus.color} stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartConfig.mood.color} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={chartConfig.mood.color} stopOpacity={0.1}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
                <ChartTooltip
                    cursor={{ stroke: "hsl(var(--border))", strokeWidth: 2, strokeDasharray: "3 3" }}
                    content={<ChartTooltipContent />}
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Area type="monotone" dataKey="stress" name="Stress" stroke={chartConfig.stress.color} fillOpacity={1} fill="url(#colorStress)" strokeWidth={2} />
                <Area type="monotone" dataKey="focus" name="Focus" stroke={chartConfig.focus.color} fillOpacity={1} fill="url(#colorFocus)" strokeWidth={2} />
                <Area type="monotone" dataKey="mood" name="Mood" stroke={chartConfig.mood.color} fillOpacity={1} fill="url(#colorMood)" strokeWidth={2} />
            </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
