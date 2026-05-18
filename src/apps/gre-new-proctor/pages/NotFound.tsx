import { useLocation } from "react-router-dom";

const NotFound = () => {
  const location = useLocation();
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found: {location.pathname}</p>
        <a href="/gre-new-proctor" className="text-primary underline">Return to GRE Proctor Home</a>
      </div>
    </div>
  );
};

export default NotFound;
