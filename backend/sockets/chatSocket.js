import { isBlocked } from "../models/MemberBlock.js";

import jwt from "jsonwebtoken";
import { sessionVersionMatches } from "../utils/authToken.js";

import User from "../models/User.js";
import Match from "../models/Match.js";

// Read a specific cookie from the raw Cookie header.
// No cookie package import required.
function getCookie(cookieHeader, cookieName) {
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(";");

  for (const item of cookies) {
    const separator = item.indexOf("=");

    if (separator === -1) continue;

    const name = item.slice(0, separator).trim();

    if (name !== cookieName) continue;

    const value = item.slice(separator + 1).trim();

    try {
      return decodeURIComponent(value);
    } catch {
      return null;
    }
  }

  return null;
}

export function setupChatSocket(io) {
  // Authenticate connections using the existing
  // HTTP-only LastLink session cookie.
  io.use(async (socket, next) => {
    try {
      const origin = socket.handshake.headers.origin;

      if (
        !process.env.FRONTEND_URL ||
        origin !== process.env.FRONTEND_URL
      ) {
        return next(
          new Error("Socket origin is not allowed.")
        );
      }

      const cookieHeader =
        socket.handshake.headers.cookie || "";

      const token = getCookie(
        cookieHeader,
        "lastlink_session"
      );

      if (!token) {
        return next(
          new Error("Authentication required.")
        );
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET,
        { algorithms: ["HS256"] }
      );

      const user = await User.findById(decoded.sub);

      if (!user || !user.isActive || !sessionVersionMatches(decoded,user)) {
        return next(
          new Error("Account unavailable.")
        );
      }

      socket.data.userId = user._id.toString();
      socket.data.sessionVersion = decoded.sv ?? 0;

      next();
    } catch (error) {
      console.error(
        "Socket authentication failed:",
        error.message
      );

      next(
        new Error("Invalid or expired session.")
      );
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;

    // Private room for all browser tabs
    // belonging to this authenticated member.
    socket.join(`user:${userId}`);

    console.log(
      "LastLink Socket Connected:",
      socket.id
    );

    // TYPING START
    socket.on(
      "typing:start",
      async ({ matchId } = {}) => {
        try {
          const current = await User.findById(userId).select("isActive sessionVersion");
          if (!current?.isActive || !sessionVersionMatches({sv:socket.data.sessionVersion},current)) {socket.disconnect(true);return;}
          const match = await Match.findOne({
            _id: matchId,
            members: userId,
            status: "active",
          });

          if (!match) return;

          const recipient = match.members.find(
            (id) => id.toString() !== userId
          );

          if (!recipient || await isBlocked(userId,recipient)) return;

          io.to(
            `user:${recipient.toString()}`
          ).emit("typing:start", {
            matchId,
            userId,
          });
        } catch (error) {
          console.error(
            "Typing start error:",
            error.message
          );
        }
      }
    );

    // TYPING STOP
    socket.on(
      "typing:stop",
      async ({ matchId } = {}) => {
        try {
          const current = await User.findById(userId).select("isActive sessionVersion");
          if (!current?.isActive || !sessionVersionMatches({sv:socket.data.sessionVersion},current)) {socket.disconnect(true);return;}
          const match = await Match.findOne({
            _id: matchId,
            members: userId,
            status: "active",
          });

          if (!match) return;

          const recipient = match.members.find(
            (id) => id.toString() !== userId
          );

          if (!recipient || await isBlocked(userId,recipient)) return;

          io.to(
            `user:${recipient.toString()}`
          ).emit("typing:stop", {
            matchId,
            userId,
          });
        } catch (error) {
          console.error(
            "Typing stop error:",
            error.message
          );
        }
      }
    );

    // DISCONNECT
    socket.on("disconnect", (reason) => {
      console.log(
        "LastLink Socket Disconnected:",
        socket.id,
        reason
      );
    });
  });
}
