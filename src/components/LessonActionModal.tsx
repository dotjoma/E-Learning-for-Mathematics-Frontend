import { X, Edit, Trash2, Send, FileCheck } from "lucide-react";
import { motion } from "motion/react";

interface LessonActionModalProps {
  open: boolean;
  onClose: () => void;
  lesson: any;
  onEdit?: () => void;
  onDelete?: () => void;
  onAssign?: () => void;
  onPublish?: () => void;
}

export function LessonActionModal({
  open,
  onClose,
  lesson,
  onEdit,
  onDelete,
  onAssign,
  onPublish,
}: LessonActionModalProps) {
  if (!open) return null;

  const isDraft = lesson?.status === "Draft";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full"
      >
        {/* Header */}
        <div className={`${isDraft ? "bg-gradient-to-r from-yellow-500 to-orange-500" : "bg-gradient-to-r from-blue-600 to-purple-600"} text-white p-6 rounded-t-2xl`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">{lesson?.title}</h2>
              <p className="text-sm opacity-90">Grade {lesson?.grade}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-600 mb-6">
            {isDraft 
              ? "This lesson is currently in draft. What would you like to do?"
              : "This lesson is published. Choose an action:"}
          </p>

          <div className="space-y-3">
            {isDraft ? (
              <>
                {onPublish && (
                  <ActionButton
                    icon={<FileCheck className="w-5 h-5" />}
                    label="Publish Lesson"
                    description="Make this lesson available to assign to classes"
                    color="green"
                    onClick={() => {
                      onPublish();
                      onClose();
                    }}
                  />
                )}
                {onEdit && (
                  <ActionButton
                    icon={<Edit className="w-5 h-5" />}
                    label="Continue Editing"
                    description="Make changes to this draft lesson"
                    color="blue"
                    onClick={() => {
                      onEdit();
                      onClose();
                    }}
                  />
                )}
                {onDelete && (
                  <ActionButton
                    icon={<Trash2 className="w-5 h-5" />}
                    label="Delete Draft"
                    description="Permanently remove this draft"
                    color="red"
                    onClick={() => {
                      if (confirm("Are you sure you want to delete this draft lesson?")) {
                        onDelete();
                        onClose();
                      }
                    }}
                  />
                )}
              </>
            ) : (
              <>
                {onAssign && (
                  <ActionButton
                    icon={<Send className="w-5 h-5" />}
                    label="Assign to Class"
                    description="Share this lesson with a specific class"
                    color="green"
                    onClick={() => {
                      onAssign();
                      onClose();
                    }}
                  />
                )}
                {onEdit && (
                  <ActionButton
                    icon={<Edit className="w-5 h-5" />}
                    label="Edit Lesson"
                    description="Make changes to this published lesson"
                    color="blue"
                    onClick={() => {
                      onEdit();
                      onClose();
                    }}
                  />
                )}
                {onDelete && (
                  <ActionButton
                    icon={<Trash2 className="w-5 h-5" />}
                    label="Delete Lesson"
                    description="Permanently remove this lesson"
                    color="red"
                    onClick={() => {
                      if (confirm("Are you sure you want to delete this published lesson? Students will no longer have access to it.")) {
                        onDelete();
                        onClose();
                      }
                    }}
                  />
                )}
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="w-full py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </div>
  );
}

interface ActionButtonProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  color: "blue" | "green" | "red" | "yellow";
  onClick: () => void;
}

function ActionButton({ icon, label, description, color, onClick }: ActionButtonProps) {
  const colorClasses = {
    blue: "border-blue-300 hover:bg-blue-50 text-blue-700",
    green: "border-green-300 hover:bg-green-50 text-green-700",
    red: "border-red-300 hover:bg-red-50 text-red-700",
    yellow: "border-yellow-300 hover:bg-yellow-50 text-yellow-700",
  };

  return (
    <button
      onClick={onClick}
      className={`w-full p-4 border-2 rounded-xl transition-all text-left ${colorClasses[color]}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-1">{icon}</div>
        <div>
          <p className="font-bold mb-1">{label}</p>
          <p className="text-sm opacity-75">{description}</p>
        </div>
      </div>
    </button>
  );
}