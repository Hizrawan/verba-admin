"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Users,
  BookOpen,
  GraduationCap,
  Trophy,
  ArrowRight,
} from "lucide-react";

const actions = [
  {
    title: "Add New Course",
    description: "Create a new course with lessons",
    icon: BookOpen,
    href: "/courses?action=new",
    color: "text-[hsl(var(--primary))]",
  },
  {
    title: "Create Exam",
    description: "Set up a new exam for students",
    icon: GraduationCap,
    href: "/exams?action=new",
    color: "text-orange-500",
  },
  {
    title: "Manage Users",
    description: "View and edit user accounts",
    icon: Users,
    href: "/users",
    color: "text-blue-500",
  },
  {
    title: "Award XP",
    description: "Give rewards to users",
    icon: Trophy,
    href: "/rewards?action=new",
    color: "text-yellow-500",
  },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3">
          {actions.map((action) => (
            <Link key={action.title} href={action.href}>
              <div className="flex items-center gap-4 rounded-lg border border-[hsl(var(--border))] p-4 transition-colors hover:bg-[hsl(var(--muted))]">
                <div className={`rounded-lg bg-[hsl(var(--muted))] p-2 ${action.color}`}>
                  <action.icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[hsl(var(--foreground))]">
                    {action.title}
                  </p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">
                    {action.description}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
