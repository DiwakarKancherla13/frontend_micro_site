import { Routes, Route } from "react-router-dom";
import TransunionIndex from "./pages/Index";

export default function TransunionApp() {
  return (
    <Routes>
      <Route path="/" element={<TransunionIndex />} />
      <Route path="*" element={<TransunionIndex />} />
    </Routes>
  );
}
