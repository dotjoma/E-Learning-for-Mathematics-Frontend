import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Users, KeyRound, AlertCircle } from "lucide-react";
import type { User as UserType } from "../App";
import * as studentAPI from "../api/student";

interface ClassCodePageProps {
  user: UserType | null;
  onSubmit: (classCode: string) => void;
  onSkip: () => void;
  onBack: () => void;
}

export function ClassCodePage({ user, onSubmit, onSkip, onBack }: ClassCodePageProps) {
  const [classCode, setClassCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const upperCode = classCode.toUpperCase().trim();
    
    if (!upperCode) {
      setError("Please enter a class code");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await studentAPI.enrollInClass(upperCode);
      onSubmit(upperCode);
    } catch (err: any) {
      setError(err.message || "Invalid class code. Please check with your teacher.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000" />
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 relative z-10"
      >
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <KeyRound className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-2">Join Your Class</h2>
          <p className="text-gray-600">
            Enter the class code provided by your teacher to get started
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Class Code
            </label>
            <input
              type="text"
              value={classCode}
              onChange={(e) => {
                setClassCode(e.target.value);
                setError("");
              }}
              placeholder="e.g., A4MN2X"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-center text-lg tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
              maxLength={6}
            />
            {error && (
              <div className="mt-2 flex items-center gap-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Joining...
              </>
            ) : (
              "Join Class"
            )}
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="w-full py-3 text-gray-600 hover:text-gray-900 transition-colors"
          >
            Skip for now
          </button>
        </form>

        <div className="mt-8 p-4 bg-blue-50 rounded-xl">
          <div className="flex items-start gap-3">
            <Users className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900 mb-1">
                Don't have a class code?
              </h4>
              <p className="text-sm text-blue-700">
                Ask your teacher for the 6-character class code. You can also skip this step and join a class later from your dashboard.
              </p>
            </div>
          </div>
        </div>


      </motion.div>
    </div>
  );
}