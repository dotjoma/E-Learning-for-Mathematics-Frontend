import { createContext, useContext, useState, ReactNode } from "react";

export type UserRole = "parent" | "teacher" | "student" | null;

export interface StudentData {
  id: string;
  studentNumber: string;
  name: string;
  grade: number;
  classes: EnrolledClass[];
}

export interface EnrolledClass {
  id: string;
  classCode: string;
  className: string;
  teacher: string;
  subject: string;
  grade: number;
  progress?: number;
}

export interface TeacherClass {
  id: string;
  classCode: string;
  className: string;
  subject: string;
  grade: number;
  students: ClassStudent[];
  announcements: Announcement[];
  activities: Activity[];
}

export interface ClassStudent {
  id: string;
  studentNumber: string;
  name: string;
  email: string;
  enrolledDate: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  submissions: number;
  totalStudents: number;
}

export interface LinkedStudent {
  id: string;
  studentNumber: string;
  name: string;
  grade: number;
  teacher: string;
  classes: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isNewUser: boolean;
  
  // Teacher specific
  classes?: TeacherClass[];
  
  // Student specific
  grade?: number;
  studentNumber?: string;
  enrolledClasses?: EnrolledClass[];
  
  // Parent specific
  linkedStudents?: LinkedStudent[];
}

export interface Notification {
  id: string;
  type: "message" | "announcement" | "activity" | "grade" | "meeting";
  title: string;
  message: string;
  from?: string;
  timestamp: string;
  read: boolean;
}

interface UserContextType {
  user: User | null;
  notifications: Notification[];
  setUser: (user: User | null) => void;
  updateUser: (updates: Partial<User>) => void;
  addNotification: (notification: Omit<Notification, "id" | "timestamp" | "read">) => void;
  markNotificationAsRead: (id: string) => void;
  clearNotifications: () => void;
  joinClass: (classCode: string) => boolean;
  linkStudent: (studentNumber: string) => Promise<boolean>;
  createClass: (className: string, subject: string, grade: number) => TeacherClass;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updates });
    }
  };

  const addNotification = (notification: Omit<Notification, "id" | "timestamp" | "read">) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notif => (notif.id === id ? { ...notif, read: true } : notif))
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Mock data for existing classes (available for students to join)
  const availableClasses: { [code: string]: EnrolledClass } = {
    "MATH101": {
      id: "class-1",
      classCode: "MATH101",
      className: "Mathematics Grade 1",
      teacher: "Ms. Maria Santos",
      subject: "Mathematics",
      grade: 1,
      progress: Math.floor(Math.random() * 40) + 20, // Random progress 20-60%
    },
    "MATH201": {
      id: "class-2",
      classCode: "MATH201",
      className: "Mathematics Grade 2",
      teacher: "Mr. Juan Dela Cruz",
      subject: "Mathematics",
      grade: 2,
      progress: Math.floor(Math.random() * 40) + 20,
    },
    "MATH301": {
      id: "class-3",
      classCode: "MATH301",
      className: "Mathematics Grade 3",
      teacher: "Ms. Ana Reyes",
      subject: "Mathematics",
      grade: 3,
      progress: Math.floor(Math.random() * 40) + 20,
    },
    "SCI101": {
      id: "class-4",
      classCode: "SCI101",
      className: "Science Grade 1",
      teacher: "Ms. Maria Santos",
      subject: "Science",
      grade: 1,
      progress: Math.floor(Math.random() * 40) + 20,
    },
  };

  // Mock data for existing students (available for parents to link)
  const availableStudents: { [studentNumber: string]: LinkedStudent } = {
    "STU001": {
      id: "student-1",
      studentNumber: "STU001",
      name: "Pedro Santos",
      grade: 1,
      teacher: "Ms. Maria Santos",
      classes: ["Mathematics Grade 1", "Science Grade 1"],
    },
    "STU002": {
      id: "student-2",
      studentNumber: "STU002",
      name: "Maria Reyes",
      grade: 2,
      teacher: "Mr. Juan Dela Cruz",
      classes: ["Mathematics Grade 2"],
    },
    "STU003": {
      id: "student-3",
      studentNumber: "STU003",
      name: "Jose Cruz",
      grade: 3,
      teacher: "Ms. Ana Reyes",
      classes: ["Mathematics Grade 3"],
    },
  };

  const joinClass = (classCode: string): boolean => {
    if (!user || user.role !== "student") return false;

    const classToJoin = availableClasses[classCode.toUpperCase()];
    if (!classToJoin) return false;

    // Check if already enrolled
    const alreadyEnrolled = user.enrolledClasses?.some(
      c => c.classCode === classCode.toUpperCase()
    );
    if (alreadyEnrolled) return false;

    const updatedClasses = [...(user.enrolledClasses || []), classToJoin];
    updateUser({ 
      enrolledClasses: updatedClasses,
      isNewUser: false 
    });

    addNotification({
      type: "announcement",
      title: "Class Joined Successfully",
      message: `You have successfully joined ${classToJoin.className} with ${classToJoin.teacher}`,
    });

    return true;
  };

  const linkStudent = async (studentNumber: string): Promise<boolean> => {
    console.log('[UserContext] linkStudent called with:', studentNumber);
    console.log('[UserContext] Current user:', { id: user?.id, role: user?.role, name: user?.name });
    
    if (!user || user.role !== "parent") {
      console.error('[UserContext] User check failed:', { user: !!user, role: user?.role });
      return false;
    }

    try {
      console.log('[UserContext] Importing parent API...');
      const { linkStudent: linkStudentAPI } = await import("../api/parent");
      
      console.log('[UserContext] Calling linkStudentAPI...');
      const linkedStudent = await linkStudentAPI(studentNumber);
      console.log('[UserContext] API returned:', linkedStudent);

      const updatedStudents = [...(user.linkedStudents || []), linkedStudent];
      updateUser({ 
        linkedStudents: updatedStudents,
        isNewUser: false 
      });

      addNotification({
        type: "announcement",
        title: "Student Linked Successfully",
        message: `You are now monitoring ${linkedStudent.name} (Grade ${linkedStudent.grade})`,
      });

      return true;
    } catch (error) {
      console.error('[UserContext] Error linking student:', error);
      if (error instanceof Error) {
        console.error('[UserContext] Error message:', error.message);
      }
      return false;
    }
  };

  const createClass = (className: string, subject: string, grade: number): TeacherClass => {
    const classCode = `${subject.substring(0, 3).toUpperCase()}${Math.floor(Math.random() * 1000)}`;
    
    const newClass: TeacherClass = {
      id: Math.random().toString(36).substr(2, 9),
      classCode,
      className,
      subject,
      grade,
      students: [],
      announcements: [],
      activities: [],
    };

    if (user && user.role === "teacher") {
      const updatedClasses = [...(user.classes || []), newClass];
      updateUser({ 
        classes: updatedClasses,
        isNewUser: false 
      });

      addNotification({
        type: "announcement",
        title: "Class Created Successfully",
        message: `Your class "${className}" has been created with code: ${classCode}`,
      });
    }

    return newClass;
  };

  return (
    <UserContext.Provider
      value={{
        user,
        notifications,
        setUser,
        updateUser,
        addNotification,
        markNotificationAsRead,
        clearNotifications,
        joinClass,
        linkStudent,
        createClass,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}