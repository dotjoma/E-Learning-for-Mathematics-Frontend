import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Award, TrendingUp, TrendingDown, Calendar, FileText, CheckCircle, XCircle } from "lucide-react";
import * as studentAPI from "../../api/student";

export function StudentGradesPage() {
  const [loading, setLoading] = useState(true);
  const [gradesData, setGradesData] = useState<any>(null);

  useEffect(() => {
    loadGrades();
  }, []);

  const loadGrades = async () => {
    try {
      setLoading(true);
      // TODO: Create API endpoint for grades
      // const data = await studentAPI.getGrades();
      // setGradesData(data);
      setGradesData(null); // For now, no data
    } catch (error) {
      console.error("Failed to load grades:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading grades...</p>
        </div>
      </div>
    );
  }

  // Use real data or defaults
  const gradesSummary = gradesData?.summary || {
    overallAverage: 0,
    totalQuizzes: 0,
    totalLessons: 0,
    rank: 0,
    totalStudents: 0,
  };

  const recentGrades = gradesData?.recentGrades || [];
  const subjectBreakdown = gradesData?.subjectBreakdown || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Summary Cards */}
      {gradesSummary.totalQuizzes > 0 || gradesSummary.totalLessons > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <SummaryCard
            title="Overall Average"
            value={`${gradesSummary.overallAverage}%`}
            icon={<Award className="w-6 h-6 text-yellow-600" />}
            color="bg-yellow-100"
          />
          <SummaryCard
            title="Class Rank"
            value={gradesSummary.rank > 0 ? `${gradesSummary.rank} / ${gradesSummary.totalStudents}` : "N/A"}
            icon={<TrendingUp className="w-6 h-6 text-green-600" />}
            color="bg-green-100"
          />
          <SummaryCard
            title="Quizzes Taken"
            value={gradesSummary.totalQuizzes.toString()}
            icon={<FileText className="w-6 h-6 text-blue-600" />}
            color="bg-blue-100"
          />
          <SummaryCard
            title="Lessons Completed"
            value={gradesSummary.totalLessons.toString()}
            icon={<CheckCircle className="w-6 h-6 text-purple-600" />}
            color="bg-purple-100"
          />
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center text-gray-500">
          <Award className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p>No grades yet. Complete quizzes and activities to see your grades here!</p>
        </div>
      )}

      {/* Subject Breakdown */}
      {subjectBreakdown.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-bold text-lg mb-4">Performance by Topic</h3>
          <div className="space-y-4">
            {subjectBreakdown.map((subject, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{subject.subject}</span>
                    {subject.trend === "up" && <TrendingUp className="w-4 h-4 text-green-600" />}
                    {subject.trend === "down" && <TrendingDown className="w-4 h-4 text-red-600" />}
                  </div>
                  <span
                    className={`font-bold ${
                      subject.average >= 90
                        ? "text-green-600"
                        : subject.average >= 80
                        ? "text-blue-600"
                        : subject.average >= 70
                        ? "text-yellow-600"
                        : "text-orange-600"
                    }`}
                  >
                    {subject.average}%
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      subject.average >= 90
                        ? "bg-green-500"
                        : subject.average >= 80
                        ? "bg-blue-500"
                        : subject.average >= 70
                        ? "bg-yellow-500"
                        : "bg-orange-500"
                    }`}
                    style={{ width: `${subject.average}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Grades */}
      {recentGrades.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-bold text-lg mb-4">Recent Grades</h3>
          <div className="space-y-4">
            {recentGrades.map((grade) => (
              <GradeCard key={grade.id} grade={grade} />
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

interface SummaryCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}

function SummaryCard({ title, value, icon, color }: SummaryCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className={`${color} rounded-xl p-3 w-fit mb-4`}>{icon}</div>
      <p className="text-sm text-gray-600 mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

interface GradeCardProps {
  grade: {
    id: number;
    title: string;
    type: string;
    score: number;
    maxScore: number;
    date: string;
    feedback: string;
    status: string;
  };
}

function GradeCard({ grade }: GradeCardProps) {
  const percentage = grade.status === "pending" ? 0 : (grade.score / grade.maxScore) * 100;

  return (
    <div
      className={`p-4 rounded-xl border-2 ${
        grade.status === "pending"
          ? "bg-gray-50 border-gray-300"
          : percentage >= 90
          ? "bg-green-50 border-green-300"
          : percentage >= 80
          ? "bg-blue-50 border-blue-300"
          : percentage >= 70
          ? "bg-yellow-50 border-yellow-300"
          : "bg-orange-50 border-orange-300"
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium">{grade.title}</h4>
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                grade.type === "quiz"
                  ? "bg-purple-100 text-purple-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {grade.type}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>{grade.date}</span>
          </div>
        </div>
        <div className="text-right">
          {grade.status === "pending" ? (
            <div className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-gray-500" />
              <span className="text-sm text-gray-600">Not Graded</span>
            </div>
          ) : (
            <>
              <p className="text-3xl font-bold text-gray-900">
                {grade.score}
                <span className="text-lg text-gray-500">/{grade.maxScore}</span>
              </p>
              <p
                className={`text-sm font-medium ${
                  percentage >= 90
                    ? "text-green-600"
                    : percentage >= 80
                    ? "text-blue-600"
                    : percentage >= 70
                    ? "text-yellow-600"
                    : "text-orange-600"
                }`}
              >
                {percentage.toFixed(0)}%
              </p>
            </>
          )}
        </div>
      </div>
      {grade.feedback && (
        <div className="mt-3 p-3 bg-white rounded-lg">
          <p className="text-xs font-medium text-gray-700 mb-1">Teacher's Feedback:</p>
          <p className="text-sm text-gray-600">{grade.feedback}</p>
        </div>
      )}
    </div>
  );
}
