
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, LifeBuoy, LogOut, Settings, User, Menu } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Logo } from "@/components/icons/logo";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "../ui/sheet";
import SupportDialog from "./support-dialog";
import { useRealtimeData } from "@/context/realtime-data-provider";
import { formatDistanceToNow } from "date-fns";
import * as LucideIcons from "lucide-react";
import { useAuth, useUser } from "@/firebase";
import { signOut } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "../theme-toggle";

type IconName = keyof typeof LucideIcons;

const DynamicIcon = ({ name, ...props }: { name: string } & LucideIcons.LucideProps) => {
    const IconComponent = LucideIcons[name as IconName] as React.FC<LucideIcons.LucideProps>;

    if (!IconComponent) {
        return <LucideIcons.AlertCircle {...props} />;
    }

    return <IconComponent {...props} />;
};


const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/monitor", label: "Live Monitoring" },
  { href: "/interventions", label: "Wellness Hub" },
  { href: "/reports", label: "Reports & Analytics" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();
  const { toast } = useToast();
  
  const userAvatarPlaceholder = PlaceHolderImages.find((img) => img.id === 'user-avatar');
  const userAvatar = user?.photoURL || userAvatarPlaceholder?.imageUrl;
  const astronautName = user?.displayName || 'Cmdr. Eva Rostova';

  const { activityFeed } = useRealtimeData();

  const handleLogout = async () => {
    try {
      if (!auth) return;
      await signOut(auth);
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
      router.push('/login');
    } catch (error) {
      console.error("Logout failed:", error);
      toast({
        variant: "destructive",
        title: "Logout Failed",
        description: "An error occurred while logging out.",
      });
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <Link href="/" className="mr-6 hidden md:flex">
        <Logo />
      </Link>
      
      <Sheet>
        <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Open navigation menu</span>
            </Button>
        </SheetTrigger>
        <SheetContent side="left">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <nav className="grid gap-6 text-lg font-medium">
                <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
                    <Logo />
                </Link>
                {navItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            "transition-colors hover:text-foreground",
                            pathname.startsWith(item.href)
                                ? "text-foreground"
                                : "text-muted-foreground"
                        )}
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>
        </SheetContent>
      </Sheet>

      <div className="md:hidden">
        <Link href="/">
          <Logo />
        </Link>
      </div>
      
      <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "transition-colors hover:text-foreground",
              pathname.startsWith(item.href)
                ? "text-foreground font-semibold"
                : "text-muted-foreground font-semibold"
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      
      <div className="flex flex-1 items-center justify-end gap-2 md:gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full relative">
                <Bell className="h-5 w-5" />
                {activityFeed.length > 0 && (
                    <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                    </span>
                )}
                <span className="sr-only">Toggle notifications</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {activityFeed.length > 0 ? (
              activityFeed.map((activity) => (
                <DropdownMenuItem 
                  key={activity.id} 
                  className={cn(
                    "flex items-start gap-3 p-2",
                    activity.type === 'emergency' && 'notification-emergency'
                  )}
                >
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                        <DynamicIcon name={activity.icon} className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-medium leading-tight">{activity.title}</p>
                        <p className="text-xs text-muted-foreground font-semibold">
                          {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                        </p>
                    </div>
                </DropdownMenuItem>
              ))
            ) : (
              <p className="p-4 text-center text-sm text-muted-foreground font-semibold">No new notifications</p>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar className="h-8 w-8">
                {userAvatar && <AvatarImage src={userAvatar} alt={astronautName} data-ai-hint={userAvatarPlaceholder?.imageHint} />}
                <AvatarFallback>{astronautName.charAt(0)}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{astronautName}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <Link href="/profile" passHref>
                <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                </DropdownMenuItem>
            </Link>
            <Link href="/profile" passHref>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
            </Link>
            <SupportDialog />
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              <ThemeToggle />
            </DropdownMenuItem>
            <DropdownMenuSeparator />
             <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
