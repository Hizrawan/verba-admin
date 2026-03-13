"use client";

import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { progressApi, usersApi } from "@/lib/api";
import { formatDistanceToNow } from "@/lib/date-utils";

export function RecentActivity() {
  const { data: progress } = useSWR("progress", progressApi.list, {
    fallbackData: [],
  });
  const { data: users } = useSWR("users", usersApi.list, {
    fallbackData: [],
  });

  const recentProgress = progress
    ?.slice()
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    .slice(0, 5);

  const getUserById = (userId: number) =>
    users?.find((u) => u.id === userId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentProgress && recentProgress.length > 0 ? (
            recentProgress.map((item) => {
              const user = getUserById(item.user_id);
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-lg border border-[hsl(var(--border))] p-3"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user?.photo_url} alt={user?.name} />
                    <AvatarFallback>
                      {user?.name?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[hsl(var(--foreground))] truncate">
                      {user?.name || `User ${item.user_id}`}
                    </p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">
                      {item.completed ? "Completed" : "In Progress"} - Lesson{" "}
                      {item.lesson_id}
                      {item.score > 0 && ` - Score: ${item.score}%`}
                    </p>
                  </div>
                  <div className="text-xs text-[hsl(var(--muted-foreground))]">
                    {formatDistanceToNow(new Date(item.updatedAt))}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-sm text-[hsl(var(--muted-foreground))] text-center py-8">
              No recent activity
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
