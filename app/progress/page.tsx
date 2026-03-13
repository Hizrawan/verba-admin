"use client";

import { useState } from "react";
import useSWR from "swr";
import { AdminLayout } from "@/components/admin-layout";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Search,
  BarChart3,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingUp,
} from "lucide-react";
import {
  progressApi,
  usersApi,
  coursesApi,
  lessonsApi,
  type Progress,
  type User,
  type Course,
} from "@/lib/api";
import { formatDate } from "@/lib/date-utils";

export default function ProgressPage() {
  const { data: progress, isLoading } = useSWR("progress", progressApi.list, {
    fallbackData: [],
  });
  const { data: users } = useSWR("users", usersApi.list, {
    fallbackData: [],
  });
  const { data: courses } = useSWR("courses", coursesApi.list, {
    fallbackData: [],
  });

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterCourse, setFilterCourse] = useState<string>("all");

  const getUserById = (userId: number) => users?.find((u) => u.id === userId);

  const filteredProgress = progress?.filter((p) => {
    const user = getUserById(p.user_id);
    const matchesSearch =
      user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      user?.email?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "completed" && p.completed) ||
      (filterStatus === "in-progress" && !p.completed);
    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const totalProgress = progress?.length || 0;
  const completedCount = progress?.filter((p) => p.completed).length || 0;
  const averageScore =
    progress && progress.length > 0
      ? Math.round(
          progress.reduce((acc, p) => acc + p.score, 0) / progress.length
        )
      : 0;
  const totalWrongAnswers =
    progress?.reduce((acc, p) => acc + p.wrong_count, 0) || 0;

  const stats = [
    {
      label: "Total Progress Records",
      value: totalProgress,
      icon: BarChart3,
      color: "text-blue-500 bg-blue-500/10",
    },
    {
      label: "Completed Lessons",
      value: completedCount,
      icon: CheckCircle2,
      color: "text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10",
    },
    {
      label: "Average Score",
      value: `${averageScore}%`,
      icon: TrendingUp,
      color: "text-orange-500 bg-orange-500/10",
    },
    {
      label: "Total Wrong Answers",
      value: totalWrongAnswers,
      icon: XCircle,
      color: "text-[hsl(var(--destructive))] bg-[hsl(var(--destructive))]/10",
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">
            Progress
          </h1>
          <p className="text-[hsl(var(--muted-foreground))]">
            Track user learning progress across courses
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`rounded-lg p-3 ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">
                      {stat.label}
                    </p>
                    <p className="text-2xl font-bold text-[hsl(var(--foreground))]">
                      {stat.value}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Progress Table */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>
                Progress Records ({filteredProgress?.length || 0})
              </CardTitle>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative w-full sm:w-48">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
                  <Input
                    placeholder="Search users..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-full sm:w-36">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[hsl(var(--primary))] border-t-transparent" />
              </div>
            ) : filteredProgress && filteredProgress.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[hsl(var(--border))]">
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        User
                      </th>
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Lesson ID
                      </th>
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Status
                      </th>
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Score
                      </th>
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Wrong Answers
                      </th>
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Updated
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProgress.map((item) => {
                      const user = getUserById(item.user_id);
                      return (
                        <tr
                          key={item.id}
                          className="border-b border-[hsl(var(--border))] last:border-0"
                        >
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage
                                  src={user?.photo_url}
                                  alt={user?.name}
                                />
                                <AvatarFallback>
                                  {user?.name?.charAt(0).toUpperCase() || "U"}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <span className="font-medium text-[hsl(var(--foreground))]">
                                  {user?.name || "Unknown"}
                                </span>
                                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                                  {user?.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 text-[hsl(var(--muted-foreground))]">
                            Lesson {item.lesson_id}
                          </td>
                          <td className="py-4">
                            {item.completed ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[hsl(var(--primary))]/10 px-2 py-1 text-xs font-medium text-[hsl(var(--primary))]">
                                <CheckCircle2 className="h-3 w-3" />
                                Completed
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/10 px-2 py-1 text-xs font-medium text-yellow-500">
                                <Clock className="h-3 w-3" />
                                In Progress
                              </span>
                            )}
                          </td>
                          <td className="py-4">
                            <span
                              className={`font-medium ${
                                item.score >= 70
                                  ? "text-[hsl(var(--primary))]"
                                  : item.score >= 50
                                  ? "text-yellow-500"
                                  : "text-[hsl(var(--destructive))]"
                              }`}
                            >
                              {item.score}%
                            </span>
                          </td>
                          <td className="py-4 text-[hsl(var(--muted-foreground))]">
                            {item.wrong_count}
                          </td>
                          <td className="py-4 text-[hsl(var(--muted-foreground))]">
                            {formatDate(new Date(item.updatedAt))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <BarChart3 className="h-12 w-12 text-[hsl(var(--muted-foreground))]" />
                <p className="mt-4 text-[hsl(var(--muted-foreground))]">
                  No progress records found
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
