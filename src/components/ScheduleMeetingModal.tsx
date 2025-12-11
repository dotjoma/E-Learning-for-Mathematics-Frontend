import { useState } from "react";
import { X, Calendar, Clock, Users, Video, Bell, Check } from "lucide-react";
import { motion } from "motion/react";

interface ScheduleMeetingModalProps {
  open: boolean;
  onClose: () => void;
  onSchedule: (meeting: any) => void;
}

type ParticipantType = "parent" | "student" | "both";

export function ScheduleMeetingModal({ open, onClose, onSchedule }: ScheduleMeetingModalProps) {
  const [step, setStep] = useState<"form" | "connecting" | "success">("form");
  const [formData, setFormData] = useState({
    title: "",
    date: "",
    time: "",
    duration: "30",
    participantType: "" as ParticipantType | "",
    participants: [] as string[],
    description: "",
    sendReminder: true,
  });

  // Mock available participants
  const availableParticipants = {
    parent: [
      { id: "p1", name: "Maria Santos (Ana's Parent)", email: "maria.santos@email.com" },
      { id: "p2", name: "Juan Reyes (Pedro's Parent)", email: "juan.reyes@email.com" },
      { id: "p3", name: "Lisa Cruz (Carlos' Parent)", email: "lisa.cruz@email.com" },
    ],
    student: [
      { id: "s1", name: "Ana Garcia (Grade 4)", email: "ana.garcia@student.com" },
      { id: "s2", name: "Pedro Reyes (Grade 5)", email: "pedro.reyes@student.com" },
      { id: "s3", name: "Carlos Mendoza (Grade 6)", email: "carlos.mendoza@student.com" },
    ],
  };

  const handleSchedule = async () => {
    setStep("connecting");
    
    // Simulate Google Calendar/Meet integration
    setTimeout(() => {
      setStep("success");
      
      // Simulate notification sending
      setTimeout(() => {
        onSchedule({
          ...formData,
          meetLink: "https://meet.google.com/abc-defg-hij",
          calendarEventId: "event_" + Math.random().toString(36).substr(2, 9),
          createdAt: new Date().toISOString(),
        });
      }, 1500);
    }, 2000);
  };

  const handleParticipantToggle = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      participants: prev.participants.includes(id)
        ? prev.participants.filter((p) => p !== id)
        : [...prev.participants, id],
    }));
  };

  const getParticipantsList = () => {
    if (!formData.participantType) return [];
    if (formData.participantType === "both") {
      return [...availableParticipants.parent, ...availableParticipants.student];
    }
    return availableParticipants[formData.participantType];
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={step === "form" ? onClose : undefined} />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-teal-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Schedule Meeting</h2>
                <p className="text-sm opacity-90">Google Calendar & Meet Integration</p>
              </div>
            </div>
            {step === "form" && (
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {step === "form" && (
            <div className="space-y-6">
              {/* Meeting Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Parent-Teacher Conference"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Time *
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (min)
                  </label>
                  <select
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">1 hour</option>
                  </select>
                </div>
              </div>

              {/* Participant Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting With *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, participantType: "parent", participants: [] })}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      formData.participantType === "parent"
                        ? "border-green-500 bg-green-50"
                        : "border-gray-300 hover:border-green-300"
                    }`}
                  >
                    <Users className="w-6 h-6 mx-auto mb-2" />
                    <p className="text-sm font-medium">Parents</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, participantType: "student", participants: [] })}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      formData.participantType === "student"
                        ? "border-green-500 bg-green-50"
                        : "border-gray-300 hover:border-green-300"
                    }`}
                  >
                    <Users className="w-6 h-6 mx-auto mb-2" />
                    <p className="text-sm font-medium">Students</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, participantType: "both", participants: [] })}
                    className={`p-4 border-2 rounded-lg transition-all ${
                      formData.participantType === "both"
                        ? "border-green-500 bg-green-50"
                        : "border-gray-300 hover:border-green-300"
                    }`}
                  >
                    <Users className="w-6 h-6 mx-auto mb-2" />
                    <p className="text-sm font-medium">Both</p>
                  </button>
                </div>
              </div>

              {/* Participants Selection */}
              {formData.participantType && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Participants *
                  </label>
                  <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-3">
                    {getParticipantsList().map((participant) => (
                      <label
                        key={participant.id}
                        className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={formData.participants.includes(participant.id)}
                          onChange={() => handleParticipantToggle(participant.id)}
                          className="w-4 h-4 text-green-600"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{participant.name}</p>
                          <p className="text-xs text-gray-600">{participant.email}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Add agenda or notes for this meeting..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* Send Reminder */}
              <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <input
                  type="checkbox"
                  id="reminder"
                  checked={formData.sendReminder}
                  onChange={(e) => setFormData({ ...formData, sendReminder: e.target.checked })}
                  className="w-4 h-4 text-green-600"
                />
                <label htmlFor="reminder" className="flex items-center gap-2 flex-1 cursor-pointer">
                  <Bell className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-sm">Send automatic notifications</p>
                    <p className="text-xs text-gray-600">
                      Participants will receive email and app notifications
                    </p>
                  </div>
                </label>
              </div>

              {/* Google Integration Info */}
              <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                <Video className="w-5 h-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-sm text-green-900">Google Meet Link</p>
                  <p className="text-xs text-green-700 mt-1">
                    A Google Meet link will be automatically generated and added to the calendar invite
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === "connecting" && (
            <div className="py-12 text-center">
              <div className="w-20 h-20 mx-auto mb-6 relative">
                <div className="absolute inset-0 border-4 border-green-200 rounded-full" />
                <div className="absolute inset-0 border-4 border-green-600 rounded-full border-t-transparent animate-spin" />
              </div>
              <h3 className="text-xl font-bold mb-2">Connecting to Google Calendar</h3>
              <p className="text-gray-600 mb-4">Creating your meeting and sending invitations...</p>
              <div className="space-y-2 max-w-md mx-auto text-sm text-left">
                <div className="flex items-center gap-2 text-green-600">
                  <Check className="w-4 h-4" />
                  <span>Creating Google Calendar event</span>
                </div>
                <div className="flex items-center gap-2 text-green-600">
                  <Check className="w-4 h-4" />
                  <span>Generating Google Meet link</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                  <span>Sending notifications...</span>
                </div>
              </div>
            </div>
          )}

          {step === "success" && (
            <div className="py-12 text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Meeting Scheduled!</h3>
              <p className="text-gray-600 mb-6">
                Your meeting has been successfully created and added to Google Calendar.
              </p>
              
              <div className="bg-gray-50 rounded-xl p-6 text-left max-w-md mx-auto mb-6">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Meeting Title</p>
                    <p className="font-medium">{formData.title}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Date & Time</p>
                      <p className="font-medium">
                        {formData.date} at {formData.time}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Duration</p>
                      <p className="font-medium">{formData.duration} minutes</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Google Meet Link</p>
                    <p className="text-sm text-blue-600 font-mono">meet.google.com/abc-defg-hij</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Participants</p>
                    <p className="font-medium">{formData.participants.length} invited</p>
                  </div>
                </div>
              </div>

              {formData.sendReminder && (
                <div className="flex items-center justify-center gap-2 text-sm text-green-600 mb-6">
                  <Bell className="w-4 h-4" />
                  <span>Notifications sent to all participants</span>
                </div>
              )}

              <button
                onClick={onClose}
                className="px-8 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:shadow-lg transition-shadow"
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === "form" && (
          <div className="border-t border-gray-200 p-6 bg-gray-50">
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSchedule}
                disabled={
                  !formData.title ||
                  !formData.date ||
                  !formData.time ||
                  !formData.participantType ||
                  formData.participants.length === 0
                }
                className="px-6 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:shadow-lg transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Schedule Meeting
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
