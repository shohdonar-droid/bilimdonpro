export type Role = 'admin' | 'student';

export interface User {
  id: string;
  username: string; // login
  password?: string; // only for student generated
  fullName: string;
  role: Role;
  groupId?: string; 
  createdAt?: string;
}

export interface Group {
  id: string;
  name: string;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  assignedGroups?: string[];
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  content: string; // Markdown or plain text
  createdAt: string;
  order: number;
}

export interface Task {
  id: string;
  courseId: string;
  title: string;
  description: string;
  maxScore: number;
  order: number;
}

export interface TestQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface Test {
  id: string;
  courseId: string;
  title: string;
  questions: TestQuestion[];
  order: number;
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  studentId: string;
  content: string;
  status: 'pending' | 'graded';
  score?: number;
  submittedAt: string;
}

export interface TestSubmission {
  id: string;
  testId: string;
  studentId: string;
  score: number; // percentage
  passed: boolean;
  submittedAt: string;
}

export interface CertificateConfig {
  headerTitle: string;
  headerSubtitle: string;
  mainTitle: string;
  descriptionTop: string;
  descriptionBottom: string;
}

export interface AppSettings {
  headerText: string;
  footerText: string;
  carouselImages: string[];
  certificate?: CertificateConfig;
}
