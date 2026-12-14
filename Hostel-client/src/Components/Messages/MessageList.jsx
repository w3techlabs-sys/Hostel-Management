import React from "react";
import { User, RefreshCw } from "lucide-react";

const MessageList = ({
  messages,
  selectedUser,
  loading,
  onSelectMessage,
  emptyMessage,
}) => {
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

  return (
    <section className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
      {/* HEADER */}

      <div className="px-5 py-4 border-b border-slate-700">
        <h2 className="font-semibold text-white">Received Messages</h2>

        <p className="text-xs text-slate-400 mt-1">
          {messages.length} message
          {messages.length === 1 ? "" : "s"}
        </p>
      </div>

      {/* MESSAGE LIST */}

      <div className="max-h-[650px] overflow-y-auto">
        {loading ? (
          <div className="p-8 text-center">
            <RefreshCw
              size={25}
              className="animate-spin mx-auto text-indigo-400"
            />

            <p className="text-sm text-slate-400 mt-3">Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="p-8 text-center">
            <User size={34} className="mx-auto text-slate-600 mb-3" />

            <p className="text-slate-300 font-medium">No messages</p>

            <p className="text-sm text-slate-500 mt-1">{emptyMessage}</p>
          </div>
        ) : (
          messages.map((message) => (
            <button
              type="button"
              key={message._id}
              onClick={() => onSelectMessage(message)}
              className={`w-full text-left p-4 border-b border-slate-700 hover:bg-slate-700 transition ${
                selectedUser?._id === message.sender?._id ? "bg-slate-700" : ""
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
                      {message.sender?.name || "Unknown User"}
                    </p>

                    {!message.isRead && (
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 flex-shrink-0" />
                    )}
                  </div>

                  <p className="text-sm text-indigo-400 mt-1 truncate">
                    {message.subject || "Message"}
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
          ))
        )}
      </div>
    </section>
  );
};

export default MessageList;
