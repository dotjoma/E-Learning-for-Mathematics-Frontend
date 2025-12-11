import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GoogleOAuthProvider } from '@react-oauth/google';
import { HomePage } from "./components/HomePage";
import { ParentsInfoPage } from "./components/ParentsInfoPage";
import { TeachersInfoPage } from "./components/TeachersInfoPage";
import { AuthPage } from "./components/AuthPage";
import { GradeSelectionPage } from "./components/GradeSelectionPage";
import { ParentDashboard } from "./components/ParentDashboard";
import { TeacherDashboard } from "./components/TeacherDashboard";
import { StudentDashboard } from "./components/StudentDashboard";
import { ClassCodePage } from "./components/ClassCodePage";
import { UserProvider, User, useUser } from "./contexts/UserContext";
import { tokenManager, authAPI } from "./api/auth";
import * as studentAPI from "./api/student";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export type UserRole = "parent" | "teacher" | "student" | null;
export type Page = "home" | "parents-info" | "teachers-info" | "auth" | "grade-selection" | "parent-dashboard" | "teacher-dashboard" | "student-dashboard" | "class-code";

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const { user, setUser } = useUser();
  const [loading, setLoading] = useState(true);

  // Check for existing token on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = tokenManager.getToken();
      if (token) {
        try {
          const response = await authAPI.getProfile();
          const userData = response.user;
          setUser(userData);
          
          // Route to appropriate dashboard based on role
          if (userData.role === "teacher") {
            setCurrentPage("teacher-dashboard");
          } else if (userData.role === "parent") {
            setCurrentPage("parent-dashboard");
          } else if (userData.role === "student") {
            // Check if student has grade and enrolled classes
            const hasEnrolledClasses = userData.enrolledClasses && userData.enrolledClasses.length > 0;
            
            if (userData.grade && hasEnrolledClasses) {
              setCurrentPage("student-dashboard");
            } else if (userData.grade) {
              setCurrentPage("class-code");
            } else {
              setCurrentPage("grade-selection");
            }
          }
        } catch (error) {
          console.error("Failed to restore session:", error);
          tokenManager.removeToken();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogin = (userData: User) => {
    setUser(userData);
    
    // Route based on role
    if (userData.role === "student") {
      const hasEnrolledClasses = userData.enrolledClasses && userData.enrolledClasses.length > 0;
      
      if (userData.grade && hasEnrolledClasses) {
        setCurrentPage("student-dashboard");
      } else if (userData.grade) {
        setCurrentPage("class-code");
      } else {
        setCurrentPage("grade-selection");
      }
    } else if (userData.role === "parent") {
      setCurrentPage("parent-dashboard");
    } else if (userData.role === "teacher") {
      setCurrentPage("teacher-dashboard");
    }
  };

  const handleGradeSelection = async (grade: number) => {
    if (user) {
      try {
        // Update grade in backend
        await studentAPI.updateGrade(grade);
        setUser({ ...user, grade });
        // After grade selection, show class code page
        setCurrentPage("class-code");
      } catch (error) {
        console.error("Failed to update grade:", error);
        alert("Failed to update grade. Please try again.");
      }
    }
  };

  const handleClassCodeSubmit = (classCode: string) => {
    if (user) {
      setUser({ ...user, classCode });
      setCurrentPage("student-dashboard");
    }
  };

  const handleClassCodeSkip = () => {
    setCurrentPage("student-dashboard");
  };

  const handleLogout = () => {
    // Clear authentication token from localStorage
    tokenManager.removeToken();
    
    // Clear user state
    setUser(null);
    
    // Redirect to home page
    setCurrentPage("home");
  };

  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.3 }}
          className="min-h-screen"
        >
          {currentPage === "home" && (
            <HomePage onNavigate={setCurrentPage} />
          )}

          {currentPage === "parents-info" && (
            <ParentsInfoPage onNavigate={setCurrentPage} />
          )}

          {currentPage === "teachers-info" && (
            <TeachersInfoPage onNavigate={setCurrentPage} />
          )}

          {currentPage === "auth" && (
            <AuthPage onLogin={handleLogin} onNavigate={setCurrentPage} />
          )}

          {currentPage === "grade-selection" && (
            <GradeSelectionPage 
              user={user} 
              onGradeSelect={handleGradeSelection}
              onBack={() => setCurrentPage("auth")}
            />
          )}

          {currentPage === "class-code" && (
            <ClassCodePage
              user={user}
              onSubmit={handleClassCodeSubmit}
              onSkip={handleClassCodeSkip}
              onBack={() => setCurrentPage("grade-selection")}
            />
          )}

          {currentPage === "parent-dashboard" && (
            <ParentDashboard user={user} onLogout={handleLogout} />
          )}

          {currentPage === "teacher-dashboard" && (
            <TeacherDashboard user={user} onLogout={handleLogout} />
          )}

          {currentPage === "student-dashboard" && (
            <StudentDashboard user={user} onLogout={handleLogout} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <UserProvider>
        <AppContent />
      </UserProvider>
    </GoogleOAuthProvider>
  );
}