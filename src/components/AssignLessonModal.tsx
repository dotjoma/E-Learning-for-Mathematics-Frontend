import { useState, useEffect } from "react";
import { X, Send, Check } from "lucide-react";
import { motion } from "motion/react";
import * as teacherAPI from "../api/teacher";
interface AssignLessonModalProps {
  open: boolean;
  onClose: () => void;
  lesson: any;
  classes: any[];
  onAssign: (classIds: string[]) => void;
}

export function AssignLessonModal({ open, onClose, lesson, classes, onAssign }: AssignLessonModalProps) {
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [step, setStep] = useState<"select" | "success">("select");
  const [loading, setLoading] = useState(false);

  const availableClasses = classes || [];

  // Load existing assignments when modal opens
  useEffect(() => {
    if (open && lesson?.id) {
      loadAssignments();
    }
  }, [open, lesson?.id]);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      const data = await teacherAPI.getLessonAssignments(lesson.id);
      setSelectedClasses(data.assignedClassIds || []);
    } catch (error) {
      console.error("Failed to load assignments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleClass = (classId: string) => {
    setSelectedClasses((prev) =>
      prev.includes(classId)
        ? prev.filter((id) => id !== classId)
        : [...prev, classId]
    );
  };

  const handleAssign = () => {
    setStep("success");
    setTimeout(() => {
      onAssign(selectedClasses);
      setStep("select");
      onClose();
    }, 2000);
  };

  const handleClose = () => {
    setStep("select");
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={step === "select" ? handleClose : undefined} />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-teal-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Assign Lesson to Class</h2>
              <p className="text-sm opacity-90">{lesson?.title}</p>
            </div>
            {step === "select" && (
              <button
                onClick={handleClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === "select" ? (
            <>
              <p className="text-gray-600 mb-6">
                Select the classes you want to assign this lesson to:
              </p>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {availableClasses.map((classItem) => (
                  <label
                    key={classItem.id}
                    className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      selectedClasses.includes(classItem.id)
                        ? "border-green-500 bg-green-50"
                        : "border-gray-200 hover:border-green-300 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedClasses.includes(classItem.id)}
                      onChange={() => handleToggleClass(classItem.id)}
                      className="w-5 h-5 text-green-600"
                    />
                    <div className="flex-1">
                      <p className="font-bold">{classItem.name}</p>
                      <p className="text-sm text-gray-600">
                        Grade {classItem.grade} • {classItem.students} students
                      </p>
                    </div>
                    {selectedClasses.includes(classItem.id) && (
                      <Check className="w-6 h-6 text-green-600" />
                    )}
                  </label>
                ))}
              </div>

              {selectedClasses.length > 0 && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800">
                    ✓ {selectedClasses.length} class{selectedClasses.length !== 1 ? "es" : ""} selected
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Lesson Assigned!</h3>
              <p className="text-gray-600">
                The lesson has been successfully assigned to {selectedClasses.length} class
                {selectedClasses.length !== 1 ? "es" : ""}.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === "select" && (
          <div className="border-t border-gray-200 p-6 bg-gray-50 rounded-b-2xl">
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={handleClose}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAssign}
                disabled={selectedClasses.length === 0}
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                Assign to {selectedClasses.length || "0"} Class{selectedClasses.length !== 1 ? "es" : ""}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
