"use client";

import useSWR from "swr";
import { Card, CardContent } from "@/components/ui/card";
import { Users, BookOpen, GraduationCap, Trophy } from "lucide-react";
import { usersApi, coursesApi, examsApi, rewardsApi } from "@/lib/api";

const statCards = [
  {
    name: "Total Users",
    icon: Users,
    color: "bg-blue-500/10 text-blue-500",
    fetcher: usersApi.list,
    countKey: "users",
  },
  {
    name: "Courses",
    icon: BookOpen,
    color: "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]",
    fetcher: coursesApi.list,
    countKey: "courses",
  },
  {
    name: "Exams",
    icon: GraduationCap,
    color: "bg-orange-500/10 text-orange-500",
    fetcher: examsApi.list,
    countKey: "exams",
  },
  {
    name: "Total XP Awarded",
    icon: Trophy,
    color: "bg-yellow-500/10 text-yellow-500",
    fetcher: rewardsApi.list,
    countKey: "rewards",
    isXP: true,
  },
];

export function DashboardStats() {
  const { data: users } = useSWR("users", usersApi.list, {
    fallbackData: [],
  });
  const { data: courses } = useSWR("courses", coursesApi.list, {
    fallbackData: [],
  });
  const { data: exams } = useSWR("exams", examsApi.list, {
    fallbackData: [],
  });
  const { data: rewards } = useSWR("rewards", rewardsApi.list, {
    fallbackData: [],
  });

  const stats = [
    { ...statCards[0], value: users?.length || 0 },
    { ...statCards[1], value: courses?.length || 0 },
    { ...statCards[2], value: exams?.length || 0 },
    {
      ...statCards[3],
      value: rewards?.reduce((acc, r) => acc + (r.xp || 0), 0) || 0,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.name}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`rounded-lg p-3 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  {stat.name}
                </p>
                <p className="text-2xl font-bold text-[hsl(var(--foreground))]">
                  {stat.isXP ? stat.value.toLocaleString() : stat.value}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
