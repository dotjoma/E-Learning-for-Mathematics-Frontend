import { motion } from "motion/react";
import { FileText, Plus, Clock, CheckCircle, Eye, Edit, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import * as teacherAPI from "../../api/teacher";

interface QuizPageProps {
  onCreateQuiz: () => void;
  onAssignQuiz?: (quiz: Quiz) => void;
}

interface Quiz {
  id: number;
  title: string;
  grade: number;
  questions: number;
  timeLimit: number | null;
  assigned: boolean;
  submissions: number;
  totalStudents: number;
  avgScore: number;
  status: string;
  dueDate: string | null;
}

export function QuizPage({ onCreateQuiz, onAssignQuiz }: QuizPageProps) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    try {
      setLoading(true);
      const data = await teacherAPI.getQuizzes();
      setQuizzes(data.quizzes || []);
    } catch (error) {
      console.error("Failed to load quizzes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = async (quizId: number) => {
    if (!confirm("Are you sure you want to delete this quiz? This action cannot be undone.")) {
      return;
    }

    try {
      await teacherAPI.deleteQuiz(quizId.toString());
      alert("Quiz deleted successfully!");
      loadQuizzes(); // Reload quizzes
    } catch (error) {
      console.error("Failed to delete quiz:", error);
      alert("Failed to delete quiz");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700";
      case "Draft":
        return "bg-gray-100 text-gray-700";
      case "Completed":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading quizzes...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-lg">Quiz Management</h3>
          <p className="text-sm text-gray-600">Create, assign, and grade quizzes</p>
        </div>
        <button
          onClick={onCreateQuiz}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
        >
          <Plus className="w-5 h-5" />
          Create Quiz
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-purple-100 rounded-xl p-3">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Quizzes</p>
              <p className="text-2xl font-bold">{quizzes.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-green-100 rounded-xl p-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Quizzes</p>
              <p className="text-2xl font-bold">
                {quizzes.filter((q) => q.status === "Active").length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-100 rounded-xl p-3">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Pending Submissions</p>
              <p className="text-2xl font-bold">
                {quizzes
                  .filter((q) => q.status === "Active")
                  .reduce((acc, q) => acc + (q.totalStudents - q.submissions), 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-orange-100 rounded-xl p-3">
              <FileText className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Avg. Score</p>
              <p className="text-2xl font-bold">
                {quizzes.filter((q) => q.avgScore > 0).length > 0
                  ? Math.round(
                      quizzes
                        .filter((q) => q.avgScore > 0)
                        .reduce((acc, q) => acc + q.avgScore, 0) /
                        quizzes.filter((q) => q.avgScore > 0).length
                    )
                  : 0}
                %
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz List */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h4 className="font-bold text-lg mb-6">All Quizzes</h4>
        {quizzes.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">No quizzes yet</p>
            <p className="text-sm text-gray-500 mb-4">Create your first quiz to get started</p>
            <button
              onClick={onCreateQuiz}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Create Quiz
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {quizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h5 className="font-semibold text-base">{quiz.title}</h5>
                      <span className={`px-3 py-1 rounded-md text-xs font-medium ${getStatusColor(quiz.status)}`}>
                        {quiz.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Grade {quiz.grade} • {quiz.questions} questions
                      {quiz.timeLimit && ` • ${quiz.timeLimit} min`}
                    </p>
                    {quiz.dueDate && (
                      <p className="text-sm text-gray-500 mt-1">Due: {quiz.dueDate}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button 
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="View quiz"
                    >
                      <Eye className="w-5 h-5 text-gray-600" />
                    </button>
                    <button 
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Edit quiz"
                    >
                      <Edit className="w-5 h-5 text-gray-600" />
                    </button>
                    <button 
                      onClick={() => handleDeleteQuiz(quiz.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete quiz"
                    >
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </button>
                  </div>
                </div>

                {/* Stats and Actions */}
                {quiz.assigned ? (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-3 gap-6 mb-4">
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Submissions</p>
                        <p className="text-lg font-bold text-gray-900">
                          {quiz.submissions}/{quiz.totalStudents}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Average Score</p>
                        <p className="text-lg font-bold text-green-600">
                          {quiz.avgScore > 0 ? `${quiz.avgScore}%` : "-"}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Completion</p>
                        <p className="text-lg font-bold text-blue-600">
                          {quiz.totalStudents > 0 
                            ? Math.round((quiz.submissions / quiz.totalStudents) * 100)
                            : 0}%
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {quiz.status === "Active" && (
                        <button className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors">
                          View Submissions
                        </button>
                      )}
                      <button 
                        onClick={() => onAssignQuiz?.(quiz)}
                        className="flex-1 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium transition-colors"
                      >
                        Reassign
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <button 
                      onClick={() => onAssignQuiz?.(quiz)}
                      className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium transition-colors"
                    >
                      Assign to Classes
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
