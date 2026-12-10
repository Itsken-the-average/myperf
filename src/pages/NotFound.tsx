// Shown for any address that does not exist.
import { Link } from "react-router-dom";
import { Card, ErrorState } from "../components/ui";

export default function NotFound() {
  return (
    <Card>
      <ErrorState title="Page not found" message="This page does not exist or you do not have access to it."
        action={<Link to="/dashboard" className="inline-flex min-h-12 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white">Go to Dashboard</Link>} />
    </Card>
  );
}
