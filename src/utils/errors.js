// Turns any Axios error into a sentence we can show the user.
export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  // 1. No response at all: the server could not be reached.
  if (!error.response) {
    if (error.code === "ECONNABORTED") {
      return "The request took too long. Please try again.";
    }
    return "Cannot reach the Fixly server. Check that the backend is running.";
  }

  const { status, data } = error.response;

  // 2. Empty body: usually the Vite proxy could not reach the backend.
  if (!data) {
    return status >= 500
      ? "The server did not respond. Check that the backend is running on port 5000."
      : fallback;
  }

  // 3. HTML body: Express's default error page (for example, when Multer
  //    rejects an image). The message is inside the <pre> tag.
  if (typeof data === "string") {
    const match = data.match(/<pre>([\s\S]*?)(<br>|<\/pre>)/);
    return match ? match[1].replace(/^Error:\s*/, "").trim() : fallback;
  }

  // 4. Normal Fixly JSON error: { statusCode, success, message, error? }
  return data.message || fallback;
};

// Several Fixly list endpoints answer 404 when the list is empty.
export const isNotFound = (error) => error.response?.status === 404;
