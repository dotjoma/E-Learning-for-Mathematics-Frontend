import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { LogOut, BookOpen, Trophy, Star, Award, Target, TrendingUp, PlayCircle, CheckCircle, GraduationCap, MessageSquare, Plus, Users, Clock } from "lucide-react";
import { User } from "../contexts/UserContext";
import { useUser } from "../contexts/UserContext";
import { StudentGradesPage } from "./student/StudentGradesPage";
import { StudentMessagesPage } from "./student/StudentMessagesPage";
import { AddClassModal } from "./AddClassModal";
import { LessonViewerModal } from "./student/LessonViewerModal";
import QuizTakingModal from "./student/QuizTakingModal";
import * as studentAPI from "../api/student";

interface StudentDashboardProps {
  user: User | null;
  onLogout: () => void;
}

export function StudentDashboard({ user: propUser, onLogout }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<"lessons" | "quizzes" | "progress" | "achievements" | "grades" | "messages" | "classes">("classes");
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [showLessonViewer, setShowLessonViewer] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [selectedQuizId, setSelectedQuizId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const { user, joinClass } = useUser();
  
  const currentUser = user || propUser;
  const enrolledClasses = dashboardData?.classes || currentUser?.enrolledClasses || [];
  const isNewUser = currentUser?.isNewUser && enrolledClasses.length === 0;

  // Fetch dashboard data
  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await studentAPI.getStudentDashboard();
      setDashboardData(data);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddClass = async (classCode: string) => {
    await studentAPI.enrollInClass(classCode);
    await loadDashboard(); // Reload dashboard to show new class
  };

  const handleLessonClick = (lesson: any) => {
    setSelectedLesson(lesson);
    setShowLessonViewer(true);
  };

  const handleCompleteLesson = async (lessonId: number, stars: number) => {
    await studentAPI.completeLesson(lessonId, stars);
    await loadDashboard(); // Reload to update completion status
  };

  const handleQuizClick = (quizId: number) => {
    setSelectedQuizId(quizId);
    setShowQuizModal(true);
  };

  const handleQuizComplete = async () => {
    await loadDashboard(); // Reload to update quiz results
    await loadQuizzes(); // Reload quizzes
  };

  const loadQuizzes = async () => {
    try {
      setLoadingQuizzes(true);
      const data = await studentAPI.getQuizzes();
      setQuizzes(data);
    } catch (error) {
      console.error("Failed to load quizzes:", error);
    } finally {
      setLoadingQuizzes(false);
    }
  };

  // Load quizzes when quiz tab is opened
  useEffect(() => {
    if (activeTab === 'quizzes' && quizzes.length === 0 && !loadingQuizzes) {
      loadQuizzes();
    }
  }, [activeTab]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Get student data from backend or use defaults
  const studentData = {
    grade: dashboardData?.student?.grade || currentUser?.grade || 4,
    totalStars: dashboardData?.stats?.totalStars || 0,
    level: dashboardData?.stats?.level || 1,
    streak: dashboardData?.stats?.streak || 0,
    completedLessons: dashboardData?.stats?.completedLessons || 0,
    totalLessons: dashboardData?.stats?.totalLessons || 0,
    currentLesson: dashboardData?.currentLesson || "No active lesson",
    lessons: dashboardData?.lessons || [],
    quizzes: quizzes, // Use state instead of dashboard data
    recentQuizzes: dashboardData?.recentQuizzes || [],
    achievements: dashboardData?.achievements || [],
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Hi, {currentUser?.name?.split(" ")[0]}! 👋</h1>
              <p className="opacity-90">Grade {studentData.grade} Mathematics</p>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatBadge
              icon={<Star className="w-5 h-5" />}
              label="Stars"
              value={studentData.totalStars}
            />
            <StatBadge
              icon={<Trophy className="w-5 h-5" />}
              label="Level"
              value={studentData.level}
            />
            <StatBadge
              icon={<Target className="w-5 h-5" />}
              label="Streak"
              value={`${studentData.streak} days`}
            />
            <StatBadge
              icon={<Users className="w-5 h-5" />}
              label="Classes"
              value={enrolledClasses.length}
            />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto">
          <TabButton
            active={activeTab === "classes"}
            onClick={() => setActiveTab("classes")}
            icon={<Users className="w-4 h-4" />}
            label="My Classes"
          />
          <TabButton
            active={activeTab === "lessons"}
            onClick={() => setActiveTab("lessons")}
            icon={<BookOpen className="w-4 h-4" />}
            label="Lessons"
          />
          <TabButton
            active={activeTab === "quizzes"}
            onClick={() => setActiveTab("quizzes")}
            icon={<Target className="w-4 h-4" />}
            label="Quizzes"
          />
          <TabButton
            active={activeTab === "progress"}
            onClick={() => setActiveTab("progress")}
            icon={<TrendingUp className="w-4 h-4" />}
            label="Progress"
          />
          <TabButton
            active={activeTab === "achievements"}
            onClick={() => setActiveTab("achievements")}
            icon={<Award className="w-4 h-4" />}
            label="Achievements"
          />
          <TabButton
            active={activeTab === "grades"}
            onClick={() => setActiveTab("grades")}
            icon={<GraduationCap className="w-4 h-4" />}
            label="Grades"
          />
          <TabButton
            active={activeTab === "messages"}
            onClick={() => setActiveTab("messages")}
            icon={<MessageSquare className="w-4 h-4" />}
            label="Messages"
          />
        </div>

        {/* Content */}
        {activeTab === "classes" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {isNewUser && (
              <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-8 text-white text-center">
                <Award className="w-16 h-16 mx-auto mb-4" />
                <h2 className="text-3xl font-bold mb-2">Welcome to MathMaster!</h2>
                <p className="opacity-90">Join a class to get started!</p>
                <button
                  className="px-6 py-3 bg-white text-yellow-600 rounded-lg hover:shadow-lg transition-shadow"
                  onClick={() => setShowAddClassModal(true)}
                >
                  Join a Class
                </button>
              </div>
            )}
            {!isNewUser && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg">My Classes</h3>
                  <button
                    onClick={() => setShowAddClassModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:shadow-lg transition-shadow"
                  >
                    <Plus className="w-4 h-4" />
                    Add Class
                  </button>
                </div>
                <div className="space-y-3">
                  {enrolledClasses.map((classInfo) => (
                    <div key={classInfo.classCode} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            (classInfo.progress || 0) >= 75
                              ? "bg-green-100"
                              : (classInfo.progress || 0) >= 50
                              ? "bg-blue-100"
                              : "bg-yellow-100"
                          }`}
                        >
                          <BookOpen
                            className={`w-6 h-6 ${
                              (classInfo.progress || 0) >= 75
                                ? "text-green-600"
                                : (classInfo.progress || 0) >= 50
                                ? "text-blue-600"
                                : "text-yellow-600"
                            }`}
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{classInfo.className}</p>
                          <p className="text-sm text-gray-600">Teacher: {classInfo.teacher}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">Code: {classInfo.classCode}</p>
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-gray-600">Progress</span>
                          <span className="font-medium">{classInfo.progress || 0}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              (classInfo.progress || 0) >= 75
                                ? "bg-green-500"
                                : (classInfo.progress || 0) >= 50
                                ? "bg-blue-500"
                                : "bg-yellow-500"
                            }`}
                            style={{ width: `${classInfo.progress || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "lessons" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Continue Learning */}
            <div className="bg-gradient-to-br from-orange-500 to-pink-500 rounded-2xl p-8 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="opacity-90 mb-2">Continue Learning</p>
                  <h2 className="text-3xl font-bold mb-4">{studentData.currentLesson}</h2>
                  <button className="px-6 py-3 bg-white text-orange-600 rounded-lg hover:shadow-lg transition-shadow flex items-center gap-2">
                    <PlayCircle className="w-5 h-5" />
                    Start Lesson
                  </button>
                </div>
                <div className="hidden md:block">
                  <div className="w-32 h-32 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                    <BookOpen className="w-16 h-16" />
                  </div>
                </div>
              </div>
            </div>

            {/* Lesson List */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Your Lessons</h3>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-green-600">
                      {studentData.completedLessons}
                    </span>
                    <span className="text-gray-500">/ {studentData.totalLessons}</span>
                  </div>
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${studentData.totalLessons > 0 
                          ? Math.round((studentData.completedLessons / studentData.totalLessons) * 100) 
                          : 0}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
              {studentData.lessons.length > 0 ? (
                <div className="space-y-6">
                  {/* Group lessons by class */}
                  {enrolledClasses.map((classInfo) => {
                    const classLessons = studentData.lessons.filter(
                      (lesson) => lesson.classId === classInfo.id
                    );
                    
                    if (classLessons.length === 0) return null;
                    
                    return (
                      <div key={classInfo.id}>
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-semibold">{classInfo.className}</h4>
                            <p className="text-sm text-gray-600">
                              Grade {classInfo.grade} • {classInfo.subject}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-13">
                          {classLessons.map((lesson) => (
                            <LessonCard 
                              key={lesson.id} 
                              lesson={lesson}
                              onClick={() => handleLessonClick(lesson)}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No lessons available yet. Join a class to get started!</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === "quizzes" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Available Quizzes */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-lg mb-4">Available Quizzes</h3>
              {loadingQuizzes ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading quizzes...</p>
                </div>
              ) : studentData.quizzes.length > 0 ? (
                <div className="space-y-6">
                  {/* Group quizzes by class */}
                  {enrolledClasses.map((classInfo) => {
                    const classQuizzes = studentData.quizzes.filter(
                      (quiz) => quiz.classId === classInfo.id
                    );
                    
                    if (classQuizzes.length === 0) return null;
                    
                    return (
                      <div key={classInfo.id}>
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                            <Target className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <h4 className="font-semibold">{classInfo.className}</h4>
                            <p className="text-sm text-gray-600">
                              Grade {classInfo.grade} • {classInfo.subject}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-13">
                          {classQuizzes.map((quiz) => (
                            <QuizCard 
                              key={quiz.id} 
                              quiz={quiz}
                              onClick={() => handleQuizClick(quiz.id)}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No quizzes available yet. Your teacher will assign quizzes soon!</p>
                </div>
              )}
            </div>

            {/* Recent Quiz Results */}
            {!loadingQuizzes && studentData.recentQuizzes.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="font-bold text-lg mb-4">Recent Quiz Results</h3>
                <div className="space-y-3">
                  {studentData.recentQuizzes.map((quiz) => (
                    <QuizResult key={quiz.id} quiz={quiz} />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "progress" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-lg mb-4">Learning Progress</h3>
              {enrolledClasses.length > 0 ? (
                <>
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-600">Overall Completion</span>
                      <span className="font-bold text-blue-600">
                        {Math.round(
                          enrolledClasses.reduce((sum, cls) => sum + (cls.progress || 0), 0) / enrolledClasses.length
                        )}%
                      </span>
                    </div>
                    <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
                        style={{ 
                          width: `${Math.round(
                            enrolledClasses.reduce((sum, cls) => sum + (cls.progress || 0), 0) / enrolledClasses.length
                          )}%` 
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium">Progress by Class</h4>
                    {enrolledClasses.map((classInfo) => (
                      <div key={classInfo.id}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-gray-600">{classInfo.className}</span>
                          <span className="font-medium">{classInfo.progress || 0}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              (classInfo.progress || 0) >= 75
                                ? "bg-green-500"
                                : (classInfo.progress || 0) >= 50
                                ? "bg-blue-500"
                                : "bg-yellow-500"
                            }`}
                            style={{ width: `${classInfo.progress || 0}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <TrendingUp className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Join a class to track your progress!</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-lg mb-4">Study Streak Calendar</h3>
              {studentData.streak > 0 ? (
                <>
                  <p className="text-gray-600 mb-4">
                    You're on a {studentData.streak}-day streak! Keep it up! 🔥
                  </p>
                  <div className="grid grid-cols-7 gap-2">
                    {Array.from({ length: 14 }, (_, i) => (
                      <div
                        key={i}
                        className={`aspect-square rounded-lg flex items-center justify-center text-xs ${
                          i < studentData.streak
                            ? "bg-green-500 text-white"
                            : "bg-gray-200 text-gray-400"
                        }`}
                      >
                        {i + 1}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Start learning to build your streak!</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === "achievements" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-8 text-white text-center">
              <Award className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-2">Your Achievements</h2>
              <p className="opacity-90">Unlock badges by completing challenges!</p>
            </div>

            {studentData.achievements.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {studentData.achievements.map((achievement) => (
                  <AchievementCard key={achievement.id} achievement={achievement} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-8 text-center text-gray-500">
                <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>No achievements yet. Complete lessons and quizzes to unlock badges!</p>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "grades" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <StudentGradesPage />
          </motion.div>
        )}

        {activeTab === "messages" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <StudentMessagesPage />
          </motion.div>
        )}
      </div>

      {/* Add Class Modal */}
      <AddClassModal
        isOpen={showAddClassModal}
        onClose={() => setShowAddClassModal(false)}
        onAddClass={handleAddClass}
      />

      {/* Lesson Viewer Modal */}
      {selectedLesson && (
        <LessonViewerModal
          isOpen={showLessonViewer}
          onClose={() => {
            setShowLessonViewer(false);
            setSelectedLesson(null);
          }}
          lesson={selectedLesson}
          onComplete={handleCompleteLesson}
        />
      )}

      {/* Quiz Taking Modal */}
      {selectedQuizId && (
        <QuizTakingModal
          isOpen={showQuizModal}
          onClose={() => {
            setShowQuizModal(false);
            setSelectedQuizId(null);
          }}
          quizId={selectedQuizId}
          onQuizComplete={handleQuizComplete}
        />
      )}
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

interface StatBadgeProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}

function StatBadge({ icon, label, value }: StatBadgeProps) {
  return (
    <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-sm opacity-90">{label}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

interface LessonCardProps {
  lesson: {
    id: number;
    title: string;
    grade?: number;
    description?: string;
    completed: boolean;
    stars: number;
    locked: boolean;
    files?: any[];
    className?: string;
  };
}

interface LessonCardInternalProps extends LessonCardProps {
  onClick: () => void;
}

function LessonCard({ lesson, onClick }: LessonCardInternalProps) {
  const hasFiles = lesson.files && lesson.files.length > 0;
  
  return (
    <div
      className={`p-4 rounded-xl border-2 transition-all ${
        lesson.locked
          ? "bg-gray-100 border-gray-300 opacity-60"
          : lesson.completed
          ? "bg-green-50 border-green-300"
          : "bg-blue-50 border-blue-300 hover:shadow-md cursor-pointer"
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium">{lesson.title}</h4>
            {lesson.grade && (
              <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
                Grade {lesson.grade}
              </span>
            )}
          </div>
          {lesson.description && (
            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
              {lesson.description}
            </p>
          )}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= lesson.stars
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            {hasFiles && (
              <span className="text-xs text-gray-500">
                📎 {lesson.files.length} file{lesson.files.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
        {lesson.completed ? (
          <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
        ) : lesson.locked ? (
          <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0">
            🔒
          </div>
        ) : (
          <PlayCircle className="w-6 h-6 text-blue-600 flex-shrink-0" />
        )}
      </div>
      {!lesson.locked && (
        <button
          onClick={onClick}
          className={`w-full py-2 rounded-lg text-sm font-medium ${
            lesson.completed
              ? "bg-green-600 text-white hover:bg-green-700"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {lesson.completed ? "Review" : "Start Lesson"}
        </button>
      )}
    </div>
  );
}

interface QuizCardProps {
  quiz: {
    id: number;
    title: string;
    description?: string;
    totalPoints: number;
    timeLimit: number;
    questionCount: number;
    completed: boolean;
    bestScore?: number;
    attempts?: number;
    dueDate?: string;
  };
  onClick: () => void;
}

function QuizCard({ quiz, onClick }: QuizCardProps) {
  const isDueSoon = quiz.dueDate && new Date(quiz.dueDate) < new Date(Date.now() + 24 * 60 * 60 * 1000);
  
  return (
    <div
      className={`p-4 rounded-xl border-2 transition-all ${
        quiz.completed
          ? "bg-green-50 border-green-300"
          : isDueSoon
          ? "bg-orange-50 border-orange-300"
          : "bg-purple-50 border-purple-300 hover:shadow-md cursor-pointer"
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h4 className="font-medium mb-1">{quiz.title}</h4>
          {quiz.description && (
            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
              {quiz.description}
            </p>
          )}
          <div className="flex flex-wrap gap-2 text-xs text-gray-600">
            <span className="flex items-center gap-1">
              <Target className="w-3 h-3" />
              {quiz.questionCount} questions
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {quiz.timeLimit} min
            </span>
            <span className="flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              {quiz.totalPoints} pts
            </span>
          </div>
          {quiz.dueDate && (
            <p className={`text-xs mt-2 ${isDueSoon ? 'text-orange-600 font-medium' : 'text-gray-500'}`}>
              Due: {new Date(quiz.dueDate).toLocaleDateString()}
            </p>
          )}
        </div>
        {quiz.completed && quiz.bestScore !== undefined && (
          <div className="text-right ml-2">
            <p className="text-2xl font-bold text-green-600">{quiz.bestScore}%</p>
            <p className="text-xs text-gray-500">{quiz.attempts} attempt{quiz.attempts !== 1 ? 's' : ''}</p>
          </div>
        )}
      </div>
      <button
        onClick={onClick}
        className={`w-full py-2 rounded-lg text-sm font-medium ${
          quiz.completed
            ? "bg-green-600 text-white hover:bg-green-700"
            : isDueSoon
            ? "bg-orange-600 text-white hover:bg-orange-700"
            : "bg-purple-600 text-white hover:bg-purple-700"
        }`}
      >
        {quiz.completed ? "Retake Quiz" : "Start Quiz"}
      </button>
    </div>
  );
}

interface QuizResultProps {
  quiz: {
    id: number;
    title: string;
    score: number;
    date: string;
  };
}

function QuizResult({ quiz }: QuizResultProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
      <div className="flex items-center gap-3">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center ${
            quiz.score >= 90
              ? "bg-green-100"
              : quiz.score >= 75
              ? "bg-blue-100"
              : "bg-yellow-100"
          }`}
        >
          <Target
            className={`w-6 h-6 ${
              quiz.score >= 90
                ? "text-green-600"
                : quiz.score >= 75
                ? "text-blue-600"
                : "text-yellow-600"
            }`}
          />
        </div>
        <div>
          <p className="font-medium">{quiz.title}</p>
          <p className="text-sm text-gray-600">{quiz.date}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-2xl font-bold text-green-600">{quiz.score}%</p>
      </div>
    </div>
  );
}

interface SkillBarProps {
  skill: string;
  level: number;
  color: string;
}

function SkillBar({ skill, level, color }: SkillBarProps) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="text-gray-600">{skill}</span>
        <span className="font-medium">{level}%</span>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500`}
          style={{ width: `${level}%` }}
        />
      </div>
    </div>
  );
}

interface AchievementCardProps {
  achievement: {
    id: number;
    title: string;
    description: string;
    unlocked: boolean;
    progress: number;
  };
}

function AchievementCard({ achievement }: AchievementCardProps) {
  return (
    <div
      className={`p-6 rounded-2xl border-2 ${
        achievement.unlocked
          ? "bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-300"
          : "bg-gray-50 border-gray-300"
      }`}
    >
      <div className="flex items-start gap-4 mb-4">
        <div
          className={`w-16 h-16 rounded-xl flex items-center justify-center ${
            achievement.unlocked
              ? "bg-yellow-400 text-white"
              : "bg-gray-300 text-gray-500"
          }`}
        >
          <Trophy className="w-8 h-8" />
        </div>
        <div className="flex-1">
          <h4 className="font-bold mb-1">{achievement.title}</h4>
          <p className="text-sm text-gray-600">{achievement.description}</p>
        </div>
      </div>
      {!achievement.unlocked && (
        <div>
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium">{achievement.progress}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
              style={{ width: `${achievement.progress}%` }}
            />
          </div>
        </div>
      )}
      {achievement.unlocked && (
        <div className="bg-yellow-400 text-white text-center py-2 rounded-lg font-medium">
          ✨ Unlocked!
        </div>
      )}
    </div>
  );
}