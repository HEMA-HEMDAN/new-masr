import React from "react";

const ErrorState = ({ message = "Something went wrong", onRetry }) => (
  <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center">
    <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm sm:text-base">
      {message}
    </p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors text-sm sm:text-base"
      >
        Try Again
      </button>
    )}
  </div>
);

export default ErrorState;
