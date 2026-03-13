"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  ArrowLeft,
  Pencil,
  Trash2,
  GripVertical,
  FileText,
  Layers,
  HelpCircle,
  AlertTriangle,
} from "lucide-react";
import {
  coursesApi,
  lessonsApi,
  type Course,
  type Lesson,
  type LessonFlashcard,
  type LessonQuestion,
} from "@/lib/api";
import Link from "next/link";

const lessonTypeIcons = {
  material: FileText,
  flashcard: Layers,
  multiple_choice: HelpCircle,
};

const lessonTypeLabels = {
  material: "Material",
  flashcard: "Flashcard",
  multiple_choice: "Quiz",
};

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = Number(params.id);

  const { data: course } = useSWR(`course-${courseId}`, () =>
    coursesApi.get(courseId)
  );
  const { data: lessons, isLoading } = useSWR(`lessons-${courseId}`, () =>
    lessonsApi.listByCourse(courseId), { fallbackData: [] }
  );

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editLesson, setEditLesson] = useState<Lesson | null>(null);
  const [deleteLesson, setDeleteLesson] = useState<Lesson | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<{
    title: string;
    type: "material" | "flashcard" | "multiple_choice";
    content: string;
    lesson_order: number;
    flashcards: LessonFlashcard[];
    questions: LessonQuestion[];
  }>({
    title: "",
    type: "material",
    content: "",
    lesson_order: 0,
    flashcards: [],
    questions: [],
  });

  const sortedLessons = lessons
    ?.slice()
    .sort((a, b) => a.lesson_order - b.lesson_order);

  const resetForm = () => {
    setFormData({
      title: "",
      type: "material",
      content: "",
      lesson_order: (lessons?.length || 0) + 1,
      flashcards: [],
      questions: [],
    });
  };

  const handleCreate = async () => {
    setIsSubmitting(true);
    try {
      await lessonsApi.create({
        ...formData,
        course_id: courseId,
      });
      mutate(`lessons-${courseId}`);
      setShowCreateDialog(false);
      resetForm();
    } catch (error) {
      console.error("Failed to create lesson:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (lesson: Lesson) => {
    setEditLesson(lesson);
    setFormData({
      title: lesson.title,
      type: lesson.type,
      content: lesson.content || "",
      lesson_order: lesson.lesson_order,
      flashcards: lesson.flashcards || [],
      questions: lesson.questions || [],
    });
  };

  const handleSave = async () => {
    if (!editLesson) return;
    setIsSubmitting(true);
    try {
      await lessonsApi.update(editLesson.id, formData);
      mutate(`lessons-${courseId}`);
      setEditLesson(null);
      resetForm();
    } catch (error) {
      console.error("Failed to update lesson:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteLesson) return;
    setIsSubmitting(true);
    try {
      await lessonsApi.delete(deleteLesson.id);
      mutate(`lessons-${courseId}`);
      setDeleteLesson(null);
    } catch (error) {
      console.error("Failed to delete lesson:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const addFlashcard = () => {
    setFormData({
      ...formData,
      flashcards: [
        ...formData.flashcards,
        {
          card_order: formData.flashcards.length + 1,
          front_text: "",
          back_text: "",
        },
      ],
    });
  };

  const updateFlashcard = (index: number, field: string, value: string) => {
    const newFlashcards = [...formData.flashcards];
    newFlashcards[index] = { ...newFlashcards[index], [field]: value };
    setFormData({ ...formData, flashcards: newFlashcards });
  };

  const removeFlashcard = (index: number) => {
    setFormData({
      ...formData,
      flashcards: formData.flashcards.filter((_, i) => i !== index),
    });
  };

  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [
        ...formData.questions,
        {
          question_order: formData.questions.length + 1,
          prompt: "",
          explanation: "",
          options: [
            { option_order: 1, option_text: "", is_correct: true },
            { option_order: 2, option_text: "", is_correct: false },
          ],
        },
      ],
    });
  };

  const updateQuestion = (index: number, field: string, value: string) => {
    const newQuestions = [...formData.questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setFormData({ ...formData, questions: newQuestions });
  };

  const updateOption = (
    qIndex: number,
    oIndex: number,
    field: string,
    value: string | boolean
  ) => {
    const newQuestions = [...formData.questions];
    const newOptions = [...(newQuestions[qIndex].options || [])];
    newOptions[oIndex] = { ...newOptions[oIndex], [field]: value };
    newQuestions[qIndex] = { ...newQuestions[qIndex], options: newOptions };
    setFormData({ ...formData, questions: newQuestions });
  };

  const addOption = (qIndex: number) => {
    const newQuestions = [...formData.questions];
    const currentOptions = newQuestions[qIndex].options || [];
    newQuestions[qIndex] = {
      ...newQuestions[qIndex],
      options: [
        ...currentOptions,
        {
          option_order: currentOptions.length + 1,
          option_text: "",
          is_correct: false,
        },
      ],
    };
    setFormData({ ...formData, questions: newQuestions });
  };

  const removeQuestion = (index: number) => {
    setFormData({
      ...formData,
      questions: formData.questions.filter((_, i) => i !== index),
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Link href="/courses">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">
                {course?.title || "Loading..."}
              </h1>
              <p className="text-[hsl(var(--muted-foreground))]">
                {course?.description || "Manage lessons for this course"}
              </p>
            </div>
          </div>
          <Button
            onClick={() => {
              resetForm();
              setShowCreateDialog(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Lesson
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lessons ({sortedLessons?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[hsl(var(--primary))] border-t-transparent" />
              </div>
            ) : sortedLessons && sortedLessons.length > 0 ? (
              <div className="space-y-2">
                {sortedLessons.map((lesson) => {
                  const Icon = lessonTypeIcons[lesson.type];
                  return (
                    <div
                      key={lesson.id}
                      className="flex items-center gap-4 rounded-lg border border-[hsl(var(--border))] p-4 transition-all hover:border-[hsl(var(--primary))]"
                    >
                      <div className="text-[hsl(var(--muted-foreground))]">
                        <GripVertical className="h-5 w-5" />
                      </div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[hsl(var(--muted))]">
                        <Icon className="h-5 w-5 text-[hsl(var(--primary))]" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-[hsl(var(--foreground))]">
                          {lesson.title}
                        </h3>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">
                          {lessonTypeLabels[lesson.type]} - Order:{" "}
                          {lesson.lesson_order}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(lesson)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteLesson(lesson)}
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
                <FileText className="h-12 w-12 text-[hsl(var(--muted-foreground))]" />
                <p className="mt-4 text-[hsl(var(--muted-foreground))]">
                  No lessons yet
                </p>
                <Button
                  className="mt-4"
                  onClick={() => {
                    resetForm();
                    setShowCreateDialog(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add first lesson
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Lesson Dialog */}
      <Dialog
        open={showCreateDialog || !!editLesson}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreateDialog(false);
            setEditLesson(null);
            resetForm();
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editLesson ? "Edit Lesson" : "Create New Lesson"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="lesson-title">Title</Label>
                <Input
                  id="lesson-title"
                  placeholder="Lesson title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lesson-type">Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: "material" | "flashcard" | "multiple_choice") =>
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="material">Material</SelectItem>
                    <SelectItem value="flashcard">Flashcard</SelectItem>
                    <SelectItem value="multiple_choice">Quiz</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lesson-order">Order</Label>
              <Input
                id="lesson-order"
                type="number"
                value={formData.lesson_order}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    lesson_order: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>

            {formData.type === "material" && (
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <textarea
                  id="content"
                  placeholder="Lesson content..."
                  className="flex min-h-[150px] w-full rounded-md border border-[hsl(var(--input))] bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-[hsl(var(--muted-foreground))] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[hsl(var(--ring))]"
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                />
              </div>
            )}

            {formData.type === "flashcard" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Flashcards</Label>
                  <Button variant="outline" size="sm" onClick={addFlashcard}>
                    <Plus className="h-4 w-4" />
                    Add Card
                  </Button>
                </div>
                {formData.flashcards.map((card, index) => (
                  <div
                    key={index}
                    className="space-y-3 rounded-lg border border-[hsl(var(--border))] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">
                        Card {index + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFlashcard(index)}
                        className="h-8 w-8 text-[hsl(var(--destructive))]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input
                      placeholder="Front text"
                      value={card.front_text}
                      onChange={(e) =>
                        updateFlashcard(index, "front_text", e.target.value)
                      }
                    />
                    <Input
                      placeholder="Back text"
                      value={card.back_text}
                      onChange={(e) =>
                        updateFlashcard(index, "back_text", e.target.value)
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {formData.type === "multiple_choice" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Questions</Label>
                  <Button variant="outline" size="sm" onClick={addQuestion}>
                    <Plus className="h-4 w-4" />
                    Add Question
                  </Button>
                </div>
                {formData.questions.map((question, qIndex) => (
                  <div
                    key={qIndex}
                    className="space-y-3 rounded-lg border border-[hsl(var(--border))] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">
                        Question {qIndex + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeQuestion(qIndex)}
                        className="h-8 w-8 text-[hsl(var(--destructive))]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input
                      placeholder="Question prompt"
                      value={question.prompt}
                      onChange={(e) =>
                        updateQuestion(qIndex, "prompt", e.target.value)
                      }
                    />
                    <Input
                      placeholder="Explanation (optional)"
                      value={question.explanation || ""}
                      onChange={(e) =>
                        updateQuestion(qIndex, "explanation", e.target.value)
                      }
                    />
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[hsl(var(--muted-foreground))]">
                          Options
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => addOption(qIndex)}
                        >
                          <Plus className="h-3 w-3" />
                          Add
                        </Button>
                      </div>
                      {question.options?.map((option, oIndex) => (
                        <div key={oIndex} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${qIndex}`}
                            checked={option.is_correct}
                            onChange={() =>
                              question.options?.forEach((_, i) =>
                                updateOption(qIndex, i, "is_correct", i === oIndex)
                              )
                            }
                            className="h-4 w-4 accent-[hsl(var(--primary))]"
                          />
                          <Input
                            placeholder={`Option ${oIndex + 1}`}
                            value={option.option_text}
                            onChange={(e) =>
                              updateOption(
                                qIndex,
                                oIndex,
                                "option_text",
                                e.target.value
                              )
                            }
                            className="flex-1"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateDialog(false);
                setEditLesson(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={editLesson ? handleSave : handleCreate}
              disabled={isSubmitting || !formData.title}
            >
              {isSubmitting
                ? "Saving..."
                : editLesson
                ? "Save Changes"
                : "Create Lesson"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteLesson} onOpenChange={() => setDeleteLesson(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[hsl(var(--destructive))]">
              <AlertTriangle className="h-5 w-5" />
              Delete Lesson
            </DialogTitle>
          </DialogHeader>
          <p className="text-[hsl(var(--muted-foreground))]">
            Are you sure you want to delete{" "}
            <span className="font-medium text-[hsl(var(--foreground))]">
              {deleteLesson?.title}
            </span>
            ? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteLesson(null)}>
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
