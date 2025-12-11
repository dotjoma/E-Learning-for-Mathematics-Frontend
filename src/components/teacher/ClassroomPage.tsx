import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Users, Search, Filter, MoreVertical, Mail, UserMinus, Award, TrendingUp, BookOpen, Plus, Send, CheckCircle, Clock, XCircle, Megaphone, FileText } from "lucide-react";
import * as teacherAPI from "../../api/teacher";

interface ClassroomPageProps {
  onAddClass: () => void;
}

export function ClassroomPage({ onAddClass }: ClassroomPageProps) {
  const [selectedClass, setSelectedClass] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showPostModal, setShowPostModal] = useState(false);
  const [postType, setPostType] = useState<"announcement" | "activity">("announcement");
  const [activeView, setActiveView] = useState<"students" | "activities">("students");
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [activities, setActivities] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    loadClassroomData();
  }, []);

  const loadClassroomData = async () => {
    try {
      setLoading(true);
      const [classroomData, postsData] = await Promise.all([
        teacherAPI.getClassroomData(),
        teacherAPI.getClassroomPosts()
      ]);
      
      setClasses(classroomData.classes);
      setStudents(classroomData.students);
      setActivities(postsData.activities);
      setAnnouncements(postsData.announcements);
    } catch (error) {
      console.error('Failed to load classroom data:', error);
      alert('Failed to load classroom data');
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter((student) => {
    const matchesClass = selectedClass === "all" || student.classId === selectedClass;
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const filteredActivities = activities.filter((activity) => {
    return selectedClass === "all" || activity.classId === selectedClass;
  });

  const handleCreatePost = () => {
    setShowPostModal(true);
  };

  const handlePostSubmit = async (postData: any) => {
    try {
      if (postType === "announcement") {
        await teacherAPI.postAnnouncement({
          classId: postData.classId,
          title: postData.title,
          content: postData.message
        });
      } else {
        await teacherAPI.postActivity({
          classId: postData.classId,
          title: postData.title,
          description: postData.message,
          dueDate: postData.dueDate
        });
      }
      alert(`${postType === "announcement" ? "Announcement" : "Activity"} posted successfully!`);
      setShowPostModal(false);
      loadClassroomData(); // Reload data
    } catch (error) {
      console.error('Failed to post:', error);
      alert('Failed to post. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading classroom data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-lg">Classroom Management</h3>
          <p className="text-sm text-gray-600">Manage your students and post announcements or activities</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setPostType("announcement");
              handleCreatePost();
            }}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            <Megaphone className="w-5 h-5" />
            Announcement
          </button>
          <button
            onClick={() => {
              setPostType("activity");
              handleCreatePost();
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <FileText className="w-5 h-5" />
            Post Activity
          </button>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveView("students")}
          className={`px-4 py-2 rounded-lg transition-colors ${
            activeView === "students"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 hover:bg-gray-100"
          }`}
        >
          Students
        </button>
        <button
          onClick={() => setActiveView("activities")}
          className={`px-4 py-2 rounded-lg transition-colors ${
            activeView === "activities"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 hover:bg-gray-100"
          }`}
        >
          Activities & Progress
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Class Filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {classes.map((cls, index) => (
                <option key={`${cls.id}-${index}`} value={cls.id}>
                  {cls.name} ({cls.count})
                </option>
              ))}
            </select>
          </div>

          {/* Search */}
          {activeView === "students" && (
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Students
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Student List View */}
      {activeView === "students" && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold">
              Students ({filteredStudents.length})
            </h4>
            <button className="flex items-center gap-2 px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
              <Filter className="w-4 h-4" />
              More Filters
            </button>
          </div>

          <div className="space-y-3">
            {filteredStudents.map((student) => (
              <div
                key={student.id}
                className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    {/* Avatar */}
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                      {student.name.split(" ").map((n) => n[0]).join("")}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className="font-medium">{student.name}</h5>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${
                            student.status === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {student.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{student.class}</p>
                      <p className="text-xs text-gray-500">{student.email}</p>

                      {/* Stats */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                        <div>
                          <p className="text-xs text-gray-600">Progress</p>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-600 rounded-full"
                                style={{ width: `${student.progress}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium">{student.progress}%</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Avg. Score</p>
                          <p className="font-bold text-sm text-green-600">{student.avgScore}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Lessons Done</p>
                          <p className="font-bold text-sm">{student.completedLessons}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Last Active</p>
                          <p className="font-bold text-sm text-gray-700">{student.lastActive}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                      title="Send Message"
                    >
                      <Mail className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Award className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                      className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                      title="More Actions"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredStudents.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">No students found</p>
              <p className="text-sm text-gray-500">Try adjusting your filters</p>
            </div>
          )}
        </div>
      )}

      {/* Activities View */}
      {activeView === "activities" && (
        <div className="space-y-6">
          {/* Activities with Submission Tracking */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h4 className="font-bold mb-4">Posted Activities</h4>
            <div className="space-y-4">
              {filteredActivities.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>
            {filteredActivities.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">No activities found</p>
                <p className="text-sm text-gray-500">Post an activity to get started</p>
              </div>
            )}
          </div>

          {/* Recent Announcements */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h4 className="font-bold mb-4">Recent Announcements</h4>
            <div className="space-y-3">
              {announcements.map((announcement) => (
                <div key={announcement.id} className="p-4 bg-purple-50 border border-purple-200 rounded-xl">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Megaphone className="w-5 h-5 text-purple-600" />
                      <h5 className="font-medium">{announcement.title}</h5>
                    </div>
                    <span className="text-xs text-gray-500">{announcement.date}</span>
                  </div>
                  <p className="text-sm text-gray-600 ml-7">{announcement.message}</p>
                  <p className="text-xs text-purple-600 ml-7 mt-1">{announcement.class}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Post Modal */}
      {showPostModal && (
        <PostModal
          type={postType}
          onClose={() => setShowPostModal(false)}
          onSubmit={handlePostSubmit}
          classes={classes}
        />
      )}
    </motion.div>
  );
}

interface ActivityCardProps {
  activity: {
    id: string;
    title: string;
    class: string;
    classId: string;
    dueDate: string | null;
    totalStudents: number;
    submitted: number;
    pending: number;
    submittedStudents?: string[];
  };
}

function ActivityCard({ activity }: ActivityCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [notSubmittedStudents, setNotSubmittedStudents] = useState([]);
  const completionRate = activity.totalStudents > 0 ? (activity.submitted / activity.totalStudents) * 100 : 0;
  const hasStudents = activity.totalStudents > 0;

  useEffect(() => {
    // In a real implementation, you'd fetch the list of students who haven't submitted
    // For now, we'll show a placeholder
    if (activity.pending > 0) {
      setNotSubmittedStudents(
        Array(activity.pending).fill(0).map((_, i) => `Student ${i + 1}`)
      );
    }
  }, [activity.pending]);

  return (
    <div className="border border-gray-200 rounded-xl p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h5 className="font-medium mb-1">{activity.title}</h5>
          <p className="text-sm text-gray-600">{activity.class}</p>
          <p className="text-xs text-gray-500">
            {activity.dueDate ? `Due: ${activity.dueDate}` : 'No due date'}
          </p>
        </div>
        {hasStudents && (
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
          >
            {showDetails ? "Hide" : "View"} Details
          </button>
        )}
      </div>

      {hasStudents ? (
        <>
          {/* Progress Bar */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="text-gray-600">Submission Progress</span>
              <span className="font-medium">{activity.submitted}/{activity.totalStudents}</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  completionRate === 100 ? "bg-green-500" : "bg-blue-500"
                }`}
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>

          {/* Status Badges */}
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm text-gray-700">{activity.submitted} Submitted</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-600" />
              <span className="text-sm text-gray-700">{activity.pending} Pending</span>
            </div>
          </div>

          {/* Details Section */}
          {showDetails && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              {activity.pending > 0 ? (
                <>
                  <h6 className="font-medium text-sm mb-2 text-orange-600">Students Not Yet Submitted:</h6>
                  <div className="space-y-1">
                    {notSubmittedStudents.map((studentName, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <XCircle className="w-4 h-4 text-orange-500" />
                        <span>{studentName}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-4">
                  <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="text-sm text-green-600 font-medium">All students have submitted!</p>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-4 bg-gray-50 rounded-lg">
          <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600">No students enrolled in this class yet</p>
          <p className="text-xs text-gray-500 mt-1">Students need to join using the class code</p>
        </div>
      )}
    </div>
  );
}

interface PostModalProps {
  type: "announcement" | "activity";
  onClose: () => void;
  onSubmit: (data: any) => void;
  classes: Array<{ id: string; name: string; count: number }>;
}

function PostModal({ type, onClose, onSubmit, classes }: PostModalProps) {
  const [selectedClass, setSelectedClass] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Set first non-"all" class as default
  useEffect(() => {
    const firstClass = classes.find((c: any) => c.id !== 'all');
    if (firstClass) {
      setSelectedClass(firstClass.id);
    }
  }, [classes]);

  const handleSubmit = async () => {
    if (!selectedClass || selectedClass === 'all') {
      alert('Please select a specific class');
      return;
    }
    if (!title.trim() || !message.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        classId: selectedClass,
        title,
        message,
        dueDate: dueDate || undefined
      });
      onClose();
    } catch (error) {
      console.error('Submit error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full"
      >
        <div className={`${type === "announcement" ? "bg-gradient-to-r from-purple-600 to-pink-600" : "bg-gradient-to-r from-blue-600 to-indigo-600"} text-white p-6 rounded-t-2xl`}>
          <h3 className="text-xl font-bold">
            {type === "announcement" ? "Post Announcement" : "Post Activity"}
          </h3>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Class
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={submitting}
            >
              {classes.filter((c: any) => c.id !== 'all').map((cls: any) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === "announcement" ? "Enter announcement title" : "Enter activity title"}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={submitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {type === "announcement" ? "Message" : "Description"} *
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={type === "announcement" ? "Write your announcement..." : "Describe the activity..."}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              disabled={submitting}
            />
          </div>

          {type === "activity" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Due Date (Optional)
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={submitting}
              />
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className={`flex-1 px-4 py-2 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed ${
                type === "announcement"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Post
                  </>
                )}
              </div>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
