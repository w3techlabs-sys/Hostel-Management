import React, { useEffect, useRef } from "react";
import { Send } from "lucide-react";

const MessageReply = ({ reply, setReply, sending, onSubmit }) => {
  const textareaRef = useRef(null);

  // =====================================================
  // AUTO RESIZE TEXTAREA
  // ChatGPT-style behavior
  // =====================================================

  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) {
      return;
    }

    // Reset height first so the textarea can shrink
    // when text is deleted.
    textarea.style.height = "auto";

    const maxHeight = 160;

    // Calculate the required height.
    const requiredHeight = textarea.scrollHeight;

    // Grow textarea up to maximum height.
    textarea.style.height = `${Math.min(requiredHeight, maxHeight)}px`;

    // Show internal scrollbar only when maximum height is reached.
    textarea.style.overflowY = requiredHeight > maxHeight ? "auto" : "hidden";
  }, [reply]);

  // =====================================================
  // HANDLE KEYBOARD
  //
  // Enter       -> Send
  // Shift+Enter -> New line
  // =====================================================

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      if (!sending && reply.trim()) {
        onSubmit(event);
      }

      return;
    }

    // Shift + Enter:
    // Allow the browser to create a new line normally.
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <form onSubmit={onSubmit} className="p-4">
      <div className="flex items-end gap-3">
        {/* =================================================
            MESSAGE INPUT
        ================================================== */}

        <textarea
          ref={textareaRef}
          value={reply}
          onChange={(event) => {
            setReply(event.target.value);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          rows={1}
          disabled={sending}
          className="
            message-textarea
            flex-1
            min-h-[48px]
            max-h-[160px]
            resize-none
            rounded-xl
            bg-slate-700
            border
            border-slate-600
            text-white
            placeholder-slate-400
            px-4
            py-3
            outline-none
            leading-6
            focus:border-indigo-500
            focus:ring-1
            focus:ring-indigo-500
            disabled:opacity-60
          "
        />

        {/* =================================================
            SEND BUTTON
        ================================================== */}

        <button
          type="submit"
          disabled={sending || !reply.trim()}
          className="
            flex-shrink-0
            flex
            items-center
            justify-center
            gap-2
            rounded-xl
            bg-indigo-600
            hover:bg-indigo-500
            disabled:bg-slate-600
            disabled:cursor-not-allowed
            px-5
            py-3
            text-white
            font-medium
            transition
          "
        >
          <Send size={17} />

          <span>{sending ? "Sending..." : "Send"}</span>
        </button>
      </div>
    </form>
  );
};

export default MessageReply;
