const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Get student dashboard data
export const getStudentDashboard = async () => {
  const response = await fetch(`${API_URL}/api/student/dashboard`, {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch dashboard data');
  }

  return response.json();
};

// Enroll in class using code
export const enrollInClass = async (classCode: string) => {
  const response = await fetch(`${API_URL}/api/student/enroll`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify({ classCode }),
  });

  if (!response.ok) {
    const error = await response.json();
    console.error('Enroll error:', error);
    throw new Error(error.error || 'Failed to enroll');
  }

  const result = await response.json();
  console.log('Enroll success:', result);
  return result;
};

// Update student grade
export const updateGrade = async (grade: number) => {
  const response = await fetch(`${API_URL}/api/student/grade`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify({ grade }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update grade');
  }

  return response.json();
};

// Complete a lesson
export const completeLesson = async (lessonId: number, stars: number) => {
  const response = await fetch(`${API_URL}/api/student/lesson/${lessonId}/complete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify({ stars }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to complete lesson');
  }

  return response.json();
};

// Get assigned quizzes
export const getQuizzes = async () => {
  const response = await fetch(`${API_URL}/api/student/quizzes`, {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch quizzes');
  }

  return response.json();
};

// Get quiz details with questions
export const getQuiz = async (quizId: string) => {
  const response = await fetch(`${API_URL}/api/student/quiz/${quizId}`, {
    headers: {
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch quiz');
  }

  const data = await response.json();
  return data.quiz; // Extract quiz from response
};

// Submit quiz answers
export const submitQuiz = async (quizId: string, answers: Array<{ questionId: string; answer: string }>) => {
  const response = await fetch(`${API_URL}/api/student/quiz/${quizId}/submit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
    body: JSON.stringify({ answers }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to submit quiz');
  }

  return response.json();
};
