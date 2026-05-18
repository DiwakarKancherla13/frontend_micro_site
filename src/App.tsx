import { Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Demos from "@/pages/Demos";
import NotFound from "@/pages/NotFound";
import { DemoLayout } from "@/components/DemoLayout";
import ProctorApp from "@/apps/proctor/App";
import GreNewProctorApp from "@/apps/gre-new-proctor/App";
import IntelligentPricingApp from "@/apps/intelligent-pricing-and-risk-orchestration/App";
import ContactCentreApp from "@/apps/contact-centre-reimagination/App";
import CustomerAiSuperAgentApp from "@/apps/customer-ai-super-agent/App";
import LendingOriginationApp from "@/apps/lending-origination-and-credit-assist/App";
import LoanServicingApp from "@/apps/loan-servicing/App";
import ProcessReEngineeringConsoleApp from "@/apps/Process_Re-Engineering_Console/App";
import EngineeringAndSDLCApp from "@/apps/Engineering_And_SDLC/App";
import RMCopilotApp from "@/apps/RM_Copilot/App";
import COIInsightApp from "@/apps/COI_Insight/App";

import MortgageAssistanceApp from "@/apps/Mortgage_Assistance/App";
import BankVirtualAssistantApp from "@/apps/Bank_Virtual_Assistant/App";

import BankDemoCAApp from "@/apps/Bank_Demo_CA/App";
import VoiceSupportBotApp from "@/apps/Voice_Support_Bot/App";
import ComcastApp from "@/apps/Comcast/App";
import RenuityApp from "@/apps/Renuity/App";
import PolysyncApp from "@/apps/Polysync/App";

const wrap = (node: React.ReactNode) => <DemoLayout>{node}</DemoLayout>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/demos" element={<Demos />} />
      <Route path="/apps/proctor/*" element={wrap(<ProctorApp />)} />
      <Route path="/gre-new-proctor/*" element={wrap(<GreNewProctorApp />)} />
      <Route
        path="/intelligent-pricing-and-risk-orchestration/*"
        element={wrap(<IntelligentPricingApp />)}
      />
      <Route
        path="/contact-centre-reimagination/*"
        element={wrap(<ContactCentreApp />)}
      />
      <Route
        path="/customer-ai-super-agent/*"
        element={wrap(<CustomerAiSuperAgentApp />)}
      />
      <Route
        path="/lending-origination-and-credit-assist/*"
        element={wrap(<LendingOriginationApp />)}
      />
      <Route path="/loan-servicing/*" element={wrap(<LoanServicingApp />)} />
      <Route
        path="/Process_Re-Engineering_Console/*"
        element={wrap(<ProcessReEngineeringConsoleApp />)}
      />
      <Route
        path="/Engineering_And_SDLC/*"
        element={wrap(<EngineeringAndSDLCApp />)}
      />
      <Route path="/RM_Copilot/*" element={wrap(<RMCopilotApp />)} />
      <Route path="/COI_Insight/*" element={wrap(<COIInsightApp />)} />
      
      <Route path="/Mortgage_Assistance/*" element={wrap(<MortgageAssistanceApp />)} />
      <Route path="/Bank_Virtual_Assistant/*" element={wrap(<BankVirtualAssistantApp />)} />
      
      <Route path="/Bank_Demo_CA/*" element={wrap(<BankDemoCAApp />)} />
      <Route path="/Voice_Support_Bot/*" element={wrap(<VoiceSupportBotApp />)} />
      <Route path="/Comcast/*" element={wrap(<ComcastApp />)} />
      <Route path="/Renuity/*" element={wrap(<RenuityApp />)} />
      <Route path="/Polysync/*" element={wrap(<PolysyncApp />)} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
