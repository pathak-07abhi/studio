"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  LayoutDashboard,
  Monitor,
  HeartPulse,
  BarChart3,
  User,
  LogOut,
  Settings,
} from "lucide-react";
import { Logo } from "@/components/icons/logo";
import { astronaut } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "../ui/button";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/monitor", icon: Monitor, label: "Monitor" },
  { href: "/interventions", icon: HeartPulse, label: "Wellness" },
  { href: "/reports", icon: BarChart3, label: "Reports" },
];

export default function SidebarContent() {
  const pathname = usePathname();
  const userAvatar = PlaceHolderImages.find((img) => img.id === astronaut.avatarId);

  return (
    <>
      <SidebarHeader>
        <Link href="/">
          <Logo />
        </Link>
      </SidebarHeader>

      <div className="p-2">
         <div className="flex items-center gap-3 rounded-md p-2 hover:bg-sidebar-accent">
          <Avatar className="h-10 w-10">
            {userAvatar && (
              <AvatarImage src={userAvatar.imageUrl} alt={astronaut.name} data-ai-hint={userAvatar.imageHint} />
            )}
            <AvatarFallback>{astronaut.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col truncate group-data-[collapsible=icon]:hidden">
            <span className="font-medium">{astronaut.name}</span>
            <span className="text-xs text-sidebar-foreground/70">{astronaut.role}</span>
          </div>
        </div>
      </div>
      
      <SidebarSeparator />

      <SidebarMenu className="flex-1 p-2">
        {navItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <Link href={item.href}>
              <SidebarMenuButton
                isActive={pathname.startsWith(item.href)}
                tooltip={item.label}
              >
                <item.icon />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>

      <SidebarSeparator />

      <SidebarFooter className="p-2">
        <SidebarMenuItem>
            <Link href="/profile">
              <SidebarMenuButton
                isActive={pathname.startsWith("/profile")}
                tooltip="Profile"
              >
                <User />
                <span>Profile</span>
              </SidebarMenuButton>
            </Link>
        </SidebarMenuItem>
        <Link href="/login">
          <Button variant="ghost" className="w-full justify-start gap-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
              <LogOut className="h-4 w-4" />
              <span className="group-data-[collapsible=icon]:hidden">Logout</span>
          </Button>
        </Link>
      </SidebarFooter>
    </>
  );
}
