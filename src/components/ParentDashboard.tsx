import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { LogOut, User, BarChart3, MessageCircle, Calendar, Bell, Award, TrendingUp, Plus, Users, Star } from "lucide-react";
import { User as UserType } from "../contexts/UserContext";
import { useUser } from "../contexts/UserContext";
import { AddStudentModal } from "./AddStudentModal";
import { getStudentProgress, StudentProgress } from "../api/parent";

interface ParentDashboardProps {
  user: UserType | null;
  onLogout: () => void;
}

export function ParentDashboard({ user: propUser, onLogout }: ParentDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview" as "overview" | "progress" | "messages" | "schedule");
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [studentProgress, setStudentProgress] = useState<Record<string, StudentProgress>>({});
  const [loadingProgress, setLoadingProgress] = useState(false);
  const { user, linkStudent } = useUser();
  
  const currentUser = user || propUser;
  const linkedStudents = currentUser?.linkedStudents || [];
  const isNewUser = currentUser?.isNewUser && linkedStudents.length === 0;

  // Fetch progress data for all linked students
  useEffect(() => {
    const fetchProgress = async () => {
      if (linkedStudents.length === 0) return;
      
      setLoadingProgress(true);
      try {
        const progressData: Record<string, StudentProgress> = {};
        
        for (const student of linkedStudents) {
          try {
            const progress = await getStudentProgress(student.id);
            progressData[student.id] = progress;
          } catch (error) {
            console.error(`Failed to fetch progress for student ${student.id}:`, error);
          }
        }
        
        setStudentProgress(progressData);
      } catch (error) {
        console.error('Error fetching student progress:', error);
      } finally {
        setLoadingProgress(false);
      }
    };

    fetchProgress();
  }, [linkedStudents.length]);

  const handleAddStudent = async (studentNumber: string) => {
    console.log('[ParentDashboard] handleAddStudent called with:', studentNumber);
    const result = await linkStudent(studentNumber);
    console.log('[ParentDashboard] linkStudent result:', result);
    return result;
  };

  // Calculate aggregate stats from all students
  const aggregateStats = linkedStudents.reduce((acc, student) => {
    const progress = studentProgress[student.id];
    if (progress) {
      acc.totalQuizzes += progress.stats.totalQuizzes;
      acc.totalLessons += progress.stats.totalLessons;
      acc.totalScore += progress.stats.averageScore * progress.stats.totalQuizzes;
      acc.scoreCount += progress.stats.totalQuizzes;
    }
    return acc;
  }, { totalQuizzes: 0, totalLessons: 0, totalScore: 0, scoreCount: 0 });

  const overallAverageScore = aggregateStats.scoreCount > 0 
    ? Math.round(aggregateStats.totalScore / aggregateStats.scoreCount) 
    : 0;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Parent Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome back, {currentUser?.name}</p>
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
            active={activeTab === "progress"}
            onClick={() => setActiveTab("progress")}
            icon={<TrendingUp className="w-4 h-4" />}
            label="Progress"
          />
          <TabButton
            active={activeTab === "messages"}
            onClick={() => setActiveTab("messages")}
            icon={<MessageCircle className="w-4 h-4" />}
            label="Messages"
          />
          <TabButton
            active={activeTab === "schedule"}
            onClick={() => setActiveTab("schedule")}
            icon={<Calendar className="w-4 h-4" />}
            label="Schedule"
          />
        </div>

        {/* Content */}
        {activeTab === "overview" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {isNewUser ? (
              <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-8 text-white text-center">
                <Users className="w-16 h-16 mx-auto mb-4" />
                <h2 className="text-3xl font-bold mb-2">Welcome to NAMEDLY!</h2>
                <p className="opacity-90 mb-4">Link your child's student number to start monitoring their progress</p>
                <button
                  className="px-6 py-3 bg-white text-yellow-600 rounded-lg hover:shadow-lg transition-shadow"
                  onClick={() => setShowAddStudentModal(true)}
                >
                  Link Student
                </button>
              </div>
            ) : (
              <>
                {/* Linked Students */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">My Children</h3>
                    <button
                      onClick={() => setShowAddStudentModal(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:shadow-lg transition-shadow"
                    >
                      <Plus className="w-4 h-4" />
                      Add Student
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {linkedStudents.map((student) => (
                      <div key={student.studentNumber} className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                              <User className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium">{student.name}</p>
                              <p className="text-sm text-gray-600">Grade {student.grade}</p>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Student #:</span>
                            <span className="font-medium">{student.studentNumber}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Teacher:</span>
                            <span className="font-medium">{student.teacher}</span>
                          </div>
                          <div className="mt-3">
                            <p className="text-gray-600 mb-1">Classes:</p>
                            <div className="flex flex-wrap gap-1">
                              {student.classes.map((className, idx) => (
                                <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs">
                                  {className}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Overview Stats */}
                {linkedStudents.length > 0 && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                            <Award className="w-6 h-6 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Average Score</p>
                            <p className="text-2xl font-bold text-gray-900">
                              {loadingProgress ? '...' : overallAverageScore > 0 ? `${overallAverageScore}%` : 'N/A'}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">
                          {overallAverageScore >= 90 ? 'Excellent work!' : overallAverageScore >= 75 ? 'Great progress!' : overallAverageScore > 0 ? 'Keep it up!' : 'No quiz data yet'}
                        </p>
                      </div>

                      <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                            <BarChart3 className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Lessons Completed</p>
                            <p className="text-2xl font-bold text-gray-900">
                              {loadingProgress ? '...' : aggregateStats.totalLessons}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">Across all students</p>
                      </div>

                      <div className="bg-white rounded-2xl shadow-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Quizzes Taken</p>
                            <p className="text-2xl font-bold text-gray-900">
                              {loadingProgress ? '...' : aggregateStats.totalQuizzes}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">Total assessments</p>
                      </div>
                    </div>

                    {/* Recent Activities */}
                    <div className="bg-white rounded-2xl shadow-lg p-6">
                      <h3 className="font-bold text-lg mb-4">Recent Activities</h3>
                      {loadingProgress ? (
                        <div className="text-center py-8">
                          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                          <p className="text-sm text-gray-600 mt-2">Loading activities...</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {linkedStudents.flatMap(student => {
                            const progress = studentProgress[student.id];
                            return (progress?.recentActivities || []).map((activity, idx) => ({
                              ...activity,
                              studentName: student.name,
                              key: `${student.id}-${idx}`
                            }));
                          })
                          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .slice(0, 10)
                          .map((activity) => (
                            <div
                              key={activity.key}
                              className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                            >
                              <div>
                                <p className="font-medium text-gray-900">{activity.title}</p>
                                <p className="text-sm text-gray-600">{activity.studentName} • {activity.date}</p>
                              </div>
                              <div>
                                {activity.type === 'quiz' && activity.score !== undefined && (
                                  <div
                                    className={`px-3 py-1 rounded-lg font-medium ${
                                      activity.score >= 90
                                        ? "bg-green-100 text-green-700"
                                        : activity.score >= 75
                                        ? "bg-blue-100 text-blue-700"
                                        : "bg-yellow-100 text-yellow-700"
                                    }`}
                                  >
                                    {activity.score}%
                                  </div>
                                )}
                                {activity.type === 'lesson' && activity.stars !== undefined && (
                                  <div className="flex items-center gap-1 px-3 py-1 bg-yellow-100 rounded-lg">
                                    {[...Array(3)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-4 h-4 ${
                                          i < activity.stars! ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                          {linkedStudents.every(s => !studentProgress[s.id]?.recentActivities?.length) && (
                            <div className="text-center py-8 text-gray-500">
                              <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                              <p>No recent activities yet</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </motion.div>
        )}

        {activeTab === "progress" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {linkedStudents.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="font-bold text-xl mb-2">Detailed Progress Analytics</h3>
                <p className="text-gray-600 mb-4">
                  Link a student to start tracking their progress
                </p>
              </div>
            ) : (
              linkedStudents.map((student) => {
                const progress = studentProgress[student.id];
                return (
                  <div key={student.id} className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="font-bold text-lg">{student.name}</h3>
                        <p className="text-sm text-gray-600">Grade {student.grade} • {student.studentNumber}</p>
                      </div>
                    </div>

                    {loadingProgress ? (
                      <div className="text-center py-8">
                        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <p className="text-sm text-gray-600 mt-2">Loading progress...</p>
                      </div>
                    ) : progress ? (
                      <>
                        {/* Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                          <div className="p-4 bg-green-50 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Avg Score</p>
                            <p className="text-2xl font-bold text-green-700">{progress.stats.averageScore}%</p>
                          </div>
                          <div className="p-4 bg-blue-50 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Lessons</p>
                            <p className="text-2xl font-bold text-blue-700">{progress.stats.totalLessons}</p>
                          </div>
                          <div className="p-4 bg-purple-50 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Quizzes</p>
                            <p className="text-2xl font-bold text-purple-700">{progress.stats.totalQuizzes}</p>
                          </div>
                          <div className="p-4 bg-yellow-50 rounded-xl">
                            <p className="text-sm text-gray-600 mb-1">Avg Stars</p>
                            <p className="text-2xl font-bold text-yellow-700">{progress.stats.averageStars}</p>
                          </div>
                        </div>

                        {/* Class Progress */}
                        {progress.enrollments.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-3">Class Progress</h4>
                            <div className="space-y-3">
                              {progress.enrollments.map((enrollment, idx) => (
                                <div key={idx}>
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium text-sm">{enrollment.className}</span>
                                    <span className="text-sm text-gray-600">{enrollment.progress}%</span>
                                  </div>
                                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full transition-all duration-500"
                                      style={{ width: `${enrollment.progress}%` }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p>No progress data available yet</p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </motion.div>
        )}

        {activeTab === "messages" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-8 text-center"
          >
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="font-bold text-xl mb-2">Teacher Messages</h3>
            <p className="text-gray-600 mb-4">
              Communication with your child's teachers will appear here.
            </p>
            {linkedStudents.length === 0 ? (
              <div className="p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-900">
                  Link a student to start receiving messages from their teachers
                </p>
              </div>
            ) : (
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600">
                  No messages yet. Teachers will be able to send you updates about your child's progress.
                </p>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "schedule" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-8 text-center"
          >
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="font-bold text-xl mb-2">Upcoming Schedule</h3>
            <p className="text-gray-600 mb-4">
              Parent-teacher meetings, quizzes, and important dates will be shown here.
            </p>
            {linkedStudents.length === 0 ? (
              <div className="p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-900">
                  Link a student to view their upcoming schedule
                </p>
              </div>
            ) : (
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600">
                  No upcoming events. Teachers will schedule meetings and activities here.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Add Student Modal */}
      <AddStudentModal
        isOpen={showAddStudentModal}
        onClose={() => setShowAddStudentModal(false)}
        onAddStudent={handleAddStudent}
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
