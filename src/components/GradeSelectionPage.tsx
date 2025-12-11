import { motion } from "motion/react";
import { ArrowLeft, Star, BookOpen, Trophy } from "lucide-react";
import type { User } from "../App";

interface GradeSelectionPageProps {
  user: User | null;
  onGradeSelect: (grade: number) => void;
  onBack: () => void;
}

const gradeInfo = [
  { grade: 1, topics: ["Numbers 1-100", "Basic Addition", "Simple Shapes"], color: "from-red-400 to-pink-400" },
  { grade: 2, topics: ["Numbers to 1000", "Subtraction", "Time & Money"], color: "from-orange-400 to-yellow-400" },
  { grade: 3, topics: ["Multiplication", "Division", "Fractions"], color: "from-yellow-400 to-green-400" },
  { grade: 4, topics: ["Decimals", "Geometry", "Measurements"], color: "from-green-400 to-teal-400" },
  { grade: 5, topics: ["Advanced Fractions", "Percentages", "Algebra Basics"], color: "from-teal-400 to-blue-400" },
  { grade: 6, topics: ["Ratios", "Integers", "Advanced Geometry"], color: "from-blue-400 to-purple-400" },
];

export function GradeSelectionPage({ user, onGradeSelect, onBack }: GradeSelectionPageProps) {
  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl font-bold mb-3">
              Welcome, {user?.name?.split(" ")[0] || "Student"}! 🎉
            </h1>
            <p className="text-xl text-gray-600">
              Select your grade level to start your math learning journey
            </p>
          </motion.div>
        </div>

        {/* Grade Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gradeInfo.map((info, index) => (
            <motion.div
              key={info.grade}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GradeCard
                grade={info.grade}
                topics={info.topics}
                color={info.color}
                onSelect={() => onGradeSelect(info.grade)}
              />
            </motion.div>
          ))}
        </div>

        {/* Footer Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <InfoItem
              icon={<BookOpen className="w-8 h-8 text-blue-600" />}
              title="Interactive Lessons"
              description="Engaging video tutorials and practice exercises"
            />
            <InfoItem
              icon={<Star className="w-8 h-8 text-yellow-500" />}
              title="Earn Rewards"
              description="Complete quizzes and earn stars for your achievements"
            />
            <InfoItem
              icon={<Trophy className="w-8 h-8 text-purple-600" />}
              title="Track Progress"
              description="Monitor your improvement with detailed analytics"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

interface GradeCardProps {
  grade: number;
  topics: string[];
  color: string;
  onSelect: () => void;
}

function GradeCard({ grade, topics, color, onSelect }: GradeCardProps) {
  return (
    <div
      onClick={onSelect}
      className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer group"
    >
      <div className={`bg-gradient-to-br ${color} p-6 text-white`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-3xl font-bold">Grade {grade}</h3>
          <div className="bg-white/20 backdrop-blur-sm rounded-full p-2">
            <Star className="w-6 h-6" />
          </div>
        </div>
        <p className="text-sm opacity-90">Click to start learning</p>
      </div>
      <div className="p-6">
        <h4 className="font-semibold mb-3 text-gray-700">What you'll learn:</h4>
        <ul className="space-y-2">
          {topics.map((topic, index) => (
            <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
              <span>{topic}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 pt-4 border-t border-gray-100">
          <button className="w-full py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg group-hover:shadow-lg transition-shadow">
            Start Learning
          </button>
        </div>
      </div>
    </div>
  );
}

interface InfoItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function InfoItem({ icon, title, description }: InfoItemProps) {
  return (
    <div>
      <div className="flex justify-center mb-3">{icon}</div>
      <h3 className="font-bold mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}
