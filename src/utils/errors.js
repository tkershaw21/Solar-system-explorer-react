export function errorText(error) {
  const hints = {
    "auth/invalid-credential": "Check your email and password.",
    "auth/email-already-in-use": "This email already has an account. Try logging in.",
    "auth/weak-password": "Choose a stronger password.",
    "auth/network-request-failed": "Check your internet connection and try again.",
    "auth/too-many-requests": "Too many attempts. Wait before trying again.",
    "auth/operation-not-allowed": "Email/password sign-in must be enabled in Firebase.",
    "PERMISSION_DENIED": "Your account cannot complete this database action. Check the database rules.",
  };
  const message = error?.message || "Something went wrong. Please try again.";
  return hints[error?.code] ? `${hints[error.code]} ${message}` : message;
}
