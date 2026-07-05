import React from 'react';

/* Simple splash / loader.
   – Shows while you check auth state or load initial data.
   – Can be conditionally rendered from App.js or a higher‑order loader.
*/
const SplashScreen = () => {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-blue-50">
      <div className="flex flex-col items-center space-y-4">
        {/* Spinner */}
        <svg
          className="animate-spin h-10 w-10 text-blue-600"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          ></path>
        </svg>

        <p className="text-lg font-medium text-blue-700">Loading…</p>
      </div>
    </div>
  );
};

export default SplashScreen;
