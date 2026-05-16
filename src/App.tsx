import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React from 'react';
import { StoreProvider, useStore } from './lib/store';
import Login from './pages/Login';
import AdminLayout from './layouts/AdminLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminDashboard from './pages/admin/Dashboard';
import Groups from './pages/admin/Groups';
import Students from './pages/admin/Students';
import Courses from './pages/admin/Courses';
import AdminCourseDetail from './pages/admin/CourseDetail';
import Settings from './pages/admin/Settings';
import AdminCertificates from './pages/admin/Certificates';
import AdminJournal from './pages/admin/Journal';
import AdminSubmissions from './pages/admin/Submissions';
import StudentDashboard from './pages/student/Dashboard';
import CourseView from './pages/student/CourseView';
import LessonView from './pages/student/LessonView';
import Profile from './pages/student/Profile';
import TakeTest from './pages/student/TakeTest';
import TaskView from './pages/student/TaskView';
import StudentCertificates from './pages/student/Certificates';
import StudentJournal from './pages/student/Journal';

function AuthRoute({ children, role }: { children: React.ReactNode, role: 'admin' | 'student' }) {
  const { currentUser } = useStore();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== role) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin' : '/student'} replace />;
  }
  return <>{children}</>;
}

function MainRoutes() {
  const { currentUser } = useStore();

  return (
    <Routes>
      <Route path="/login" element={
        currentUser ? <Navigate to={currentUser.role === 'admin' ? '/admin' : '/student'} replace /> : <Login />
      } />
      
      {/* Admin Routes */}
      <Route path="/admin" element={<AuthRoute role="admin"><AdminLayout /></AuthRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="groups" element={<Groups />} />
        <Route path="students" element={<Students />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:id" element={<AdminCourseDetail />} />
        <Route path="certificates" element={<AdminCertificates />} />
        <Route path="journal" element={<AdminJournal />} />
        <Route path="submissions" element={<AdminSubmissions />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Student Routes */}
      <Route path="/student" element={<AuthRoute role="student"><StudentLayout /></AuthRoute>}>
        <Route index element={<StudentDashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="certificates" element={<StudentCertificates />} />
        <Route path="journal" element={<StudentJournal />} />
        <Route path="course/:id" element={<CourseView />} />
        <Route path="course/:courseId/lesson/:lessonId" element={<LessonView />} />
        <Route path="course/:courseId/task/:taskId" element={<TaskView />} />
        <Route path="course/:id/test/:testId" element={<TakeTest />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Router>
        <MainRoutes />
      </Router>
    </StoreProvider>
  );
}
