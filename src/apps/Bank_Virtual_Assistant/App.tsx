import { Routes, Route } from "react-router-dom";
import { ChatHeader } from "./components/ChatHeader";
import { Footer } from "./components/Footer";
import { HomePage } from "./pages/HomePage";
import { FAQPage } from "./pages/FAQPage";
import { ContactSupportPage } from "./pages/ContactSupportPage";
import { AccountDetailsPage } from "./pages/AccountDetailsPage";
import { TransactionsPage } from "./pages/TransactionsPage";
import "./styles.css";

export default function LBGFraudApp() {
  return (
    <div data-app="lbg-fraud" className="h-screen flex flex-col">
      <ChatHeader />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/account-details" element={<AccountDetailsPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/faqs" element={<FAQPage />} />
        <Route path="/contact-support" element={<ContactSupportPage />} />
      </Routes>
      <Footer />
    </div>
  );
}
