import { useState } from "react";
import { motion } from "motion/react";
import { MessageSquare, Send, Smile, Image as ImageIcon, User } from "lucide-react";

export function StudentMessagesPage() {
  const [messageText, setMessageText] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);

  // Common emojis
  const emojis = ["😊", "👍", "❤️", "😂", "🎉", "👏", "🔥", "✨", "💯", "📚", "✅", "⭐", "💪", "🙌", "👌", "🤔"];

  // Mock messages - student can only message their teacher
  const teacherInfo = {
    name: "Ms. Rodriguez",
    subject: "Mathematics",
    avatar: "MR",
  };

  const messages = [
    {
      id: 1,
      sender: "Ms. Rodriguez",
      text: "Good morning! How are you doing with the fractions lesson?",
      timestamp: "9:00 AM",
      isSender: false,
    },
    {
      id: 2,
      sender: "You",
      text: "Good morning, teacher! I'm finding it a bit challenging, especially the word problems.",
      timestamp: "9:15 AM",
      isSender: true,
    },
    {
      id: 3,
      sender: "Ms. Rodriguez",
      text: "That's perfectly normal! Word problems can be tricky. Let me share some practice exercises that might help. Would you like me to schedule a quick help session?",
      timestamp: "9:20 AM",
      isSender: false,
    },
    {
      id: 4,
      sender: "You",
      text: "Yes please, that would be very helpful! Thank you! 😊",
      timestamp: "9:25 AM",
      isSender: true,
    },
    {
      id: 5,
      sender: "Ms. Rodriguez",
      text: "Great! I'll schedule a session for tomorrow after class. In the meantime, try reviewing lesson 8 again. You're doing well, keep it up! 👍",
      timestamp: "9:30 AM",
      isSender: false,
    },
  ];

  const handleSendMessage = () => {
    if (messageText.trim()) {
      console.log("Sending message to teacher:", messageText);
      setMessageText("");
      setShowEmojiPicker(false);
      // Simulate message sent
      alert("Message sent to your teacher!");
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setMessageText((prev) => prev + emoji);
  };

  const handleImageAttach = () => {
    setShowImageUpload(true);
    setTimeout(() => {
      alert("Image upload functionality (mock)");
      setShowImageUpload(false);
    }, 500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-[calc(100vh-350px)]"
    >
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden h-full flex flex-col">
        {/* Chat Header */}
        <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white font-bold">
              {teacherInfo.avatar}
            </div>
            <div>
              <h4 className="font-bold">{teacherInfo.name}</h4>
              <p className="text-sm opacity-90">{teacherInfo.subject} Teacher</p>
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <div className="p-3 bg-blue-50 border-b border-blue-200">
          <p className="text-sm text-blue-800 text-center">
            💡 You can only send messages to your teacher. Use this space to ask questions or request help!
          </p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.isSender ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-md ${
                  msg.isSender
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-900 shadow-sm"
                } rounded-2xl px-4 py-2`}
              >
                {!msg.isSender && (
                  <p className="text-xs font-medium mb-1 opacity-70">{msg.sender}</p>
                )}
                <p className="text-sm">{msg.text}</p>
                <p
                  className={`text-xs mt-1 ${
                    msg.isSender ? "text-blue-100" : "text-gray-500"
                  }`}
                >
                  {msg.timestamp}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Message Input */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="flex items-end gap-2">
            <button
              onClick={handleImageAttach}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Attach Image"
            >
              <ImageIcon className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex-1 relative">
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Type your message to your teacher..."
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
              />
              <button
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="absolute right-2 bottom-2 p-1 hover:bg-gray-100 rounded"
              >
                <Smile className="w-5 h-5 text-gray-600" />
              </button>

              {/* Emoji Picker */}
              {showEmojiPicker && (
                <div className="absolute bottom-full right-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-10">
                  <div className="grid grid-cols-8 gap-1">
                    {emojis.map((emoji, index) => (
                      <button
                        key={index}
                        onClick={() => handleEmojiClick(emoji)}
                        className="text-xl hover:bg-gray-100 rounded p-1 transition-colors"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!messageText.trim()}
              className={`p-3 rounded-lg transition-colors ${
                messageText.trim()
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </div>
    </motion.div>
  );
}
