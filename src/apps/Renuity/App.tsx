import { Routes, Route } from "react-router-dom";
import { ReactQueryProvider } from "@/apps/Renuity/providers/ReactQueryProvider";
import { Toaster } from "@/apps/Renuity/shadcn/components/ui/toaster";
import PageLayout from "@/apps/Renuity/components/PageLayout";
import Dashboard from "@/apps/Renuity/features/dashboard";
import History from "@/apps/Renuity/features/history";
import NewSession from "@/apps/Renuity/features/newSession";
import "./styles.css";

const RenuityApp = () => (
  <div data-app="renuity">
    <ReactQueryProvider>
      <PageLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/history" element={<History />} />
          <Route path="/new-session" element={<NewSession />} />
        </Routes>
      </PageLayout>
      <Toaster />
    </ReactQueryProvider>
  </div>
);

export default RenuityApp;
