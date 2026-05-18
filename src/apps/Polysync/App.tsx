import { Routes, Route } from "react-router-dom";
import PolysyncIndex from "./pages/Index";

export default function PolysyncApp() {
  return (
    <Routes>
      <Route path="/*" element={<PolysyncIndex />} />
    </Routes>
  );
}
