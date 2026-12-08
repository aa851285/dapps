
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { COOKIE_NAME, sessionVersionMatches } from "../utils/authToken.js";

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please sign in to continue.",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );

    const user = await User.findById(decoded.sub);

    if (!user || !user.isActive || !sessionVersionMatches(decoded,user)) {
      return res.status(401).json({
        success: false,
        message: "Session is invalid.",
      });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Session expired. Please sign in again.",
    });
  }
};
