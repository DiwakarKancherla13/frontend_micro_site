import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center flex-col gap-4">
      <h1 className="text-2xl font-bold">404 - Not Found</h1>
      <Link to="/" className="text-primary underline">Go home</Link>
    </div>
  );
}
