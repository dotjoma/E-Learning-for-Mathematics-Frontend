import { motion } from "motion/react";
import { GraduationCap, Users, BookOpen } from "lucide-react";

interface RoleSelectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRoleSelect: (role: 'student' | 'teacher' | 'parent') => void;
}

type Role = 'student' | 'teacher' | 'parent';

export function RoleSelectionModal({ open, onOpenChange, onRoleSelect }: RoleSelectionModalProps) {
  if (!open) return null;

  const roles: { value: Role; label: string; description: string; icon: React.ReactNode }[] = [
    {
      value: 'student',
      label: 'Student',
      description: 'Access lessons, assignments, and track your progress',
      icon: <GraduationCap className="w-12 h-12" />,
    },
    {
      value: 'teacher',
      label: 'Teacher',
      description: 'Create classes, manage students, and share lessons',
      icon: <BookOpen className="w-12 h-12" />,
    },
    {
      value: 'parent',
      label: 'Parent',
      description: 'Monitor your children and communicate with teachers',
      icon: <Users className="w-12 h-12" />,
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-8 max-w-2xl w-full"
      >
        <h2 className="text-2xl font-bold mb-2 text-center">
          Welcome to NAMEDLY!
        </h2>
        <p className="text-gray-600 mb-6 text-center">
          Please select your role to continue
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {roles.map((role) => (
            <button
              key={role.value}
              onClick={() => onRoleSelect(role.value)}
              className="p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group text-center"
            >
              <div className="flex justify-center text-blue-600 mb-3 group-hover:scale-110 transition-transform">
                {role.icon}
              </div>
              <h3 className="font-bold mb-2">{role.label}</h3>
              <p className="text-sm text-gray-600">{role.description}</p>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}