import { useState } from "react";
import { HowItWorksModal } from "./HowItWorksModal";

export const ChatHeader = () => {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <header className="h-20 bg-green-500 text-white flex items-center justify-between px-6 shadow-lg">
        <div className="flex items-center gap-3">
          <img src="/bank-logo.svg" alt="Bank Logo" className="h-16 rounded-lg object-contain" />
          <h1 className="text-lg font-semibold">Virtual Banking Assistant</h1>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="text-sm font-semibold border border-white/60 hover:bg-white/15 transition-colors px-4 py-2 rounded-lg"
        >
          How it Works
        </button>
      </header>

      {showModal && <HowItWorksModal onClose={() => setShowModal(false)} />}
    </>
  );
};
