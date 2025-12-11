// @ts-ignore - Vite env
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface LinkedStudent {
  id: string;
  studentNumber: string;
  name: string;
  grade: number;
  teacher: string;
  classes: string[];
}

export async function linkStudent(studentNumber: string): Promise<LinkedStudent> {
  const token = localStorage.getItem('authToken');
  
  // Normalize student number format (ensure STU-XXXX format)
  let normalizedNumber = studentNumber.toUpperCase().trim();
  if (normalizedNumber.startsWith('STU') && !normalizedNumber.includes('-')) {
    normalizedNumber = 'STU-' + normalizedNumber.substring(3);
  }
  
  console.log('[PARENT API] Linking student:', { 
    original: studentNumber, 
    normalized: normalizedNumber, 
    token: token ? 'exists' : 'missing', 
    url: `${API_URL}/api/parent/link-student` 
  });
  
  const response = await fetch(`${API_URL}/api/parent/link-student`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ studentNumber: normalizedNumber }),
  });

  console.log('[PARENT API] Response status:', response.status);

  if (!response.ok) {
    const error = await response.json();
    console.error('[PARENT API] Error response:', error);
    throw new Error(error.error || 'Failed to link student');
  }

  const data = await response.json();
  console.log('[PARENT API] Success:', data);
  return data.student;
}

export async function getLinkedStudents(): Promise<LinkedStudent[]> {
  const token = localStorage.getItem('authToken');
  
  const response = await fetch(`${API_URL}/api/parent/linked-students`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch linked students');
  }

  const data = await response.json();
  return data.linkedStudents;
}

export interface StudentProgress {
  stats: {
    averageScore: number;
    totalLessons: number;
    averageStars: number;
    totalQuizzes: number;
  };
  recentActivities: Array<{
    type: 'quiz' | 'lesson';
    title: string;
    score?: number;
    stars?: number;
    date: string;
  }>;
  enrollments: Array<{
    className: string;
    subject: string;
    grade: number;
    progress: number;
  }>;
}

export async function getStudentProgress(studentId: string): Promise<StudentProgress> {
  const token = localStorage.getItem('authToken');
  
  const response = await fetch(`${API_URL}/api/parent/student-progress/${studentId}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch student progress');
  }

  return await response.json();
}
