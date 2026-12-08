import UnmatchButton from "../../components/common/UnmatchButton";
import BlockMemberButton from "../../components/common/BlockMemberButton";
import ReportMemberButton from "../../components/common/ReportMemberButton";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Link, useSearchParams } from "react-router-dom";

import {
  FaHeart,
  FaArrowLeft,
  FaPaperPlane,
  FaSearch,
  FaComments,
  FaCheck,
  FaCheckDouble,
  FaSpinner,
  FaRedoAlt,
  FaUserCircle,
  FaRegSmile,
  FaCrown,
  FaLock,



  FaWifi,
  FaExclamationCircle,
  FaTimes,
} from "react-icons/fa";

import api, { subscriptionAPI } from "../../api/axios";
import { createChatSocket } from "../../services/socket";
import { useAuth } from "../../context/AuthContext";

const formatTime = (date) => {
  if (!date) return "";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  return value.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatDate = (date) => {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  const today = new Date();

  if (value.toDateString() === today.toDateString()) {
    return "Today";
  }

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (value.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return value.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const addMessageUnique = (previous, message) => {
  if (previous.some((item) => item.id === message.id)) {
    return previous.map((item) =>
      item.id === message.id ? message : item
    );
  }

  return [...previous, message];
};

const sortConversations = (items) =>
  [...items].sort((a, b) => {
    const aDate = a.lastMessage?.createdAt || a.matchedAt;
    const bDate = b.lastMessage?.createdAt || b.matchedAt;

    return new Date(bDate) - new Date(aDate);
  });

function Avatar({
  src,
  name = "Member",
  size = "md",
}) {
  const dimensions =
    size === "lg" ? "h-14 w-14" : "h-12 w-12";

  return (
    <div
      className={`${dimensions} flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-brand/15`}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
        />
      ) : (
        <FaUserCircle className="text-3xl text-brand-light" />
      )}
    </div>
  );
}

export default function Messages() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedMatch = searchParams.get("match");

  const [conversations, setConversations] = useState([]);
  const [activeMatchId, setActiveMatchId] = useState(null);

  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);

  const [loadingConversations, setLoadingConversations] =
    useState(true);
  const [loadingMessages, setLoadingMessages] =
    useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [sending, setSending] = useState(false);

  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);

  const [error, setError] = useState("");
  const [messageError, setMessageError] = useState("");

  const [connected, setConnected] = useState(false);
  const [socketError, setSocketError] = useState("");
  const [typingMember, setTypingMember] = useState(false);

  const [canSeeReadReceipts, setCanSeeReadReceipts] =
    useState(false);


  const [showConversationList, setShowConversationList] =
    useState(true);


  const [messagingAccess, setMessagingAccess] =
    useState(null);


  const socketRef = useRef(null);
  const activeMatchRef = useRef(null);
  const sendLock=useRef(false);
  const [emojiOpen,setEmojiOpen]=useState(false);
  const [atBottom,setAtBottom]=useState(true);
  const [accessError,setAccessError]=useState("");
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const typingTimerRef = useRef(null);
  const remoteTypingTimerRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);

  const myId = user?.id;

  const activeConversation = useMemo(
    () =>
      conversations.find(
        (item) => item.matchId === activeMatchId
      ) || null,
    [conversations, activeMatchId]
  );





  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();

    const source = unreadOnly ? conversations.filter(item => item.unreadCount > 0) : conversations;
    if (!query) return source;

    return source.filter((conversation) =>
      (conversation.member?.displayName || "")
        .toLowerCase()
        .includes(query)
    );
  }, [conversations, search, unreadOnly]);



  const loadMessagingAccess = async () => {
    setAccessError("");
    try {
      const { data } = await api.get(
        "/messages/allowance"
      );

      setMessagingAccess(data.messaging);
    } catch (error) {
      setMessagingAccess(null);
      setAccessError("Unable to check messaging access.");
      console.error(
        "Messaging access error:",
        error.response?.data?.message || error.message
      );
    }
  };

  useEffect(() => {
    loadMessagingAccess();
  }, []);


  const loadConversations = useCallback(async () => {
    try {
      const { data } = await api.get(
        "/messages/conversations"
      );

      const items = sortConversations(
        data.conversations || []
      );

      setConversations(items);
      setError("");

      return items;
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your conversations."
      );
      return [];
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  const markRead = useCallback(async (matchId) => {
    if (!matchId) return;

    try {
      await api.patch(`/messages/${matchId}/read`);

      setConversations((previous) =>
        previous.map((item) =>
          item.matchId === matchId
            ? { ...item, unreadCount: 0 }
            : item
        )
      );
    } catch (err) {
      console.error(
        "Unable to mark messages as read:",
        err.response?.data?.message || err.message
      );
    }
  }, []);

  const loadMessages = useCallback(
    async (matchId) => {
      if (!matchId) return;

      setLoadingMessages(true);
      setMessageError("");
      setTypingMember(false);
      setMessages([]);
      setNextCursor(null);
      setHasMore(false);

      shouldAutoScrollRef.current = true;

      try {
        const { data } = await api.get(
          `/messages/${matchId}`
        );


        setCanSeeReadReceipts(
          data.canSeeReadReceipts === true
        );


        if (activeMatchRef.current !== matchId) {
          return;
        }

        setMessages(data.messages || []);
        setHasMore(Boolean(data.hasMore));
        setNextCursor(data.nextCursor || null);

        await markRead(matchId);
      } catch (err) {
        if (activeMatchRef.current === matchId) {
          setMessageError(
            err.response?.data?.message ||
            "Unable to load conversation messages."
          );
        }
      } finally {
        if (activeMatchRef.current === matchId) {
          setLoadingMessages(false);
        }
      }
    },
    [markRead]
  );



  useEffect(() => {
    let active = true;

    subscriptionAPI.getMe()
      .then(({ data }) => {
        if (!active) return;

        setCanSeeReadReceipts(
          data.membership?.features?.readReceipts === true
        );
      })
      .catch(() => {
        if (active) {
          setCanSeeReadReceipts(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);


  // Load conversation list when website page opens.
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Choose a conversation using its URL, otherwise
  // default to the first available conversation.
  useEffect(() => {
    if (loadingConversations) return;

    if (!conversations.length) {
      setActiveMatchId(null);
      activeMatchRef.current = null;
      return;
    }

    const requested = conversations.find(
      (item) => item.matchId === requestedMatch
    );

    const current = conversations.find(
      (item) => item.matchId === activeMatchId
    );

    const selected =
      requested?.matchId ||
      current?.matchId ||
      conversations[0].matchId;

    if (requested && requested.matchId !== activeMatchRef.current) setShowConversationList(false);
    if (selected !== activeMatchId) {
      setActiveMatchId(selected);
    }
  }, [
    conversations,
    requestedMatch,
    activeMatchId,
    loadingConversations,
  ]);

  // Load messages when selected conversation changes.
  useEffect(() => {
    activeMatchRef.current = activeMatchId;

    if (activeMatchId) {
      loadMessages(activeMatchId);
    }

    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }

      if (remoteTypingTimerRef.current) {
        clearTimeout(remoteTypingTimerRef.current);
      }
    };
  }, [activeMatchId, loadMessages]);

  // Socket.IO connection using LastLink session cookie.
  useEffect(() => {
    if (!user?.id) return;

    const socket = createChatSocket();
    socketRef.current = socket;

    const handleConnect = () => {
      setConnected(true);
      setSocketError("");
      loadConversations();

      if (activeMatchRef.current) {
        loadMessages(activeMatchRef.current);
      }
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleConnectError = (err) => {
      setConnected(false);
      setSocketError(
        err.message || "Real-time connection unavailable."
      );
    };

    const handleNewMessage = (message) => {
      const selected = activeMatchRef.current;

      if (message.matchId === selected) {
        setMessages((previous) =>
          addMessageUnique(previous, message)
        );

        if (message.senderId !== user.id) {
          markRead(message.matchId);
        }
      }

      setConversations((previous) =>
        sortConversations(
          previous.map((conversation) => {
            if (conversation.matchId !== message.matchId) {
              return conversation;
            }

            return {
              ...conversation,
              lastMessage: message,
              unreadCount:
                message.senderId === user.id ||
                  message.matchId === selected
                  ? 0
                  : conversation.unreadCount + 1,
            };
          })
        )
      );
    };

    const handleReadReceipt = (payload) => {
      setMessages((previous) =>
        previous.map((message) => {
          if (
            message.matchId === payload.matchId &&
            message.senderId === user.id &&
            !message.readAt
          ) {
            return {
              ...message,
              readAt: payload.readAt,
            };
          }

          return message;
        })
      );
    };

    const handleTypingStart = ({ matchId, userId }) => {
      if (
        matchId !== activeMatchRef.current ||
        userId === user.id
      ) {
        return;
      }

      setTypingMember(true);

      if (remoteTypingTimerRef.current) {
        clearTimeout(remoteTypingTimerRef.current);
      }

      remoteTypingTimerRef.current = setTimeout(
        () => setTypingMember(false),
        3500
      );
    };

    const handleTypingStop = ({ matchId, userId }) => {
      if (
        matchId === activeMatchRef.current &&
        userId !== user.id
      ) {
        setTypingMember(false);
      }
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("message:new", handleNewMessage);
    socket.on("message:read", handleReadReceipt);
    socket.on("typing:start", handleTypingStart);
    socket.on("typing:stop", handleTypingStop);

    socket.connect();

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;

      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }

      if (remoteTypingTimerRef.current) {
        clearTimeout(remoteTypingTimerRef.current);
      }
    };
  }, [user?.id, loadConversations, loadMessages, markRead]);

  // Scroll to the bottom for newly loaded/current messages.
  useEffect(() => {
    if (
      shouldAutoScrollRef.current &&
      !loadingMessages &&
      messages.length > 0
    ) {
      messagesEndRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",
        block: "end",
      });
    }
  }, [messages, loadingMessages]);

  const selectConversation = (matchId) => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }

    if (activeMatchId && socketRef.current) {
      socketRef.current.emit("typing:stop", {
        matchId: activeMatchId,
      });
    }

    setDraft("");
    setEmojiOpen(false);
    setTypingMember(false);
    setMessageError("");
    setShowConversationList(false);

    setSearchParams({ match: matchId });
    activeMatchRef.current=matchId;
    setActiveMatchId(matchId);
  };

  const loadOlderMessages = async () => {
    if (
      !activeMatchId ||
      !nextCursor ||
      loadingOlder ||
      !hasMore
    ) {
      return;
    }

    setLoadingOlder(true);
    setMessageError("");

    const container = messagesContainerRef.current;
    const previousHeight = container?.scrollHeight || 0;

    try {
      const matchId = activeMatchId;

      const { data } = await api.get(
        `/messages/${matchId}`,
        {
          params: { before: nextCursor },
        }
      );

      if (activeMatchRef.current !== matchId) {
        return;
      }

      shouldAutoScrollRef.current = false;

      setMessages((previous) => {
        const old = data.messages || [];

        const existingIds = new Set(
          previous.map((item) => item.id)
        );

        return [
          ...old.filter((item) => !existingIds.has(item.id)),
          ...previous,
        ];
      });

      setHasMore(Boolean(data.hasMore));
      setNextCursor(data.nextCursor || null);

      requestAnimationFrame(() => {
        if (container) {
          container.scrollTop =
            container.scrollHeight - previousHeight;
        }
      });
    } catch (err) {
      setMessageError(
        err.response?.data?.message ||
        "Unable to load older messages."
      );
    } finally {
      setLoadingOlder(false);
    }
  };

  const stopTyping = () => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }

    if (activeMatchId && socketRef.current?.connected) {
      socketRef.current.emit("typing:stop", {
        matchId: activeMatchId,
      });
    }
  };

  const handleDraftChange = (value) => {
    if (value.length > 2000) return;

    setDraft(value);

    const socket = socketRef.current;

    if (!socket?.connected || !activeMatchId) return;

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }

    if (value.trim()) {
      socket.emit("typing:start", {
        matchId: activeMatchId,
      });

      typingTimerRef.current = setTimeout(
        stopTyping,
        1400
      );
    } else {
      stopTyping();
    }
  };


  const sendMessage = async (event) => {
    event?.preventDefault();

    const body = draft.trim();
    const matchId = activeMatchId;

    if (!body || !matchId || sendLock.current || !messagingAccess?.allowed) return;
    sendLock.current=true;
    setEmojiOpen(false);

    setSending(true);
    setMessageError("");
    stopTyping();

    try {
      // Send the message to the Node.js backend
      const { data } = await api.post(
        `/messages/${matchId}`,
        { body }
      );

      // Display the saved message immediately.
      // Socket.IO may also deliver it, but
      // addMessageUnique prevents duplicates.
      if (activeMatchRef.current === matchId) {
        setMessages((previous) =>
          addMessageUnique(previous, data.message)
        );

        setDraft("");
        shouldAutoScrollRef.current = true;
      }

      // Update conversation preview and ordering
      setConversations((previous) =>
        sortConversations(
          previous.map((conversation) =>
            conversation.matchId === matchId
              ? {
                ...conversation,
                lastMessage: data.message,
              }
              : conversation
          )
        )
      );

      // Refresh the member's 5-contact allowance
      // after a successful message.
      await loadMessagingAccess();

    } catch (err) {
      if(activeMatchRef.current!==matchId)return;
      const code = err.response?.data?.code;

      // Free member trying to send a message
      if (code === "MESSAGING_SUBSCRIPTION_REQUIRED") {
        setMessageError(
          err.response?.data?.message ||
          "Messaging requires an active Plus or VIP membership."
        );

        await loadMessagingAccess();
        return;
      }

      // Plus member reached 5 distinct contacts
      if (code === "MESSAGE_CONTACT_LIMIT_REACHED") {
        setMessageError(
          err.response?.data?.message ||
          "You've reached your 5-profile messaging limit. Upgrade to VIP for unlimited contacts."
        );

        await loadMessagingAccess();
        return;
      }

      // Other errors
      setMessageError(
        err.response?.data?.message ||
        "Message could not be sent. Please try again."
      );

      console.error("Send message error:", err);

    } finally {
      sendLock.current=false;
      setSending(false);
    }
  };


  return (
    <div className="ll-chat-page text-white">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 pt-4 text-xs sm:px-6">
        <span role="status" className={connected ? "text-emerald-300" : "text-yellow-300"}><FaWifi className="mr-2 inline"/>{connected ? "Connected" : "Reconnecting · messages can use the API"}</span>
        <Link to="/matches" className="font-semibold text-brand-light">My matches</Link>
      </div>

      {/* MESSAGING LAYOUT */}
      <main className="mx-auto max-w-[1600px] p-3 sm:p-6">
        <div className="ll-chat-shell flex ll-surface overflow-hidden rounded-3xl shadow-2xl">

          {/* CONVERSATION SIDEBAR */}
          <aside
            className={`ll-chat-sidebar w-full shrink-0 flex-col border-r border-white/10 xl:w-[310px] 2xl:w-[360px] ${showConversationList
              ? "flex"
              : "hidden xl:flex"
              }`}
          >
            <div className="border-b border-white/10 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-xl font-bold">
                    Conversations
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    {conversations.length} matched member
                    {conversations.length === 1 ? "" : "s"}
                  </p>
                </div>

                <div className="rounded-xl bg-brand/10 p-3 text-brand">
                  <FaComments size={19} />
                </div>
              </div>

              <div className="mt-4 flex gap-2" role="group" aria-label="Filter conversations">{[[false,"All"],[true,"Unread"]].map(([value,label]) => <button type="button" key={label} aria-pressed={unreadOnly===value} onClick={()=>setUnreadOnly(value)} className={`rounded-full px-4 py-2 text-xs font-semibold ${unreadOnly===value?"bg-brand/20 text-brand-light":"bg-white/5 text-gray-300"}`}>{label}</button>)}</div>
              {/* SEARCH */}
              <div className="relative mt-5">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search conversations…"
                  aria-label="Search conversations"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3.5 pl-11 pr-4 text-sm text-white outline-none placeholder:text-gray-500 focus:border-brand"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="m-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-xs text-red-300"
              >
                {error}

                <button
                  type="button"
                  onClick={loadConversations}
                  className="mt-3 flex items-center gap-2 font-semibold"
                >
                  <FaRedoAlt />
                  Retry
                </button>
              </div>
            )}

            {/* CONVERSATION LIST */}
            <div className="chat-scrollbar min-h-0 flex-1 overflow-y-auto p-2">
              {loadingConversations && (
                <div className="flex items-center justify-center gap-3 p-10 text-sm text-gray-400">
                  <FaSpinner className="animate-spin text-brand" />
                  Loading chats...
                </div>
              )}

              {!loadingConversations &&
                filteredConversations.length === 0 && (
                  <div className="p-8 text-center">
                    <FaRegSmile className="mx-auto text-4xl text-brand/50" />

                    <p className="mt-5 text-sm font-semibold">
                      {search
                        ? "No conversations found"
                        : unreadOnly ? "You are all caught up" : "No conversations yet"}
                    </p>

                    <p className="mt-3 text-xs leading-6 text-gray-500">
                      {search
                        ? "Try another member name."
                        : unreadOnly ? "Switch to All to see your conversations." : "Match with someone to start chatting."}
                    </p>

                    {!search && !unreadOnly && (
                      <Link
                        to="/discover"
                        className="mt-5 inline-block text-xs font-semibold text-brand-light"
                      >
                        Discover Members
                      </Link>
                    )}
                  </div>
                )}

              {filteredConversations.map(
                (conversation) => {
                  const active =
                    activeMatchId === conversation.matchId;

                  const { member, lastMessage } =
                    conversation;

                  return (
                    <button
                      type="button"
                      key={conversation.matchId}
                      onClick={() =>
                        selectConversation(
                          conversation.matchId
                        )
                      }
                      aria-current={active ? "true" : undefined}
                      className={`ll-conversation-row mb-1 flex w-full items-center gap-3 rounded-2xl px-3 py-4 text-left transition ${active
                        ? "ll-conversation-active"
                        : "hover:bg-white/[0.045]"
                        }`}
                    >
                      <Avatar
                        src={member.primaryPhoto}
                        name={member.displayName}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="truncate text-sm font-bold">
                            {member.displayName}
                          </h3>

                          <span className="shrink-0 text-[10px] text-gray-500">
                            {lastMessage
                              ? formatTime(lastMessage.createdAt)
                              : ""}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-3">
                          <p className="truncate text-xs text-gray-400">
                            {lastMessage
                              ? lastMessage.senderId === myId
                                ? `You: ${lastMessage.body}`
                                : lastMessage.body
                              : "You matched! Say hello."}
                          </p>

                          {conversation.unreadCount > 0 && (
                            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold">
                              {conversation.unreadCount > 99
                                ? "99+"
                                : conversation.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                }
              )}
            </div>

            <div className="hidden shrink-0 border-t border-white/10 p-4 xl:block">
              <div className="flex items-start gap-3 rounded-xl bg-brand/[0.055] p-4">
                <FaLock className="mt-1 shrink-0 text-brand-light" />
                <p className="text-[11px] leading-6 text-gray-400">
                  Conversations are available only
                  between mutually matched members.
                </p>
              </div>
            </div>
          </aside>

          {/* CHAT AREA */}
          <section
            className={`ll-chat-main min-h-0 min-w-0 flex-1 flex-col ${showConversationList
              ? "hidden xl:flex"
              : "flex"
              }`}
          >
            {!activeConversation ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-brand/10 text-brand">
                  <FaHeart size={40} />
                </div>

                <h2 className="mt-7 font-heading text-2xl font-bold">
                  Your conversations start here
                </h2>

                <p className="mt-4 max-w-sm text-sm leading-7 text-gray-400">
                  Select a matched member to exchange
                  private messages.
                </p>

                <Link
                  to="/discover"
                  className="mt-6 ll-primary rounded-xl px-6 py-3 text-sm font-semibold hover:bg-brand-dark"
                >
                  Discover Members
                </Link>
              </div>
            ) : (
              <>
                {/* ACTIVE CHAT HEADER */}
                <div className="ll-chat-header flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-white/10 px-3 sm:px-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      aria-label="Back to conversations"
                      onClick={() =>
                        setShowConversationList(true)
                      }
                      className="rounded-lg p-2 text-gray-400 hover:bg-white/5 xl:hidden"
                    >
                      <FaArrowLeft />
                    </button>

                    <Avatar
                      src={activeConversation.member.primaryPhoto}
                      name={activeConversation.member.displayName}
                    />

                    <div className="min-w-0">
                      <h2 className="truncate font-heading text-base font-bold sm:text-lg">
                        {activeConversation.member.displayName}
                      </h2>

                      <p className="mt-1 text-xs text-gray-400">
                        {typingMember
                          ? "Typing..."
                          : "Your mutual match"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="hidden items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-3 py-2 text-[11px] text-brand-light sm:flex">
                      <FaHeart />
                      Matched
                    </span>


                  </div>
                </div>

                <details key={activeConversation.matchId} className="border-b border-white/10 bg-dark-card px-4 py-2">
                  <summary className="cursor-pointer text-xs font-semibold text-gray-300">Connection & safety options</summary>
                  <div className="mt-3 flex flex-wrap items-start gap-3 pb-2">
                    <UnmatchButton matchId={activeConversation.matchId} name={activeConversation.member.displayName} onUnmatched={id=>{activeMatchRef.current=null;setActiveMatchId(null);setMessages([]);setDraft("");setConversations(items=>items.filter(item=>item.matchId!==id));setSearchParams({});setShowConversationList(true);}}/>
                    <BlockMemberButton userId={activeConversation.member.userId} name={activeConversation.member.displayName} onBlocked={id=>{activeMatchRef.current=null;setActiveMatchId(null);setMessages([]);setDraft("");setConversations(items=>items.filter(item=>item.member.userId!==id));setSearchParams({});setShowConversationList(true);}}/>
                    <ReportMemberButton userId={activeConversation.member.userId}/>
                  </div>
                </details>
                {/* SOCKET ERROR */}
                {socketError && !connected && (
                  <div className="border-b border-yellow-500/20 bg-yellow-500/10 px-5 py-2 text-xs text-yellow-200">
                    Real-time connection: {socketError}.
                    Messages can still be sent using the API.
                  </div>
                )}

                {/* CHAT MESSAGES */}
                <div
                  ref={messagesContainerRef}
                  onScroll={e=>{const el=e.currentTarget;const near=el.scrollHeight-el.scrollTop-el.clientHeight<100;shouldAutoScrollRef.current=near;setAtBottom(near);}}
                  className="chat-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-5 sm:px-8"
                >
                  {hasMore && (
                    <div className="text-center">
                      <button
                        type="button"
                        disabled={loadingOlder}
                        onClick={loadOlderMessages}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs text-gray-300 hover:bg-white/10 disabled:opacity-50"
                      >
                        {loadingOlder ? (
                          <FaSpinner className="animate-spin" />
                        ) : (
                          <FaRedoAlt />
                        )}
                        Load Earlier Messages
                      </button>
                    </div>
                  )}

                  {loadingMessages && (
                    <div className="flex justify-center py-20">
                      <FaSpinner className="animate-spin text-3xl text-brand" />
                    </div>
                  )}

                  {!loadingMessages &&
                    messages.length === 0 && (
                      <div className="flex h-full flex-col items-center justify-center text-center">
                        <FaHeart className="text-4xl text-brand/50" />

                        <h3 className="mt-5 font-heading text-xl font-bold">
                          Say hello!
                        </h3>

                        <p className="mt-3 max-w-sm text-sm leading-7 text-gray-500">
                          You and{" "}
                          {activeConversation.member.displayName}
                          {" "}liked each other.
                          Start your first conversation.
                        </p>
                        {messagingAccess?.allowed&&<div className="mt-5 flex flex-wrap justify-center gap-2">{["Hey! How is your day going?","What do you enjoy doing on weekends?","Nice to meet you!"].map(prompt=><button key={prompt} type="button" onClick={()=>handleDraftChange(prompt)} className="rounded-full border border-brand/25 bg-brand/10 px-3 py-2 text-xs text-brand-light">{prompt}</button>)}</div>}
                      </div>
                    )}

                  {!loadingMessages &&
                    messages.map((message, index) => {
                      const mine =
                        message.senderId === myId;

                      const previous = messages[index - 1];

                      const showDate =
                        !previous ||
                        formatDate(previous.createdAt) !==
                        formatDate(message.createdAt);

                      return (
                        <div key={message.id}>
                          {showDate && (
                            <div className="mb-6 mt-4 text-center">
                              <span className="rounded-full border border-white/10 bg-white/[0.045] px-4 py-2 text-[11px] text-gray-400">
                                {formatDate(message.createdAt)}
                              </span>
                            </div>
                          )}

                          <div
                            className={`flex ${mine
                              ? "justify-end"
                              : "justify-start"
                              }`}
                          >
                            <div
                              className={`max-w-[85%] sm:max-w-[75%] ${mine
                                ? "items-end"
                                : "items-start"
                                } flex flex-col`}
                            >
                              <div
                                className={`ll-message-bubble rounded-2xl px-4 py-3 text-sm leading-6 whitespace-pre-wrap wrap-break-word ${mine
                                  ? "ll-message-mine rounded-br-sm text-white"
                                  : "ll-message-theirs rounded-bl-sm text-gray-100"
                                  }`}
                              >
                                {message.body}
                              </div>

                              <div className="mt-1.5 flex items-center gap-2 px-1 text-[10px] text-gray-500">
                                {formatTime(message.createdAt)}


                                {mine && (
                                  canSeeReadReceipts && message.readAt ? (
                                    <FaCheckDouble
                                      title="Read"
                                      aria-label="Message read"
                                      className="text-brand-light"
                                    />
                                  ) : (
                                    <FaCheck
                                      title="Sent"
                                      aria-label="Message sent"
                                    />
                                  )
                                )}

                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                  {typingMember && (
                    <div className="flex items-center gap-2 text-xs text-brand-light">
                      <span className="flex gap-1">
                        {[0, 1, 2].map((n) => (
                          <span
                            key={n}
                            className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-light"
                            style={{
                              animationDelay: `${n * 140}ms`,
                            }}
                          />
                        ))}
                      </span>
                      Typing...
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {!atBottom&&messages.length>0&&<button type="button" onClick={()=>{shouldAutoScrollRef.current=true;setAtBottom(true);messagesEndRef.current?.scrollIntoView({block:"end"});}} className="mx-auto my-1 rounded-full border border-brand/30 bg-dark-card px-4 py-2 text-xs text-brand-light">Jump to latest message ↓</button>}
                {/* MESSAGE ERROR */}
                {messageError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 border-t border-red-500/20 bg-red-500/10 px-5 py-3 text-xs text-red-300"
                  >
                    <FaExclamationCircle />
                    {messageError}
                  </div>
                )}



                {!canSeeReadReceipts && (
                  <div className="hidden items-center justify-between gap-3 border-t border-white/10 bg-brand/[0.045] px-5 py-2 sm:flex">
                    <div className="flex items-center gap-3">
                      <FaLock className="text-brand-light" />

                      <div>
                        <p className="text-xs font-semibold text-white">
                          Read Receipts
                        </p>

                        <p className="mt-1 text-[11px] text-gray-500">
                          See when your sent messages have been read.
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/premium"
                      className="flex items-center gap-2 rounded-lg border border-brand/30 bg-brand/10 px-4 py-2 text-xs font-semibold text-brand-light hover:bg-brand/20"
                    >
                      <FaCrown />
                      Unlock
                    </Link>
                  </div>
                )}



                {messagingAccess && (
                  <div className="shrink-0 border-t border-white/10 px-3 py-2 sm:px-5">
                    {!messagingAccess.allowed ? (
                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand/30 bg-brand/[0.07] p-5">
                        <div className="flex items-center gap-3">
                          <FaLock className="text-xl text-brand-light" />

                          <div>
                            <h3 className="font-semibold">
                              Unlock Private Messaging
                            </h3>

                            <p className="mt-1 text-xs leading-6 text-gray-400">
                              Upgrade to Plus
                              to message up to five profiles,
                              or choose VIP for unlimited contacts.
                            </p>
                          </div>
                        </div>

                        <Link
                          to="/premium"
                          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white"
                        >
                          <FaCrown />
                          Upgrade
                        </Link>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <FaComments className="text-brand-light" />

                        {messagingAccess.limit === null
                          ? "VIP: Unlimited profile messaging"
                          : `${messagingAccess.used} of ${messagingAccess.limit
                          } profile contacts used this period`}
                      </div>
                    )}
                  </div>
                )}



                {/* COMPOSER */}
                <div className="ll-chat-header relative shrink-0 border-t border-white/10 px-3 py-3 sm:px-6">
                  {accessError&&<div role="alert" className="mb-2 text-xs text-red-300">{accessError} <button type="button" onClick={loadMessagingAccess} className="underline">Retry</button></div>}
                  {emojiOpen&&<div className="mb-2 flex flex-wrap gap-2 rounded-xl border border-white/10 bg-dark-card p-3" aria-label="Choose emoji">{["😊","❤️","👋","😂","😍","✨","🙌","😉","🌹","👍","☕","🎉"].map(emoji=><button type="button" key={emoji} onClick={()=>{handleDraftChange(draft+emoji);setEmojiOpen(false);}} className="rounded-lg p-2 text-xl hover:bg-white/10">{emoji}</button>)}</div>}
                  <form
                    onSubmit={sendMessage}
                    className="flex items-end gap-3"
                  >
                    <button type="button" aria-label="Choose emoji" aria-expanded={emojiOpen} disabled={!messagingAccess?.allowed||sending} onClick={()=>setEmojiOpen(v=>!v)} className="mb-1 rounded-full border border-white/10 p-3 text-brand-light disabled:opacity-40"><FaRegSmile/></button>
                     <div className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-[#110d18] transition focus-within:border-brand">
                      <textarea
                        value={draft}

                        disabled={
                          !messagingAccess?.allowed || sending
                        }
                        onChange={(event) =>
                          handleDraftChange(event.target.value)
                        }
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter" &&
                            !event.shiftKey &&
                            !event.nativeEvent.isComposing
                          ) {
                            event.preventDefault();
                            sendMessage(event);
                          }
                        }}
                        rows={1}
                        maxLength={2000}
                        placeholder="Write a message..."
                        aria-label="Message text"
                        className="max-h-36 min-h-12 w-full resize-none bg-transparent px-4 py-3.5 text-sm leading-6 text-white outline-none placeholder:text-gray-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!messagingAccess?.allowed || !draft.trim() || sending}
                      aria-label="Send message"
                      className="flex h-13 w-13 shrink-0 items-center justify-center ll-primary rounded-xl text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {sending ? (
                        <FaSpinner className="animate-spin" />
                      ) : (
                        <FaPaperPlane size={17} />
                      )}
                    </button>
                  </form>

                  <div className="mt-3 flex items-center justify-between gap-3 text-[10px] text-gray-500">
                    <span>
                      <span className="hidden sm:inline">Enter to send · Shift + Enter for new line</span><span className="sm:hidden">Private conversation</span>
                    </span>

                    <span className="shrink-0">
                      {draft.length}/2000
                    </span>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-gray-600">
          <FaLock />
          Only matched members can access their conversations.
        </div>
      </main>
    </div>
  );
}
