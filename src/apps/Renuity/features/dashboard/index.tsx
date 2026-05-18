"use client";

import * as React from "react";
import { motion } from "framer-motion";
import BookingInsights from "./components/BookingInsights";
import ConversationInsights from "./components/ConversationInsights";
import FollowUpSection from "./components/FollowUpSection";
import OverviewSection from "./components/OverviewSection";

const Dashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground p-6 overflow-auto">
      <motion.h1
        initial={{ x: -16, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="text-2xl font-semibold mb-6"
      >
        Customer Support & Feedback Dashboard
      </motion.h1>

      <div className="grid grid-cols-1 gap-6 ">
        <OverviewSection />
        <ConversationInsights />
        <BookingInsights />
        <FollowUpSection />
      </div>
    </div>
  );
};

export default Dashboard;
