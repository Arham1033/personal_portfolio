export const setAuthUser = (user) => {
  if (!user || !user.name) return;
  localStorage.setItem("user", JSON.stringify(user));
  window.dispatchEvent(new Event("authChange"));
};

// Clears the local user immediately (UI switches to logged-out at once),
// then ends the server session and notifies listeners again once the
// cookie is actually gone. Callers should await this so nothing fetches
// admin data with a half-cleared session.
export const clearAuthUser = async () => {
  localStorage.removeItem("user");
  window.dispatchEvent(new Event("authChange"));
  try {
    await fetch("/api/logout", { method: "POST" });
  } catch {}
  window.dispatchEvent(new Event("authChange"));
};
