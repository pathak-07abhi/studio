import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { astronaut } from "@/lib/data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Upload } from "lucide-react";

export default function ProfilePage() {
    const userAvatar = PlaceHolderImages.find((img) => img.id === astronaut.avatarId);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Profile & Settings</h1>
                <p className="text-muted-foreground">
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
                        <Avatar className="h-20 w-20">
                            {userAvatar && <AvatarImage src={userAvatar.imageUrl} alt={astronaut.name} data-ai-hint={userAvatar.imageHint} />}
                            <AvatarFallback>{astronaut.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <Button variant="outline"><Upload className="mr-2 h-4 w-4"/> Change Avatar</Button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" defaultValue={astronaut.name} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" defaultValue={astronaut.email} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="mission-id">Mission ID</Label>
                            <Input id="mission-id" defaultValue={astronaut.missionId} disabled />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="role">Role</Label>
                            <Input id="role" defaultValue={astronaut.role} disabled />
                        </div>
                    </div>
                    <Button>Save Changes</Button>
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
                            <p className="text-sm text-muted-foreground">Receive alerts for high stress levels and new recommendations.</p>
                        </div>
                        <Switch defaultChecked />
                    </div>
                     <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-lg border p-4">
                        <div className="mb-2 sm:mb-0">
                            <h3 className="font-medium">Data Retention</h3>
                            <p className="text-sm text-muted-foreground">Automatically delete local data older than 30 days.</p>
                        </div>
                        <Switch />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Account Security</CardTitle>
                    <CardDescription>Manage your account security settings.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row gap-2">
                    <Button variant="outline">Change Password</Button>
                    <Button variant="destructive">Delete Account</Button>
                </CardContent>
            </Card>
        </div>
    );
}
