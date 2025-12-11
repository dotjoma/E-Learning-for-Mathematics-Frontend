import { useState } from "react";
import { motion } from "motion/react";
import { MessageSquare, Send, Search, Plus, Paperclip, Smile, MoreVertical, Users, User, Image as ImageIcon, X } from "lucide-react";

export function MessagePage() {
  const [selectedConversation, setSelectedConversation] = useState<number | null>(1);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);

  // Common emojis
  const emojis = ["😊", "👍", "❤️", "😂", "🎉", "👏", "🔥", "✨", "💯", "📚", "✅", "⭐", "💪", "🙌", "👌", "🤔"];

  // Mock conversations
  const conversations = [
    {
      id: 1,
      name: "Maria Santos (Parent)",
      lastMessage: "Thank you for the update on Ana's progress!",
      timestamp: "10:30 AM",
      unread: 0,
      avatar: "MS",
      type: "parent",
    },
    {
      id: 2,
      name: "Grade 4A Class Group",
      lastMessage: "Don't forget about tomorrow's quiz!",
      timestamp: "Yesterday",
      unread: 3,
      avatar: "4A",
      type: "group",
    },
    {
      id: 3,
      name: "Juan Reyes (Parent)",
      lastMessage: "Could we schedule a meeting to discuss...",
      timestamp: "2 days ago",
      unread: 1,
      avatar: "JR",
      type: "parent",
    },
    {
      id: 4,
      name: "Sofia Cruz",
      lastMessage: "I need help with the fractions lesson",
      timestamp: "3 days ago",
      unread: 0,
      avatar: "SC",
      type: "student",
    },
  ];

  // All students for new message modal
  const allStudents = [
    { id: 101, name: "Pedro Reyes", class: "Grade 4A", hasConversation: false },
    { id: 102, name: "Elena Santos", class: "Grade 5B", hasConversation: false },
    { id: 103, name: "Carlos Mendoza", class: "Grade 6A", hasConversation: false },
    { id: 104, name: "Lisa Fernandez", class: "Grade 4A", hasConversation: false },
    { id: 4, name: "Sofia Cruz", class: "Grade 5B", hasConversation: true },
  ];

  // Mock messages for selected conversation
  const messages = selectedConversation === 1 ? [
    {
      id: 1,
      sender: "Maria Santos",
      text: "Good morning! I wanted to ask about Ana's recent quiz scores.",
      timestamp: "9:45 AM",
      isSender: false,
    },
    {
      id: 2,
      sender: "You",
      text: "Good morning! Ana is doing wonderfully. She scored 95% on the recent multiplication quiz. She shows great understanding of the concepts.",
      timestamp: "10:15 AM",
      isSender: true,
    },
    {
      id: 3,
      sender: "Maria Santos",
      text: "Thank you for the update on Ana's progress!",
      timestamp: "10:30 AM",
      isSender: false,
    },
  ] : selectedConversation === 2 ? [
    {
      id: 1,
      sender: "You",
      text: "Hello everyone! Tomorrow we'll have a quiz on multiplication tables. Please make sure to review lessons 8-10.",
      timestamp: "Yesterday, 3:00 PM",
      isSender: true,
    },
    {
      id: 2,
      sender: "You",
      text: "Don't forget about tomorrow's quiz!",
      timestamp: "Yesterday, 4:30 PM",
      isSender: true,
    },
    {
      id: 3,
      sender: "Student",
      text: "Will it be timed?",
      timestamp: "Yesterday, 5:00 PM",
      isSender: false,
    },
  ] : [];

  const filteredConversations = conversations.filter((conv) =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = () => {
    if (messageText.trim()) {
      console.log("Sending message:", messageText);
      setMessageText("");
      setShowEmojiPicker(false);
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setMessageText((prev) => prev + emoji);
  };

  const handleStartNewConversation = (studentId: number, studentName: string) => {
    console.log("Starting conversation with:", studentName);
    alert(`New conversation started with ${studentName}`);
    setShowNewMessageModal(false);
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
      className="h-[calc(100vh-250px)]"
    >
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden h-full flex">
        {/* Conversations List */}
        <div className="w-full md:w-80 border-r border-gray-200 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold">Messages</h3>
              <button
                onClick={() => setShowNewMessageModal(true)}
                className="p-2 hover:bg-gray-100 rounded-lg"
                title="New Message"
              >
                <Plus className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-9 pr-3 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setSelectedConversation(conv.id)}
                className={`p-4 border-b border-gray-100 cursor-pointer transition-colors ${
                  selectedConversation === conv.id
                    ? "bg-blue-50"
                    : "hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                    {conv.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-sm truncate">{conv.name}</h4>
                      <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                        {conv.timestamp}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600 truncate">{conv.lastMessage}</p>
                      {conv.unread > 0 && (
                        <span className="ml-2 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                          {conv.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filteredConversations.length === 0 && (
              <div className="text-center py-12 px-4">
                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">No conversations found</p>
              </div>
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 flex flex-col">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    {conversations.find((c) => c.id === selectedConversation)?.avatar}
                  </div>
                  <div>
                    <h4 className="font-medium">
                      {conversations.find((c) => c.id === selectedConversation)?.name}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {conversations.find((c) => c.id === selectedConversation)?.type === "group"
                        ? "22 members"
                        : "Active now"}
                    </p>
                  </div>
                </div>
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <MoreVertical className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.isSender ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-md ${
                        msg.isSender
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-900"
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
              <div className="p-4 border-t border-gray-200">
                <div className="flex items-end gap-2">
                  <button
                    onClick={handleImageAttach}
                    className="p-2 hover:bg-gray-100 rounded-lg"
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
                      placeholder="Type a message..."
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={1}
                    />
                    <button
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="absolute right-2 bottom-2 p-1 hover:bg-gray-100 rounded"
                    >
                      <Smile className="w-5 h-5 text-gray-600" />
                    </button>

                    {/* Emoji Picker */}
                    {showEmojiPicker && (
                      <div className="absolute bottom-full right-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg p-3">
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
                    className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h4 className="font-medium text-gray-900 mb-2">Select a conversation</h4>
                <p className="text-sm text-gray-600">
                  Choose a conversation from the left to start messaging
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New Message Modal */}
      {showNewMessageModal && (
        <NewMessageModal
          students={allStudents}
          onClose={() => setShowNewMessageModal(false)}
          onSelectStudent={handleStartNewConversation}
        />
      )}
    </motion.div>
  );
}

interface NewMessageModalProps {
  students: Array<{ id: number; name: string; class: string; hasConversation: boolean }>;
  onClose: () => void;
  onSelectStudent: (studentId: number, studentName: string) => void;
}

function NewMessageModal({ students, onClose, onSelectStudent }: NewMessageModalProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredStudents = students.filter(
    (student) =>
      !student.hasConversation &&
      student.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full"
      >
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">New Message</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Students
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto space-y-2">
            {filteredStudents.map((student) => (
              <button
                key={student.id}
                onClick={() => onSelectStudent(student.id, student.name)}
                className="w-full p-3 bg-gray-50 hover:bg-blue-50 rounded-lg transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    {student.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="font-medium">{student.name}</p>
                    <p className="text-sm text-gray-600">{student.class}</p>
                  </div>
                </div>
              </button>
            ))}

            {filteredStudents.length === 0 && (
              <div className="text-center py-8">
                <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">No students found</p>
                <p className="text-sm text-gray-500">
                  {searchQuery
                    ? "Try a different search term"
                    : "All students have existing conversations"}
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
