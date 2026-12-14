import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, MessageCircle, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import ConversationPanel from "../Components/Messages/ConversationPanel";
import MessageReply from "../Components/Messages/MessageReply";

const StaffMessages = () => {
  const navigate = useNavigate();

  const [selectedUser, setSelectedUser] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [reply, setReply] = useState("");

  const replySectionRef = useRef(null);

  // =====================================================
  // PAGE TITLE
  // =====================================================

  useEffect(() => {
    document.title = "Staff Messages | Hostel Management";

    return () => {
      document.title = "Hostel Management";
    };
  }, []);

  // =====================================================
  // CHECK STAFF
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

      if (role !== "staff") {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Failed to check staff:", error);
      navigate("/login");
    }
  }, [navigate]);

  // =====================================================
  // LOAD LATEST CONVERSATION
  // =====================================================

  const loadConversation = async () => {
    try {
      setLoading(true);

      const { data } = await API.get("/messages/received");

      const receivedMessages = Array.isArray(data) ? data : [];

      if (receivedMessages.length === 0) {
        setSelectedUser(null);
        setConversation([]);
        return;
      }

      // Latest received message
      const latestMessage = receivedMessages[0];

      const sender = latestMessage?.sender;

      if (!sender?._id) {
        setSelectedUser(null);
        setConversation([]);
        return;
      }

      setSelectedUser(sender);

      // Load complete conversation
      const { data: conversationData } = await API.get(
        `/messages/conversation/${sender._id}`,
      );

      setConversation(Array.isArray(conversationData) ? conversationData : []);

      // Mark latest message as read
      if (!latestMessage.isRead) {
        try {
          await API.put(`/messages/${latestMessage._id}/read`);
        } catch (readError) {
          console.error("Failed to mark message as read:", readError);
        }
      }
    } catch (error) {
      console.error("Failed to load staff conversation:", error);

      setSelectedUser(null);
      setConversation([]);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    loadConversation();
  }, []);

  // =====================================================
  // SCROLL PAGE TO INPUT
  // =====================================================

  useEffect(() => {
    if (!selectedUser || conversation.length === 0) {
      return;
    }

    const timer = setTimeout(() => {
      const inputSection = replySectionRef.current;

      if (!inputSection) {
        return;
      }

      const rect = inputSection.getBoundingClientRect();

      const absoluteTop = window.scrollY + rect.top;

      const targetPosition = absoluteTop - 24;

      window.scrollTo({
        top: Math.max(targetPosition, 0),
        behavior: "smooth",
      });
    }, 150);

    return () => {
      clearTimeout(timer);
    };
  }, [selectedUser, conversation.length]);

  // =====================================================
  // SEND REPLY
  // =====================================================

  const sendReply = async (event) => {
    event.preventDefault();

    const trimmedReply = reply.trim();

    if (!trimmedReply || !selectedUser?._id) {
      return;
    }

    try {
      setSending(true);

      const { data } = await API.post("/messages/send", {
        recipientId: selectedUser._id,
        subject: "Reply from Hostel Staff",
        message: trimmedReply,
        type: "normal",
      });

      const sentMessage = data?.data;

      if (sentMessage) {
        setConversation((previous) => [...previous, sentMessage]);
      } else {
        const { data: updatedConversation } = await API.get(
          `/messages/conversation/${selectedUser._id}`,
        );

        setConversation(
          Array.isArray(updatedConversation) ? updatedConversation : [],
        );
      }

      setReply("");

      // Return to input after sending
      setTimeout(() => {
        const inputSection = replySectionRef.current;

        if (!inputSection) {
          return;
        }

        const rect = inputSection.getBoundingClientRect();

        const absoluteTop = window.scrollY + rect.top;

        window.scrollTo({
          top: Math.max(absoluteTop - 24, 0),
          behavior: "smooth",
        });
      }, 50);
    } catch (error) {
      console.error("Send staff reply error:", error);

      alert(error.response?.data?.message || "Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <RefreshCw size={28} className="animate-spin text-indigo-400" />
      </div>
    );
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* HEADER */}

      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="
                flex
                items-center
                justify-center
                w-10
                h-10
                rounded-lg
                bg-slate-700
                hover:bg-slate-600
                transition
              "
              title="Back to dashboard"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <MessageCircle size={21} className="text-indigo-400" />

                <h1 className="text-xl md:text-2xl font-bold">
                  Staff Messages
                </h1>
              </div>

              <p className="text-sm text-slate-400 mt-1">
                Conversation with hostel administration
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* CONVERSATION + INPUT */}

      <main className="max-w-5xl mx-auto p-4 md:p-6">
        {selectedUser ? (
          <div>
            <ConversationPanel
              selectedUser={selectedUser}
              conversation={conversation}
              currentUserRole="staff"
              onMessageDeleted={(messageId) => {
                setConversation((previous) =>
                  previous.filter((message) => message._id !== messageId),
                );
              }}
            />

            {/* MESSAGE INPUT */}

            <div
              ref={replySectionRef}
              className="
                bg-slate-800
                border-x
                border-b
                border-slate-700
                rounded-b-2xl
              "
            >
              <MessageReply
                reply={reply}
                setReply={setReply}
                sending={sending}
                onSubmit={sendReply}
              />
            </div>
          </div>
        ) : (
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
            <MessageReply
              reply={reply}
              setReply={setReply}
              sending={sending}
              onSubmit={sendReply}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default StaffMessages;
