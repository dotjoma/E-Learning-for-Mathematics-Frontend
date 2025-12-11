import { motion } from "motion/react";
import {
  BookOpen,
  Users,
  GraduationCap,
  ArrowRight,
} from "lucide-react";
import type { Page } from "../App";

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                MATH MATES
              </span>
            </div>
            <div className="flex items-center gap-6">
              <button
                onClick={() => onNavigate("parents-info")}
                className="text-gray-700 hover:text-blue-600 transition-colors"
              >
                For Parents
              </button>
              <button
                onClick={() => onNavigate("teachers-info")}
                className="text-gray-700 hover:text-blue-600 transition-colors"
              >
                For Teachers
              </button>
              <button
                onClick={() => onNavigate("auth")}
                className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
          >
            Master Math with MATH MATES
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto"
          >
            The Philippines' premier e-learning platform for
            students in Grades 1-6. Interactive lessons,
            personalized learning, and comprehensive tracking.
            Created by Quezon City University - College of
            Education.
          </motion.p>
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={() => onNavigate("auth")}
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full hover:shadow-lg transition-shadow inline-flex items-center gap-2"
          >
            Get Started
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          Learning for Everyone
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Users className="w-12 h-12 text-blue-600" />}
            title="For Students"
            description="Interactive math lessons tailored for Grades 1-6 with fun quizzes and instant feedback."
            delay={0.1}
            onClick={() => onNavigate("auth")}
          />
          <FeatureCard
            icon={
              <Users className="w-12 h-12 text-purple-600" />
            }
            title="For Parents"
            description="Monitor your child's progress, schedule meetings with teachers, and stay connected."
            delay={0.2}
            onClick={() => onNavigate("parents-info")}
          />
          <FeatureCard
            icon={
              <GraduationCap className="w-12 h-12 text-pink-600" />
            }
            title="For Teachers"
            description="Create lessons, manage classes, track analytics, and engage with students effectively."
            delay={0.3}
            onClick={() => onNavigate("teachers-info")}
          />
        </div>
      </section>

      {/* Grade Levels */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          Grade Levels
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((grade, index) => (
            <motion.div
              key={grade}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl p-6 text-center shadow-md hover:shadow-xl transition-shadow cursor-pointer"
              onClick={() => onNavigate("auth")}
            >
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {grade}
              </div>
              <div className="text-sm text-gray-600">
                Grade {grade}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center text-sm text-gray-600">
            <p className="mb-2">
              © 2025 MATH MATES. All rights reserved.
            </p>
            <p className="text-xs">
              PDPA Compliant • Terms & Conditions • Privacy
              Policy
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay: number;
  onClick: () => void;
}

function FeatureCard({
  icon,
  title,
  description,
  delay,
  onClick,
}: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      onClick={onClick}
      className="bg-white rounded-xl p-8 shadow-md hover:shadow-xl transition-shadow cursor-pointer"
    >
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </motion.div>
  );
}