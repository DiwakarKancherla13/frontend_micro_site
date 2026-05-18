"use client";

import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/apps/Renuity/shadcn/components/ui/sheet";
import { Tabs, TabsList, TabsContent } from "@/apps/Renuity/shadcn/components/ui/tabs";
import TranscriptStatic from "@/apps/Renuity/components/TranscriptStatic";
import { TranscriptMessage } from "@/apps/Renuity/components/Transcript";
import Summary from "./Summary";
import { useCallSummary, useCallRecording } from "../store/useHistory";
import { Skeleton } from "@/apps/Renuity/shadcn/components/ui/skeleton";
import { Button } from "@/apps/Renuity/shadcn/components/ui/button";

interface TranscriptModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  messages: TranscriptMessage[];
  callerName?: string;
  phoneNumber?: string;
  callSid: string;
}

const TranscriptModal: React.FC<TranscriptModalProps> = ({
  open,
  onOpenChange,
  messages,
  callerName,
  phoneNumber,
  callSid,
}) => {
  const { data: summaryData, isLoading: isSummaryLoading } = useCallSummary(
    callSid,
    open
  );
  const RecordingContent: React.FC<{ callSid: string }> = ({ callSid }) => {
    const { data: recordingBlob, isLoading: isRecordingLoading, error: recordingError } =
      useCallRecording(callSid, open);
    const [objectUrl, setObjectUrl] = React.useState<string | null>(null);

    React.useEffect(() => {
      if (recordingBlob) {
        const url = URL.createObjectURL(recordingBlob);
        setObjectUrl(url);
        return () => {
          URL.revokeObjectURL(url);
        };
      }
      return undefined;
    }, [recordingBlob]);

    if (isRecordingLoading) {
      return (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <p>Loading recording...</p>
        </div>
      );
    }
    if (recordingError) {
      return (
        <div className="flex items-center justify-center h-full text-red-500">
          <p>Failed to load recording</p>
        </div>
      );
    }
    if (objectUrl) {
      return (
        <div className="flex flex-col items-center gap-4 p-6">
          <audio controls className="w-full">
            <source src={objectUrl} />
            Your browser does not support the audio element.
          </audio>
          <div className="w-full flex justify-end">
            <a href={objectUrl} download={`call-${callSid}.mp3`}>
              <Button variant="outline" size="sm">Download</Button>
            </a>
          </div>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p>No recording available</p>
      </div>
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl p-0">
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          <SheetTitle>Call Details</SheetTitle>
          <SheetDescription>
            {callerName && phoneNumber
              ? `${callerName} - ${phoneNumber}`
              : phoneNumber
                ? phoneNumber
                : "Call details"}
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-hidden h-[calc(100vh-80px)] px-6 pt-4">
          <Tabs  defaultValue="summary">
            <TabsList
              items={[
                { value: "summary", label: "Summary" },
                { value: "transcript", label: "Transcript" },
                { value: "recording", label: "Recording" },
              ]}
            />
            <TabsContent
              value="transcript"
              className="mt-4 h-[calc(100vh-160px)]"
            >
              <TranscriptStatic messages={messages} />
            </TabsContent>
            <TabsContent value="summary" className="mt-4 h-[calc(100vh-160px)]">
              {isSummaryLoading ? (
                <div className="flex flex-col gap-6 p-6">
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : summaryData?.summary ? (
                <Summary summaryData={summaryData.summary} />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <p>No summary available</p>
                </div>
              )}
            </TabsContent>
            <TabsContent value="recording" className="mt-4 h-[calc(100vh-160px)]">
              <RecordingContent callSid={callSid} />
            </TabsContent>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default TranscriptModal;
