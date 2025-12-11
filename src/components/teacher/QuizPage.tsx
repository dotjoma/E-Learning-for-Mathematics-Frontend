import { motion } from "motion/react";
import { FileText, Plus, Clock, CheckCircle, XCircle, Eye, Edit, Trash2 } from "lucide-react";

interface QuizPageProps {
  onCreateQuiz: () => void;
}

export function QuizPage({ onCreateQuiz }: QuizPageProps) {
  // Mock quiz data
  const quizzes = [
    {
      id: 1,
      title: "Multiplication Tables Quiz",
      grade: 4,
      questions: 10,
      timeLimit: 15,
      assigned: true,
      submissions: 18,
      totalStudents: 22,
      avgScore: 85,
      status: "Active",
      dueDate: "Dec 15, 2025",
    },
    {
      id: 2,
      title: "Fractions Basics",
      grade: 5,
      questions: 12,
      timeLimit: 20,
      assigned: true,
      submissions: 23,
      totalStudents: 25,
      avgScore: 78,
      status: "Active",
      dueDate: "Dec 14, 2025",
    },
    {
      id: 3,
      title: "Geometry Angles Test",
      grade: 6,
      questions: 15,
      timeLimit: 25,
      assigned: false,
      submissions: 0,
      totalStudents: 0,
      avgScore: 0,
      status: "Draft",
      dueDate: null,
    },
    {
      id: 4,
      title: "Addition Strategies",
      grade: 3,
      questions: 8,
      timeLimit: 10,
      assigned: true,
      submissions: 18,
      totalStudents: 18,
      avgScore: 92,
      status: "Completed",
      dueDate: "Dec 8, 2025",
    },
  ];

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
                {Math.round(
                  quizzes
                    .filter((q) => q.avgScore > 0)
                    .reduce((acc, q) => acc + q.avgScore, 0) /
                    quizzes.filter((q) => q.avgScore > 0).length
                )}
                %
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz List */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h4 className="font-bold mb-4">All Quizzes</h4>
        <div className="space-y-3">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h5 className="font-medium">{quiz.title}</h5>
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(quiz.status)}`}>
                      {quiz.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Grade {quiz.grade} • {quiz.questions} questions • {quiz.timeLimit} min
                  </p>
                  {quiz.dueDate && (
                    <p className="text-sm text-gray-500 mt-1">Due: {quiz.dueDate}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                    <Eye className="w-4 h-4 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                    <Edit className="w-4 h-4 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-red-100 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              </div>

              {quiz.assigned && (
                <div className="pt-3 border-t border-gray-200">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-xs text-gray-600">Submissions</p>
                      <p className="font-bold text-sm">
                        {quiz.submissions}/{quiz.totalStudents}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Average Score</p>
                      <p className="font-bold text-sm text-green-600">
                        {quiz.avgScore > 0 ? `${quiz.avgScore}%` : "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Completion</p>
                      <p className="font-bold text-sm">
                        {Math.round((quiz.submissions / quiz.totalStudents) * 100)}%
                      </p>
                    </div>
                  </div>
                  {quiz.status === "Active" && (
                    <div className="mt-3">
                      <button className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                        View Submissions
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
