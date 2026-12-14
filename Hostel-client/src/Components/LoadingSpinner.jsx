import React from "react";

const LoadingSpinner = ({ text = "Please wait..." }) => {
  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-slate-800 border border-slate-700 rounded-xl px-6 py-5 flex flex-col items-center gap-3 shadow-2xl">
        <div className="h-10 w-10 border-4 border-slate-600 border-t-indigo-500 rounded-full animate-spin" />

        <p className="text-white text-sm">{text}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;