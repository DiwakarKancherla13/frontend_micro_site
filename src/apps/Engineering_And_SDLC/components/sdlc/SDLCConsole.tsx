import { Header } from "./Header";
import { ChangeInputPanel } from "./ChangeInputPanel";
import { AgentPipeline } from "./AgentPipeline";
import { DecisionPanel } from "./DecisionPanel";
import { ActivityLog } from "./ActivityLog";
import { useSDLC } from "@/apps/Engineering_And_SDLC/hooks/useSDLC";

export function SDLCConsole() {
  const { state, setInput, submitChange, reset } = useSDLC();
  return (
    <div className="flex h-full min-h-0 flex-col bg-background text-foreground">
      <Header onReset={reset} isProcessing={state.isProcessing} />
      <main className="flex-1 overflow-hidden bg-background p-4">
        <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-[0.95fr_1.05fr_1.15fr]">
          <div className="grid min-h-0 grid-rows-[minmax(210px,0.72fr)_minmax(0,1fr)] gap-4 overflow-hidden">
            <ChangeInputPanel input={state.input} onInputChange={setInput} onSubmit={submitChange} isProcessing={state.isProcessing} />
            <ActivityLog chatHistory={state.chatHistory} />
          </div>
          <div className="min-h-0 overflow-hidden">
            <AgentPipeline agents={state.agents} />
          </div>
          <div className="min-h-0 overflow-hidden">
            <DecisionPanel agents={state.agents} summary={state.summary} />
          </div>
        </div>
      </main>
    </div>
  );
}
