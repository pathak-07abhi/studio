
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons/logo";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ArrowDown, MoveRight } from "lucide-react";

export default function RootPage() {
  const bgImage = PlaceHolderImages.find((img) => img.id === "home-background-iss");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      setMousePosition({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  useEffect(() => {
    const parallaxX = (mousePosition.x / window.innerWidth - 0.5) * 30;
    const parallaxY = (mousePosition.y / window.innerHeight - 0.5) * 30;
    setParallax({ x: parallaxX, y: parallaxY });
  }, [mousePosition]);


  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background text-foreground">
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
            <Link href="/dashboard" className="text-muted-foreground transition-colors hover:text-foreground">Dashboard</Link>
            <Link href="/monitor" className="text-muted-foreground transition-colors hover:text-foreground">Monitor</Link>
            <Link href="/interventions" className="text-muted-foreground transition-colors hover:text-foreground">Wellness</Link>
          </nav>
          <Button asChild variant="outline" className="bg-transparent hover:bg-white/10">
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
          <p className="mx-auto mt-6 max-w-3xl text-lg text-muted-foreground sm:text-xl">
            Bitbybit provides continuous psychological and physical well-being analysis for astronauts, ensuring mission success and crew health.
          </p>
          <div className="mt-10">
            <Button asChild size="lg" className="group">
              <Link href="/dashboard">
                Access Mission Control
                <MoveRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
        </div>
      </main>

       <footer className="relative z-10 animate-fade-in-up py-10">
          <div className="container mx-auto flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
              <p>Scroll to discover</p>
              <ArrowDown className="h-5 w-5 animate-bounce" />
          </div>
      </footer>
    </div>
  );
}
