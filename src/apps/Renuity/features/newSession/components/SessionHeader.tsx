"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Phone } from "lucide-react";

interface SessionHeaderProps {
  phoneNumber: string;
  isCallActive: boolean;
}

const SessionHeader: React.FC<SessionHeaderProps> = ({
  phoneNumber,
  isCallActive,
}) => {
  if (!isCallActive) {
    return (
      <div className="border-b border-border bg-background px-6 py-4">
        <h1 className="text-2xl font-semibold text-foreground">New Session</h1>
      </div>
    );
  }

  return (
    <div className="border-b border-border bg-background px-6 py-4">
      <div className="flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-3"
        >
          <Phone className="w-5 h-5 text-primary" />
          <div>
            <p className="text-sm text-muted-foreground">Phone Number</p>
            <p className="text-lg font-semibold text-foreground">
              {phoneNumber}
            </p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex items-center gap-2"
        >
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-secondary"
            />
            <span className="text-sm font-medium text-secondary">
              Call in Progress
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SessionHeader;
