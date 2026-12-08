
import { z } from "zod";
import User from "../models/User.js";
import {
  createSession,
  clearSession,
} from "../utils/authToken.js";

const genderValues = [
  "man",
  "woman",
  "nonbinary",
  "other",
];

const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),

  email: z.email().max(254),

  password: z.string()
    .min(10, "Password must contain at least 10 characters.")
    .max(128)
    .refine(p => Buffer.byteLength(p, "utf8") <= 72, "Password must be at most 72 UTF-8 bytes."),

  dateOfBirth: z.iso.date(),

  gender: z.enum(genderValues),

  interestedIn: z.array(
    z.enum(genderValues)
  ).min(1).max(4),

}).strict();

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
}).strict();


function isAdult(dateString) {
  if (
    typeof dateString !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return false;
  }

  const birthDate = new Date(
    `${dateString}T00:00:00Z`
  );

  if (
    Number.isNaN(birthDate.getTime()) ||
    birthDate.toISOString().slice(0, 10) !== dateString
  ) {
    return false;
  }

  const now = new Date();

  const cutoff = new Date(
    Date.UTC(
      now.getUTCFullYear() - 21,
      now.getUTCMonth(),
      now.getUTCDate()
    )
  );

  return birthDate <= cutoff;
}


function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    gender: user.gender,
    interestedIn: user.interestedIn,
    role: user.role,
    membership: user.membership,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
  };
}

export const register = async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0].message,
      });
    }

    const data = parsed.data;
    const email = data.email.toLowerCase().trim();

    if (!isAdult(data.dateOfBirth)) {
      return res.status(400).json({
        success: false,
        message: "You must be at least 21 years old to join LastLink.",
      });
    }

    const exists = await User.exists({ email });

    if (exists) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const user = await User.create({
      name: data.name,
      email,
      password: data.password,
      dateOfBirth: data.dateOfBirth,
      gender: data.gender,
      interestedIn: data.interestedIn,
      role: "user",
      membership: {
        plan: "free",
        status: "active",
      },
    });

    createSession(res, user._id, user.sessionVersion ?? 0);

    return res.status(201).json({
      success: true,
      message: "Welcome to LastLink!",
      user: publicUser(user),
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};

export const login = async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email and password.",
      });
    }

    const { password } = parsed.data;
    const email = parsed.data.email.toLowerCase().trim();

    const user = await User.findOne({
      email,
    }).select("+password");

    if (
      !user ||
      !(await user.comparePassword(password))
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "This account is unavailable.",
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    createSession(res, user._id, user.sessionVersion ?? 0);

    return res.json({
      success: true,
      message: "Signed in successfully.",
      user: publicUser(user),
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to sign in.",
    });
  }
};

export const getMe = async (req, res) => {
  return res.json({
    success: true,
    user: publicUser(req.user),
  });
};

export const logout = async (req, res) => {
  clearSession(res);

  return res.json({
    success: true,
    message: "Signed out successfully.",
  });
};
