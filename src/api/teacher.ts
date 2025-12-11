const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Get teacher dashboard data
export const getTeacherDashboard = async () => {
  const response = await fetch(`${API_URL}/api/teacher/dashboard`, {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch dashboard data');
  }

  return response.json();
};

// Create class
export const createClass = async (classData: {
  className: string;
  subject: string;
  grade: number;
}) => {
  const response = await fetch(`${API_URL}/api/teacher/class`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify(classData),
  });

  if (!response.ok) {
    throw new Error('Failed to create class');
  }

  return response.json();
};

// Delete class or disenroll all students
export const deleteClass = async (classId: string, action: 'delete' | 'disenroll') => {
  const response = await fetch(`${API_URL}/api/teacher/class/${classId}?action=${action}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to ${action} class`);
  }

  return response.json();
};

// Create or update lesson
export const saveLesson = async (lessonData: {
  id?: string;
  title: string;
  grade: number;
  description?: string;
  objectives?: string;
  status?: 'draft' | 'published';
}) => {
  const response = await fetch(`${API_URL}/api/teacher/lesson`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify(lessonData),
  });

  if (!response.ok) {
    throw new Error('Failed to save lesson');
  }

  return response.json();
};

// Get lesson assignments
export const getLessonAssignments = async (lessonId: string) => {
  const response = await fetch(`${API_URL}/api/teacher/lesson/${lessonId}/assignments`, {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch lesson assignments');
  }

  return response.json();
};

// Assign lesson to classes
export const assignLesson = async (lessonId: string, classIds: string[]) => {
  const response = await fetch(`${API_URL}/api/teacher/lesson/${lessonId}/assign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify({ classIds }),
  });

  if (!response.ok) {
    throw new Error('Failed to assign lesson');
  }

  return response.json();
};

// Upload quiz media
export const uploadQuizMedia = async (file: File): Promise<{ url: string; type: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        const response = await fetch(`${API_URL}/api/teacher/quiz/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getAuthToken()}`,
          },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type,
            fileData: base64Data
          }),
        });

        if (!response.ok) {
          throw new Error('Upload failed');
        }

        const data = await response.json();
        
        if (data.success) {
          resolve({
            url: data.file.url,
            type: file.type.startsWith('image/') ? 'image' : 'video'
          });
        } else {
          reject(new Error('Upload failed'));
        }
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

// Get all quizzes
export const getQuizzes = async () => {
  const response = await fetch(`${API_URL}/api/teacher/quizzes`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch quizzes');
  }

  return response.json();
};

// Create quiz
export const createQuiz = async (quizData: {
  title: string;
  grade: number;
  description?: string;
  timeLimit?: number;
  questions: any[];
  status?: 'draft' | 'published';
}) => {
  const response = await fetch(`${API_URL}/api/teacher/quiz`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify(quizData),
  });

  if (!response.ok) {
    throw new Error('Failed to create quiz');
  }

  return response.json();
};

// Delete quiz
export const deleteQuiz = async (quizId: string) => {
  const response = await fetch(`${API_URL}/api/teacher/quiz/${quizId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to delete quiz');
  }

  return response.json();
};

// Get quiz assignments
export const getQuizAssignments = async (quizId: string) => {
  const response = await fetch(`${API_URL}/api/teacher/quiz/${quizId}/assignments`, {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch quiz assignments');
  }

  return response.json();
};

// Assign quiz to classes
export const assignQuiz = async (quizId: string, classIds: string[], dueDate?: string) => {
  const response = await fetch(`${API_URL}/api/teacher/quiz/${quizId}/assign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify({ classIds, dueDate }),
  });

  if (!response.ok) {
    throw new Error('Failed to assign quiz');
  }

  return response.json();
};

// Get class students with analytics
export const getClassStudents = async (classId: string) => {
  const response = await fetch(`${API_URL}/api/teacher/students/${classId}`, {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch students');
  }

  return response.json();
};

// Get classroom data (all students across classes)
export const getClassroomData = async () => {
  const response = await fetch(`${API_URL}/api/teacher/classroom`, {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch classroom data');
  }

  return response.json();
};

// Get activities and announcements
export const getClassroomPosts = async () => {
  const response = await fetch(`${API_URL}/api/teacher/classroom/posts`, {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch posts');
  }

  return response.json();
};

// Post announcement
export const postAnnouncement = async (data: {
  classId: string;
  title: string;
  content: string;
}) => {
  const response = await fetch(`${API_URL}/api/teacher/announcement`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to post announcement');
  }

  return response.json();
};

// Post activity
export const postActivity = async (data: {
  classId: string;
  title: string;
  description?: string;
  dueDate?: string;
}) => {
  const response = await fetch(`${API_URL}/api/teacher/activity`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to post activity');
  }

  return response.json();
};

// Delete lesson
export const deleteLesson = async (lessonId: string) => {
  const response = await fetch(`${API_URL}/api/teacher/lesson/${lessonId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to delete lesson');
  }

  return response.json();
};

// Publish lesson
export const publishLesson = async (lessonId: string) => {
  const response = await fetch(`${API_URL}/api/teacher/lesson/${lessonId}/publish`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to publish lesson');
  }

  return response.json();
};

// Upload lesson file
export const uploadLessonFile = async (file: File) => {
  // Convert file to base64 for transmission
  const reader = new FileReader();
  
  return new Promise((resolve, reject) => {
    reader.onload = async () => {
      try {
        const response = await fetch(`${API_URL}/api/teacher/lesson/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getAuthToken()}`,
          },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type,
            fileData: reader.result
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to upload file');
        }

        const data = await response.json();
        resolve(data.file);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};
