import { Link } from "react-router-dom";

export default function ProctorApp() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-foreground">
      <h1 className="text-3xl font-bold">Proctor</h1>
      <p className="text-muted-foreground">
        Drop the Proctor React project files into <code>src/apps/proctor/</code>.
      </p>
      <Link to="/" className="text-badge underline">
        Back to Home
      </Link>
    </div>
  );
}