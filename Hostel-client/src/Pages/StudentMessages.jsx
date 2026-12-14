import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, MessageCircle, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import ConversationPanel from "../Components/Messages/ConversationPanel";
import MessageReply from "../Components/Messages/MessageReply";

const StudentMessages = () => {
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
    document.title = "Student Messages | Hostel Management";

    return () => {
      document.title = "Hostel Management";
    };
  }, []);

  // =====================================================
  // CHECK STUDENT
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

      if (role !== "student") {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Failed to check student:", error);
      navigate("/login");
    }
  }, [navigate]);

  // =====================================================
  // LOAD LATEST CONVERSATION
  // =====================================================

  const loadConversation = async () => {
    try {
      setLoading(true);

      // =================================================
      // FIRST: GET RECEIVED MESSAGES
      // =================================================

      const { data } = await API.get("/messages/received");

      const receivedMessages = Array.isArray(data) ? data : [];

      // =================================================
      // IF THERE ARE NO RECEIVED MESSAGES
      // FIND AN ADMIN FROM CONTACTS
      // =================================================

      if (receivedMessages.length === 0) {
        try {
          const { data: contactsData } = await API.get("/messages/contacts");

          const contacts = Array.isArray(contactsData) ? contactsData : [];

          const admin = contacts.find(
            (contact) =>
              contact?.role?.toString().trim().toLowerCase() === "admin",
          );

          if (admin?._id) {
            setSelectedUser(admin);
            setConversation([]);
          } else {
            setSelectedUser(null);
            setConversation([]);
          }
        } catch (contactError) {
          console.error("Failed to load admin contact:", contactError);

          setSelectedUser(null);
          setConversation([]);
        }

        return;
      }

      // =================================================
      // LATEST RECEIVED MESSAGE
      // =================================================

      const latestMessage = receivedMessages[0];

      const sender = latestMessage?.sender;

      if (!sender?._id) {
        // If sender information is missing,
        // try to find Admin as a fallback.

        try {
          const { data: contactsData } = await API.get("/messages/contacts");

          const contacts = Array.isArray(contactsData) ? contactsData : [];

          const admin = contacts.find(
            (contact) =>
              contact?.role?.toString().trim().toLowerCase() === "admin",
          );

          if (admin?._id) {
            setSelectedUser(admin);
          } else {
            setSelectedUser(null);
          }
        } catch (contactError) {
          console.error("Failed to load admin fallback:", contactError);

          setSelectedUser(null);
        }

        setConversation([]);

        return;
      }

      // =================================================
      // SELECT SENDER
      // =================================================

      setSelectedUser(sender);

      // =================================================
      // LOAD COMPLETE CONVERSATION
      // =================================================

      const { data: conversationData } = await API.get(
        `/messages/conversation/${sender._id}`,
      );

      setConversation(Array.isArray(conversationData) ? conversationData : []);

      // =================================================
      // MARK LATEST MESSAGE AS READ
      // =================================================

      if (!latestMessage.isRead) {
        try {
          await API.put(`/messages/${latestMessage._id}/read`);
        } catch (readError) {
          console.error("Failed to mark message as read:", readError);
        }
      }
    } catch (error) {
      console.error("Failed to load student conversation:", error);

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
  //
  // ConversationPanel does NOT perform its own scroll.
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

    if (!trimmedReply) {
      return;
    }

    // =================================================
    // MAKE SURE AN ADMIN IS SELECTED
    // =================================================

    if (!selectedUser?._id) {
      alert(
        "Unable to find the hostel administrator. Please refresh the page and try again.",
      );
      return;
    }

    // =================================================
    // SEND MESSAGE
    // =================================================

    try {
      setSending(true);

      const { data } = await API.post("/messages/send", {
        recipientId: selectedUser._id,
        subject: "Message from Student",
        message: trimmedReply,
        type: "normal",
      });

      const sentMessage = data?.data;

      // =================================================
      // ADD SENT MESSAGE TO CONVERSATION
      // =================================================

      if (sentMessage) {
        setConversation((previous) => [...previous, sentMessage]);
      } else {
        // If backend doesn't return populated message,
        // reload the conversation.

        const { data: updatedConversation } = await API.get(
          `/messages/conversation/${selectedUser._id}`,
        );

        setConversation(
          Array.isArray(updatedConversation) ? updatedConversation : [],
        );
      }

      // =================================================
      // CLEAR INPUT
      // =================================================

      setReply("");

      // =================================================
      // RETURN TO INPUT AFTER SENDING
      // =================================================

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
      console.error("Send student message error:", error);

      alert(error.response?.data?.message || "Failed to send message.");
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
      {/* =================================================
          HEADER
      ================================================== */}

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
                  Student Messages
                </h1>
              </div>

              <p className="text-sm text-slate-400 mt-1">
                Conversation with hostel administration
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* =================================================
          CONVERSATION + INPUT
      ================================================== */}

      <main className="max-w-5xl mx-auto p-4 md:p-6">
        {selectedUser ? (
          <div>
            {/* =================================================
                CONVERSATION
            ================================================== */}

            <ConversationPanel
              selectedUser={selectedUser}
              conversation={conversation}
              currentUserRole="student"
              onMessageDeleted={(messageId) => {
                setConversation((previous) =>
                  previous.filter((message) => message._id !== messageId),
                );
              }}
            />

            {/* =================================================
                MESSAGE INPUT
            ================================================== */}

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
            <div className="text-center mb-5">
              <MessageCircle
                size={40}
                className="mx-auto mb-3 text-indigo-400"
              />

              <h2 className="text-lg font-semibold text-slate-200">
                Message Hostel Administration
              </h2>

              <p className="text-sm text-slate-400 mt-1">
                The hostel administrator is currently unavailable.
              </p>
            </div>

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

export default StudentMessages;
