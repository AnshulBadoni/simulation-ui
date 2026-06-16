import React, { useState } from "react";
import { Pencil, Trash2, MessageSquare, Zap, ArrowRight } from "lucide-react";

const cn = (...c: any[]) => c.filter(Boolean).join(" ");

// ---------- TIME HELPERS ----------

const formatTime = (ts: string) => {
  if (!ts) return "";
  try {
    const d = new Date(ts);
    const now = new Date();
    const sec = Math.floor((now.getTime() - d.getTime()) / 1000);

    if (sec < 60) return "Just now";
    if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
    if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;

    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

// "Today", "Yesterday", etc.
const formatDay = (ts: string) => {
  const d = new Date(ts);
  const now = new Date();

  const isToday = d.toDateString() === now.toDateString();

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);

  const isYesterday = d.toDateString() === yesterday.toDateString();

  if (isToday) return "Today";
  if (isYesterday) return "Yesterday";

  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// ---------- COLOR SYSTEM ----------

const getEventStyle = (log: any, isConv: boolean) => {
  if (isConv) {
    return {
      accent: "bg-emerald-400",
      text: "text-emerald-400",
      icon: <MessageSquare className="w-3.5 h-3.5" />,
    };
  }

  const e = log.event || log;
  const msg = (e.message || e.narrative || e.text || "").toLowerCase();

  // Custom Intimacy Icons & Colors
  if (msg.includes("professional encounter") || msg.includes("paid $")) {
    return {
      accent: "bg-emerald-500",
      text: "text-emerald-400",
      icon: <div className="text-[10px] grayscale-0">💼</div>,
    };
  }
  if (
    msg.includes("satisfied my urges") ||
    msg.includes("casual encounter") ||
    msg.includes("lustful")
  ) {
    return {
      accent: "bg-rose-500",
      text: "text-rose-400",
      icon: <div className="text-[10px] grayscale-0">🔥</div>,
    };
  }
  if (msg.includes("intimate moment") || msg.includes("romantic")) {
    return {
      accent: "bg-pink-500",
      text: "text-pink-400",
      icon: <div className="text-[10px] grayscale-0">❤️</div>,
    };
  }

  if (e.type === "player_interaction") {
    return {
      accent: "bg-violet-400",
      text: "text-violet-300",
      icon: <Zap className="w-3.5 h-3.5" />,
    };
  }
  // ... rest of the logic

  if (e.type === "action") {
    return {
      accent: "bg-amber-400",
      text: "text-amber-300",
      icon: <Zap className="w-3.5 h-3.5" />,
    };
  }

  if (e.type === "world_event") {
    return {
      accent: "bg-sky-400",
      text: "text-sky-300",
      icon: <Zap className="w-3.5 h-3.5" />,
    };
  }

  return {
    accent: "bg-gray-400",
    text: "text-white",
    icon: <Zap className="w-3.5 h-3.5" />,
  };
};

// ---------- COMPONENT ----------

export const EventLog = ({
  events,
  conversations,
  onDeleteEvent,
  onEditEvent,
  onDeleteConversation,
  onEditConversation,
  onClearAllLogs,
  onOpenLocation,
}: {
  events: any[];
  conversations: any[];
  onDeleteEvent: (id: string) => void;
  onEditEvent: (id: string, description: string) => void;
  onDeleteConversation: (id: string) => void;
  onEditConversation: (id: string, log: any) => void;
  onClearAllLogs: () => void;
  onOpenLocation: (id: string) => void;
}) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpanded((prev: any) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const allLogs = [
    ...events.map((e) => ({ ...e, kind: "event" })),
    ...conversations.map((c) => ({ ...c, kind: "conversation" })),
  ].sort((a: any, b: any) => {
    const tA = a.created_at || a.timestamp;
    const tB = b.created_at || b.timestamp;
    return new Date(tB || 0).getTime() - new Date(tA || 0).getTime();
  });

  if (allLogs.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center px-4 py-12">
        <div className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center mb-3">
          <ArrowRight className="w-4 h-4 text-white/30" />
        </div>
        <p className="text-sm font-medium text-white/70">No events yet</p>
        <p className="text-xs text-white/40 mt-1">
          Advance the world to start logging.
        </p>
      </div>
    );
  }

  let lastDay: string | null = null;

  return (
    <div className="px-3 pb-6 space-y-1">
      {allLogs.map((log) => {
        const id = String(log._id);
        const ts = log.created_at || log.timestamp;
        const time = formatTime(ts);
        const day = formatDay(ts);
        const isConv = log.kind === "conversation";

        const { accent, text, icon } = getEventStyle(log, isConv);

        let title = "";
        let description = "";

        if (isConv) {
          title = log.participants?.join(", ") || "Unknown";
          description =
            log.dialogue?.[log.dialogue.length - 1]?.text || "New conversation";
        } else {
          const e = log.event || log;

          if (e.type === "player_interaction") {
            title = `Divine · ${e.character_name}`;
            description = e.message;
          } else if (e.type === "action" || e.character_name) {
            title = `Memory of ${e.character_name || "Unknown"}`;
            description =
              e.narrative ||
              e.reason ||
              `${e.action}${e.target && e.target !== "none" ? ` @ ${e.target}` : ""}`;
          } else if (e.type === "world_event") {
            title = "World Event: News";
            description = e.message;
          } else {
            title = "System";
            description = e.reason || JSON.stringify(e);
          }
        }

        const isExpanded: boolean = !!expanded[id];
        const isLong = description.length > 140;

        const showSeparator = day !== lastDay;
        lastDay = day;

        return (
          <React.Fragment key={id}>
            {/* DAY SEPARATOR */}
            {showSeparator && (
              <div className="flex items-center gap-3 py-2">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-xs text-white/40">{day}</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>
            )}

            {/* CARD */}
            <div className="group relative rounded-lg p-4 bg-[#131316]/40 hover:bg-[#131316] transition-all animate-fade-in">
              {/* HEADER */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      "inline-flex items-center justify-center w-6 h-6 rounded-full text-black",
                      accent,
                    )}
                  >
                    {icon}
                  </span>

                  <div className="flex flex-col min-w-0">
                    <span
                      className={cn("text-sm font-semibold truncate", text)}
                    >
                      {title}
                    </span>
                    <span className="text-xs text-white/50">{time}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() =>
                      isConv
                        ? onEditConversation(id, log)
                        : onEditEvent(id, description)
                    }
                    className="p-1.5 rounded-md hover:bg-white/10 text-white/50 hover:text-white"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>

                  <button
                    onClick={() =>
                      isConv ? onDeleteConversation(id) : onDeleteEvent(id)
                    }
                    className="p-1.5 rounded-md hover:bg-red-500/10 text-white/50 hover:text-red-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* DESCRIPTION */}
              <div
                className="cursor-pointer"
                onClick={() => (isLong || isConv) && toggleExpand(id)}
              >
                {isConv && isExpanded ? (
                  <div className="space-y-2 pl-6 pr-4 py-1 text-[14px] border-l border-white/10 ml-6 my-2">
                    {log.dialogue?.map((d: any, idx: number) => (
                      <div key={idx} className="leading-relaxed">
                        <span className="font-semibold text-white/70">{d.speaker}: </span>
                        <span className="text-white/95">{d.text}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p
                    className={cn(
                      "text-[14px] leading-relaxed text-white/90 px-6 break-words",
                      !isExpanded && "line-clamp-3",
                    )}
                  >
                    {description}
                  </p>
                )}

                {(isLong || isConv) && (
                  <span className="text-xs text-white/40 pl-[30px]">
                    {isExpanded ? "Show less" : "Read more"}
                  </span>
                )}
              </div>

              {/* FOOTER */}
              {isConv && log.dialogue?.length > 1 && (
                <div className="mt-3 pt-3 border-t border-white/10 pl-[30px] pr-8">
                  <p className="text-xs text-white/50 uppercase tracking-wide">
                    {log.dialogue.length} turns
                    {log.location && (
                      <>
                        <span> • </span>
                        <span
                          className={cn(
                            log.location_id
                              ? "cursor-pointer hover:text-indigo-400 hover:underline"
                              : "",
                          )}
                          onClick={() =>
                            log.location_id && onOpenLocation(log.location_id)
                          }
                        >
                          {log.location}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}

      {/* CLEAR */}
      {onClearAllLogs && allLogs.length > 5 && (
        <div className="flex justify-center pt-4">
          <button
            onClick={onClearAllLogs}
            className="text-xs text-white/40 hover:text-red-400"
          >
            Clear All History
          </button>
        </div>
      )}
    </div>
  );
};
