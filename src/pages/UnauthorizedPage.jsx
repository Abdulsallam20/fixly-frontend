import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import { BUTTON_CLASS } from "../utils/constants";

export default function UnauthorizedPage() {
  return (
    <EmptyState
      title="Access denied"
      message="Your account type does not have permission to open that page."
      action={
        <Link to="/dashboard" className={BUTTON_CLASS}>
          Go to my dashboard
        </Link>
      }
    />
  );
}
