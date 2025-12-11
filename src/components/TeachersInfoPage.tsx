import { motion } from "motion/react";
import { ArrowLeft, BookOpen, Users, BarChart3, Calendar, FileText, Lightbulb } from "lucide-react";
import type { Page } from "../App";

interface TeachersInfoPageProps {
  onNavigate: (page: Page) => void;
}

export function TeachersInfoPage({ onNavigate }: TeachersInfoPageProps) {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => onNavigate("home")}
              className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Home
            </button>
            <button
              onClick={() => onNavigate("auth")}
              className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            MATH MATES for Teachers
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Empower your teaching with comprehensive tools for lesson planning, 
            class management, and student analytics. Make math engaging and effective.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <FeatureCard
            icon={<BookOpen className="w-10 h-10 text-blue-600" />}
            title="Lesson Planning"
            description="Create interactive lessons, organize curriculum for Grades 1-6, and share engaging math content with students."
            delay={0.1}
          />
          <FeatureCard
            icon={<Users className="w-10 h-10 text-purple-600" />}
            title="Class Management"
            description="Manage multiple classes, track student attendance, assign homework, and organize your teaching schedule."
            delay={0.2}
          />
          <FeatureCard
            icon={<BarChart3 className="w-10 h-10 text-pink-600" />}
            title="Student Analytics"
            description="View detailed performance reports, identify struggling students, and track class-wide progress metrics."
            delay={0.3}
          />
          <FeatureCard
            icon={<FileText className="w-10 h-10 text-indigo-600" />}
            title="Quiz & Exam Creation"
            description="Build custom quizzes and exams with auto-grading, question banks, and instant feedback for students."
            delay={0.4}
          />
          <FeatureCard
            icon={<Calendar className="w-10 h-10 text-orange-600" />}
            title="Meeting Scheduling"
            description="Schedule parent-teacher conferences, set office hours, and manage appointments with ease."
            delay={0.5}
          />
          <FeatureCard
            icon={<Lightbulb className="w-10 h-10 text-green-600" />}
            title="Interactive Activities"
            description="Create engaging math games, interactive exercises, and personalized learning paths for each student."
            delay={0.6}
          />
        </div>

        {/* Benefits Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-2xl p-12 shadow-lg mb-16"
        >
          <h2 className="text-3xl font-bold mb-8 text-center">Why Teachers Love MATH MATES</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <BenefitItem text="Save time with pre-built lesson templates" />
            <BenefitItem text="Real-time student progress tracking" />
            <BenefitItem text="Automated grading and instant results" />
            <BenefitItem text="Easy parent communication" />
            <BenefitItem text="Mobile-friendly interface" />
            <BenefitItem text="Comprehensive curriculum for Grades 1-6" />
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-12 text-center text-white"
        >
          <h2 className="text-3xl font-bold mb-4">Transform Your Math Teaching Today</h2>
          <p className="text-lg mb-8 opacity-90">
            Join hundreds of teachers across the Philippines using MATH MATES to inspire students.
            Create by Quezon City University - College of Education.
          </p>
          <button
            onClick={() => onNavigate("auth")}
            className="px-8 py-4 bg-white text-blue-600 rounded-full hover:shadow-lg transition-shadow"
          >
            Create Teacher Account
          </button>
        </motion.div>
      </section>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay: number;
}

function FeatureCard({ icon, title, description, delay }: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-shadow"
    >
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </motion.div>
  );
}

interface BenefitItemProps {
  text: string;
}

function BenefitItem({ text }: BenefitItemProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
        <div className="w-2 h-2 rounded-full bg-green-600" />
      </div>
      <span className="text-gray-700">{text}</span>
    </div>
  );
}
