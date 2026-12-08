
import jwt from "jsonwebtoken";

const COOKIE_NAME = "lastlink_session";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

export const createSession = (res, userId, sessionVersion = 0) => {
  const token = jwt.sign(
    { sub: userId.toString(), sv: sessionVersion },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
      algorithm: "HS256",
    }
  );

  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const clearSession = (res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions());
};

export { COOKIE_NAME };

export function sessionVersionMatches(decoded, user) {
  return Number.isSafeInteger(decoded?.sv ?? 0) && (decoded?.sv ?? 0) === (user?.sessionVersion ?? 0);
}
