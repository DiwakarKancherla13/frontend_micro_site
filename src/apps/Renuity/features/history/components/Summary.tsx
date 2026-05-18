"use client";

import * as React from "react";
import { CallSummaryResponse } from "../types";
import { Card } from "@/apps/Renuity/shadcn/components/ui/card";
import { Badge } from "@/apps/Renuity/shadcn/components/ui/badge";
import { cn } from "@/apps/Renuity/shadcn/lib/utils";

interface SummaryProps {
  summaryData: CallSummaryResponse;
  className?: string;
}

const Summary: React.FC<SummaryProps> = ({ summaryData, className }) => {
  const getOutcomeColor = (outcome: string) => {
    const normalizedOutcome = outcome.toLowerCase();
    if (
      normalizedOutcome.includes("booked") ||
      normalizedOutcome.includes("scheduled")
    ) {
      return "bg-green-100 text-green-800 border-green-200";
    }
    if (
      normalizedOutcome.includes("interested") ||
      normalizedOutcome.includes("follow")
    ) {
      return "bg-blue-100 text-blue-800 border-blue-200";
    }
    if (
      normalizedOutcome.includes("not interested") ||
      normalizedOutcome.includes("declined")
    ) {
      return "bg-red-100 text-red-800 border-red-200";
    }
    return "bg-gray-100 text-gray-800 border-gray-200";
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-6 h-full overflow-y-auto px-4 py-6 bg-muted/30",
        className
      )}
    >
      {/* Summary Section */}
      <Card className="p-6 shadow-none bg-gray-100 border-0">
        <h3 className="text-lg font-semibold mb-3">Summary</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {summaryData.summary || "No summary available."}
        </p>
      </Card>

      {/* Key Points Section */}
      {summaryData.key_points && summaryData.key_points.length > 0 && (
        <Card className="p-6 shadow-none border-0">
          <h3 className="text-lg font-semibold mb-3">Key Points</h3>
          <ul className="space-y-2">
            {summaryData.key_points.map((point, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-sm text-muted-foreground"
              >
                <span className="text-primary mt-1">•</span>
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Outcome Section */}
      <Card className="p-6 shadow-none border-0">
        <h3 className="text-lg font-semibold mb-3">Outcome</h3>
        <Badge
          variant="outline"
          className={cn(
            "text-sm font-medium px-3 py-1",
            getOutcomeColor(summaryData.outcome)
          )}
        >
          {summaryData.outcome?.toUpperCase()}
        </Badge>
      </Card>

      {/* Timestamp */}
      {summaryData.timestamp && (
        <div className="text-xs text-muted-foreground px-4">
          Generated: {new Date(summaryData.timestamp).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default Summary;
