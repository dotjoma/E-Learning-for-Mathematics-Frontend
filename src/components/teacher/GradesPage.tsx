import { useState } from "react";
import { motion } from "motion/react";
import { GraduationCap, Download, Filter, Search, TrendingUp, TrendingDown, Minus, Edit } from "lucide-react";

export function GradesPage() {
  const [selectedClass, setSelectedClass] = useState("4a");
  const [searchQuery, setSearchQuery] = useState("");

  // Mock grade data
  const classes = [
    { id: "4a", name: "Grade 4A - Mathematics", students: 22 },
    { id: "5b", name: "Grade 5B - Mathematics", students: 25 },
    { id: "6a", name: "Grade 6A - Mathematics", students: 20 },
    { id: "3c", name: "Grade 3C - Mathematics", students: 18 },
  ];

  const assessments = [
    { id: 1, name: "Multiplication Quiz", weight: 20, date: "Dec 1" },
    { id: 2, name: "Fractions Test", weight: 30, date: "Dec 5" },
    { id: 3, name: "Word Problems", weight: 15, date: "Dec 7" },
    { id: 4, name: "Final Exam", weight: 35, date: "Pending" },
  ];

  const students = [
    {
      id: 1,
      name: "Maria Santos",
      grades: [95, 88, 92, null],
      attendance: 98,
      trend: "up",
    },
    {
      id: 2,
      name: "Juan Reyes",
      grades: [82, 85, 78, null],
      attendance: 95,
      trend: "up",
    },
    {
      id: 3,
      name: "Ana Garcia",
      grades: [98, 95, 96, null],
      attendance: 100,
      trend: "stable",
    },
    {
      id: 4,
      name: "Sofia Cruz",
      grades: [75, 72, 68, null],
      attendance: 88,
      trend: "down",
    },
    {
      id: 5,
      name: "Miguel Torres",
      grades: [88, 90, 92, null],
      attendance: 96,
      trend: "up",
    },
    {
      id: 6,
      name: "Elena Santos",
      grades: [92, 90, 94, null],
      attendance: 98,
      trend: "up",
    },
    {
      id: 7,
      name: "Carlos Mendoza",
      grades: [78, 80, 85, null],
      attendance: 92,
      trend: "up",
    },
  ];

  const calculateFinalGrade = (grades: (number | null)[]) => {
    let totalWeightedScore = 0;
    let totalWeight = 0;

    grades.forEach((grade, index) => {
      if (grade !== null) {
        totalWeightedScore += grade * assessments[index].weight;
        totalWeight += assessments[index].weight;
      }
    });

    return totalWeight > 0 ? Math.round(totalWeightedScore / totalWeight) : null;
  };

  const getGradeColor = (grade: number | null) => {
    if (grade === null) return "text-gray-400";
    if (grade >= 90) return "text-green-600";
    if (grade >= 80) return "text-blue-600";
    if (grade >= 75) return "text-yellow-600";
    return "text-red-600";
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case "down":
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      default:
        return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const classStats = {
    averageGrade: Math.round(
      students.reduce((acc, student) => {
        const finalGrade = calculateFinalGrade(student.grades);
        return acc + (finalGrade || 0);
      }, 0) / students.length
    ),
    highestGrade: Math.max(
      ...students.map((s) => calculateFinalGrade(s.grades) || 0)
    ),
    lowestGrade: Math.min(
      ...students.map((s) => calculateFinalGrade(s.grades) || 100).filter((g) => g > 0)
    ),
    passingRate: Math.round(
      (students.filter((s) => {
        const grade = calculateFinalGrade(s.grades);
        return grade && grade >= 75;
      }).length /
        students.length) *
        100
    ),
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
          <h3 className="font-bold text-lg">Grade Book</h3>
          <p className="text-sm text-gray-600">Manage and track student grades</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Class Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-100 rounded-xl p-3">
              <GraduationCap className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Class Average</p>
              <p className="text-2xl font-bold">{classStats.averageGrade}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-green-100 rounded-xl p-3">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Highest Grade</p>
              <p className="text-2xl font-bold">{classStats.highestGrade}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-orange-100 rounded-xl p-3">
              <TrendingDown className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Lowest Grade</p>
              <p className="text-2xl font-bold">{classStats.lowestGrade}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-purple-100 rounded-xl p-3">
              <GraduationCap className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Passing Rate</p>
              <p className="text-2xl font-bold">{classStats.passingRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} ({cls.students} students)
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Students
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grade Table */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50 z-10">
                  Student
                </th>
                {assessments.map((assessment) => (
                  <th
                    key={assessment.id}
                    className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    <div>{assessment.name}</div>
                    <div className="text-xs text-gray-400 normal-case">
                      {assessment.weight}% • {assessment.date}
                    </div>
                  </th>
                ))}
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Final Grade
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trend
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStudents.map((student) => {
                const finalGrade = calculateFinalGrade(student.grades);
                return (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap sticky left-0 bg-white z-10">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold mr-3">
                          {student.name.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <div className="font-medium text-gray-900">{student.name}</div>
                      </div>
                    </td>
                    {student.grades.map((grade, index) => (
                      <td key={index} className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`font-bold ${getGradeColor(grade)}`}>
                          {grade !== null ? `${grade}%` : "-"}
                        </span>
                      </td>
                    ))}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${
                          finalGrade && finalGrade >= 90
                            ? "bg-green-100 text-green-800"
                            : finalGrade && finalGrade >= 80
                            ? "bg-blue-100 text-blue-800"
                            : finalGrade && finalGrade >= 75
                            ? "bg-yellow-100 text-yellow-800"
                            : finalGrade
                            ? "bg-red-100 text-red-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {finalGrade !== null ? `${finalGrade}%` : "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {getTrendIcon(student.trend)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button className="p-1 hover:bg-gray-100 rounded">
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredStudents.length === 0 && (
          <div className="text-center py-12">
            <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No students found</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h4 className="font-medium mb-3">Grading Scale</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-600 rounded"></div>
            <span className="text-sm">90-100% (Excellent)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-600 rounded"></div>
            <span className="text-sm">80-89% (Good)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-600 rounded"></div>
            <span className="text-sm">75-79% (Passing)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-600 rounded"></div>
            <span className="text-sm">&lt; 75% (Needs Improvement)</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}