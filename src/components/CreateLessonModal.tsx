import { useState, useEffect } from "react";
import { X, Upload, FileText, Video, Image as ImageIcon, Presentation, Copy, Search } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CreateLessonModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (lesson: any) => void;
  editLesson?: any;
}

type CreationMode = "scratch" | "import";

export function CreateLessonModal({ open, onClose, onSave, editLesson }: CreateLessonModalProps) {
  const [mode, setMode] = useState<CreationMode>("scratch");
  const [formData, setFormData] = useState({
    title: "",
    grade: "",
    description: "",
    objectives: "",
  });

  // Populate form when editing
  useEffect(() => {
    if (editLesson) {
      setFormData({
        title: editLesson.title || "",
        grade: editLesson.grade?.toString() || "",
        description: editLesson.description || "",
        objectives: editLesson.objectives || "",
      });
      
      // Load existing files if any
      if (editLesson.files && Array.isArray(editLesson.files)) {
        // Group files by type
        const groupedFiles = {
          images: [],
          videos: [],
          pdfs: [],
          presentations: []
        };
        
        editLesson.files.forEach((file: any) => {
          // Create a mock File object for display
          const mockFile = new File([], file.file_name, { type: file.file_type });
          (mockFile as any).url = file.file_url;
          (mockFile as any).isExisting = true;
          
          // file.file_type contains our category: 'image', 'video', 'pdf', 'presentation'
          const fileCategory = file.file_type;
          
          console.log('Loading file:', file.file_name, 'Category:', fileCategory);
          
          // Match by our saved category
          if (fileCategory === 'image') {
            groupedFiles.images.push(mockFile);
          } else if (fileCategory === 'video') {
            groupedFiles.videos.push(mockFile);
          } else if (fileCategory === 'pdf') {
            groupedFiles.pdfs.push(mockFile);
          } else if (fileCategory === 'presentation') {
            groupedFiles.presentations.push(mockFile);
          } else {
            // Log unmatched files for debugging
            console.log('Unmatched file type:', file);
          }
        });
        
        setUploadedFiles(groupedFiles);
      }
    } else {
      setFormData({
        title: "",
        grade: "",
        description: "",
        objectives: "",
      });
      setUploadedFiles({
        images: [],
        videos: [],
        pdfs: [],
        presentations: [],
      });
    }
  }, [editLesson, open]);
  const [uploadedFiles, setUploadedFiles] = useState<{
    images: File[];
    videos: File[];
    pdfs: File[];
    presentations: File[];
  }>({
    images: [],
    videos: [],
    pdfs: [],
    presentations: [],
  });
  const [searchQuery, setSearchQuery] = useState("");

  // Mock previous lessons for import
  const previousLessons = [
    { id: 1, title: "Addition Basics", grade: 3, date: "Nov 15, 2025" },
    { id: 2, title: "Multiplication Tables", grade: 4, date: "Nov 20, 2025" },
    { id: 3, title: "Fractions Introduction", grade: 5, date: "Dec 1, 2025" },
    { id: 4, title: "Geometry: Angles", grade: 6, date: "Dec 5, 2025" },
  ];

  const handleFileUpload = (type: keyof typeof uploadedFiles, files: FileList | null) => {
    if (files) {
      const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB in bytes
      const validFiles: File[] = [];
      const invalidFiles: string[] = [];
      
      Array.from(files).forEach(file => {
        if (file.size > MAX_FILE_SIZE) {
          invalidFiles.push(`${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);
        } else {
          validFiles.push(file);
        }
      });
      
      if (invalidFiles.length > 0) {
        alert(
          `The following files are too large (max 50 MB):\n\n${invalidFiles.join('\n')}\n\n` +
          `Please compress or use smaller files. For large videos, consider using YouTube/Vimeo links instead.`
        );
      }
      
      if (validFiles.length > 0) {
        setUploadedFiles((prev) => ({
          ...prev,
          [type]: [...prev[type], ...validFiles],
        }));
      }
    }
  };

  const handleRemoveFile = (type: keyof typeof uploadedFiles, index: number) => {
    setUploadedFiles((prev) => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    if (mode === "scratch") {
      // Prepare files array with all uploaded files
      // Separate new files from existing files
      const allFiles = [
        ...uploadedFiles.images.map(f => ({ file: f, type: 'image', isExisting: (f as any).isExisting })),
        ...uploadedFiles.videos.map(f => ({ file: f, type: 'video', isExisting: (f as any).isExisting })),
        ...uploadedFiles.pdfs.map(f => ({ file: f, type: 'pdf', isExisting: (f as any).isExisting })),
        ...uploadedFiles.presentations.map(f => ({ file: f, type: 'presentation', isExisting: (f as any).isExisting })),
      ];

      onSave({
        id: editLesson?.id,
        ...formData,
        uploadedFiles: allFiles,
        createdAt: editLesson?.createdAt || new Date().toISOString(),
      });
    }
    onClose();
  };

  const handleImportLesson = (lessonId: number) => {
    // In a real app, this would fetch the lesson data
    alert(`Importing lesson ID: ${lessonId}`);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">{editLesson ? "Edit Lesson" : "Create New Lesson"}</h2>
            <button
              onClick={onClose}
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
                  ? "bg-white text-blue-600"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Create from Scratch
            </button>
            <button
              onClick={() => setMode("import")}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                mode === "import"
                  ? "bg-white text-blue-600"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              Import Previous Lesson
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-240px)]">
          {mode === "scratch" ? (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lesson Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Introduction to Multiplication"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grade Level *
                  </label>
                  <select
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Grade</option>
                    {[1, 2, 3, 4, 5, 6].map((grade) => (
                      <option key={grade} value={grade}>
                        Grade {grade}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the lesson..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Learning Objectives
                </label>
                <textarea
                  value={formData.objectives}
                  onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                  placeholder="What will students learn from this lesson?"
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* File Upload Sections */}
              <div className="space-y-4">
                <h3 className="font-bold text-lg">Add Learning Materials</h3>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-900">
                    <strong>File Size Limits:</strong> Maximum 50 MB per file. 
                    For large videos, consider using YouTube or Vimeo links instead.
                  </p>
                </div>
                
                {/* Images */}
                <FileUploadSection
                  title="Images"
                  icon={<ImageIcon className="w-5 h-5" />}
                  accept="image/*"
                  files={uploadedFiles.images}
                  onUpload={(files) => handleFileUpload("images", files)}
                  onRemove={(index) => handleRemoveFile("images", index)}
                  color="blue"
                />

                {/* Videos */}
                <FileUploadSection
                  title="Videos"
                  icon={<Video className="w-5 h-5" />}
                  accept="video/*"
                  files={uploadedFiles.videos}
                  onUpload={(files) => handleFileUpload("videos", files)}
                  onRemove={(index) => handleRemoveFile("videos", index)}
                  color="purple"
                />

                {/* PDFs */}
                <FileUploadSection
                  title="PDF Documents"
                  icon={<FileText className="w-5 h-5" />}
                  accept=".pdf"
                  files={uploadedFiles.pdfs}
                  onUpload={(files) => handleFileUpload("pdfs", files)}
                  onRemove={(index) => handleRemoveFile("pdfs", index)}
                  color="red"
                />

                {/* Presentations */}
                <FileUploadSection
                  title="PowerPoint Presentations"
                  icon={<Presentation className="w-5 h-5" />}
                  accept=".ppt,.pptx"
                  files={uploadedFiles.presentations}
                  onUpload={(files) => handleFileUpload("presentations", files)}
                  onRemove={(index) => handleRemoveFile("presentations", index)}
                  color="orange"
                />
              </div>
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
                  placeholder="Search previous lessons..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Previous Lessons List */}
              <div className="space-y-3">
                {previousLessons
                  .filter((lesson) =>
                    lesson.title.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Copy className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">{lesson.title}</h4>
                          <p className="text-sm text-gray-600">
                            Grade {lesson.grade} • {lesson.date}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleImportLesson(lesson.id)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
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
        {mode === "scratch" && (
          <div className="border-t border-gray-200 p-6 bg-gray-50">
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-shadow"
              >
                {editLesson ? "Update Lesson" : "Create Lesson"}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

interface FileUploadSectionProps {
  title: string;
  icon: React.ReactNode;
  accept: string;
  files: File[];
  onUpload: (files: FileList | null) => void;
  onRemove: (index: number) => void;
  color: string;
}

function FileUploadSection({
  title,
  icon,
  accept,
  files,
  onUpload,
  onRemove,
  color,
}: FileUploadSectionProps) {
  const colorClasses = {
    blue: "bg-blue-100 text-blue-600 border-blue-300",
    purple: "bg-purple-100 text-purple-600 border-purple-300",
    red: "bg-red-100 text-red-600 border-red-300",
    orange: "bg-orange-100 text-orange-600 border-orange-300",
  };

  return (
    <div className="border border-gray-200 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h4 className="font-medium">{title}</h4>
      </div>
      
      <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer ${colorClasses[color as keyof typeof colorClasses]} hover:opacity-80 transition-opacity`}>
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <Upload className="w-8 h-8 mb-2" />
          <p className="text-sm">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
        </div>
        <input
          type="file"
          accept={accept}
          multiple
          onChange={(e) => onUpload(e.target.files)}
          className="hidden"
        />
      </label>

      {files.length > 0 && (
        <div className="mt-3 space-y-2">
          {files.map((file, index) => {
            const fileSizeMB = (file.size / 1024 / 1024).toFixed(2);
            const isLarge = file.size > 10 * 1024 * 1024; // Warn if > 10 MB
            
            return (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <span className="text-sm truncate block">{file.name}</span>
                  <span className={`text-xs ${isLarge ? 'text-orange-600' : 'text-gray-500'}`}>
                    {fileSizeMB} MB {isLarge && '⚠️ Large file'}
                  </span>
                </div>
                <button
                  onClick={() => onRemove(index)}
                  className="ml-2 p-1 text-red-600 hover:bg-red-100 rounded flex-shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
