import React, { useEffect, useRef, useState } from "react";
import { MoreVertical, Trash2 } from "lucide-react";
import API from "../../api/axios";

const ConversationPanel = ({
  selectedUser,
  conversation,
  currentUserRole,
  onMessageDeleted,
}) => {
  const [openMenuId, setOpenMenuId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) {
      return "";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // =====================================================
  // CLOSE MESSAGE MENU WHEN CLICKING OUTSIDE
  // =====================================================

  useEffect(() => {
    const handleClickOutside = () => {
      setOpenMenuId(null);
    };

    if (openMenuId) {
      document.addEventListener("click", handleClickOutside);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [openMenuId]);

  // =====================================================
  // DELETE MESSAGE
  // =====================================================

  const handleDeleteMessage = async (messageId) => {
    if (!messageId) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this message?",
    );

    if (!confirmed) {
      setOpenMenuId(null);
      return;
    }

    try {
      setDeletingId(messageId);
      setOpenMenuId(null);

      await API.delete(`/messages/${messageId}`);

      // Immediately remove message from UI.
      if (onMessageDeleted) {
        onMessageDeleted(messageId);
      }
    } catch (error) {
      console.error("Failed to delete message:", error);

      alert(error.response?.data?.message || "Failed to delete message.");
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // NO USER SELECTED
  // =====================================================

  if (!selectedUser) {
    return null;
  }

  const safeConversation = Array.isArray(conversation) ? conversation : [];

  const normalizedCurrentUserRole = currentUserRole
    ?.toString()
    .trim()
    .toLowerCase();

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <section className="bg-slate-800 border border-slate-700 rounded-t-2xl overflow-hidden">
      {/* =================================================
          CONVERSATION HEADER
      ================================================== */}

      <div className="px-5 py-4 border-b border-slate-700">
        <h2 className="font-semibold text-white">
          {selectedUser.name || selectedUser.username || "User"}
        </h2>

        <p className="text-sm text-slate-400">{selectedUser.email || ""}</p>
      </div>

      {/* =================================================
          CONVERSATION
          NO INTERNAL SCROLLBAR
      ================================================== */}

      <div className="p-5 space-y-4">
        {safeConversation.length === 0 ? (
          <div className="py-10 flex items-center justify-center">
            <p className="text-slate-400">No conversation messages yet.</p>
          </div>
        ) : (
          safeConversation.map((item, index) => {
            const senderRole = item.sender?.role
              ?.toString()
              .trim()
              .toLowerCase();

            // =================================================
            // CHECK WHETHER MESSAGE BELONGS TO CURRENT USER
            // =================================================

            const isCurrentUserMessage =
              senderRole === normalizedCurrentUserRole;

            const messageId = item._id;

            const isDeleting = deletingId === messageId;

            return (
              <div
                key={messageId || `${item.createdAt}-${index}`}
                className={`flex ${
                  isCurrentUserMessage ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`relative group max-w-[80%] rounded-2xl px-4 py-3 ${
                    isCurrentUserMessage ? "bg-indigo-600" : "bg-slate-700"
                  }`}
                >
                  {/* =================================================
                      MESSAGE TEXT
                  ================================================== */}

                  <p
                    className={`text-sm text-white whitespace-pre-wrap break-words ${
                      isCurrentUserMessage ? "pr-7" : "pr-0"
                    }`}
                  >
                    {item.message || ""}
                  </p>

                  {/* =================================================
                      DATE
                  ================================================== */}

                  <p className="text-[11px] text-slate-300 mt-2">
                    {formatDate(item.createdAt)}
                  </p>

                  {/* =================================================
                      THREE DOTS
                      
                      IMPORTANT:
                      Show ONLY on the current user's messages.
                      
                      ADMIN PAGE:
                      Only admin messages get dots.
                      
                      STUDENT PAGE:
                      Only student messages get dots.
                  ================================================== */}

                  {messageId && isCurrentUserMessage && (
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={(event) => {
                        event.stopPropagation();

                        setOpenMenuId((previous) =>
                          previous === messageId ? null : messageId,
                        );
                      }}
                      className="
                        absolute
                        top-2
                        right-2
                        p-1
                        rounded-md
                        text-slate-300
                        hover:text-white
                        hover:bg-black/20
                        transition
                        disabled:opacity-50
                      "
                      title="Message options"
                      aria-label="Message options"
                    >
                      <MoreVertical size={16} />
                    </button>
                  )}

                  {/* =================================================
                      DELETE MENU

                      ONLY CURRENT USER'S MESSAGE
                  ================================================== */}

                  {openMenuId === messageId && isCurrentUserMessage && (
                    <div
                      className="
                          absolute
                          right-2
                          top-9
                          z-20
                          min-w-[130px]
                          bg-slate-900
                          border
                          border-slate-700
                          rounded-lg
                          shadow-xl
                          overflow-hidden
                        "
                      onClick={(event) => {
                        event.stopPropagation();
                      }}
                    >
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDeleteMessage(messageId)}
                        className="
                            w-full
                            flex
                            items-center
                            gap-2
                            px-3
                            py-2
                            text-sm
                            text-red-400
                            hover:bg-slate-800
                            hover:text-red-300
                            transition
                            disabled:opacity-50
                          "
                      >
                        <Trash2 size={15} />

                        <span>{isDeleting ? "Deleting..." : "Delete"}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

export default ConversationPanel;
