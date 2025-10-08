
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons/logo";
import Link from "next/link";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ArrowRight } from "lucide-react";

export default function RootPage() {
  const bgImage = PlaceHolderImages.find((img) => img.id === "auth-background");

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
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
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      <header className="relative z-10 p-4 sm:p-6">
        <div className="container mx-auto flex items-center justify-between">
          <Logo />
          <Button asChild variant="outline">
            <Link href="/login">Login</Link>
          </Button>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Monitor, Analyze, and Enhance
            <br />
            Well-being in Deep Space
          </h1>
          <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
            Bitbybit is an AI-powered assistant designed to provide psychological and physical support for astronauts on long-duration missions.
          </p>
          <div className="mt-10">
            <Button asChild size="lg">
              <Link href="/register">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </main>

       <footer className="relative z-10 py-6">
          <div className="container mx-auto text-center text-sm text-muted-foreground">
              © {new Date().getFullYear()} Bitbybit. All rights reserved.
          </div>
      </footer>
    </div>
  );
}
