import mongoose from "mongoose";
import nodemailer from "nodemailer";
import User from "../models/User.js";

const DAY = 24 * 60 * 60 * 1000;
const REPORT_CHECK_INTERVAL = 15 * 60 * 1000;
const REPORT_LEASE = 5 * 60 * 1000;

const signInSchema = new mongoose.Schema({
  occurredAt: { type: Date, required: true, expires: "35d" },
});
const SignIn = mongoose.model("AdminReportSignIn", signInSchema);

const reportSchema = new mongoose.Schema({
  _id: Date,
  leaseUntil: Date,
  sentAt: Date,
});
const WeeklyReport = mongoose.model("AdminWeeklyReport", reportSchema);

let mailer;

function getMailer() {
  if (!mailer) {
    const { SMTP_HOST, SMTP_USER, SMTP_PASS, ADMIN_NOTIFICATION_EMAIL } = process.env;
    const port = Number(process.env.SMTP_PORT || 465);
    const secure = process.env.SMTP_SECURE?.trim().toLowerCase() ?? String(port === 465);
    const fromAddress = process.env.MAIL_FROM_ADDRESS || process.env.SMTP_FROM || SMTP_USER;

    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !ADMIN_NOTIFICATION_EMAIL) {
      throw new Error("Admin email requires SMTP_HOST, SMTP_USER, SMTP_PASS and ADMIN_NOTIFICATION_EMAIL.");
    }

    if (secure !== "true" && secure !== "false") {
      throw new Error("SMTP_SECURE must be true or false.");
    }

    mailer = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: secure === "true",
      requireTLS: secure === "false",
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 30_000,
    }, {
      from: { name: process.env.MAIL_FROM_NAME || "", address: fromAddress },
      replyTo: process.env.MAIL_REPLY_TO || undefined,
      to: ADMIN_NOTIFICATION_EMAIL,
    });
  }

  return mailer;
}

export async function recordAuthActivity(kind, userId, occurredAt) {
  if (!process.env.ADMIN_NOTIFICATION_EMAIL) return;

  if (kind === "signin") {
    try {
      await SignIn.create({ occurredAt });
    } catch (error) {
      console.error("Could not record sign-in for admin reporting.", error.code || error.name);
    }
  }

  const action = kind === "signup" ? "Sign-up" : "Sign-in";
  try {
    await getMailer().sendMail({
      subject: `LastLink admin | ${action}`,
      text: `${action} succeeded.\nAccount ID: ${userId}\nTime (UTC): ${occurredAt.toISOString()}`,
    });
  } catch (error) {
    console.error("Could not send admin activity email.", error.code || error.name);
  }
}

export function previousReportWeek(now) {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  end.setUTCDate(end.getUTCDate() - (end.getUTCDay() + 6) % 7);
  return { start: new Date(end.getTime() - 7 * DAY), end };
}

export async function sendWeeklyReport(now = new Date()) {
  const { start, end } = previousReportWeek(now);
  const leaseUntil = new Date(now.getTime() + REPORT_LEASE);

  try {
    await WeeklyReport.updateOne(
      { _id: start, sentAt: null, leaseUntil: { $lte: now } },
      { $set: { leaseUntil } },
      { upsert: true }
    );
  } catch (error) {
    if (error.code === 11000) return; // Another worker owns the lease or the report was sent.
    throw error;
  }

  try {
    const period = { $gte: start, $lt: end };
    const [signUps, signIns] = await Promise.all([
      User.countDocuments({ createdAt: period }),
      SignIn.countDocuments({ occurredAt: period }),
    ]);

    await getMailer().sendMail({
      subject: `LastLink admin | Weekly report for ${start.toISOString().slice(0, 10)}`,
      text: [
        `Period (UTC): ${start.toISOString().slice(0, 10)} to ${end.toISOString().slice(0, 10)} (exclusive)`,
        `New accounts: ${signUps}`,
        `Successful sign-ins recorded by admin reporting: ${signIns}`,
      ].join("\n"),
    });
  } catch (error) {
    await WeeklyReport.updateOne({ _id: start, leaseUntil }, { $set: { leaseUntil: now } });
    throw error;
  }

  await WeeklyReport.updateOne({ _id: start, leaseUntil }, { $set: { sentAt: new Date() } });
}

export function startAdminReports() {
  if (!process.env.ADMIN_NOTIFICATION_EMAIL) return;

  const run = () => {
    void sendWeeklyReport().catch((error) => {
      console.error("Could not send weekly admin report.", error.code || error.message);
    });
  };

  run();
  setInterval(run, REPORT_CHECK_INTERVAL).unref();
}
