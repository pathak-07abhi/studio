
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons/logo";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RootPage() {
  const bgImage = PlaceHolderImages.find((img) => img.id === "auth-background");

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      {bgImage && (
        <Image
          src={bgImage.imageUrl}
          alt={bgImage.description}
          fill
          className="object-cover"
          data-ai-hint={bgImage.imageHint}
          priority
        />
      )}
      <div className="absolute inset-0 bg-background/90 backdrop-blur-md" />

      <header className="relative z-10 animate-fade-in-down p-4 sm:p-6">
        <div className="container mx-auto flex items-center justify-between">
          <Logo />
          <Button asChild variant="outline" className="bg-transparent hover:bg-white/10">
            <Link href="/login">Login</Link>
          </Button>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center">
        <div className="container mx-auto max-w-5xl animate-fade-in-up text-center">
           <div className="mb-6">
                <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                    Now in Public Beta
                </span>
            </div>
          <h1 className="text-4xl font-bold tracking-tighter sm:text-7xl">
            Monitor, Analyze, and Enhance
            <br />
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">Well-being in Deep Space</span>
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg text-muted-foreground sm:text-xl">
            Bitbybit is an AI-powered assistant designed to provide continuous psychological and physical support for astronauts on long-duration missions.
          </p>
          <div className="mt-10">
            <Button asChild size="lg" className="group">
              <Link href="/register">
                Begin Your Mission
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
        </div>
      </main>

       <footer className="relative z-10 animate-fade-in-up py-6">
          <div className="container mx-auto text-center text-sm text-muted-foreground">
              © {new Date().getFullYear()} Bitbybit. All rights reserved.
          </div>
      </footer>
    </div>
  );
}
