import { useState } from "react";
import { motion } from "motion/react";
import { LogOut, User, BarChart3, MessageCircle, Calendar, Bell, Award, TrendingUp, Plus, Users } from "lucide-react";
import { User as UserType } from "../contexts/UserContext";
import { useUser } from "../contexts/UserContext";
import { AddStudentModal } from "./AddStudentModal";

interface ParentDashboardProps {
  user: UserType | null;
  onLogout: () => void;
}

export function ParentDashboard({ user: propUser, onLogout }: ParentDashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "progress" | "messages" | "schedule">("overview");
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const { user, linkStudent } = useUser();
  
  const currentUser = user || propUser;
  const linkedStudents = currentUser?.linkedStudents || [];
  const isNewUser = currentUser?.isNewUser && linkedStudents.length === 0;

  const handleAddStudent = (studentNumber: string) => {
    return linkStudent(studentNumber);
  };

  // Mock data for demonstration
  const childData = {
    name: "Ana Garcia",
    grade: 4,
    averageScore: 87,
    completedLessons: 23,
    totalLessons: 30,
    streak: 7,
    recentActivities: [
      { id: 1, subject: "Multiplication Tables", score: 92, date: "Dec 8, 2025" },
      { id: 2, subject: "Fractions", score: 88, date: "Dec 7, 2025" },
      { id: 3, subject: "Geometry Basics", score: 85, date: "Dec 6, 2025" },
    ],
  };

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

                {/* Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                        <Award className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Average Score</p>
                        <p className="text-2xl font-bold text-gray-900">{childData.averageScore}%</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">Great progress! Keep it up!</p>
                  </div>

                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                        <BarChart3 className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Lessons Completed</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {childData.completedLessons}/{childData.totalLessons}
                        </p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(childData.completedLessons / childData.totalLessons) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                        <Bell className="w-6 h-6 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Study Streak</p>
                        <p className="text-2xl font-bold text-gray-900">{childData.streak} days</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">Consistent learning! 🔥</p>
                  </div>
                </div>

                {/* Recent Activities */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="font-bold text-lg mb-4">Recent Activities</h3>
                  <div className="space-y-3">
                    {childData.recentActivities.map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{activity.subject}</p>
                          <p className="text-sm text-gray-600">{activity.date}</p>
                        </div>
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
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}

        {activeTab === "progress" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <h3 className="font-bold text-lg mb-4">Detailed Progress Analytics</h3>
            <p className="text-gray-600">
              View comprehensive reports on your child's learning progress, strengths, and areas for improvement.
            </p>
            <div className="mt-6 space-y-4">
              <ProgressBar subject="Multiplication" progress={92} />
              <ProgressBar subject="Fractions" progress={78} />
              <ProgressBar subject="Geometry" progress={85} />
              <ProgressBar subject="Word Problems" progress={71} />
            </div>
          </motion.div>
        )}

        {activeTab === "messages" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <h3 className="font-bold text-lg mb-4">Teacher Messages</h3>
            <div className="space-y-4">
              <MessageItem
                from="Ms. Santos"
                subject="Great progress this week!"
                preview="Ana has shown excellent improvement in multiplication..."
                date="Dec 8"
              />
              <MessageItem
                from="Mr. Reyes"
                subject="Upcoming quiz reminder"
                preview="There will be a quiz on fractions next Monday..."
                date="Dec 7"
              />
            </div>
          </motion.div>
        )}

        {activeTab === "schedule" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <h3 className="font-bold text-lg mb-4">Upcoming Schedule</h3>
            <div className="space-y-4">
              <ScheduleItem
                title="Parent-Teacher Conference"
                date="Dec 15, 2025"
                time="2:00 PM"
                type="meeting"
              />
              <ScheduleItem
                title="Math Quiz: Decimals"
                date="Dec 12, 2025"
                time="10:00 AM"
                type="quiz"
              />
            </div>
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

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
}

function StatCard({ title, value, icon, trend }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className="bg-gray-100 rounded-xl p-3">{icon}</div>
      </div>
      <p className="text-sm text-green-600">{trend}</p>
    </div>
  );
}

interface ActivityItemProps {
  activity: {
    id: number;
    subject: string;
    score: number;
    date: string;
  };
}

function ActivityItem({ activity }: ActivityItemProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <Award className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <p className="font-medium">{activity.subject}</p>
          <p className="text-sm text-gray-600">{activity.date}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-bold text-green-600">{activity.score}%</p>
        <p className="text-xs text-gray-500">Score</p>
      </div>
    </div>
  );
}

interface ProgressBarProps {
  subject: string;
  progress: number;
}

function ProgressBar({ subject, progress }: ProgressBarProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium">{subject}</span>
        <span className="text-sm text-gray-600">{progress}%</span>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

interface MessageItemProps {
  from: string;
  subject: string;
  preview: string;
  date: string;
}

function MessageItem({ from, subject, preview, date }: MessageItemProps) {
  return (
    <div className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-blue-600" />
          <span className="font-medium">{from}</span>
        </div>
        <span className="text-sm text-gray-500">{date}</span>
      </div>
      <p className="font-medium mb-1">{subject}</p>
      <p className="text-sm text-gray-600">{preview}</p>
    </div>
  );
}

interface ScheduleItemProps {
  title: string;
  date: string;
  time: string;
  type: "meeting" | "quiz";
}

function ScheduleItem({ title, date, time, type }: ScheduleItemProps) {
  return (
    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
        type === "meeting" ? "bg-purple-100" : "bg-blue-100"
      }`}>
        {type === "meeting" ? (
          <Calendar className="w-6 h-6 text-purple-600" />
        ) : (
          <Bell className="w-6 h-6 text-blue-600" />
        )}
      </div>
      <div className="flex-1">
        <p className="font-medium mb-1">{title}</p>
        <p className="text-sm text-gray-600">{date} at {time}</p>
      </div>
    </div>
  );
}