import { motion } from "motion/react";
import { ArrowLeft, Eye, MessageCircle, Calendar, BarChart3, Shield, Bell } from "lucide-react";
import type { Page } from "../App";

interface ParentsInfoPageProps {
  onNavigate: (page: Page) => void;
}

export function ParentsInfoPage({ onNavigate }: ParentsInfoPageProps) {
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
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            MATH MATES for Parents
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Stay connected with your child's learning journey. Monitor progress, 
            communicate with teachers, and support your child's success.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <FeatureCard
            icon={<Eye className="w-10 h-10 text-purple-600" />}
            title="Progress Monitoring"
            description="Track your child's performance with detailed analytics, quiz scores, and learning milestones in real-time."
            delay={0.1}
          />
          <FeatureCard
            icon={<MessageCircle className="w-10 h-10 text-blue-600" />}
            title="Teacher Communication"
            description="Direct messaging with teachers, receive updates, and discuss your child's development anytime."
            delay={0.2}
          />
          <FeatureCard
            icon={<Calendar className="w-10 h-10 text-pink-600" />}
            title="Meeting Scheduling"
            description="Book parent-teacher conferences, set study reminders, and manage your child's learning schedule."
            delay={0.3}
          />
          <FeatureCard
            icon={<BarChart3 className="w-10 h-10 text-indigo-600" />}
            title="Performance Analytics"
            description="Visual reports showing strengths, areas for improvement, and learning trends over time."
            delay={0.4}
          />
          <FeatureCard
            icon={<Bell className="w-10 h-10 text-orange-600" />}
            title="Real-time Notifications"
            description="Get instant alerts for assignments, quiz results, upcoming deadlines, and teacher messages."
            delay={0.5}
          />
          <FeatureCard
            icon={<Shield className="w-10 h-10 text-green-600" />}
            title="PDPA Compliant"
            description="Your child's data is protected with Philippine Data Privacy Act compliance and secure storage."
            delay={0.6}
          />
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-12 text-center text-white"
        >
          <h2 className="text-3xl font-bold mb-4">Ready to Support Your Child's Learning?</h2>
          <p className="text-lg mb-8 opacity-90">
            Create a parent account and start monitoring your child's progress today.
          </p>
          <button
            onClick={() => onNavigate("auth")}
            className="px-8 py-4 bg-white text-purple-600 rounded-full hover:shadow-lg transition-shadow"
          >
            Create Parent Account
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
