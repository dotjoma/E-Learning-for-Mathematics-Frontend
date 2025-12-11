import { useState } from "react";
import { X, Plus, Check, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStudent: (studentNumber: string) => Promise<boolean>;
}

export function AddStudentModal({ isOpen, onClose, onAddStudent }: AddStudentModalProps) {
  const [studentNumber, setStudentNumber] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!studentNumber.trim()) {
      setStatus("error");
      setErrorMessage("Please enter a student number");
      return;
    }

    console.log('[AddStudentModal] Submitting student number:', studentNumber);

    try {
      const success = await onAddStudent(studentNumber.toUpperCase());
      console.log('[AddStudentModal] Link result:', success);
      
      if (success) {
        setStatus("success");
        setTimeout(() => {
          setStudentNumber("");
          setStatus("idle");
          onClose();
        }, 1500);
      } else {
        console.error('[AddStudentModal] Link failed - returned false');
        setStatus("error");
        setErrorMessage("Student not found or already linked");
      }
    } catch (error) {
      console.error('[AddStudentModal] Link error:', error);
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Failed to link student. Please try again.");
    }
  };

  const handleClose = () => {
    setStudentNumber("");
    setStatus("idle");
    setErrorMessage("");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50 z-50"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Add Student</h2>
                <button
                  onClick={handleClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Content */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Student Number
                  </label>
                  <input
                    type="text"
                    value={studentNumber}
                    onChange={(e) => {
                      let value = e.target.value.toUpperCase().trim();
                      // Auto-format: if user types STU0001, convert to STU-0001
                      if (value.startsWith('STU') && value.length > 3 && !value.includes('-')) {
                        value = 'STU-' + value.substring(3);
                      }
                      setStudentNumber(value);
                      setStatus("idle");
                      setErrorMessage("");
                    }}
                    placeholder="STU-0001 or STU0001"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                    disabled={status === "success"}
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    Enter your child's student number (format: STU-0001)
                  </p>
                </div>

                {/* Status Messages */}
                <AnimatePresence mode="wait">
                  {status === "success" && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg"
                    >
                      <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <p className="text-sm text-green-700">
                        Student linked successfully!
                      </p>
                    </motion.div>
                  )}
                  
                  {status === "error" && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg"
                    >
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700">
                        {errorMessage}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                    disabled={status === "success"}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    disabled={status === "success"}
                  >
                    {status === "success" ? (
                      <>
                        <Check className="w-5 h-5" />
                        Linked
                      </>
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        Link Student
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Info */}
              <div className="mt-6 p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-900">
                  Enter your child's student number to link their account and monitor their progress.
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
