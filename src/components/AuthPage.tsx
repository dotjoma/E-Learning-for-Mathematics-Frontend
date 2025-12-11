import React, { useState } from "react";
import { motion } from "motion/react";
import { GoogleLogin } from '@react-oauth/google';
import FacebookLogin from '@greatsumini/react-facebook-login';
import {
  ArrowLeft,
  Mail,
  Lock,
  User,
  BookOpen,
} from "lucide-react";
import type { Page } from "../App";
import { User as UserType } from "../contexts/UserContext";
import { Dialog } from "./Dialog";
import { authAPI, tokenManager } from "../api/auth";

interface AuthPageProps {
  onLogin: (user: UserType) => void;
  onNavigate: (page: Page) => void;
}

type AuthMode = "login" | "signup";
type Role = "parent" | "teacher" | "student";

export function AuthPage({
  onLogin,
  onNavigate,
}: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "" as Role | "",
  });
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  const [googleCredential, setGoogleCredential] = useState<string | null>(null);
  const [facebookData, setFacebookData] = useState<{ accessToken: string; userID: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "signup") {
        // Validate signup
        if (!agreedToTerms) {
          setError("Please agree to the Terms & Conditions and Privacy Policy");
          setLoading(false);
          return;
        }

        if (!formData.name || !formData.email || !formData.password || !formData.role) {
          setError("Please fill in all fields");
          setLoading(false);
          return;
        }

        // Call register API
        const response = await authAPI.register({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          role: formData.role as 'student' | 'teacher' | 'parent',
        });

        // Store token
        tokenManager.setToken(response.token);

        // Login user
        onLogin(response.user);
      } else {
        // Login
        if (!formData.email || !formData.password) {
          setError("Please enter email and password");
          setLoading(false);
          return;
        }

        // Call login API
        const response = await authAPI.login({
          email: formData.email,
          password: formData.password,
        });

        // Store token
        tokenManager.setToken(response.token);

        // Login user
        onLogin(response.user);
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      const errorMessage = err.response?.data?.error || err.message || 'An error occurred';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      console.log('Google response:', credentialResponse);
      
      if (!credentialResponse.credential) {
        setError('No credential received from Google');
        return;
      }
      
      setLoading(true);
      
      // Try to login without role first (for existing users)
      try {
        const response = await authAPI.googleLogin({
          credential: credentialResponse.credential,
          role: '', // Empty role for existing users
        });

        // Existing user - login successful
        tokenManager.setToken(response.token);
        onLogin(response.user);
      } catch (err: any) {
        // If error is about missing role, show role selection dialog
        if (err.response?.status === 400 && err.response?.data?.error?.includes('role')) {
          setGoogleCredential(credentialResponse.credential);
          setShowRoleDialog(true);
        } else {
          throw err;
        }
      } finally {
        setLoading(false);
      }
    } catch (err: any) {
      console.error('Google login error:', err);
      setError('Failed to authenticate with Google');
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    console.error('Google login failed');
    setError('Google login failed. Please try again.');
  };

  const handleRoleSelection = async (selectedRole: Role) => {
    if (!googleCredential && !facebookData) {
      setError('No authentication credential found');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      let response;
      
      if (googleCredential) {
        response = await authAPI.googleLogin({
          credential: googleCredential,
          role: selectedRole,
        });
      } else if (facebookData) {
        response = await authAPI.facebookLogin({
          accessToken: facebookData.accessToken,
          userID: facebookData.userID,
          role: selectedRole,
        });
      }

      if (response) {
        tokenManager.setToken(response.token);
        onLogin(response.user);
        setShowRoleDialog(false);
      }
    } catch (err: any) {
      console.error('OAuth login error:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to login';
      setError(errorMessage);
      setShowRoleDialog(false);
    } finally {
      setLoading(false);
      setGoogleCredential(null);
      setFacebookData(null);
    }
  };

  const handleFacebookSuccess = async (response: any) => {
    try {
      console.log('Facebook response:', response);
      
      if (!response.accessToken || !response.userID) {
        setError('No credentials received from Facebook');
        return;
      }
      
      setLoading(true);
      
      // Try to login without role first (for existing users)
      try {
        const loginResponse = await authAPI.facebookLogin({
          accessToken: response.accessToken,
          userID: response.userID,
          role: '', // Empty role for existing users
        });

        // Existing user - login successful
        tokenManager.setToken(loginResponse.token);
        onLogin(loginResponse.user);
      } catch (err: any) {
        // If error is about missing role, show role selection dialog
        if (err.response?.status === 400 && err.response?.data?.error?.includes('role')) {
          setFacebookData({
            accessToken: response.accessToken,
            userID: response.userID,
          });
          setShowRoleDialog(true);
        } else {
          throw err;
        }
      } finally {
        setLoading(false);
      }
    } catch (err: any) {
      console.error('Facebook login error:', err);
      setError('Failed to authenticate with Facebook');
      setLoading(false);
    }
  };

  const handleFacebookError = (error: any) => {
    console.error('Facebook login failed:', error);
    setError('Facebook login failed. Please try again.');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000" />
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000" />
      </div>

      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        {/* Left Side - Branding */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-12 text-white hidden lg:flex flex-col justify-center"
        >
          <button
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2 mb-8 text-white/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Home
          </button>
          <BookOpen className="w-16 h-16 mb-6" />
          <h1 className="text-4xl font-bold mb-4">
            Welcome to MATH MATES
          </h1>
          <p className="text-lg opacity-90 mb-8">
            The Philippines' premier e-learning platform for
            mathematics education. Join thousands of students,
            parents, and teachers. Created by Quezon City
            University - College of Education.
          </p>
          <div className="space-y-3">
            <FeatureBullet text="Interactive lessons for Grades 1-6" />
            <FeatureBullet text="Real-time progress tracking" />
            <FeatureBullet text="PDPA compliant & secure" />
          </div>
        </motion.div>

        {/* Right Side - Auth Form */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-3xl shadow-2xl p-8 lg:p-12"
        >
          <div className="lg:hidden mb-6">
            <button
              onClick={() => onNavigate("home")}
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
          </div>

          <h2 className="text-3xl font-bold mb-2">
            {mode === "login"
              ? "Welcome Back!"
              : "Create Account"}
          </h2>
          <p className="text-gray-600 mb-8">
            {mode === "login"
              ? "Sign in to continue your learning journey"
              : "Join NAMEDLY and start learning today"}
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600 whitespace-pre-line">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <InputField
                icon={
                  <User className="w-5 h-5 text-gray-400" />
                }
                label="Full Name"
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
                placeholder="Enter your full name"
              />
            )}

            <InputField
              icon={<Mail className="w-5 h-5 text-gray-400" />}
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  email: e.target.value,
                })
              }
              placeholder="Enter your email"
            />

            <InputField
              icon={<Lock className="w-5 h-5 text-gray-400" />}
              label="Password"
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  password: e.target.value,
                })
              }
              placeholder="Enter your password"
            />

            {mode === "signup" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  I am a...
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      role: e.target.value as Role,
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select your role</option>
                  <option value="student">Student</option>
                  <option value="parent">Parent</option>
                  <option value="teacher">Teacher</option>
                </select>
              </div>
            )}

            {mode === "signup" && (
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreedToTerms}
                  onChange={(e) =>
                    setAgreedToTerms(e.target.checked)
                  }
                  className="mt-1"
                />
                <label
                  htmlFor="terms"
                  className="text-sm text-gray-600"
                >
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={() => setShowTerms(true)}
                    className="text-blue-600 hover:underline"
                  >
                    Terms & Conditions
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={() => setShowPrivacy(true)}
                    className="text-blue-600 hover:underline"
                  >
                    Privacy Policy
                  </button>
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Please wait..." : (mode === "login" ? "Sign In" : "Create Account")}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="flex items-center justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  useOneTap={false}
                  theme="outline"
                  size="large"
                  text="signin_with"
                  shape="rectangular"
                />
              </div>
              <div className="flex items-center justify-center">
                <FacebookLogin
                  appId={import.meta.env.VITE_FACEBOOK_APP_ID || ''}
                  onSuccess={handleFacebookSuccess}
                  onFail={handleFacebookError}
                  onProfileSuccess={(response: any) => {
                    console.log('Facebook profile:', response);
                  }}
                  render={({ onClick }) => (
                    <button
                      type="button"
                      onClick={onClick}
                      className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors w-full"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="#1877F2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                      <span className="text-sm">Facebook</span>
                    </button>
                  )}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 text-center text-sm">
            {mode === "login" ? (
              <p className="text-gray-600">
                Don't have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="text-blue-600 hover:underline"
                >
                  Sign up
                </button>
              </p>
            ) : (
              <p className="text-gray-600">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-blue-600 hover:underline"
                >
                  Sign in
                </button>
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Terms & Conditions Dialog */}
      <Dialog open={showTerms} onOpenChange={setShowTerms}>
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">
            Terms & Conditions
          </h2>
          <div className="space-y-4 text-sm text-gray-600 max-h-96 overflow-y-auto">
            <p>
              <strong>Last Updated: December 9, 2025</strong>
            </p>
            <p>
              Welcome to MATH MATES. By accessing or using our
              e-learning platform, you agree to be bound by
              these Terms and Conditions.
            </p>
            <h3 className="font-bold text-gray-900">
              1. Acceptance of Terms
            </h3>
            <p>
              By creating an account and using MATH MATES, you
              acknowledge that you have read, understood, and
              agree to be bound by these terms.
            </p>
            <h3 className="font-bold text-gray-900">
              2. User Accounts
            </h3>
            <p>
              Users must provide accurate information during
              registration. You are responsible for maintaining
              the confidentiality of your account credentials.
            </p>
            <h3 className="font-bold text-gray-900">
              3. Educational Use
            </h3>
            <p>
              NAMEDLY is designed for educational purposes only.
              Content may not be reproduced or distributed
              without permission.
            </p>
            <h3 className="font-bold text-gray-900">
              4. User Conduct
            </h3>
            <p>
              Users must not engage in any activity that
              disrupts the platform, violates laws, or infringes
              on others' rights.
            </p>
          </div>
          <button
            onClick={() => setShowTerms(false)}
            className="mt-6 w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </Dialog>

      {/* Privacy Policy Dialog */}
      <Dialog open={showPrivacy} onOpenChange={setShowPrivacy}>
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">
            Privacy Policy
          </h2>
          <div className="space-y-4 text-sm text-gray-600 max-h-96 overflow-y-auto">
            <p>
              <strong>Last Updated: December 9, 2025</strong>
            </p>
            <p>
              NAMEDLY is committed to protecting your privacy
              and complying with the Philippine Data Privacy Act
              (PDPA) of 2012.
            </p>
            <h3 className="font-bold text-gray-900">
              1. Information We Collect
            </h3>
            <p>
              We collect personal information including name,
              email, and learning progress data to provide our
              educational services.
            </p>
            <h3 className="font-bold text-gray-900">
              2. How We Use Your Information
            </h3>
            <p>
              Your data is used to personalize learning
              experiences, track progress, facilitate
              communication, and improve our platform.
            </p>
            <h3 className="font-bold text-gray-900">
              3. Data Protection
            </h3>
            <p>
              We implement industry-standard security measures
              to protect your personal information from
              unauthorized access, disclosure, or destruction.
            </p>
            <h3 className="font-bold text-gray-900">
              4. PDPA Compliance
            </h3>
            <p>
              In accordance with the Philippine Data Privacy
              Act, you have the right to access, correct, or
              delete your personal data. Contact us at
              privacy@namedly.com for requests.
            </p>
            <h3 className="font-bold text-gray-900">
              5. Children's Privacy
            </h3>
            <p>
              For users under 18, parental consent is required.
              We do not knowingly collect data from children
              without guardian approval.
            </p>
          </div>
          <button
            onClick={() => setShowPrivacy(false)}
            className="mt-6 w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </Dialog>

      {/* Role Selection Dialog for Google Login */}
      <Dialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">
            Select Your Role
          </h2>
          <p className="text-gray-600 mb-6">
            Please select your role to continue with Google login
          </p>
          <div className="space-y-3">
            <button
              onClick={() => handleRoleSelection('student')}
              disabled={loading}
              className="w-full py-3 px-4 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Student
            </button>
            <button
              onClick={() => handleRoleSelection('teacher')}
              disabled={loading}
              className="w-full py-3 px-4 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Teacher
            </button>
            <button
              onClick={() => handleRoleSelection('parent')}
              disabled={loading}
              className="w-full py-3 px-4 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Parent
            </button>
          </div>
          {loading && (
            <p className="mt-4 text-center text-sm text-gray-500">
              Logging in...
            </p>
          )}
        </div>
      </Dialog>

    </div>
  );
}

interface InputFieldProps {
  icon: React.ReactNode;
  label: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
}

function InputField({
  icon,
  label,
  type,
  value,
  onChange,
  placeholder,
}: InputFieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {icon}
        </div>
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
    </div>
  );
}



function FeatureBullet({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
        <div className="w-2 h-2 rounded-full bg-white" />
      </div>
      <span>{text}</span>
    </div>
  );
}