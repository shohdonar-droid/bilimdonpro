import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Group, Course, Lesson, Task, Test, TaskSubmission, TestSubmission, AppSettings } from './types';

const INITIAL_ADMIN: User = {
  id: 'admin-1',
  username: 'admin',
  password: 'latofat',
  fullName: 'Admin O\'qituvchi',
  role: 'admin'
};

const INITIAL_SETTINGS: AppSettings = {
  headerText: 'Xush kelibsiz! Ta\'lim Platformasi',
  footerText: '© 2024 Barcha huquqlar himoyalangan',
  carouselImages: [
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1200&q=80',
    'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80',
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80'
  ],
  certificate: {
    headerTitle: 'Platforma',
    headerSubtitle: "Ta'lim Tizimi",
    mainTitle: 'Sertifikat',
    descriptionTop: 'Maxsus mavzuni yakunlaganligi uchun',
    descriptionBottom: 'Ushbu sertifikat "{courseName}" kursidagi "{testName}" mavzusini muvaffaqiyatli o\'zlashtirganligini tasdiqlaydi.'
  }
};

interface AppState {
  users: User[];
  groups: Group[];
  courses: Course[];
  lessons: Lesson[];
  tasks: Task[];
  tests: Test[];
  taskSubmissions: TaskSubmission[];
  testSubmissions: TestSubmission[];
  settings: AppSettings;
  currentUser: User | null;
}

interface StoreContextType extends AppState {
  login: (username: string, password?: string) => boolean;
  logout: () => void;
  updateSettings: (settings: AppSettings) => void;
  addGroup: (group: Group) => void;
  updateGroup: (id: string, partial: Partial<Group>) => void;
  deleteGroup: (id: string) => void;
  addStudent: (user: User) => void;
  updateStudent: (id: string, user: Partial<User>) => void;
  deleteStudent: (id: string) => void;
  addCourse: (course: Course) => void;
  updateCourse: (id: string, partial: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  addLesson: (lesson: Lesson) => void;
  updateLesson: (id: string, partial: Partial<Lesson>) => void;
  deleteLesson: (id: string) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, partial: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addTest: (test: Test) => void;
  updateTest: (id: string, partial: Partial<Test>) => void;
  deleteTest: (id: string) => void;
  submitTask: (sub: TaskSubmission) => void;
  submitTest: (sub: TestSubmission) => void;
  deleteTestSubmission: (testId: string, studentId: string) => void;
  gradeTask: (subId: string, score: number) => void;
}

const STORAGE_KEY = 'talim_platformasi_v1';

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...parsed, currentUser: null }; // clear auth state on reload to enforce login maybe? or keep it: parsed.currentUser
      } catch (e) {
        console.error('Failed to parse local storage', e);
      }
    }
    return {
      users: [INITIAL_ADMIN],
      groups: [],
      courses: [],
      lessons: [],
      tasks: [],
      tests: [],
      taskSubmissions: [],
      testSubmissions: [],
      settings: INITIAL_SETTINGS,
      currentUser: null,
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const updateState = (updates: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const login = (username: string, password?: string) => {
    const user = state.users.find((u) => u.username === username);
    if (!user) return false;

    if (user.role === 'admin') {
      if (password === user.password) {
        updateState({ currentUser: user });
        return true;
      }
    } else {
      // password check for student
      if (password === user.password) {
        updateState({ currentUser: user });
        return true;
      }
    }
    return false;
  };

  const logout = () => updateState({ currentUser: null });

  const updateSettings = (settings: AppSettings) => updateState({ settings });
  const addGroup = (group: Group) => updateState({ groups: [...state.groups, group] });
  const updateGroup = (id: string, partial: Partial<Group>) => 
    updateState({ groups: state.groups.map((g) => g.id === id ? { ...g, ...partial } : g) });
  const deleteGroup = (id: string) => updateState({ groups: state.groups.filter((g) => g.id !== id) });
  
  const addStudent = (user: User) => updateState({ users: [...state.users, user] });
  const updateStudent = (id: string, partial: Partial<User>) => 
    updateState({ users: state.users.map((u) => u.id === id ? { ...u, ...partial } : u) });
  const deleteStudent = (id: string) => updateState({ users: state.users.filter((u) => u.id !== id) });

  const addCourse = (course: Course) => updateState({ courses: [...state.courses, course] });
  const updateCourse = (id: string, partial: Partial<Course>) => updateState({ courses: state.courses.map((c) => c.id === id ? { ...c, ...partial } : c) });
  const deleteCourse = (id: string) => updateState({ courses: state.courses.filter((c) => c.id !== id) });

  const addLesson = (lesson: Lesson) => updateState({ lessons: [...state.lessons, lesson] });
  const updateLesson = (id: string, partial: Partial<Lesson>) => updateState({ lessons: state.lessons.map((l) => l.id === id ? { ...l, ...partial } : l) });
  const deleteLesson = (id: string) => updateState({ lessons: state.lessons.filter((l) => l.id !== id) });

  const addTask = (task: Task) => updateState({ tasks: [...state.tasks, task] });
  const updateTask = (id: string, partial: Partial<Task>) => updateState({ tasks: state.tasks.map((t) => t.id === id ? { ...t, ...partial } : t) });
  const deleteTask = (id: string) => updateState({ tasks: state.tasks.filter((t) => t.id !== id) });

  const addTest = (test: Test) => updateState({ tests: [...state.tests, test] });
  const updateTest = (id: string, partial: Partial<Test>) => updateState({ tests: state.tests.map((t) => t.id === id ? { ...t, ...partial } : t) });
  const deleteTest = (id: string) => updateState({ tests: state.tests.filter((t) => t.id !== id) });

  const submitTask = (sub: TaskSubmission) => updateState({ taskSubmissions: [...state.taskSubmissions, sub] });
  const submitTest = (sub: TestSubmission) => updateState({ testSubmissions: [...state.testSubmissions, sub] });
  const deleteTestSubmission = (testId: string, studentId: string) => updateState({ testSubmissions: state.testSubmissions.filter(s => !(s.testId === testId && s.studentId === studentId)) });

  const gradeTask = (subId: string, score: number) => updateState({
    taskSubmissions: state.taskSubmissions.map((s) => s.id === subId ? { ...s, score, status: 'graded' } : s)
  });

  return (
    <StoreContext.Provider value={{
      ...state,
      login, logout, updateSettings, addGroup, updateGroup, deleteGroup,
      addStudent, updateStudent, deleteStudent, 
      addCourse, updateCourse, deleteCourse,
      addLesson, updateLesson, deleteLesson, 
      addTask, updateTask, deleteTask, 
      addTest, updateTest, deleteTest,
      submitTask, submitTest, deleteTestSubmission, gradeTask
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
}
