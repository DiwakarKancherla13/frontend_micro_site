import { Routes, Route } from "react-router-dom";
import ComcastIndex from "./pages/Index";

export default function ComcastApp() {
  return (
    <Routes>
      <Route path="/" element={<ComcastIndex />} />
      <Route path="*" element={<ComcastIndex />} />
    </Routes>
  );
}
