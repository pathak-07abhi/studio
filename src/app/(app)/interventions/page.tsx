import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import InterventionRecommender from "@/components/interventions/intervention-recommender";
import { interventions } from "@/lib/data";
import Link from "next/link";
import { Wind, Anchor, BrainCircuit, Sparkles, Activity } from "lucide-react";
import type { LucideProps } from "lucide-react";

const iconMap: { [key: string]: React.FC<LucideProps> } = {
  Wind,
  Anchor,
  BrainCircuit,
  Sparkles,
};

const DynamicIcon = ({ name, ...props }: { name: string } & LucideProps) => {
    const IconComponent = iconMap[name];
    if (!IconComponent) return <Activity {...props} />;
    return <IconComponent {...props} />;
};

export default function InterventionsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Wellness Hub</h1>
        <p className="text-muted-foreground">
          Tools and exercises to support your mental and physical well-being.
        </p>
      </div>

      <InterventionRecommender />

      <Card>
        <CardHeader>
          <CardTitle>Explore All Interventions</CardTitle>
          <CardDescription>Browse our library of guided exercises.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {interventions.map((intervention) => (
            <Link href="#" key={intervention.id}>
              <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm transition-shadow hover:shadow-md">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-primary/10 p-3">
                    <DynamicIcon name={intervention.icon} className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{intervention.title}</h3>
                    <p className="text-sm text-muted-foreground">{intervention.description}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
