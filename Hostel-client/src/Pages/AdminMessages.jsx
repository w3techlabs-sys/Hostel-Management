import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Send,
  User,
  RefreshCw,
  MoreVertical,
  Trash2,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../api/axios";

const AdminMessages = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [messages, setMessages] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(false);

  // ID of the message whose three-dot menu is open
  const [openMenuId, setOpenMenuId] = useState(null);

  // =====================================================
  // PAGE TITLE
  // =====================================================

  useEffect(() => {
    document.title = "Admin Messages | Hostel Management";

    return () => {
      document.title = "Hostel Management";
    };
  }, []);

  // =====================================================
  // CHECK ADMIN
  // =====================================================

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        navigate("/login");
        return;
      }

      const currentUser = JSON.parse(storedUser);

      const role = currentUser?.role?.toString().trim().toLowerCase();

      if (role !== "admin") {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Failed to read stored user:", error);
      navigate("/login");
    }
  }, [navigate]);

  // =====================================================
  // FETCH RECEIVED MESSAGES
  // =====================================================

  const fetchMessages = async () => {
    try {
      setLoading(true);

      const { data } = await API.get("/messages/received");

      setMessages(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch admin messages:", error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  // =====================================================
  // OPEN CONVERSATION
  // =====================================================

  const openConversation = async (message) => {
    const senderId =
      typeof message?.sender === "object"
        ? message.sender?._id
        : message?.sender;

    if (!senderId) {
      console.error("Cannot open conversation: sender ID missing.");
      return;
    }

    try {
      setConversationLoading(true);
      setOpenMenuId(null);

      let senderUser =
        typeof message.sender === "object" ? message.sender : null;

      if (!senderUser) {
        const existingMessage = messages.find(
          (item) => item._id === message._id,
        );

        senderUser =
          typeof existingMessage?.sender === "object"
            ? existingMessage.sender
            : null;
      }

      if (!senderUser?._id) {
        console.error("Sender information is missing.");
        return;
      }

      setSelectedUser(senderUser);

      setConversation([]);

      const { data } = await API.get(`/messages/conversation/${senderId}`);

      const selectedConversation = Array.isArray(data)
        ? data.filter((item) => {
            const sender =
              typeof item.sender === "object" ? item.sender?._id : item.sender;

            const recipient =
              typeof item.recipient === "object"
                ? item.recipient?._id
                : item.recipient;

            return sender === senderId || recipient === senderId;
          })
        : [];

      setConversation(selectedConversation);

      // =================================================
      // MARK CLICKED MESSAGE AS READ
      // =================================================

      if (!message.isRead) {
        try {
          await API.put(`/messages/${message._id}/read`);

          setMessages((previousMessages) =>
            previousMessages.map((item) =>
              item._id === message._id
                ? {
                    ...item,
                    isRead: true,
                  }
                : item,
            ),
          );
        } catch (readError) {
          console.error("Failed to mark message as read:", readError);
        }
      }
    } catch (error) {
      console.error("Failed to open conversation:", error);

      setConversation([]);
    } finally {
      setConversationLoading(false);
    }
  };

  // =====================================================
  // OPEN USER FROM NOTIFICATION
  // =====================================================

  useEffect(() => {
    const userId = searchParams.get("userId");

    if (!userId || messages.length === 0) {
      return;
    }

    const messageFromUser = messages.find((message) => {
      const senderId =
        typeof message.sender === "object"
          ? message.sender?._id
          : message.sender;

      return senderId === userId;
    });

    if (messageFromUser) {
      openConversation(messageFromUser);
    }
  }, [messages, searchParams]);

  // =====================================================
  // DELETE ADMIN MESSAGE
  // =====================================================

  const handleDeleteMessage = async (messageId) => {
    if (!messageId) {
      return;
    }

    if (!window.confirm("Are you sure you want to delete this message?")) {
      return;
    }

    try {
      await API.delete(`/messages/${messageId}`);

      // Remove deleted message from current conversation
      setConversation((previousConversation) =>
        previousConversation.filter((message) => message._id !== messageId),
      );

      // Remove deleted message from received-message list
      setMessages((previousMessages) =>
        previousMessages.filter((message) => message._id !== messageId),
      );

      setOpenMenuId(null);

    } catch (error) {
      console.error("Delete admin message error:", error);

      alert(error.response?.data?.message || "Failed to delete message.");
    }
  };

  // =====================================================
  // SEND REPLY
  // =====================================================

  const sendReply = async (e) => {
    e.preventDefault();

    const messageText = reply.trim();

    if (!messageText) {
      return;
    }

    if (!selectedUser?._id) {
      alert("Please select a user first.");
      return;
    }

    const recipientId = selectedUser._id;

    try {
      setSending(true);

      const { data } = await API.post("/messages/send", {
        recipientId,
        subject: "",
        message: messageText,
        type: "normal",
      });

      const sentMessage = data?.data;

      if (sentMessage) {
        setConversation((previousConversation) => [
          ...previousConversation,
          sentMessage,
        ]);
      } else {
        const { data: updatedConversation } = await API.get(
          `/messages/conversation/${selectedUser._id}`,
        );

        setConversation(
          Array.isArray(updatedConversation) ? updatedConversation : [],
        );
      }

      setReply("");
    } catch (error) {
      console.error("Send admin reply error:", error);

      alert(error.response?.data?.message || "Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) {
      return "";
    }

    try {
      return new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return "";
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* =================================================
          HEADER
      ================================================== */}

      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex items-center justify-center w-10 h-10 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
              title="Back to dashboard"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-xl md:text-2xl font-bold">Admin Messages</h1>

              <p className="text-sm text-slate-400">
                View and reply to student and staff messages.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* =================================================
          MAIN
      ================================================== */}

      <main className="max-w-7xl mx-auto p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* =================================================
              MESSAGE LIST
          ================================================== */}

          <section className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-700">
              <h2 className="font-semibold">Received Messages</h2>

              <p className="text-xs text-slate-400 mt-1">
                {messages.length} message
                {messages.length === 1 ? "" : "s"}
              </p>
            </div>

            <div className="max-h-[650px] overflow-y-auto">
              {loading ? (
                <div className="p-6 text-center text-slate-400">
                  Loading messages...
                </div>
              ) : messages.length === 0 ? (
                <div className="p-8 text-center">
                  <User size={34} className="mx-auto text-slate-600 mb-3" />

                  <p className="text-slate-300 font-medium">No messages</p>

                  <p className="text-sm text-slate-500 mt-1">
                    Student and staff messages will appear here.
                  </p>
                </div>
              ) : (
                messages.map((message) => {
                  const sender =
                    typeof message.sender === "object" ? message.sender : null;

                  const senderId = sender?._id;

                  return (
                    <button
                      type="button"
                      key={message._id}
                      onClick={() => openConversation(message)}
                      className={`w-full text-left p-4 border-b border-slate-700 hover:bg-slate-700 transition ${
                        selectedUser?._id === senderId ? "bg-slate-700" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* USER ICON */}

                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
                          <User size={18} />
                        </div>

                        {/* MESSAGE DETAILS */}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold text-white truncate">
                              {sender?.name || "User"}
                            </p>

                            {!message.isRead && (
                              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 flex-shrink-0" />
                            )}
                          </div>

                          <p className="text-xs text-slate-500">
                            {sender?.role || ""}
                          </p>

                          <p className="text-sm text-indigo-400 mt-1 truncate">
                            {message.subject || "New message"}
                          </p>

                          <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                            {message.message}
                          </p>

                          <p className="text-xs text-slate-500 mt-2">
                            {formatDate(message.createdAt)}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* =================================================
              CONVERSATION
          ================================================== */}

          <section className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden flex flex-col min-h-[650px]">
            {!selectedUser ? (
              <div className="flex-1 flex items-center justify-center p-8 text-center">
                <div>
                  <User size={45} className="mx-auto text-slate-600 mb-4" />

                  <h2 className="text-lg font-semibold text-slate-300">
                    Select a message
                  </h2>

                  <p className="text-sm text-slate-500 mt-2">
                    Select a student or staff message to view the conversation.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* =================================================
                    CONVERSATION HEADER
                ================================================== */}

                <div className="px-5 py-4 border-b border-slate-700">
                  <h2 className="font-semibold text-white">
                    {selectedUser.name}
                  </h2>

                  <p className="text-sm text-slate-400">{selectedUser.email}</p>

                  <p className="text-xs text-indigo-400 mt-1 capitalize">
                    {selectedUser.role}
                  </p>
                </div>

                {/* =================================================
                    CONVERSATION
                ================================================== */}

                <div className="flex-1 p-5 space-y-4 overflow-y-auto">
                  {conversationLoading ? (
                    <div className="flex items-center justify-center h-full text-slate-400">
                      <RefreshCw size={22} className="animate-spin mr-2" />
                      Loading conversation...
                    </div>
                  ) : conversation.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-center">
                      <div>
                        <User
                          size={35}
                          className="mx-auto text-slate-600 mb-3"
                        />

                        <p className="text-slate-400">No conversation yet.</p>
                      </div>
                    </div>
                  ) : (
                    conversation.map((item) => {
                      const isAdminMessage =
                        item.sender?.role?.toString().toLowerCase() === "admin";

                      return (
                        <div
                          key={item._id}
                          className={`flex ${
                            isAdminMessage ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`relative max-w-[80%] rounded-2xl px-4 py-3 ${
                              isAdminMessage ? "bg-indigo-600" : "bg-slate-700"
                            }`}
                          >
                            {/* =================================================
                                THREE DOT MENU
                                ONLY ADMIN'S OWN MESSAGES
                            ================================================== */}

                            {isAdminMessage && (
                              <div className="absolute top-2 right-2">
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();

                                    setOpenMenuId((previousId) =>
                                      previousId === item._id ? null : item._id,
                                    );
                                  }}
                                  className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition"
                                  title="Message options"
                                >
                                  <MoreVertical size={18} />
                                </button>

                                {openMenuId === item._id && (
                                  <div className="absolute right-0 top-8 z-50 w-36 bg-slate-800 border border-slate-600 rounded-lg shadow-xl overflow-hidden">
                                    <button
                                      type="button"
                                      onClick={(event) => {
                                        event.stopPropagation();

                                        handleDeleteMessage(item._id);
                                      }}
                                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-400 hover:bg-slate-700 transition"
                                    >
                                      <Trash2 size={16} />

                                      <span>Delete</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            <p
                              className={`text-sm text-white whitespace-pre-wrap break-words ${
                                isAdminMessage ? "pr-6" : ""
                              }`}
                            >
                              {item.message}
                            </p>

                            <p className="text-[11px] text-slate-300 mt-2">
                              {formatDate(item.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* =================================================
                    REPLY
                ================================================== */}

                <form
                  onSubmit={sendReply}
                  className="p-4 border-t border-slate-700"
                >
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder={`Reply to ${selectedUser.name}...`}
                      maxLength={2000}
                      disabled={conversationLoading}
                      className="flex-1 bg-slate-700 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                    />

                    <button
                      type="submit"
                      disabled={
                        sending ||
                        conversationLoading ||
                        !reply.trim() ||
                        !selectedUser?._id
                      }
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed px-5 py-3 rounded-xl font-medium transition"
                    >
                      {sending ? (
                        <>
                          <RefreshCw size={18} className="animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send size={18} />
                          Send
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default AdminMessages;
