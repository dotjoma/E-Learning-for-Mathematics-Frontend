import { useState } from "react";
import { X, FileText, Image, Video, Presentation, Download, CheckCircle, Star } from "lucide-react";

interface LessonViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  lesson: {
    id: number;
    title: string;
    grade?: number;
    description?: string;
    objectives?: string;
    className?: string;
    files?: any[];
    completed?: boolean;
    stars?: number;
  };
  onComplete: (lessonId: number, stars: number) => void;
}

export function LessonViewerModal({ isOpen, onClose, lesson, onComplete }: LessonViewerModalProps) {
  const [selectedStars, setSelectedStars] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);

  if (!isOpen) return null;

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case 'image':
        return <Image className="w-5 h-5 text-blue-600" />;
      case 'video':
        return <Video className="w-5 h-5 text-red-600" />;
      case 'pdf':
        return <FileText className="w-5 h-5 text-red-600" />;
      case 'presentation':
        return <Presentation className="w-5 h-5 text-orange-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const handleComplete = async () => {
    if (selectedStars === 0) {
      alert("Please rate this lesson before completing!");
      return;
    }

    setIsCompleting(true);
    try {
      await onComplete(lesson.id, selectedStars);
      onClose();
    } catch (error) {
      console.error("Failed to complete lesson:", error);
      alert("Failed to mark lesson as complete. Please try again.");
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-2xl font-bold">{lesson.title}</h2>
                {lesson.grade && (
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm">
                    Grade {lesson.grade}
                  </span>
                )}
              </div>
              {lesson.className && (
                <p className="opacity-90">{lesson.className}</p>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {lesson.completed && (
            <div className="flex items-center gap-2 bg-green-500/20 backdrop-blur-sm px-4 py-2 rounded-lg">
              <CheckCircle className="w-5 h-5" />
              <span>Completed</span>
              <div className="flex items-center gap-1 ml-2">
                {[1, 2, 3].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= (lesson.stars || 0)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-white/50"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Description */}
          {lesson.description && (
            <div>
              <h3 className="font-bold text-lg mb-2">Description</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{lesson.description}</p>
            </div>
          )}

          {/* Objectives */}
          {lesson.objectives && (
            <div>
              <h3 className="font-bold text-lg mb-2">Learning Objectives</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{lesson.objectives}</p>
            </div>
          )}

          {/* Files */}
          {lesson.files && lesson.files.length > 0 && (
            <div>
              <h3 className="font-bold text-lg mb-3">Lesson Materials</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {lesson.files.map((file, index) => (
                  <a
                    key={index}
                    href={file.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex-shrink-0">
                      {getFileIcon(file.file_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{file.file_name}</p>
                      <p className="text-xs text-gray-500">
                        {file.file_type.toUpperCase()}
                        {file.file_size && ` • ${(file.file_size / 1024).toFixed(1)} KB`}
                      </p>
                    </div>
                    <Download className="w-5 h-5 text-gray-400 group-hover:text-blue-600 flex-shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Rate and Complete Section */}
          {!lesson.completed && (
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border-2 border-yellow-200">
              <h3 className="font-bold text-lg mb-3">Rate This Lesson</h3>
              <p className="text-gray-700 mb-4">
                How well did you understand this lesson? Rate it with stars!
              </p>
              <div className="flex items-center gap-2 mb-4">
                {[1, 2, 3].map((star) => (
                  <button
                    key={star}
                    onClick={() => setSelectedStars(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-10 h-10 ${
                        star <= selectedStars
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300 hover:text-yellow-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="text-sm text-gray-600 mb-4">
                {selectedStars === 1 && "⭐ I need more practice"}
                {selectedStars === 2 && "⭐⭐ I understand most of it"}
                {selectedStars === 3 && "⭐⭐⭐ I mastered this lesson!"}
                {selectedStars === 0 && "Click the stars to rate"}
              </div>
              <button
                onClick={handleComplete}
                disabled={isCompleting || selectedStars === 0}
                className={`w-full py-3 rounded-lg font-medium transition-colors ${
                  selectedStars === 0
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {isCompleting ? "Completing..." : "Mark as Complete"}
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full py-2 px-4 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
