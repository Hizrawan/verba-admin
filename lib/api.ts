// API Base URL - Configure this to your backend URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

// Auth token management
let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem("verba_admin_token", token);
    } else {
      localStorage.removeItem("verba_admin_token");
    }
  }
}

export function getAuthToken(): string | null {
  if (authToken) return authToken;
  if (typeof window !== "undefined") {
    authToken = localStorage.getItem("verba_admin_token");
  }
  return authToken;
}

// Generic fetch wrapper
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(error.error || error.message || `HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

// Types based on API spec
export interface User {
  id: number;
  firebase_uid: string;
  email: string;
  name: string;
  role: string;
  photo_url?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Course {
  id: number;
  title: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LessonFlashcard {
  id?: number;
  lesson_id?: number;
  card_order: number;
  front_text: string;
  back_text: string;
}

export interface LessonQuestionOption {
  id?: number;
  question_id?: number;
  option_order: number;
  option_text: string;
  is_correct: boolean;
}

export interface LessonQuestion {
  id?: number;
  lesson_id?: number;
  question_order: number;
  prompt: string;
  explanation?: string;
  options: LessonQuestionOption[];
}

export interface Lesson {
  id: number;
  course_id: number;
  title: string;
  type: "material" | "flashcard" | "multiple_choice";
  content?: string;
  lesson_order: number;
  flashcards?: LessonFlashcard[];
  questions?: LessonQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface Progress {
  id: number;
  user_id: number;
  lesson_id: number;
  completed: boolean;
  score: number;
  wrong_count: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExamQuestionOption {
  id?: number;
  question_id?: number;
  text: string;
  is_correct: boolean;
}

export interface ExamQuestionPair {
  id?: number;
  question_id?: number;
  left_text: string;
  right_text: string;
}

export interface ExamQuestion {
  id?: number;
  exam_id?: number;
  type: "multiple_choice" | "matching";
  prompt: string;
  options?: ExamQuestionOption[];
  pairs?: ExamQuestionPair[];
}

export interface Exam {
  id: number;
  course_id: number;
  lesson_id: number;
  title: string;
  description?: string;
  total_questions: number;
  passing_score: number;
  createdAt: string;
  updatedAt: string;
  questions?: ExamQuestion[];
}

export interface Reward {
  id: number;
  user_id: number;
  xp: number;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

// API Functions

// Users
export const usersApi = {
  list: () => apiFetch<User[]>("/users"),
  get: (id: number) => apiFetch<User>(`/users/${id}`),
  update: (id: number, data: Partial<User>) =>
    apiFetch<User>(`/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<{ message: string }>(`/users/${id}`, { method: "DELETE" }),
};

// Courses
export const coursesApi = {
  list: () => apiFetch<Course[]>("/courses"),
  get: (id: number) => apiFetch<Course>(`/courses/${id}`),
  create: (data: { title: string; description?: string }) =>
    apiFetch<Course>("/courses", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Course>) =>
    apiFetch<Course>(`/courses/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<void>(`/courses/${id}`, { method: "DELETE" }),
};

// Lessons
export const lessonsApi = {
  listByCourse: (courseId: number) => apiFetch<Lesson[]>(`/lessons/course/${courseId}`),
  get: (id: number) => apiFetch<Lesson>(`/lessons/${id}`),
  create: (data: Omit<Lesson, "id" | "createdAt" | "updatedAt">) =>
    apiFetch<Lesson>("/lessons", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Lesson>) =>
    apiFetch<Lesson>(`/lessons/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<{ message: string }>(`/lessons/${id}`, { method: "DELETE" }),
};

// Progress
export const progressApi = {
  list: () => apiFetch<Progress[]>("/progress"),
  listByUser: (userId: number) => apiFetch<Progress[]>(`/progress/user/${userId}`),
  listByLesson: (lessonId: number) => apiFetch<Progress[]>(`/progress/lesson/${lessonId}`),
  get: (id: number) => apiFetch<Progress>(`/progress/${id}`),
  create: (data: Omit<Progress, "id" | "createdAt" | "updatedAt">) =>
    apiFetch<Progress>("/progress", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Progress>) =>
    apiFetch<Progress>(`/progress/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<{ message: string }>(`/progress/${id}`, { method: "DELETE" }),
};

// Exams
export const examsApi = {
  list: () => apiFetch<Exam[]>("/exams"),
  listByLesson: (lessonId: number) => apiFetch<Exam[]>(`/exams/lesson/${lessonId}`),
  get: (id: number) => apiFetch<Exam>(`/exams/${id}`),
  create: (data: Omit<Exam, "id" | "createdAt" | "updatedAt">) =>
    apiFetch<Exam>("/exams", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Exam>) =>
    apiFetch<Exam>(`/exams/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<{ message: string }>(`/exams/${id}`, { method: "DELETE" }),
  addQuestions: (examId: number, questions: ExamQuestion[]) =>
    apiFetch<Exam>(`/exams/${examId}/questions`, {
      method: "POST",
      body: JSON.stringify(questions),
    }),
};

// Rewards
export const rewardsApi = {
  list: () => apiFetch<Reward[]>("/rewards"),
  listByUser: (userId: number) => apiFetch<Reward[]>(`/rewards/user/${userId}`),
  get: (id: number) => apiFetch<Reward>(`/rewards/${id}`),
  create: (data: Omit<Reward, "id" | "createdAt" | "updatedAt">) =>
    apiFetch<Reward>("/rewards", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Reward>) =>
    apiFetch<Reward>(`/rewards/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    apiFetch<{ message: string }>(`/rewards/${id}`, { method: "DELETE" }),
};
