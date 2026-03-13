"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import useSWR, { mutate } from "swr";
import { AdminLayout } from "@/components/admin-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Trophy,
  AlertTriangle,
  Star,
  Award,
  Target,
} from "lucide-react";
import { rewardsApi, usersApi, type Reward, type User } from "@/lib/api";
import { formatDate } from "@/lib/date-utils";

export default function RewardsPage() {
  const searchParams = useSearchParams();
  const { data: rewards, isLoading } = useSWR("rewards", rewardsApi.list, {
    fallbackData: [],
  });
  const { data: users } = useSWR("users", usersApi.list, {
    fallbackData: [],
  });

  const [search, setSearch] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editReward, setEditReward] = useState<Reward | null>(null);
  const [deleteReward, setDeleteReward] = useState<Reward | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    user_id: 0,
    xp: 0,
    source: "",
  });

  useEffect(() => {
    if (searchParams.get("action") === "new") {
      setShowCreateDialog(true);
    }
  }, [searchParams]);

  const getUserById = (userId: number) => users?.find((u) => u.id === userId);

  const filteredRewards = rewards?.filter((reward) => {
    const user = getUserById(reward.user_id);
    return (
      user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      user?.email?.toLowerCase().includes(search.toLowerCase()) ||
      reward.source?.toLowerCase().includes(search.toLowerCase())
    );
  });

  // Calculate stats
  const totalXP = rewards?.reduce((acc, r) => acc + r.xp, 0) || 0;
  const uniqueUsers = new Set(rewards?.map((r) => r.user_id)).size;
  const avgXPPerUser = uniqueUsers > 0 ? Math.round(totalXP / uniqueUsers) : 0;

  const stats = [
    {
      label: "Total XP Awarded",
      value: totalXP.toLocaleString(),
      icon: Trophy,
      color: "text-yellow-500 bg-yellow-500/10",
    },
    {
      label: "Reward Events",
      value: rewards?.length || 0,
      icon: Star,
      color: "text-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10",
    },
    {
      label: "Active Users",
      value: uniqueUsers,
      icon: Award,
      color: "text-blue-500 bg-blue-500/10",
    },
    {
      label: "Avg XP per User",
      value: avgXPPerUser.toLocaleString(),
      icon: Target,
      color: "text-orange-500 bg-orange-500/10",
    },
  ];

  const resetForm = () => {
    setFormData({ user_id: 0, xp: 0, source: "" });
  };

  const handleCreate = async () => {
    setIsSubmitting(true);
    try {
      await rewardsApi.create(formData);
      mutate("rewards");
      setShowCreateDialog(false);
      resetForm();
    } catch (error) {
      console.error("Failed to create reward:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (reward: Reward) => {
    setEditReward(reward);
    setFormData({
      user_id: reward.user_id,
      xp: reward.xp,
      source: reward.source || "",
    });
  };

  const handleSave = async () => {
    if (!editReward) return;
    setIsSubmitting(true);
    try {
      await rewardsApi.update(editReward.id, formData);
      mutate("rewards");
      setEditReward(null);
      resetForm();
    } catch (error) {
      console.error("Failed to update reward:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteReward) return;
    setIsSubmitting(true);
    try {
      await rewardsApi.delete(deleteReward.id);
      mutate("rewards");
      setDeleteReward(null);
    } catch (error) {
      console.error("Failed to delete reward:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get top users by XP
  const userXPMap = new Map<number, number>();
  rewards?.forEach((r) => {
    userXPMap.set(r.user_id, (userXPMap.get(r.user_id) || 0) + r.xp);
  });
  const topUsers = Array.from(userXPMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">
              Rewards
            </h1>
            <p className="text-[hsl(var(--muted-foreground))]">
              Manage XP rewards and achievements
            </p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4" />
            Award XP
          </Button>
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

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Top Users */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Top Learners
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topUsers.length > 0 ? (
                  topUsers.map(([userId, xp], index) => {
                    const user = getUserById(userId);
                    return (
                      <div
                        key={userId}
                        className="flex items-center gap-4 rounded-lg border border-[hsl(var(--border))] p-3"
                      >
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full font-bold ${
                            index === 0
                              ? "bg-yellow-500/20 text-yellow-500"
                              : index === 1
                              ? "bg-gray-400/20 text-gray-400"
                              : index === 2
                              ? "bg-orange-400/20 text-orange-400"
                              : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"
                          }`}
                        >
                          {index + 1}
                        </div>
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user?.photo_url} alt={user?.name} />
                          <AvatarFallback>
                            {user?.name?.charAt(0).toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="truncate font-medium text-[hsl(var(--foreground))]">
                            {user?.name || "Unknown"}
                          </p>
                        </div>
                        <span className="font-bold text-[hsl(var(--primary))]">
                          {xp.toLocaleString()} XP
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-center text-sm text-[hsl(var(--muted-foreground))] py-8">
                    No rewards yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Rewards Table */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle>
                  Recent Rewards ({filteredRewards?.length || 0})
                </CardTitle>
                <div className="relative w-full sm:w-48">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
                  <Input
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-[hsl(var(--primary))] border-t-transparent" />
                </div>
              ) : filteredRewards && filteredRewards.length > 0 ? (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {filteredRewards
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    )
                    .map((reward) => {
                      const user = getUserById(reward.user_id);
                      return (
                        <div
                          key={reward.id}
                          className="flex items-center gap-4 rounded-lg border border-[hsl(var(--border))] p-3"
                        >
                          <Avatar className="h-9 w-9">
                            <AvatarImage
                              src={user?.photo_url}
                              alt={user?.name}
                            />
                            <AvatarFallback>
                              {user?.name?.charAt(0).toUpperCase() || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="truncate font-medium text-[hsl(var(--foreground))]">
                              {user?.name || "Unknown"}
                            </p>
                            <p className="text-xs text-[hsl(var(--muted-foreground))]">
                              {reward.source || "Manual award"} -{" "}
                              {formatDate(new Date(reward.createdAt))}
                            </p>
                          </div>
                          <span className="font-bold text-[hsl(var(--primary))]">
                            +{reward.xp} XP
                          </span>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(reward)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteReward(reward)}
                              className="text-[hsl(var(--destructive))] hover:text-[hsl(var(--destructive))]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Trophy className="h-12 w-12 text-[hsl(var(--muted-foreground))]" />
                  <p className="mt-4 text-[hsl(var(--muted-foreground))]">
                    No rewards found
                  </p>
                  <Button
                    className="mt-4"
                    onClick={() => setShowCreateDialog(true)}
                  >
                    <Plus className="h-4 w-4" />
                    Award first XP
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create/Edit Reward Dialog */}
      <Dialog
        open={showCreateDialog || !!editReward}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreateDialog(false);
            setEditReward(null);
            resetForm();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editReward ? "Edit Reward" : "Award XP"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>User</Label>
              <Select
                value={formData.user_id?.toString() || ""}
                onValueChange={(value) =>
                  setFormData({ ...formData, user_id: parseInt(value) })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  {users?.map((user) => (
                    <SelectItem key={user.id} value={user.id.toString()}>
                      {user.name || user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="xp">XP Amount</Label>
              <Input
                id="xp"
                type="number"
                min="0"
                value={formData.xp}
                onChange={(e) =>
                  setFormData({ ...formData, xp: parseInt(e.target.value) || 0 })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="source">Source / Reason</Label>
              <Input
                id="source"
                placeholder="e.g., Completed lesson, Daily streak"
                value={formData.source}
                onChange={(e) =>
                  setFormData({ ...formData, source: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateDialog(false);
                setEditReward(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={editReward ? handleSave : handleCreate}
              disabled={isSubmitting || !formData.user_id || formData.xp <= 0}
            >
              {isSubmitting
                ? "Saving..."
                : editReward
                ? "Save Changes"
                : "Award XP"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteReward} onOpenChange={() => setDeleteReward(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[hsl(var(--destructive))]">
              <AlertTriangle className="h-5 w-5" />
              Delete Reward
            </DialogTitle>
          </DialogHeader>
          <p className="text-[hsl(var(--muted-foreground))]">
            Are you sure you want to delete this reward of{" "}
            <span className="font-medium text-[hsl(var(--foreground))]">
              {deleteReward?.xp} XP
            </span>
            ? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteReward(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
