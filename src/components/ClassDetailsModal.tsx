import { useState, useEffect } from "react";
import { X, Users, TrendingUp, TrendingDown, Trash2, UserMinus, Trophy, AlertCircle } from "lucide-react";
import { motion } from "motion/react";
import * as teacherAPI from "../api/teacher";

interface ClassDetailsModalProps {
  open: boolean;
  onClose: () => void;
  classInfo: any;
  onDeleteClass: () => void;
  onDisenrollAll: () => void;
  onRemoveStudent?: (studentId: number) => void;
}

export function ClassDetailsModal({ open, onClose, classInfo, onDeleteClass, onDisenrollAll, onRemoveStudent }: ClassDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<"students" | "top" | "support">("students");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [showConfirmDisenroll, setShowConfirmDisenroll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allStudents, setAllStudents] = useState<any[]>([]);

  useEffect(() => {
    if (open && classInfo?.id) {
      loadStudents();
    }
  }, [open, classInfo?.id]);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const data = await teacherAPI.getClassStudents(classInfo.id);
      
      // Format students with status based on progress (not score, since quiz isn't implemented yet)
      const formattedStudents = data.students.map((student: any) => ({
        ...student,
        status: student.progress >= 90 ? "excellent" :
                student.progress >= 75 ? "good" :
                student.progress >= 60 ? "average" :
                "needs-support"
      }));
      
      setAllStudents(formattedStudents);
    } catch (error) {
      console.error('Failed to load students:', error);
      setAllStudents([]);
    } finally {
      setLoading(false);
    }
  };

  // Sort students by quiz score for top performers and needing support
  const sortedByScore = [...allStudents].sort((a: any, b: any) => b.score - a.score);
  const topPerformers = sortedByScore.slice(0, 10);
  const needingSupport = [...allStudents]
    .sort((a: any, b: any) => a.score - b.score)
    .slice(0, 10);

  const handleDeleteClass = () => {
    onDeleteClass();
    setShowConfirmDelete(false);
    onClose();
  };

  const handleDisenrollAll = () => {
    onDisenrollAll();
    setShowConfirmDisenroll(false);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold">{classInfo?.name}</h2>
              <p className="text-sm opacity-90">
                Grade {classInfo?.grade} • {allStudents.length} Students
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-sm opacity-90">Class Code:</span>
                <span className="text-lg font-mono font-bold bg-white/30 backdrop-blur-sm px-3 py-1 rounded">
                  {classInfo?.code}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3">
              <p className="text-sm opacity-90">Average Progress</p>
              <p className="text-2xl font-bold">{classInfo?.progress}%</p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3">
              <p className="text-sm opacity-90">Total Students</p>
              <p className="text-2xl font-bold">{allStudents.length}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 p-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("students")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === "students"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            All Students
          </button>
          <button
            onClick={() => setActiveTab("top")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === "top"
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Top 10 Performers
          </button>
          <button
            onClick={() => setActiveTab("support")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeTab === "support"
                ? "bg-orange-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Top 10 Need Support
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[50vh]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading students...</p>
              </div>
            </div>
          ) : allStudents.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">No students enrolled yet</p>
              <p className="text-sm text-gray-500">Students can join using class code: <span className="font-mono font-bold">{classInfo?.code}</span></p>
            </div>
          ) : (
            <>
              {activeTab === "students" && (
                <div className="space-y-3">
                  {allStudents.map((student: any, index) => (
                    <StudentCard key={student.id} student={student} rank={index + 1} onRemoveStudent={onRemoveStudent} />
                  ))}
                </div>
              )}

              {activeTab === "top" && (
                <>
                  {topPerformers.length === 0 ? (
                    <div className="text-center py-12">
                      <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">No Quiz Data Yet</p>
                      <p className="text-sm text-gray-500">
                        Top performers will be shown here once students complete quizzes.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {topPerformers.map((student: any, index) => (
                        <StudentCard 
                          key={student.id} 
                          student={student} 
                          rank={index + 1} 
                          highlight="top"
                        />
                      ))}
                    </div>
                  )}
                </>
              )}

              {activeTab === "support" && (
                <>
                  {needingSupport.length === 0 ? (
                    <div className="text-center py-12">
                      <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">No Students Need Support</p>
                      <p className="text-sm text-gray-500">
                        All students are performing well! Students needing support will be shown here based on quiz scores.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {needingSupport.map((student: any, index) => (
                        <StudentCard 
                          key={student.id} 
                          student={student} 
                          rank={index + 1} 
                          highlight="support"
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={() => setShowConfirmDisenroll(true)}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                <UserMinus className="w-4 h-4" />
                Disenroll All Students
              </button>
              <button
                onClick={() => setShowConfirmDelete(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Class
              </button>
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Close
            </button>
          </div>
        </div>

        {/* Confirm Delete Modal */}
        {showConfirmDelete && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-6 max-w-md">
              <h3 className="text-xl font-bold mb-2">Delete Class?</h3>
              <p className="text-gray-600 mb-6">
                This will permanently delete the class and all associated data. This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmDelete(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteClass}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Confirm Disenroll Modal */}
        {showConfirmDisenroll && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-xl p-6 max-w-md">
              <h3 className="text-xl font-bold mb-2">Disenroll All Students?</h3>
              <p className="text-gray-600 mb-6">
                This will remove all {allStudents.length} students from this class. The class structure will remain for the new school year.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmDisenroll(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDisenrollAll}
                  className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                >
                  Disenroll All
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

interface StudentCardProps {
  student: any;
  rank: number;
  highlight?: "top" | "support";
  onRemoveStudent?: (studentId: number) => void;
}

function StudentCard({ student, rank, highlight, onRemoveStudent }: StudentCardProps) {
  const getStatusColor = () => {
    if (highlight === "top") return "bg-green-50 border-green-200";
    if (highlight === "support") return "bg-orange-50 border-orange-200";
    
    switch (student.status) {
      case "excellent":
        return "bg-green-50 border-green-200";
      case "good":
        return "bg-blue-50 border-blue-200";
      case "average":
        return "bg-yellow-50 border-yellow-200";
      case "needs-support":
        return "bg-orange-50 border-orange-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  return (
    <div className={`flex items-center justify-between p-4 border rounded-xl ${getStatusColor()}`}>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
            highlight === "top" 
              ? "bg-green-600 text-white" 
              : highlight === "support"
              ? "bg-orange-600 text-white"
              : "bg-gray-200 text-gray-700"
          }`}>
            {rank}
          </div>
          <div>
            <p className="font-medium">{student.name}</p>
            <p className="text-sm text-gray-600">{student.studentNumber || student.email}</p>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-sm text-gray-600">Progress</p>
          <div className="flex items-center gap-2">
            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  student.progress >= 90 ? "bg-green-500" :
                  student.progress >= 75 ? "bg-blue-500" :
                  student.progress >= 60 ? "bg-yellow-500" :
                  "bg-orange-500"
                }`}
                style={{ width: `${student.progress}%` }}
              />
            </div>
            <span className="font-bold text-sm">{student.progress}%</span>
          </div>
        </div>
        
        <div className="text-right">
          <p className="text-sm text-gray-600">Avg Score</p>
          <p className={`text-xl font-bold ${
            student.score >= 90 ? "text-green-600" :
            student.score >= 75 ? "text-blue-600" :
            student.score >= 60 ? "text-yellow-600" :
            "text-orange-600"
          }`}>
            {student.score}%
          </p>
        </div>

        <div>
          {student.progress >= 90 ? (
            <TrendingUp className="w-6 h-6 text-green-600" />
          ) : student.progress < 70 ? (
            <TrendingDown className="w-6 h-6 text-orange-600" />
          ) : null}
        </div>
      </div>

      {onRemoveStudent && (
        <button
          onClick={() => onRemoveStudent(student.id)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}