import { useState, useEffect } from "react";
import { X, Plus, Copy, Search, ImageIcon, Video, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { uploadQuizMedia } from "../api/teacher";

interface CreateQuizModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (quiz: any) => void;
  onQuizCreated?: (quiz: any) => void; // Callback after quiz is created
}

type CreationMode = "scratch" | "import";
type QuizType = "multiple-choice" | "true-false" | "puzzle" | "poll" | "scale" | "word-cloud" | "drop-pin" | "open-ended" | "brainstorm";

interface Question {
  id: string;
  type: QuizType;
  question: string;
  options?: string[];
  correctAnswer?: string | number;
  points?: number;
  media?: { type: "image" | "video"; url: string };
}

export function CreateQuizModal({ open, onClose, onSave, onQuizCreated }: CreateQuizModalProps) {
  const [mode, setMode] = useState<CreationMode>("scratch");
  const [formData, setFormData] = useState({
    title: "",
    grade: "",
    timeLimit: "",
    description: "",
  });
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);

  useEffect(() => {
    if (open) {
      resetForm();
    }
  }, [open]);

  // Mock previous quizzes
  const previousQuizzes = [
    { id: 1, title: "Addition Quiz Level 1", grade: 3, questions: 10, date: "Nov 15, 2025" },
    { id: 2, title: "Multiplication Challenge", grade: 4, questions: 15, date: "Nov 20, 2025" },
    { id: 3, title: "Fractions Assessment", grade: 5, questions: 12, date: "Dec 1, 2025" },
    { id: 4, title: "Geometry Quiz", grade: 6, questions: 8, date: "Dec 5, 2025" },
  ];

  const quizTypes: { value: QuizType; label: string; description: string; disabled?: boolean }[] = [
    { value: "multiple-choice", label: "Multiple Choice", description: "Question with multiple answer options" },
    { value: "true-false", label: "True or False", description: "Simple true/false questions" },
    { value: "open-ended", label: "Open-Ended", description: "Free-form text answers" },
    { value: "puzzle", label: "Puzzle", description: "Interactive puzzle activities", disabled: true },
    { value: "poll", label: "Poll", description: "Quick opinion gathering", disabled: true },
    { value: "scale", label: "Scale", description: "Rating scale questions", disabled: true },
    { value: "word-cloud", label: "Word Cloud", description: "Collaborative word collection", disabled: true },
    { value: "drop-pin", label: "Drop Pin", description: "Location-based questions", disabled: true },
    { value: "brainstorm", label: "Brainstorming", description: "Idea generation activity", disabled: true },
  ];

  const handleAddQuestion = (type: QuizType) => {
    const newQuestion: Question = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      question: "",
      options: type === "multiple-choice" ? ["", "", "", ""] : type === "true-false" ? ["True", "False"] : undefined,
      points: 1, // Default to 1 point
    };
    setCurrentQuestion(newQuestion);
  };

  const handleSaveQuestion = () => {
    if (currentQuestion) {
      // Validate question
      if (!currentQuestion.question.trim()) {
        alert("Please enter a question");
        return;
      }

      // Validate multiple choice
      if (currentQuestion.type === "multiple-choice") {
        const hasEmptyOption = currentQuestion.options?.some(opt => !opt.trim());
        if (hasEmptyOption) {
          alert("Please fill in all answer options");
          return;
        }
        if (currentQuestion.correctAnswer === undefined) {
          alert("Please select the correct answer");
          return;
        }
      }

      // Validate true/false
      if (currentQuestion.type === "true-false" && !currentQuestion.correctAnswer) {
        alert("Please select the correct answer (True or False)");
        return;
      }

      setQuestions([...questions, currentQuestion]);
      setCurrentQuestion(null);
    }
  };

  const handleDeleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const handleEditQuestion = (question: Question) => {
    setCurrentQuestion(question);
    setQuestions(questions.filter((q) => q.id !== question.id));
  };

  const resetForm = () => {
    setFormData({
      title: "",
      grade: "",
      timeLimit: "",
      description: "",
    });
    setQuestions([]);
    setCurrentQuestion(null);
    setSearchQuery("");
    setMode("scratch");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleMediaUpload = async (type: "image" | "video", file: File) => {
    if (currentQuestion) {
      try {
        setUploadingMedia(true);
        // Upload file and get URL
        const uploadedFile = await uploadQuizMedia(file);
        setCurrentQuestion({
          ...currentQuestion,
          media: { type, url: uploadedFile.url },
        });
      } catch (error) {
        console.error("Failed to upload media:", error);
        alert("Failed to upload media file. Please try again.");
      } finally {
        setUploadingMedia(false);
      }
    }
  };

  const handleSaveQuiz = () => {
    // Validate required fields
    if (!formData.title || !formData.grade) {
      alert("Please fill in quiz title and grade level");
      return;
    }

    if (questions.length === 0) {
      alert("Please add at least one question");
      return;
    }

    // Format questions for backend
    const formattedQuestions = questions.map((q) => {
      let correctAnswer = q.correctAnswer?.toString();
      
      // For multiple choice, convert index to actual option text
      if (q.type === 'multiple-choice' && q.options && typeof q.correctAnswer === 'number') {
        correctAnswer = q.options[q.correctAnswer];
      }
      
      return {
        question: q.question,
        type: q.type, // Keep the dash format (multiple-choice, true-false, open-ended)
        options: q.options,
        correctAnswer: correctAnswer,
        points: q.points || 1, // Default to 1 point
        media: q.media ? {
          type: q.media.type,
          url: q.media.url
        } : undefined
      };
    });

    const quizData = {
      ...formData,
      questions: formattedQuestions,
    };

    onSave(quizData);
    
    // Trigger assignment modal if callback is provided
    if (onQuizCreated) {
      onQuizCreated(quizData);
    }
  };

  const handleImportQuiz = (quizId: number) => {
    alert(`Importing quiz ID: ${quizId}`);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Create New Quiz</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Mode Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setMode("scratch")}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                mode === "scratch"
                  ? "bg-white text-purple-600"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Create from Scratch
            </button>
            <button
              onClick={() => setMode("import")}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                mode === "import"
                  ? "bg-white text-purple-600"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Import Previous Quiz
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-240px)]">
          {mode === "scratch" ? (
            <div className="space-y-6">
              {/* Quiz Information */}
              {!currentQuestion && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Quiz Title *
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder="e.g., Multiplication Quiz"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Grade Level *
                      </label>
                      <select
                        value={formData.grade}
                        onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">Select Grade</option>
                        {[1, 2, 3, 4, 5, 6].map((grade) => (
                          <option key={grade} value={grade}>
                            Grade {grade}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Time Limit (minutes)
                      </label>
                      <input
                        type="number"
                        value={formData.timeLimit}
                        onChange={(e) => setFormData({ ...formData, timeLimit: e.target.value })}
                        placeholder="e.g., 30"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Brief description of the quiz..."
                      rows={2}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  {/* Questions List */}
                  {questions.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-bold">Questions ({questions.length})</h3>
                      {questions.map((q, index) => (
                        <div
                          key={q.id}
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                        >
                          <div 
                            className="flex-1 cursor-pointer"
                            onClick={() => handleEditQuestion(q)}
                          >
                            <p className="font-medium">
                              {index + 1}. {q.question || "Untitled Question"}
                            </p>
                            <p className="text-sm text-gray-600">
                              Type: {quizTypes.find((t) => t.value === q.type)?.label}
                              {q.correctAnswer !== undefined && ` • Answer: ${q.correctAnswer}`}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Question Types */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-lg">Add Question Type</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {quizTypes.map((type) => (
                        <button
                          key={type.value}
                          onClick={() => !type.disabled && handleAddQuestion(type.value)}
                          disabled={type.disabled}
                          className={`p-4 border-2 rounded-xl transition-all text-left ${
                            type.disabled
                              ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                              : 'border-gray-200 hover:border-purple-500 hover:bg-purple-50'
                          }`}
                        >
                          <p className="font-medium mb-1">{type.label}</p>
                          <p className="text-xs text-gray-600">{type.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Question Editor */}
              {currentQuestion && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg">
                      {quizTypes.find((t) => t.value === currentQuestion.type)?.label} Question
                    </h3>
                    <button
                      onClick={() => setCurrentQuestion(null)}
                      className="text-gray-600 hover:text-gray-900"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Question *
                    </label>
                    <textarea
                      value={currentQuestion.question}
                      onChange={(e) =>
                        setCurrentQuestion({ ...currentQuestion, question: e.target.value })
                      }
                      placeholder="Enter your question here..."
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  {/* Media Upload for Multiple Choice */}
                  {currentQuestion.type === "multiple-choice" && (
                    <>
                      {uploadingMedia ? (
                        <div className="flex items-center justify-center h-32 bg-gray-50 rounded-lg">
                          <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-2"></div>
                            <p className="text-sm text-gray-600">Uploading media...</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-3">
                          <label className="flex-1 flex flex-col items-center justify-center h-32 border-2 border-dashed border-blue-300 rounded-lg cursor-pointer bg-blue-50 hover:bg-blue-100 transition-colors">
                            <ImageIcon className="w-8 h-8 text-blue-600 mb-2" />
                            <span className="text-sm text-blue-600">Add Image</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                e.target.files?.[0] && handleMediaUpload("image", e.target.files[0])
                              }
                              className="hidden"
                              disabled={uploadingMedia}
                            />
                          </label>
                          <label className="flex-1 flex flex-col items-center justify-center h-32 border-2 border-dashed border-purple-300 rounded-lg cursor-pointer bg-purple-50 hover:bg-purple-100 transition-colors">
                            <Video className="w-8 h-8 text-purple-600 mb-2" />
                            <span className="text-sm text-purple-600">Add Video</span>
                            <input
                              type="file"
                              accept="video/*"
                              onChange={(e) =>
                                e.target.files?.[0] && handleMediaUpload("video", e.target.files[0])
                              }
                              className="hidden"
                              disabled={uploadingMedia}
                            />
                          </label>
                        </div>
                      )}
                    </>
                  )}

                  {currentQuestion.media && !uploadingMedia && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-green-700">
                          ✓ {currentQuestion.media.type === "image" ? "Image" : "Video"} uploaded:{" "}
                          {currentQuestion.media.file?.name}
                        </p>
                        <button
                          onClick={() => setCurrentQuestion({ ...currentQuestion, media: undefined })}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Options for Multiple Choice */}
                  {currentQuestion.type === "multiple-choice" && currentQuestion.options && (
                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-gray-700">
                        Answer Options
                      </label>
                      {currentQuestion.options.map((option, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="correct-answer"
                            onChange={() =>
                              setCurrentQuestion({ ...currentQuestion, correctAnswer: index })
                            }
                            className="w-4 h-4"
                          />
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => {
                              const newOptions = [...currentQuestion.options!];
                              newOptions[index] = e.target.value;
                              setCurrentQuestion({ ...currentQuestion, options: newOptions });
                            }}
                            placeholder={`Option ${index + 1}`}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* True/False Selection */}
                  {currentQuestion.type === "true-false" && (
                    <div className="flex gap-4">
                      <button
                        onClick={() => setCurrentQuestion({ ...currentQuestion, correctAnswer: "True" })}
                        className={`flex-1 py-3 rounded-lg border-2 transition-colors ${
                          currentQuestion.correctAnswer === "True"
                            ? "border-green-500 bg-green-50 text-green-700"
                            : "border-gray-300 hover:border-green-300"
                        }`}
                      >
                        True
                      </button>
                      <button
                        onClick={() => setCurrentQuestion({ ...currentQuestion, correctAnswer: "False" })}
                        className={`flex-1 py-3 rounded-lg border-2 transition-colors ${
                          currentQuestion.correctAnswer === "False"
                            ? "border-red-500 bg-red-50 text-red-700"
                            : "border-gray-300 hover:border-red-300"
                        }`}
                      >
                        False
                      </button>
                    </div>
                  )}

                  {/* Open-Ended Note */}
                  {currentQuestion.type === "open-ended" && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>Note:</strong> Students will be able to type their answer in a text field. 
                        This question type requires manual grading by the teacher.
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handleSaveQuestion}
                    className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Save Question
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search previous quizzes..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Previous Quizzes List */}
              <div className="space-y-3">
                {previousQuizzes
                  .filter((quiz) =>
                    quiz.title.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((quiz) => (
                    <div
                      key={quiz.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Copy className="w-6 h-6 text-purple-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">{quiz.title}</h4>
                          <p className="text-sm text-gray-600">
                            Grade {quiz.grade} • {quiz.questions} questions • {quiz.date}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleImportQuiz(quiz.id)}
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        Import
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {mode === "scratch" && !currentQuestion && (
          <div className="border-t border-gray-200 p-6 bg-gray-50">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                {questions.length} question{questions.length !== 1 ? "s" : ""} added
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleClose}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveQuiz}
                  disabled={questions.length === 0 || !formData.title || !formData.grade}
                  className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Quiz
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
