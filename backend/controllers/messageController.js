import { blockedIds, isBlocked } from "../models/MemberBlock.js";
import mongoose from "mongoose";
import Match from "../models/Match.js";
import Message from "../models/Message.js";
import Profile from "../models/Profile.js";
import User from "../models/User.js";

import {
  authorizeMessagingContact,
  getMessagingUsage,
} from "../services/subscription/messagingAccessService.js";

import {
  getMembershipDetails,
} from "../services/subscription/membershipService.js";


const validId = (id) => mongoose.isValidObjectId(id);


const serializeMessage = (
  message,
  viewerId,
  canSeeReadReceipts = false
) => {
  const senderId = message.sender.toString();

  const isMyMessage =
    senderId === viewerId.toString();

  return {
    id: message._id.toString(),
    matchId: message.match.toString(),
    senderId,
    body: message.body,
    createdAt: message.createdAt,

    // Only reveal a read timestamp to the sender
    // when their effective membership permits it.
    readAt: isMyMessage && canSeeReadReceipts ?
      message.readAt : null,
  };
};


async function getAuthorizedMatch(matchId, userId) {
  if (!validId(matchId)) return null;

  const match = await Match.findOne({
    _id: matchId,
    members: userId,
    status: "active",
  });
  const other = match?.members.find(id=>String(id)!==String(userId));
  return other && !(await isBlocked(userId,other)) ? match : null;
}

// GET /api/messages/conversations
export const getConversations = async (req, res) => {
  try {
    const excluded = new Set((await blockedIds(req.user._id)).map(String));
    const matches = await Match.find({
        members: req.user._id,
        status: "active",
      })
      .sort({
        matchedAt: -1
      })
      .limit(100);



    const membership = getMembershipDetails(req.user);

    const canSeeReadReceipts =
      membership.features.readReceipts;


    const conversations = await Promise.all(
      matches.map(async (match) => {
        const otherId = match.members.find(
          (id) =>
          id.toString() !== req.user._id.toString()
        );

        if (!otherId || excluded.has(String(otherId))) return null;
        const [member, profile, lastMessage, unread] =
        await Promise.all([
          User.findById(otherId).select(
            "isActive name"
          ),

          Profile.findOne({
            user: otherId
          }),

          Message.findOne({
            match: match._id,
          }).sort({
            _id: -1
          }),

          Message.countDocuments({
            match: match._id,
            sender: {
              $ne: req.user._id
            },
            readAt: null,
          }),
        ]);

        if (
          !member?.isActive ||
          !profile ||
          profile.moderationStatus !== "approved" ||
          !profile.onboarding?.completed
        ) {
          return null;
        }

        const mainPhoto =
          profile.photos?.find((p) => p.isPrimary) ||
          profile.photos?. [0];

        return {
          matchId: match._id.toString(),
          member: {
            userId: otherId.toString(),
            displayName: profile.displayName || member.name,
            primaryPhoto: mainPhoto?.url || null,
          },
          matchedAt: match.matchedAt,

          lastMessage: lastMessage ?
            serializeMessage(
              lastMessage,
              req.user._id,
              canSeeReadReceipts
            ) : null,

          unreadCount: unread,
        };
      })
    );

    return res.json({
      success: true,
      conversations: conversations
        .filter(Boolean)
        .sort(
          (a, b) =>
          new Date(
            b.lastMessage?.createdAt || b.matchedAt
          ) -
          new Date(
            a.lastMessage?.createdAt || a.matchedAt
          )
        ),
    });
  } catch (error) {
    console.error("Conversations error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load conversations.",
    });
  }
};

// GET /api/messages/:matchId?before=MESSAGE_ID
export const getMessages = async (req, res) => {
  try {
    const match = await getAuthorizedMatch(
      req.params.matchId,
      req.user._id
    );

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Conversation unavailable.",
      });
    }

    const query = {
      match: match._id
    };

    if (req.query.before) {
      if (!validId(req.query.before)) {
        return res.status(400).json({
          success: false,
          message: "Invalid message cursor.",
        });
      }

      query._id = {
        $lt: new mongoose.Types.ObjectId(
          req.query.before
        ),
      };
    }

    const messages = await Message.find(query)
      .sort({
        _id: -1
      })
      .limit(31);

    const hasMore = messages.length > 30;
    const page = messages.slice(0, 30);

    const nextCursor =
      hasMore && page.length ?
      page[page.length - 1]._id.toString() :
      null;


    const membership = getMembershipDetails(req.user);

    const canSeeReadReceipts =
      membership.features.readReceipts;



    return res.json({
      success: true,

      messages: page
        .reverse()
        .map((message) =>
          serializeMessage(
            message,
            req.user._id,
            canSeeReadReceipts
          )
        ),

      hasMore,
      nextCursor,
      canSeeReadReceipts,
    });

  } catch (error) {
    console.error("Message history error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load messages.",
    });
  }
};

// POST /api/messages/:matchId
export const sendMessage = async (req, res) => {
  try {
    const body = req.body?.body;

    if (
      typeof body !== "string" ||
      body.trim().length < 1 ||
      body.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1–2000 characters.",
      });
    }

    const match = await getAuthorizedMatch(
      req.params.matchId,
      req.user._id
    );

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "You cannot message this member.",
      });
    }

    const otherId = match.members.find(
      (id) =>
      id.toString() !== req.user._id.toString()
    );

    const recipient = await User.findById(otherId)
      .select("isActive");

    if (!recipient?.isActive) {
      return res.status(403).json({
        success: false,
        message: "This member is unavailable.",
      });
    }



    const messagingPermission =
      await authorizeMessagingContact(
        req.user,
        otherId
      );

    if (!messagingPermission.allowed) {
      return res.status(403).json({
        success: false,
        code: messagingPermission.code,
        message: messagingPermission.message,
        upgradePath: "/premium",
      });
    }


    const message = await Message.create({
      match: match._id,
      sender: req.user._id,
      body: body.trim(),
    });


    const serialized = serializeMessage(
      message,
      req.user._id,
      getMembershipDetails(req.user)
      .features.readReceipts
    );


    // Deliver to all connected browser tabs
    // belonging to either matched member.
    const io = req.app.get("io");

    if (io) {
      io.to(`user:${req.user._id.toString()}`)
        .to(`user:${otherId.toString()}`)
        .emit("message:new", serialized);
    }

    return res.status(201).json({
      success: true,
      message: serialized,
    });
  } catch (error) {
    console.error("Send message error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to send message.",
    });
  }
};

// PATCH /api/messages/:matchId/read
export const markMessagesRead = async (req, res) => {
  try {
    const match = await getAuthorizedMatch(
      req.params.matchId,
      req.user._id
    );

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Conversation unavailable.",
      });
    }

    const now = new Date();

    await Message.updateMany({
      match: match._id,
      sender: {
        $ne: req.user._id
      },
      readAt: null,
    }, {
      $set: {
        readAt: now
      }
    });

    const otherId = match.members.find(
      (id) =>
      id.toString() !== req.user._id.toString()
    );

    req.app.get("io")
      ?.to(`user:${otherId.toString()}`)

    const senderUser = await User.findById(otherId);

    if (
      senderUser?.isActive &&
      getMembershipDetails(senderUser)
      .features.readReceipts
    ) {
      req.app.get("io")
        ?.to(`user:${otherId.toString()}`)
        .emit("message:read", {
          matchId: match._id.toString(),
          readBy: req.user._id.toString(),
          readAt: now,
        });
    }


    return res.json({
      success: true,
      message: "Messages marked as read.",
    });
  } catch (error) {
    console.error("Mark read error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to mark messages as read.",
    });
  }
};



export const getMyMessagingAllowance = async (
  req,
  res
) => {
  try {
    const usage = await getMessagingUsage(req.user);

    return res.json({
      success: true,
      messaging: usage,
    });
  } catch (error) {
    console.error(
      "Messaging allowance error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to load messaging allowance.",
    });
  }
};
