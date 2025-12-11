import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { LogOut, Users, BookOpen, BarChart3, Calendar, FileText, Plus, Edit, Trash2, MessageSquare, GraduationCap } from "lucide-react";
import type { User } from "../contexts/UserContext";
import { CreateLessonModal } from "./CreateLessonModal";
import { CreateQuizModal } from "./CreateQuizModal";
import { ScheduleMeetingModal } from "./ScheduleMeetingModal";
import { CreateClassModal } from "./CreateClassModal";
import { ClassDetailsModal } from "./ClassDetailsModal";
import { LessonActionModal } from "./LessonActionModal";
import { AssignLessonModal } from "./AssignLessonModal";
import { AssignQuizModal } from "./AssignQuizModal";
import { QuizPage } from "./teacher/QuizPage";
import { ClassroomPage } from "./teacher/ClassroomPage";
import { MessagePage } from "./teacher/MessagePage";
import { GradesPage } from "./teacher/GradesPage";
import * as teacherAPI from "../api/teacher";

interface TeacherDashboardProps {
  user: User | null;
  onLogout: () => void;
}

export function TeacherDashboard({ user, onLogout }: TeacherDashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "classes" | "lessons" | "quiz" | "classroom" | "message" | "grades" | "analytics">("overview");
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [showClassDetailsModal, setShowClassDetailsModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [showLessonActionModal, setShowLessonActionModal] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [editingLesson, setEditingLesson] = useState<any>(null);
  const [showAssignLessonModal, setShowAssignLessonModal] = useState(false);
  const [showAssignQuizModal, setShowAssignQuizModal] = useState(false);
  const [newlyCreatedQuiz, setNewlyCreatedQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quizRefreshKey, setQuizRefreshKey] = useState(0);
  const [dashboardData, setDashboardData] = useState<any>(null);

  // Load dashboard data from API
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await teacherAPI.getTeacherDashboard();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
      alert('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Use real data or fallback to empty
  const teacherData = dashboardData || {
    stats: { totalStudents: 0, totalClasses: 0, averageScore: 0, upcomingQuizzes: 0 },
    classes: [],
    recentLessons: [],
    allLessons: [],
    topPerformers: [],
    needingSupport: []
  };

  const handleSaveLesson = async (lesson: any) => {
    try {
      // Upload files first if any
      let uploadedFileMetadata = [];
      if (lesson.uploadedFiles && lesson.uploadedFiles.length > 0) {
        const uploadPromises = lesson.uploadedFiles.map(async ({ file, type, isExisting }: any) => {
          // Skip uploading if file already exists
          if (isExisting && (file as any).url) {
            return {
              name: file.name,
              type: type,
              url: (file as any).url,
              size: file.size || 0
            };
          }
          
          // Upload new file
          try {
            const uploadedFile = await teacherAPI.uploadLessonFile(file);
            return {
              name: uploadedFile.name,
              type: type,
              url: uploadedFile.url,
              size: uploadedFile.size
            };
          } catch (error) {
            console.error(`Failed to upload ${file.name}:`, error);
            return null;
          }
        });

        const results = await Promise.all(uploadPromises);
        uploadedFileMetadata = results.filter(f => f !== null);
      }

      // Save lesson with file metadata
      await teacherAPI.saveLesson({
        id: lesson.id,
        title: lesson.title,
        grade: parseInt(lesson.grade),
        description: lesson.description,
        objectives: lesson.objectives,
        status: 'draft',
        files: uploadedFileMetadata
      });
      
      alert(lesson.id ? "Lesson updated successfully!" : "Lesson created successfully!");
      setShowLessonModal(false);
      setEditingLesson(null);
      loadDashboardData(); // Reload data
    } catch (error) {
      console.error("Failed to save lesson:", error);
      alert("Failed to save lesson");
    }
  };

  const handleSaveQuiz = async (quiz: any) => {
    try {
      const result = await teacherAPI.createQuiz({
        title: quiz.title,
        grade: parseInt(quiz.grade),
        description: quiz.description,
        timeLimit: quiz.timeLimit ? parseInt(quiz.timeLimit) : undefined,
        questions: quiz.questions,
        status: 'draft'
      });
      setShowQuizModal(false);
      setNewlyCreatedQuiz(result.quiz);
      setShowAssignQuizModal(true);
      // Trigger QuizPage to reload
      setQuizRefreshKey(prev => prev + 1);
    } catch (error) {
      console.error("Failed to create quiz:", error);
      alert("Failed to create quiz");
    }
  };

  const handleScheduleMeeting = (meeting: any) => {
    console.log("Meeting scheduled:", meeting);
    alert(`Meeting scheduled! Google Meet link: ${meeting.meetLink}`);
  };

  const handleSaveClass = async (classData: any) => {
    try {
      const result = await teacherAPI.createClass({
        className: classData.className,
        subject: classData.subject,
        grade: parseInt(classData.grade)
      });
      alert(`Class created with code: ${result.class.code}`);
      setShowAddClassModal(false);
      loadDashboardData(); // Reload data
    } catch (error) {
      console.error("Failed to create class:", error);
      alert("Failed to create class");
    }
  };

  const handleViewClassDetails = (classInfo: any) => {
    setSelectedClass(classInfo);
    setShowClassDetailsModal(true);
  };

  const handleDeleteClass = async () => {
    try {
      await teacherAPI.deleteClass(selectedClass.id, 'delete');
      alert(`Class "${selectedClass?.name}" has been deleted.`);
      setShowClassDetailsModal(false);
      loadDashboardData(); // Reload data
    } catch (error) {
      console.error("Failed to delete class:", error);
      alert("Failed to delete class");
    }
  };

  const handleDisenrollAll = async () => {
    try {
      await teacherAPI.deleteClass(selectedClass.id, 'disenroll');
      alert(`All students have been disenrolled from "${selectedClass?.name}".`);
      setShowClassDetailsModal(false);
      loadDashboardData(); // Reload data
    } catch (error) {
      console.error("Failed to disenroll students:", error);
      alert("Failed to disenroll students");
    }
  };

  const handleLessonClick = (lesson: any) => {
    setSelectedLesson(lesson);
    setShowLessonActionModal(true);
  };

  const handleAssignLesson = async (classIds: string[]) => {
    try {
      await teacherAPI.assignLesson(selectedLesson.id, classIds);
      alert(`Lesson "${selectedLesson?.title}" assigned to ${classIds.length} class(es)!`);
      setShowAssignLessonModal(false);
    } catch (error) {
      console.error("Failed to assign lesson:", error);
      alert("Failed to assign lesson");
    }
  };

  const handleAssignQuiz = async (classIds: string[], dueDate?: string) => {
    try {
      await teacherAPI.assignQuiz(newlyCreatedQuiz.id, classIds, dueDate);
      alert(`Quiz "${newlyCreatedQuiz?.title}" assigned to ${classIds.length} class(es)!`);
      setShowAssignQuizModal(false);
      setNewlyCreatedQuiz(null);
      // Trigger QuizPage to reload
      setQuizRefreshKey(prev => prev + 1);
    } catch (error) {
      console.error("Failed to assign quiz:", error);
      alert("Failed to assign quiz");
    }
  };

  const handleEditLesson = (lesson: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingLesson(lesson);
    setShowLessonModal(true);
  };

  const handleDeleteLesson = async (lesson: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete "${lesson.title}"?`)) {
      return;
    }

    try {
      await teacherAPI.deleteLesson(lesson.id);
      alert("Lesson deleted successfully!");
      loadDashboardData(); // Reload data
    } catch (error) {
      console.error("Failed to delete lesson:", error);
      alert("Failed to delete lesson");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Teacher Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome back, {user?.name}</p>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto">
          <TabButton
            active={activeTab === "overview"}
            onClick={() => setActiveTab("overview")}
            icon={<BarChart3 className="w-4 h-4" />}
            label="Overview"
          />
          <TabButton
            active={activeTab === "classes"}
            onClick={() => setActiveTab("classes")}
            icon={<Users className="w-4 h-4" />}
            label="Classes"
          />
          <TabButton
            active={activeTab === "lessons"}
            onClick={() => setActiveTab("lessons")}
            icon={<BookOpen className="w-4 h-4" />}
            label="Lessons"
          />
          <TabButton
            active={activeTab === "quiz"}
            onClick={() => setActiveTab("quiz")}
            icon={<FileText className="w-4 h-4" />}
            label="Quiz"
          />
          <TabButton
            active={activeTab === "classroom"}
            onClick={() => setActiveTab("classroom")}
            icon={<Users className="w-4 h-4" />}
            label="Classroom"
          />
          <TabButton
            active={activeTab === "message"}
            onClick={() => setActiveTab("message")}
            icon={<MessageSquare className="w-4 h-4" />}
            label="Messages"
          />
          <TabButton
            active={activeTab === "grades"}
            onClick={() => setActiveTab("grades")}
            icon={<GraduationCap className="w-4 h-4" />}
            label="Grades"
          />
          <TabButton
            active={activeTab === "analytics"}
            onClick={() => setActiveTab("analytics")}
            icon={<BarChart3 className="w-4 h-4" />}
            label="Analytics"
          />
        </div>

        {/* Content */}
        {activeTab === "overview" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StatCard
                title="Total Students"
                value={teacherData.stats.totalStudents.toString()}
                icon={<Users className="w-6 h-6 text-blue-600" />}
                color="bg-blue-100"
              />
              <StatCard
                title="Active Classes"
                value={teacherData.stats.totalClasses.toString()}
                icon={<BookOpen className="w-6 h-6 text-purple-600" />}
                color="bg-purple-100"
              />
              <StatCard
                title="Avg. Class Score"
                value={`${teacherData.stats.averageScore}%`}
                icon={<BarChart3 className="w-6 h-6 text-green-600" />}
                color="bg-green-100"
              />
              <StatCard
                title="Upcoming Quizzes"
                value={teacherData.stats.upcomingQuizzes.toString()}
                icon={<FileText className="w-6 h-6 text-orange-600" />}
                color="bg-orange-100"
              />
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-lg mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ActionButton
                  icon={<Plus className="w-5 h-5" />}
                  label="Create New Lesson"
                  color="bg-blue-600"
                  onClick={() => setShowLessonModal(true)}
                />
                <ActionButton
                  icon={<FileText className="w-5 h-5" />}
                  label="Create Quiz"
                  color="bg-purple-600"
                  onClick={() => setShowQuizModal(true)}
                />
                <ActionButton
                  icon={<Calendar className="w-5 h-5" />}
                  label="Schedule Meeting"
                  color="bg-green-600"
                  onClick={() => setShowMeetingModal(true)}
                />
              </div>
            </div>

            {/* Recent Lessons */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Recent Lessons</h3>
                <button
                  onClick={() => setActiveTab("lessons")}
                  className="text-blue-600 hover:underline text-sm"
                >
                  View All
                </button>
              </div>
              <div className="space-y-3">
                {teacherData.recentLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    onClick={() => handleLessonClick(lesson)}
                    className="cursor-pointer"
                  >
                    <LessonItem lesson={lesson} />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "classes" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">My Classes</h3>
              <button
                onClick={() => setShowAddClassModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="w-5 h-5" />
                Add Class
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {teacherData.classes.map((classInfo: any) => (
                <div key={classInfo.id} onClick={() => handleViewClassDetails(classInfo)}>
                  <ClassCard classInfo={classInfo} />
                </div>
              ))}
            </div>
            {teacherData.classes.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-xl">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No classes yet</p>
                <button
                  onClick={() => setShowAddClassModal(true)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create Your First Class
                </button>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "lessons" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-lg">Lesson Library</h3>
              <button
                onClick={() => setShowLessonModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="w-5 h-5" />
                Create Lesson
              </button>
            </div>
            <div className="space-y-3">
              {teacherData.allLessons.map((lesson) => (
                <div
                  key={lesson.id}
                  onClick={() => handleLessonClick(lesson)}
                  className="cursor-pointer"
                >
                  <LessonItemExtended 
                    lesson={lesson}
                    onEdit={handleEditLesson}
                    onDelete={handleDeleteLesson}
                  />
                </div>
              ))}
            </div>
            {teacherData.allLessons.length === 0 && (
              <div className="text-center py-12 bg-gray-50 rounded-xl">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No lessons yet</p>
                <button
                  onClick={() => setShowLessonModal(true)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create Your First Lesson
                </button>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "quiz" && (
          <QuizPage 
            key={quizRefreshKey} // Force reload when quiz is created
            onCreateQuiz={() => setShowQuizModal(true)}
            onAssignQuiz={(quiz) => {
              setNewlyCreatedQuiz(quiz);
              setShowAssignQuizModal(true);
            }}
          />
        )}

        {activeTab === "classroom" && (
          <ClassroomPage onAddClass={() => setShowAddClassModal(true)} />
        )}

        {activeTab === "message" && (
          <MessagePage />
        )}

        {activeTab === "grades" && (
          <GradesPage />
        )}

        {activeTab === "analytics" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-lg mb-4">All Class Performance Overview</h3>
              <div className="space-y-4">
                {teacherData.classes.map((classInfo) => (
                  <div key={classInfo.id}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{classInfo.name}</span>
                      <span className="text-sm text-gray-600">{classInfo.progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
                        style={{ width: `${classInfo.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="font-bold mb-4">Top 20 Performing Students (All Classes)</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {teacherData.topPerformers.map((student: any, index: number) => (
                    <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="font-bold text-green-600 text-sm">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium text-sm">{student.name}</p>
                          <p className="text-xs text-gray-600">{student.class}</p>
                        </div>
                      </div>
                      <span className="font-bold text-green-600">{student.score}%</span>
                    </div>
                  ))}
                  {teacherData.topPerformers.length === 0 && (
                    <p className="text-center text-gray-500 py-8">No student data yet</p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="font-bold mb-4">Top 20 Students Needing Support (All Classes)</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {teacherData.needingSupport.map((student: any, index: number) => (
                    <div key={student.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                          <span className="font-bold text-orange-600 text-sm">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium text-sm">{student.name}</p>
                          <p className="text-xs text-gray-600">{student.class}</p>
                        </div>
                      </div>
                      <span className="font-bold text-orange-600">{student.score}%</span>
                    </div>
                  ))}
                  {teacherData.needingSupport.length === 0 && (
                    <p className="text-center text-gray-500 py-8">No student data yet</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Modals */}
      <CreateLessonModal
        open={showLessonModal}
        onClose={() => {
          setShowLessonModal(false);
          setEditingLesson(null);
        }}
        onSave={handleSaveLesson}
        editLesson={editingLesson}
      />
      <CreateQuizModal
        open={showQuizModal}
        onClose={() => setShowQuizModal(false)}
        onSave={handleSaveQuiz}
      />
      <ScheduleMeetingModal
        open={showMeetingModal}
        onClose={() => setShowMeetingModal(false)}
        onSchedule={handleScheduleMeeting}
      />
      <CreateClassModal
        open={showAddClassModal}
        onClose={() => setShowAddClassModal(false)}
        onSave={handleSaveClass}
      />
      <ClassDetailsModal
        open={showClassDetailsModal}
        onClose={() => setShowClassDetailsModal(false)}
        classInfo={selectedClass}
        onDeleteClass={handleDeleteClass}
        onDisenrollAll={handleDisenrollAll}
      />
      <LessonActionModal
        open={showLessonActionModal}
        onClose={() => setShowLessonActionModal(false)}
        lesson={selectedLesson}
        onAssign={() => setShowAssignLessonModal(true)}
        onPublish={async () => {
          setShowLessonActionModal(false);
          try {
            await teacherAPI.publishLesson(selectedLesson.id);
            alert("Lesson published successfully! You can now assign it to classes.");
            loadDashboardData();
          } catch (error) {
            console.error("Failed to publish lesson:", error);
            alert("Failed to publish lesson");
          }
        }}
        onEdit={() => {
          setShowLessonActionModal(false);
          setEditingLesson(selectedLesson);
          setShowLessonModal(true);
        }}
        onDelete={async () => {
          setShowLessonActionModal(false);
          try {
            await teacherAPI.deleteLesson(selectedLesson.id);
            alert("Lesson deleted successfully!");
            loadDashboardData();
          } catch (error) {
            console.error("Failed to delete lesson:", error);
            alert("Failed to delete lesson");
          }
        }}
      />
      <AssignLessonModal
        open={showAssignLessonModal}
        onClose={() => setShowAssignLessonModal(false)}
        lesson={selectedLesson}
        classes={teacherData.classes}
        onAssign={handleAssignLesson}
      />
      <AssignQuizModal
        open={showAssignQuizModal}
        onClose={() => {
          setShowAssignQuizModal(false);
          setNewlyCreatedQuiz(null);
        }}
        quiz={newlyCreatedQuiz}
        classes={teacherData.classes}
        onAssign={handleAssignQuiz}
      />
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

function TabButton({ active, onClick, icon, label }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
        active
          ? "bg-blue-600 text-white"
          : "bg-white text-gray-700 hover:bg-gray-100"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ title, value, icon, color }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className={`${color} rounded-xl p-3 w-fit mb-4`}>{icon}</div>
      <p className="text-sm text-gray-600 mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

interface ActionButtonProps {
  icon: React.ReactNode;
  label: string;
  color: string;
  onClick: () => void;
}

function ActionButton({ icon, label, color, onClick }: ActionButtonProps) {
  return (
    <button
      className={`${color} text-white rounded-xl p-4 hover:shadow-lg transition-shadow flex items-center gap-3`}
      onClick={onClick}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  );
}

interface LessonItemProps {
  lesson: {
    id: number;
    title: string;
    grade: number;
    status: string;
  };
}

function LessonItem({ lesson }: LessonItemProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <p className="font-medium">{lesson.title}</p>
          <p className="text-sm text-gray-600">Grade {lesson.grade}</p>
        </div>
      </div>
      <span
        className={`px-3 py-1 rounded-full text-xs ${
          lesson.status === "Published"
            ? "bg-green-100 text-green-700"
            : "bg-yellow-100 text-yellow-700"
        }`}
      >
        {lesson.status}
      </span>
    </div>
  );
}

interface LessonItemExtendedProps {
  lesson: {
    id: number;
    title: string;
    grade: number;
    status: string;
  };
  onEdit: (lesson: any, e: React.MouseEvent) => void;
  onDelete: (lesson: any, e: React.MouseEvent) => void;
}

function LessonItemExtended({ lesson, onEdit, onDelete }: LessonItemExtendedProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <p className="font-medium">{lesson.title}</p>
          <p className="text-sm text-gray-600">Grade {lesson.grade}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span
          className={`px-3 py-1 rounded-full text-xs ${
            lesson.status === "Published"
              ? "bg-green-100 text-green-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {lesson.status}
        </span>
        <button 
          onClick={(e) => onEdit(lesson, e)}
          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
          title="Edit lesson"
        >
          <Edit className="w-4 h-4 text-gray-600" />
        </button>
        <button 
          onClick={(e) => onDelete(lesson, e)}
          className="p-2 hover:bg-red-100 rounded-lg transition-colors"
          title="Delete lesson"
        >
          <Trash2 className="w-4 h-4 text-red-600" />
        </button>
      </div>
    </div>
  );
}

interface ClassCardProps {
  classInfo: {
    id: number;
    name: string;
    students: number;
    progress: number;
    code: string;
  };
}

function ClassCard({ classInfo }: ClassCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="font-bold text-lg mb-2">{classInfo.name}</h4>
          <p className="text-sm text-gray-600">{classInfo.students} students</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-gray-500">Class Code:</span>
            <span className="text-sm font-mono font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded">
              {classInfo.code}
            </span>
          </div>
        </div>
        <div className="bg-blue-100 rounded-xl p-3">
          <Users className="w-6 h-6 text-blue-600" />
        </div>
      </div>
      <div className="mb-2">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-gray-600">Average Progress</span>
          <span className="font-medium">{classInfo.progress}%</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
            style={{ width: `${classInfo.progress}%` }}
          />
        </div>
      </div>
      <button className="w-full mt-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
        View Details
      </button>
    </div>
  );
}

interface StudentRankProps {
  name: string;
  score: number;
  rank: number | null;
  alert?: boolean;
}

function StudentRank({ name, score, rank, alert }: StudentRankProps) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-3">
        {rank && (
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="font-bold text-blue-600">{rank}</span>
          </div>
        )}
        <span className="font-medium">{name}</span>
      </div>
      <span
        className={`font-bold ${
          alert ? "text-orange-600" : "text-green-600"
        }`}
      >
        {score}%
      </span>
    </div>
  );
}