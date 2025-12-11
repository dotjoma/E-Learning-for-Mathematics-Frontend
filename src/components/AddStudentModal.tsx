import { useState } from "react";
import { X, Plus, Check, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStudent: (studentNumber: string) => boolean;
}

export function AddStudentModal({ isOpen, onClose, onAddStudent }: AddStudentModalProps) {
  const [studentNumber, setStudentNumber] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!studentNumber.trim()) {
      setStatus("error");
      setErrorMessage("Please enter a student number");
      return;
    }

    const success = onAddStudent(studentNumber.toUpperCase());
    
    if (success) {
      setStatus("success");
      setTimeout(() => {
        setStudentNumber("");
        setStatus("idle");
        onClose();
      }, 1500);
    } else {
      setStatus("error");
      setErrorMessage("Invalid student number or already linked. Try: STU001, STU002, STU003");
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
                      setStudentNumber(e.target.value.toUpperCase());
                      setStatus("idle");
                      setErrorMessage("");
                    }}
                    placeholder="e.g., STU001"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                    disabled={status === "success"}
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    Enter your child's student number to monitor their progress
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

              {/* Available Students Info */}
              <div className="mt-6 p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-900 font-medium mb-2">Available Student Numbers:</p>
                <div className="grid grid-cols-1 gap-1 text-xs text-blue-700">
                  <div>• STU001 - Pedro Santos (Grade 1)</div>
                  <div>• STU002 - Maria Reyes (Grade 2)</div>
                  <div>• STU003 - Jose Cruz (Grade 3)</div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
