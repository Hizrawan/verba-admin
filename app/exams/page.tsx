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
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  GraduationCap,
  AlertTriangle,
  HelpCircle,
  Link2,
} from "lucide-react";
import {
  examsApi,
  coursesApi,
  lessonsApi,
  type Exam,
  type Course,
  type Lesson,
  type ExamQuestion,
} from "@/lib/api";
import { formatDate } from "@/lib/date-utils";

export default function ExamsPage() {
  const searchParams = useSearchParams();
  const { data: exams, isLoading } = useSWR("exams", examsApi.list, {
    fallbackData: [],
  });
  const { data: courses } = useSWR("courses", coursesApi.list, {
    fallbackData: [],
  });

  const [search, setSearch] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editExam, setEditExam] = useState<Exam | null>(null);
  const [deleteExam, setDeleteExam] = useState<Exam | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    course_id: 0,
    lesson_id: 0,
    title: "",
    description: "",
    passing_score: 70,
    questions: [] as ExamQuestion[],
  });

  useEffect(() => {
    if (searchParams.get("action") === "new") {
      setShowCreateDialog(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (selectedCourse) {
      lessonsApi.listByCourse(selectedCourse).then(setLessons);
    } else {
      setLessons([]);
    }
  }, [selectedCourse]);

  const filteredExams = exams?.filter(
    (exam) =>
      exam.title?.toLowerCase().includes(search.toLowerCase()) ||
      exam.description?.toLowerCase().includes(search.toLowerCase())
  );

  const getCourse = (courseId: number) =>
    courses?.find((c) => c.id === courseId);

  const resetForm = () => {
    setFormData({
      course_id: 0,
      lesson_id: 0,
      title: "",
      description: "",
      passing_score: 70,
      questions: [],
    });
    setSelectedCourse(null);
  };

  const handleCreate = async () => {
    setIsSubmitting(true);
    try {
      await examsApi.create({
        ...formData,
        total_questions: formData.questions.length,
      });
      mutate("exams");
      setShowCreateDialog(false);
      resetForm();
    } catch (error) {
      console.error("Failed to create exam:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (exam: Exam) => {
    const fullExam = await examsApi.get(exam.id);
    setEditExam(fullExam);
    setSelectedCourse(fullExam.course_id);
    setFormData({
      course_id: fullExam.course_id,
      lesson_id: fullExam.lesson_id,
      title: fullExam.title,
      description: fullExam.description || "",
      passing_score: fullExam.passing_score,
      questions: fullExam.questions || [],
    });
  };

  const handleSave = async () => {
    if (!editExam) return;
    setIsSubmitting(true);
    try {
      await examsApi.update(editExam.id, {
        ...formData,
        total_questions: formData.questions.length,
      });
      mutate("exams");
      setEditExam(null);
      resetForm();
    } catch (error) {
      console.error("Failed to update exam:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteExam) return;
    setIsSubmitting(true);
    try {
      await examsApi.delete(deleteExam.id);
      mutate("exams");
      setDeleteExam(null);
    } catch (error) {
      console.error("Failed to delete exam:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const addQuestion = (type: "multiple_choice" | "matching") => {
    const newQuestion: ExamQuestion = {
      type,
      prompt: "",
      options: type === "multiple_choice" ? [
        { text: "", is_correct: true },
        { text: "", is_correct: false },
      ] : undefined,
      pairs: type === "matching" ? [
        { left_text: "", right_text: "" },
      ] : undefined,
    };
    setFormData({
      ...formData,
      questions: [...formData.questions, newQuestion],
    });
  };

  const updateQuestion = (index: number, field: string, value: string) => {
    const newQuestions = [...formData.questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setFormData({ ...formData, questions: newQuestions });
  };

  const updateOption = (qIndex: number, oIndex: number, field: string, value: string | boolean) => {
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
      options: [...currentOptions, { text: "", is_correct: false }],
    };
    setFormData({ ...formData, questions: newQuestions });
  };

  const updatePair = (qIndex: number, pIndex: number, field: string, value: string) => {
    const newQuestions = [...formData.questions];
    const newPairs = [...(newQuestions[qIndex].pairs || [])];
    newPairs[pIndex] = { ...newPairs[pIndex], [field]: value };
    newQuestions[qIndex] = { ...newQuestions[qIndex], pairs: newPairs };
    setFormData({ ...formData, questions: newQuestions });
  };

  const addPair = (qIndex: number) => {
    const newQuestions = [...formData.questions];
    const currentPairs = newQuestions[qIndex].pairs || [];
    newQuestions[qIndex] = {
      ...newQuestions[qIndex],
      pairs: [...currentPairs, { left_text: "", right_text: "" }],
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
          <div>
            <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">
              Exams
            </h1>
            <p className="text-[hsl(var(--muted-foreground))]">
              Create and manage exams for lessons
            </p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4" />
            New Exam
          </Button>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>All Exams ({filteredExams?.length || 0})</CardTitle>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
                <Input
                  placeholder="Search exams..."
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
            ) : filteredExams && filteredExams.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[hsl(var(--border))]">
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Exam
                      </th>
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Course
                      </th>
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Questions
                      </th>
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Pass Score
                      </th>
                      <th className="py-3 text-left text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Created
                      </th>
                      <th className="py-3 text-right text-sm font-medium text-[hsl(var(--muted-foreground))]">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExams.map((exam) => (
                      <tr
                        key={exam.id}
                        className="border-b border-[hsl(var(--border))] last:border-0"
                      >
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500/10">
                              <GraduationCap className="h-5 w-5 text-orange-500" />
                            </div>
                            <div>
                              <span className="font-medium text-[hsl(var(--foreground))]">
                                {exam.title}
                              </span>
                              {exam.description && (
                                <p className="text-xs text-[hsl(var(--muted-foreground))] line-clamp-1">
                                  {exam.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 text-[hsl(var(--muted-foreground))]">
                          {getCourse(exam.course_id)?.title || `Course ${exam.course_id}`}
                        </td>
                        <td className="py-4 text-[hsl(var(--muted-foreground))]">
                          {exam.total_questions}
                        </td>
                        <td className="py-4">
                          <span className="inline-flex rounded-full bg-[hsl(var(--primary))]/10 px-2 py-1 text-xs font-medium text-[hsl(var(--primary))]">
                            {exam.passing_score}%
                          </span>
                        </td>
                        <td className="py-4 text-[hsl(var(--muted-foreground))]">
                          {formatDate(new Date(exam.createdAt))}
                        </td>
                        <td className="py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(exam)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteExam(exam)}
                              className="text-[hsl(var(--destructive))] hover:text-[hsl(var(--destructive))]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <GraduationCap className="h-12 w-12 text-[hsl(var(--muted-foreground))]" />
                <p className="mt-4 text-[hsl(var(--muted-foreground))]">
                  No exams found
                </p>
                <Button
                  className="mt-4"
                  onClick={() => setShowCreateDialog(true)}
                >
                  <Plus className="h-4 w-4" />
                  Create your first exam
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Exam Dialog */}
      <Dialog
        open={showCreateDialog || !!editExam}
        onOpenChange={(open) => {
          if (!open) {
            setShowCreateDialog(false);
            setEditExam(null);
            resetForm();
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editExam ? "Edit Exam" : "Create New Exam"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Course</Label>
                <Select
                  value={formData.course_id?.toString() || ""}
                  onValueChange={(value) => {
                    const courseId = parseInt(value);
                    setSelectedCourse(courseId);
                    setFormData({ ...formData, course_id: courseId, lesson_id: 0 });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses?.map((course) => (
                      <SelectItem key={course.id} value={course.id.toString()}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Lesson</Label>
                <Select
                  value={formData.lesson_id?.toString() || ""}
                  onValueChange={(value) =>
                    setFormData({ ...formData, lesson_id: parseInt(value) })
                  }
                  disabled={!selectedCourse}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select lesson" />
                  </SelectTrigger>
                  <SelectContent>
                    {lessons.map((lesson) => (
                      <SelectItem key={lesson.id} value={lesson.id.toString()}>
                        {lesson.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="exam-title">Title</Label>
              <Input
                id="exam-title"
                placeholder="Exam title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="exam-description">Description</Label>
              <textarea
                id="exam-description"
                placeholder="Exam description"
                className="flex min-h-[80px] w-full rounded-md border border-[hsl(var(--input))] bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-[hsl(var(--muted-foreground))] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[hsl(var(--ring))]"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="passing-score">Passing Score (%)</Label>
              <Input
                id="passing-score"
                type="number"
                min="0"
                max="100"
                value={formData.passing_score}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    passing_score: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>

            {/* Questions Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Questions ({formData.questions.length})</Label>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addQuestion("multiple_choice")}
                  >
                    <HelpCircle className="h-4 w-4" />
                    MCQ
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addQuestion("matching")}
                  >
                    <Link2 className="h-4 w-4" />
                    Matching
                  </Button>
                </div>
              </div>

              {formData.questions.map((question, qIndex) => (
                <div
                  key={qIndex}
                  className="space-y-3 rounded-lg border border-[hsl(var(--border))] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {question.type === "multiple_choice"
                        ? "Multiple Choice"
                        : "Matching"}{" "}
                      - Q{qIndex + 1}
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

                  {question.type === "multiple_choice" && (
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
                            name={`exam-correct-${qIndex}`}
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
                            value={option.text}
                            onChange={(e) =>
                              updateOption(qIndex, oIndex, "text", e.target.value)
                            }
                            className="flex-1"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {question.type === "matching" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[hsl(var(--muted-foreground))]">
                          Pairs
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => addPair(qIndex)}
                        >
                          <Plus className="h-3 w-3" />
                          Add Pair
                        </Button>
                      </div>
                      {question.pairs?.map((pair, pIndex) => (
                        <div key={pIndex} className="flex items-center gap-2">
                          <Input
                            placeholder="Left text"
                            value={pair.left_text}
                            onChange={(e) =>
                              updatePair(qIndex, pIndex, "left_text", e.target.value)
                            }
                            className="flex-1"
                          />
                          <span className="text-[hsl(var(--muted-foreground))]">
                            =
                          </span>
                          <Input
                            placeholder="Right text"
                            value={pair.right_text}
                            onChange={(e) =>
                              updatePair(qIndex, pIndex, "right_text", e.target.value)
                            }
                            className="flex-1"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateDialog(false);
                setEditExam(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={editExam ? handleSave : handleCreate}
              disabled={
                isSubmitting ||
                !formData.title ||
                !formData.course_id ||
                !formData.lesson_id
              }
            >
              {isSubmitting
                ? "Saving..."
                : editExam
                ? "Save Changes"
                : "Create Exam"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteExam} onOpenChange={() => setDeleteExam(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[hsl(var(--destructive))]">
              <AlertTriangle className="h-5 w-5" />
              Delete Exam
            </DialogTitle>
          </DialogHeader>
          <p className="text-[hsl(var(--muted-foreground))]">
            Are you sure you want to delete{" "}
            <span className="font-medium text-[hsl(var(--foreground))]">
              {deleteExam?.title}
            </span>
            ? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteExam(null)}>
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
