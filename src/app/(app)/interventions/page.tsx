import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import InterventionRecommender from "@/components/interventions/intervention-recommender";
import { interventions } from "@/lib/data";
import Link from "next/link";
import { Wind, Anchor, BrainCircuit, Sparkles, Activity, ArrowRight } from "lucide-react";
import type { LucideProps } from "lucide-react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "@/components/ui/button";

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

      <div>
        <h2 className="text-2xl font-bold tracking-tight">Explore All Interventions</h2>
        <p className="text-muted-foreground">Browse our library of guided exercises.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {interventions.map((intervention) => {
          const image = PlaceHolderImages.find(img => img.id === intervention.imageId);
          return (
            <Card key={intervention.id} className="group flex flex-col overflow-hidden">
                <div className="relative h-40 w-full overflow-hidden">
                  {image && (
                    <Image
                      src={image.imageUrl}
                      alt={intervention.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      data-ai-hint={image.imageHint}
                    />
                  )}
                </div>
              <CardHeader className="flex-grow">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <DynamicIcon name={intervention.icon} className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{intervention.title}</CardTitle>
                </div>
                <CardDescription className="pt-2">{intervention.description}</CardDescription>
              </CardHeader>
              <CardFooter>
                 <Button asChild variant="outline" className="w-full">
                    <Link href="#">
                      Start Session
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </div>
  );
}
