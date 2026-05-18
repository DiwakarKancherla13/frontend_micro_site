import { Routes, Route } from "react-router-dom";
import ANZBankIndex from "./pages/Index";

export default function ANZBankApp() {
  return (
    <Routes>
      <Route path="/" element={<ANZBankIndex />} />
      <Route path="*" element={<ANZBankIndex />} />
    </Routes>
  );
}
