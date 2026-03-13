"use client";

import { useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Settings, Server, Key, Save } from "lucide-react";

export default function SettingsPage() {
  const [apiUrl, setApiUrl] = useState(
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    // In a real app, this would save to environment variables or a config file
    setTimeout(() => {
      setIsSaving(false);
    }, 1000);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">
            Settings
          </h1>
          <p className="text-[hsl(var(--muted-foreground))]">
            Configure your admin dashboard settings
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* API Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                API Configuration
              </CardTitle>
              <CardDescription>
                Configure the backend API connection
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="api-url">API Base URL</Label>
                <Input
                  id="api-url"
                  placeholder="http://localhost:3001/api"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                />
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  Set the NEXT_PUBLIC_API_URL environment variable to change this permanently.
                </p>
              </div>
              <Button onClick={handleSave} disabled={isSaving}>
                <Save className="h-4 w-4" />
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </CardContent>
          </Card>

          {/* Authentication */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Authentication
              </CardTitle>
              <CardDescription>
                Manage authentication settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="token">Bearer Token</Label>
                <Input
                  id="token"
                  type="password"
                  placeholder="Enter your authentication token"
                />
                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                  Used for authenticating API requests. Get this from your backend.
                </p>
              </div>
              <Button variant="outline">
                Update Token
              </Button>
            </CardContent>
          </Card>

          {/* About */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                About Verba Admin
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-lg border border-[hsl(var(--border))] p-4">
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">
                      Version
                    </p>
                    <p className="text-lg font-semibold text-[hsl(var(--foreground))]">
                      1.0.0
                    </p>
                  </div>
                  <div className="rounded-lg border border-[hsl(var(--border))] p-4">
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">
                      Framework
                    </p>
                    <p className="text-lg font-semibold text-[hsl(var(--foreground))]">
                      Next.js 15
                    </p>
                  </div>
                  <div className="rounded-lg border border-[hsl(var(--border))] p-4">
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">
                      License
                    </p>
                    <p className="text-lg font-semibold text-[hsl(var(--foreground))]">
                      MIT
                    </p>
                  </div>
                </div>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  Verba Admin is the administration dashboard for the Verba language learning
                  platform. It provides tools to manage users, courses, lessons, exams,
                  progress tracking, and rewards.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
