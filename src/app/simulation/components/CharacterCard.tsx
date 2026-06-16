import React from "react";
import { MapPin, Trash2 } from "lucide-react";
import { Character } from "../types";
import { API_BASE, getImageUrl } from "../constants";

const cn = (...c: any[]) => c.filter(Boolean).join(" ");

export const CharacterCard = ({
  char,
  selectedChar,
  isSelected,
  hasNewMessage,
  locationName,
  onClick,
  onDelete,
}: {
  char: Character;
  selectedChar?: Character | null;
  isSelected: boolean;
  hasNewMessage?: boolean;
  locationName?: string;
  onClick: () => void;
  onDelete?: (e: React.MouseEvent) => void;
}) => {
  const portraitUrl = (char as any).avatar;
  const location = locationName || char.current_state?.location_id || "Unknown";
  const occupation = char.identity?.occupation || "Wanderer";
  const narrative = char.current_state?.narrative;

  const energy = Math.round(char.needs?.energy ?? 50);
  const focus = Math.max(0, 100 - (char.needs?.stress ?? 0));

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "group relative w-full aspect-[3/5] rounded-2xl overflow-hidden cursor-pointer select-none",
        "bg-zinc-900 text-left",
        "transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20",
        isSelected
          ? "ring-2 ring-white/25 shadow-xl shadow-black/50"
          : "ring-1 ring-white/[0.06] hover:ring-white/[0.14]",
      )}
    >
      {/* Image Layer */}
      <div className="absolute inset-0">
        {portraitUrl ? (
          <img
            src={getImageUrl(portraitUrl)}
            alt={char.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-950">
            <span className="text-5xl font-light text-white/10">
              {char.name.charAt(0)}
            </span>
          </div>
        )}
      </div>

      {/* Selected Indicator */}
      {isSelected && (
        <div className="absolute top-3 right-3 z-20">
          <div className="h-2 w-2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
        </div>
      )}

      {/* Delete Button */}
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(e);
          }}
          className="absolute top-3 left-3 z-30 p-2 rounded-full bg-black/40 hover:bg-rose-500/20 text-white/40 hover:text-rose-400 border border-white/10 hover:border-rose-500/30 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-300"
          title="Delete Character"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}

      {/* New Message Badge */}
      {hasNewMessage && !isSelected && (
        <div className="absolute top-3 right-3 z-30">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.5)] animate-pulse">
            <span className="text-[10px] font-bold text-white leading-none">
              !
            </span>
          </div>
        </div>
      )}

      {/* Bottom Content Panel */}
      <div className="absolute inset-x-0 bottom-0 transition-all duration-300 bg-gradient-to-t from-black/85 via-black/50 to-transparent group-hover:from-black/95 group-hover:via-black/85 group-hover:to-black/60">
        <div className="p-4">
          {/* Always Visible */}
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-white tracking-tight truncate">
              {char.name}
            </h3>

            {/* Relationship Status with Selected Character */}
            {selectedChar && String(selectedChar.id) !== String(char.id) && (
              <div className="flex items-center gap-1.5 shrink-0">
                {(() => {
                  const rel = selectedChar.relationships?.find(
                    (r) => String(r.target_id) === String(char.id),
                  );
                  if (!rel) return null;

                  return (
                    <>
                      {rel.romance_score !== undefined &&
                        rel.romance_score > 0.05 && (
                          <div className="flex items-center gap-0.5 text-rose-400 font-mono text-[9px] font-bold bg-rose-500/10 px-1 py-0.5 rounded border border-rose-500/20">
                            <span>❤️</span>
                            <span>{Math.round(rel.romance_score * 100)}%</span>
                          </div>
                        )}
                      {rel.score > 0.6 && (
                        <div className="flex items-center gap-0.5 text-sky-400 font-mono text-[9px] font-bold bg-sky-500/10 px-1 py-0.5 rounded border border-sky-500/20">
                          <span>😊</span>
                          <span>{Math.round(rel.score * 100)}%</span>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>

          <div className="mt-1 flex items-center gap-2 text-[11px] text-white/50">
            <span>{occupation}</span>
            <span className="h-3 w-px bg-white/20" />
            <div className="flex items-center gap-1">
              <MapPin className="h-2.5 w-2.5" />
              <span className="truncate max-w-[100px]">{location}</span>
            </div>
          </div>

          {/* Traits Badges */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(() => {
              const traits = [];
              const pers = (char.personality || "").toLowerCase();
              const occ = (char.identity?.occupation || "").toLowerCase();

              if (
                occ.includes("adult star") ||
                occ.includes("escort") ||
                occ.includes("porn")
              )
                traits.push({
                  label: "PRO",
                  color:
                    "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
                });

              if (
                pers.includes("promiscuous") ||
                pers.includes("lustful") ||
                pers.includes("horny") ||
                pers.includes("slut") ||
                pers.includes("whore")
              )
                traits.push({
                  label: "LUST",
                  color: "bg-rose-500/20 text-rose-400 border-rose-500/30",
                });

              if (pers.includes("kind") || pers.includes("gentle"))
                traits.push({
                  label: "KIND",
                  color: "bg-sky-500/20 text-sky-400 border-sky-500/30",
                });

              if (
                pers.includes("aggressive") ||
                pers.includes("mean") ||
                pers.includes("hostile")
              )
                traits.push({
                  label: "HOSTILE",
                  color:
                    "bg-orange-500/20 text-orange-400 border-orange-500/30",
                });

              return traits.map((t, i) => (
                <span
                  key={i}
                  className={cn(
                    "px-1.5 py-0.5 rounded-sm text-[8px] font-black tracking-tighter border",
                    t.color,
                  )}
                >
                  {t.label}
                </span>
              ));
            })()}
          </div>

          {/* Hover Reveal - Smooth Expand */}
          <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-out">
            <div className="overflow-hidden">
              {narrative && (
                <p className="mt-3 text-[13px] leading-relaxed text-white/75 line-clamp-3">
                  {narrative}
                </p>
              )}

              {char.goal?.plan && char.goal.plan.length > 0 && (
                <div className="mt-3 bg-indigo-500/10 border border-indigo-500/20 rounded-md p-2">
                  <div className="flex items-center justify-between text-[9px] uppercase tracking-wider font-bold text-indigo-400 mb-1">
                    <span>Strategic Step</span>
                    <span>
                      {(char.goal.current_step || 0) + 1} /{" "}
                      {char.goal.plan.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-indigo-100 line-clamp-2 italic leading-tight">
                    "{char.goal.plan[char.goal.current_step || 0]}"
                  </p>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[11px]">
                <div className="flex items-center gap-1.5 text-white/50">
                  <span>Energy</span>
                  <span
                    className={cn(
                      "font-medium",
                      energy < 30 ? "text-amber-400" : "text-white/90",
                    )}
                  >
                    {energy}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-white/50">
                  <span>Focus</span>
                  <span className="font-medium text-white/90">{focus}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
