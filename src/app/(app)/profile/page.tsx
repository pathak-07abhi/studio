
"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Upload, ShieldCheck, Trash2, KeyRound, Camera, Eye, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useUser } from "@/firebase";

export default function ProfilePage() {
    const { user } = useUser();
    const userAvatarPlaceholder = PlaceHolderImages.find((img) => img.id === 'user-avatar');
    const [avatar, setAvatar] = useState(user?.photoURL || userAvatarPlaceholder?.imageUrl);
    const [avatarHint, setAvatarHint] = useState(userAvatarPlaceholder?.imageHint);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    useEffect(() => {
        if (user?.photoURL) {
            setAvatar(user.photoURL);
        }
    }, [user]);

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result as string);
                setAvatarHint('new avatar');
                toast({ title: "Avatar ready to be be saved." });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveAvatar = () => {
        setAvatar(userAvatarPlaceholder?.imageUrl);
        setAvatarHint(userAvatarPlaceholder?.imageHint);
        toast({ title: "Avatar removed."});
    };

    const handleSaveChanges = () => {
        toast({
            title: "Profile Updated",
            description: "Your personal information has been saved.",
        });
    };
    
    const handlePasswordChange = () => {
        toast({
            title: "Security Action",
            description: "Password change functionality not implemented in this demo.",
        });
    }

    const handleDeleteAccount = () => {
        toast({
            title: "Account Deletion",
            description: "Account deletion functionality not implemented in this demo.",
            variant: "destructive"
        });
    }
    
    const handleSwitchChange = (type: string, checked: boolean) => {
        toast({
            title: `${type} ${checked ? 'Enabled' : 'Disabled'}`,
            description: `Your ${type.toLowerCase()} preference has been updated.`,
        });
    }
    
    const astronautName = user?.displayName || 'Cmdr. Eva Rostova';

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Profile & Settings</h1>
                <p className="text-muted-foreground font-semibold">
                Manage your account and preferences.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>Update your personal details.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <Dialog>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <div className="relative group cursor-pointer">
                                        <Avatar className="h-24 w-24">
                                            {avatar && <AvatarImage src={avatar} alt={astronautName} data-ai-hint={avatarHint} />}
                                            <AvatarFallback>{astronautName.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                                            <div className="text-center text-white">
                                                <Camera className="h-6 w-6 mx-auto"/>
                                                <span className="text-xs font-bold">CHANGE</span>
                                            </div>
                                        </div>
                                    </div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DialogTrigger asChild>
                                        <DropdownMenuItem>
                                            <Eye className="mr-2 h-4 w-4" /> View Photo
                                        </DropdownMenuItem>
                                    </DialogTrigger>
                                    <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                                        <Upload className="mr-2 h-4 w-4"/> Upload Photo
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={handleRemoveAvatar} className="text-destructive">
                                        <X className="mr-2 h-4 w-4" /> Remove Photo
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                             <DialogContent className="max-w-md p-2">
                                <DialogHeader>
                                    <DialogTitle className="p-4">{astronautName}</DialogTitle>
                                </DialogHeader>
                                <div className="relative aspect-square w-full">
                                    <Avatar className="h-full w-full rounded-md">
                                        {avatar && <AvatarImage src={avatar} alt={astronautName} className="object-contain" />}
                                        <AvatarFallback className="text-5xl rounded-md">{astronautName.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                </div>
                            </DialogContent>
                        </Dialog>

                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleAvatarChange}
                            className="hidden"
                            accept="image/*"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" defaultValue={astronautName} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" defaultValue={user?.email || 'm@example.com'} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="mission-id">Mission ID</Label>
                            <Input id="mission-id" defaultValue={'HERA-X-24'} disabled />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <Input id="role" defaultValue={'Mission Commander'} disabled />
                        </div>
                    </div>
                    <Button onClick={handleSaveChanges}>
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Save Changes
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Preferences</CardTitle>
                    <CardDescription>Customize your application experience.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-lg border p-4">
                        <div className="mb-2 sm:mb-0">
                            <h3 className="font-medium">Push Notifications</h3>
                            <p className="text-sm text-muted-foreground font-semibold">Receive alerts for high stress levels and new recommendations.</p>
                        </div>
                        <Switch defaultChecked onCheckedChange={(checked) => handleSwitchChange('Push Notifications', checked)}/>
                    </div>
                     <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-lg border p-4">
                        <div className="mb-2 sm:mb-0">
                            <h3 className="font-medium">Data Retention</h3>
                            <p className="text-sm text-muted-foreground font-semibold">Automatically delete local data older than 30 days.</p>
                        </div>
                        <Switch onCheckedChange={(checked) => handleSwitchChange('Data Retention', checked)} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Account Security</CardTitle>
                    <CardDescription>Manage your account security settings.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row gap-2">
                    <Button variant="outline" onClick={handlePasswordChange}>
                        <KeyRound className="mr-2 h-4 w-4" /> 
                        Change Password
                    </Button>
                    <Button variant="destructive" onClick={handleDeleteAccount}>
                        <Trash2 className="mr-2 h-4 w-4" /> 
                        Delete Account
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
