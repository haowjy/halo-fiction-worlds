import { getCookie, setCookie, getRequest } from "@tanstack/react-start/server";

const COOKIE = "halo-browser";
export async function browserOwner(create = false) {
  let token = getCookie(COOKIE);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    if (!create) throw new Error("Open this world before saving it.");
    token = [...crypto.getRandomValues(new Uint8Array(32))]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("");
    const local = new URL(getRequest().url).hostname === "localhost";
    setCookie(COOKIE, token, {
      httpOnly: true,
      secure: !local,
      sameSite: local ? "lax" : "none",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(hash)].map((n) => n.toString(16).padStart(2, "0")).join("");
}
