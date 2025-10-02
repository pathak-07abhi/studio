import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { PauseCircle, PlayCircle, Mic, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function MonitorPage() {
  const videoPlaceholder = PlaceHolderImages.find(
    (img) => img.id === "video-feed-placeholder"
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Live Feed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
              {videoPlaceholder && (
                <Image
                  src={videoPlaceholder.imageUrl}
                  alt={videoPlaceholder.description}
                  layout="fill"
                  objectFit="cover"
                  data-ai-hint={videoPlaceholder.imageHint}
                />
              )}
              <div className="absolute inset-0 bg-black/20" />
              <div className="absolute bottom-4 left-4 flex gap-2">
                 <Badge variant="destructive">RECORDING</Badge>
                 <Badge variant="secondary">02:17</Badge>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="outline">
                        <Video className="mr-2 h-4 w-4" />
                        Video On
                    </Button>
                    <Button variant="outline">
                        <Mic className="mr-2 h-4 w-4" />
                        Audio On
                    </Button>
                </div>
                <div className="flex items-center gap-2">
                    <Button size="icon" variant="ghost">
                        <PauseCircle className="h-6 w-6" />
                    </Button>
                    <Button size="icon" variant="ghost">
                        <PlayCircle className="h-6 w-6" />
                    </Button>
                </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Real-time Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">Audio Waveform</h3>
              <div className="h-20 w-full rounded-md bg-muted flex items-center justify-center text-xs text-muted-foreground">
                [Waveform Visualization]
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">Emotion Detection</h3>
              <div className="space-y-3">
                <div>
                  <div className="mb-1 flex justify-between text-sm"><span>Calm</span><span>75%</span></div>
                  <Progress value={75} />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-sm"><span>Focus</span><span>88%</span></div>
                  <Progress value={88} />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-sm"><span>Anxiety</span><span>12%</span></div>
                  <Progress value={12} className="[&>div]:bg-destructive" />
                </div>
                 <div>
                  <div className="mb-1 flex justify-between text-sm"><span>Joy</span><span>5%</span></div>
                  <Progress value={5} />
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground">Model Confidence</h3>
                <div className="flex items-center justify-between rounded-lg border bg-card p-3 text-sm">
                    <span>Overall Prediction Confidence</span>
                    <Badge variant="secondary">92.5%</Badge>
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
