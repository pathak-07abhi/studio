import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import InterventionRecommender from "@/components/interventions/intervention-recommender";
import { interventionCategories } from "@/lib/data";
import { Wind, Anchor, BrainCircuit, Sparkles, Activity, Leaf, Waves, Sun, Star, CheckCircle2 } from "lucide-react";
import type { LucideProps } from "lucide-react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const iconMap: { [key: string]: React.FC<LucideProps> } = {
  Wind,
  Anchor,
  BrainCircuit,
  Sparkles,
  Leaf,
  Waves,
  Sun,
  Star,
  Activity,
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
        <p className="text-muted-foreground font-semibold">
          Tools and exercises to support your mental and physical well-being.
        </p>
      </div>

      <InterventionRecommender />

      <div className="space-y-12">
        {interventionCategories.map((category) => (
          <section key={category.id}>
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight">{category.title}</h2>
              <p className="text-muted-foreground font-semibold">{category.description}</p>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {category.sessions.map((session) => {
                const image = PlaceHolderImages.find(img => img.id === session.imageId);
                return (
                  <Card key={session.id} className="group flex flex-col overflow-hidden">
                    <div className="relative h-40 w-full overflow-hidden">
                      {image && (
                        <Image
                          src={image.imageUrl}
                          alt={session.title}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          data-ai-hint={image.imageHint}
                        />
                      )}
                    </div>
                    <CardHeader className="flex-grow">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-primary/10 p-2">
                                <DynamicIcon name={session.icon} className="h-5 w-5 text-primary" />
                            </div>
                            <CardTitle className="text-lg">{session.title}</CardTitle>
                        </div>
                        <CardDescription className="pt-2">{session.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {session.notes.map((note, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                            <span className="font-semibold">{note}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
