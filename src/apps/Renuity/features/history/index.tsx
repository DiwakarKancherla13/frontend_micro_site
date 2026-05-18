"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/apps/Renuity/shadcn/components/ui/table";
import { Button } from "@/apps/Renuity/shadcn/components/ui/button";
import TranscriptModal from "./components/TranscriptModal";
import { CallHistoryEntry } from "./types";
import { useCallHistory } from "./store/useHistory";

const History: React.FC = () => {
  const { data, isLoading } = useCallHistory();
  const [selectedEntry, setSelectedEntry] =
    React.useState<CallHistoryEntry | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const historyEntries = data?.entries || [];

  const handleViewTranscript = (entry: CallHistoryEntry) => {
    setSelectedEntry(entry);
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-[3px] border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">
            Loading call history...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Call History</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View all call records and transcripts
        </p>
      </div>

      <div className="flex-1 overflow-auto rounded-lg border border-border bg-card">
        <Table>
          <TableHeader className="sticky top-0 bg-white border-b">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>From Number</TableHead>
              <TableHead>To Number</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Turns</TableHead>
              <TableHead>Purpose</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {historyEntries.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-8 text-muted-foreground"
                >
                  No call history available
                </TableCell>
              </TableRow>
            ) : (
              historyEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">{entry.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {entry.timestamp}
                  </TableCell>
                  <TableCell className="text-sm">{entry.from_number}</TableCell>
                  <TableCell className="text-sm">{entry.to_number}</TableCell>
                  <TableCell className="text-sm">{entry.duration || "-"}</TableCell>
                  <TableCell className="text-sm">{entry.turns ?? 0}</TableCell>
                  <TableCell className="text-sm">
                    {entry.purpose || "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewTranscript(entry)}
                      disabled={entry.transcript.length === 0}
                    >
                      View Summary and Transcript
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {selectedEntry && (
        <TranscriptModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          messages={selectedEntry.transcript}
          callerName={selectedEntry.name}
          phoneNumber={selectedEntry.phoneNumber}
          callSid={selectedEntry.id}
        />
      )}
    </div>
  );
};

export default History;
