import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../src/auth/AuthContext";
import ProtectedRoute from "../src/auth/ProtectedRoute";
import Contact from "../src/pages/Contact";
import Password from "../src/pages/Password";
import Header from "../src/components/Header";
import { sendContact, changePassword, logOut } from "../src/services/firebase";

vi.mock("../src/services/firebase", () => ({ sendContact: vi.fn(), changePassword: vi.fn(), logOut: vi.fn() }));
const user = { uid: "test-user", email: "test@example.com" };
beforeEach(() => vi.clearAllMocks());
function show(component, session = { user, loading: false, error: "" }) {
  return render(<AuthContext.Provider value={session}><MemoryRouter>{component}</MemoryRouter></AuthContext.Provider>);
}
function showGuard(session) {
  return render(<AuthContext.Provider value={session}><MemoryRouter initialEntries={["/contact"]}><Routes><Route path="/" element={<h1>Home</h1>} /><Route element={<ProtectedRoute />}><Route path="/contact" element={<h1>Private contact</h1>} /></Route></Routes></MemoryRouter></AuthContext.Provider>);
}

describe("protected routes", () => {
  it("keeps content hidden while Firebase restores the session", () => {
    showGuard({ user: null, loading: true, error: "" });
    expect(screen.queryByText("Private contact")).not.toBeInTheDocument();
    expect(screen.getByText("Checking your sign-in…")).toBeInTheDocument();
  });
  it("redirects a logged-out direct visit to Home", () => {
    showGuard({ user: null, loading: false, error: "" });
    expect(screen.getByRole("heading", { name: "Home" })).toBeInTheDocument();
    expect(screen.queryByText("Private contact")).not.toBeInTheDocument();
  });
  it("renders the requested page after authentication", () => {
    showGuard({ user, loading: false, error: "" });
    expect(screen.getByText("Private contact")).toBeInTheDocument();
  });
});

async function fillContact() {
  const actions = userEvent.setup();
  await actions.type(screen.getByLabelText("Name"), "Test User");
  await actions.selectOptions(screen.getByLabelText("Subject"), "Website feedback");
  await actions.type(screen.getByLabelText("Message"), "This is a useful astronomy learning website.");
  await actions.click(screen.getByRole("button", { name: "Send message" }));
  return actions;
}

describe("contact acknowledgements", () => {
  it("does not announce a save until the server promise resolves", async () => {
    let acknowledge;
    sendContact.mockImplementation(() => new Promise(resolve => { acknowledge = resolve; }));
    show(<Contact />);
    await fillContact();
    expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
    expect(screen.queryByText(/received and saved/)).not.toBeInTheDocument();
    acknowledge("message-123");
    expect(await screen.findByText(/Reference: message-123/)).toBeInTheDocument();
    expect(screen.getByLabelText("Message")).toHaveValue("");
  });
  it("preserves the message when Firebase denies the write", async () => {
    sendContact.mockRejectedValue(new Error("Permission denied"));
    show(<Contact />);
    await fillContact();
    expect(await screen.findByRole("alert")).toHaveTextContent("Permission denied");
    expect(screen.getByLabelText("Message")).toHaveValue("This is a useful astronomy learning website.");
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
  });
});

describe("password form", () => {
  it("rejects mismatched confirmation before sending to Firebase", async () => {
    const actions = userEvent.setup();
    show(<Password />);
    await actions.type(screen.getByLabelText("Current password"), "OldPass123!");
    await actions.type(screen.getByLabelText("New password"), "NewPass123!");
    await actions.type(screen.getByLabelText("Confirm new password"), "Different123!");
    await actions.click(screen.getByRole("button", { name: "Change password" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("passwords do not match"));
    expect(changePassword).not.toHaveBeenCalled();
  });
});

it("does not keep a stale logout confirmation after the next login", async () => {
  logOut.mockResolvedValue();
  const actions = userEvent.setup();
  const view = signedInUser => <AuthContext.Provider value={{ user: signedInUser, loading: false, error: "" }}><MemoryRouter><Header /></MemoryRouter></AuthContext.Provider>;
  const { rerender } = render(view(user));
  await actions.click(screen.getByRole("button", { name: "Log out" }));
  rerender(view(null));
  expect(await screen.findByText("You have been logged out.")).toBeInTheDocument();
  rerender(view(user));
  expect(screen.queryByText("You have been logged out.")).not.toBeInTheDocument();
});
