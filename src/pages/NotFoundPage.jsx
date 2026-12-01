import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import { BUTTON_CLASS } from "../utils/constants";

export default function NotFoundPage() {
  return (
    <EmptyState
      title="Page not found"
      message="The page you are looking for does not exist."
      action={
        <Link to="/" className={BUTTON_CLASS}>
          Go home
        </Link>
      }
    />
  );
}
