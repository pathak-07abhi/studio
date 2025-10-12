
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons/logo";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ArrowDown, MoveRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RootPage() {
  const bgImage = PlaceHolderImages.find((img) => img.id === "home-background-iss");
  const featuresBgImage = PlaceHolderImages.find((img) => img.id === "features-background");
  const featureImages = [
    PlaceHolderImages.find((img) => img.id === "feature-earth"),
    PlaceHolderImages.find((img) => img.id === "feature-habitat"),
    PlaceHolderImages.find((img) => img.id === "feature-nebula"),
  ].filter(Boolean);

  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [showFeatures, setShowFeatures] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(true);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (window.innerWidth < 768) return; // Disable parallax on mobile
      const { clientX, clientY } = event;
      const x = (clientX / window.innerWidth - 0.5) * 30;
      const y = (clientY / window.innerHeight - 0.5) * 30;
      setParallax({ x, y });
    };

    const handleScroll = () => {
      setShowScrollHint(window.scrollY < 50);
      if (window.scrollY > window.innerHeight / 2) {
        setShowFeatures(true);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);


  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <div className="relative h-screen w-full flex-col overflow-hidden flex">
        {bgImage && (
          <Image
            src={bgImage.imageUrl}
            alt={bgImage.description}
            fill
            className="object-cover transition-transform duration-500 ease-out"
            data-ai-hint={bgImage.imageHint}
            style={{
              transform: `scale(1.1) translate(${parallax.x}px, ${parallax.y}px)`,
            }}
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute inset-0 bg-background/50" />

        <header className="relative z-10 animate-fade-in-down p-4 sm:p-6">
          <div className="container mx-auto flex items-center justify-between">
            <Link href="/">
              <Logo />
            </Link>
            <nav className="hidden items-center gap-6 text-sm md:flex">
              <Link href="/dashboard" className="text-muted-foreground transition-colors hover:text-foreground font-semibold">Dashboard</Link>
              <Link href="/monitor" className="text-muted-foreground transition-colors hover:text-foreground font-semibold">Monitor</Link>
              <Link href="/interventions" className="text-muted-foreground transition-colors hover:text-foreground font-semibold">Wellness</Link>
            </nav>
            <Button asChild variant="outline" className="font-bold border-white/20 bg-transparent transition-all duration-300 hover:scale-105 hover:border-white/50 hover:bg-white/10 hover:backdrop-blur-sm">
              <Link href="/login">Login</Link>
            </Button>
          </div>
        </header>

        <main className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
          <div className="container mx-auto max-w-5xl animate-fade-in-up">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-7xl [text-shadow:0_2px_10px_hsl(var(--background)/0.5)]">
              AI-Powered Support
              <br />
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">for Deep Space Missions</span>
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-lg text-muted-foreground sm:text-xl font-semibold">
              Bitbybit provides continuous psychological and physical well-being analysis for astronauts, ensuring mission success and crew health.
            </p>
            <div className="mt-10">
              <div className="btn-gradient-border inline-block">
                <Button asChild size="lg" className="group font-bold bg-background text-white hover:bg-background/80">
                  <Link href="/dashboard">
                    <span className="transition-transform duration-300 group-hover:scale-105">Access Mission Control</span>
                    <MoveRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </main>

        <footer className={cn(
          "relative z-10 animate-fade-in-up py-10 transition-all duration-500",
          !showScrollHint && "opacity-0 translate-y-4"
        )}>
            <div className="container mx-auto flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
                <p className="font-semibold">Scroll to discover</p>
                <ArrowDown className="h-5 w-5 animate-bounce" />
            </div>
        </footer>
      </div>

      <div className={cn(
          "relative transition-opacity duration-1000",
          showFeatures ? 'opacity-100' : 'opacity-0'
        )}>
        {featuresBgImage && (
            <Image
                src={featuresBgImage.imageUrl}
                alt={featuresBgImage.description}
                fill
                className="object-cover"
                data-ai-hint={featuresBgImage.imageHint}
                style={{
                  transform: `translateY(${parallax.y * 2}px)`,
                }}
            />
        )}
        <div className="absolute inset-0 bg-background/80" />
        <div className="relative py-20">
            <div className="container mx-auto">
            <div className="mb-12 text-center">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Explore the Frontier</h2>
                <p className="mt-4 text-lg text-muted-foreground font-semibold">Visualizing the journey ahead.</p>
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {featureImages.map((image, index) => image && (
                <div key={image.id} className="group relative h-96 overflow-hidden rounded-lg">
                    <Image
                    src={image.imageUrl}
                    alt={image.description}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={image.imageHint}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-0 p-6">
                    <h3 className="text-xl font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.5)]">
                        {image.id.split('-')[1].charAt(0).toUpperCase() + image.id.split('-')[1].slice(1)}
                    </h3>
                    <p className="text-sm text-white/80">{image.description}</p>
                    </div>
                </div>
                ))}
            </div>
            </div>
        </div>
      </div>

    </div>
  );
}
