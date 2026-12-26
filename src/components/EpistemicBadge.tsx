"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, Clock, FileText, MinusCircle, Slash, X } from "lucide-react";
import type { EpistemicState } from "@/lib/validation/schemas";

interface EpistemicBadgeProps {
  state: EpistemicState;
  labelOverride?: string;
  sourceTitle?: string;
  sourceType?: string;
  verifiedAt?: string;
  notes?: string;
}

const STATE_CONFIG: Record<
  EpistemicState,
  {
    label: string;
    bg: string;
    ink: string;
    border: string;
    icon: React.ComponentType<{ className?: string }>;
    explanation: string;
  }
> = {
  verified: {
    label: "Verified",
    bg: "var(--status-verified-bg)",
    ink: "var(--status-verified-ink)",
    border: "var(--status-verified-border)",
    icon: CheckCircle2,
    explanation: "Corroborated via official registry record, local check, or written verification.",
  },
  company_disclosed: {
    label: "Company-Reported",
    bg: "var(--status-disclosed-bg)",
    ink: "var(--status-disclosed-ink)",
    border: "var(--status-disclosed-border)",
    icon: FileText,
    explanation: "Stated on official company website or questionnaire; not independently audited.",
  },
  not_publicly_documented: {
    label: "Not Documented",
    bg: "var(--status-undocumented-bg)",
    ink: "var(--status-undocumented-ink)",
    border: "var(--status-undocumented-border)",
    icon: MinusCircle,
    explanation:
      "Checked public sources; policy is not published. Neutral status — does not imply unsafe or poor practice.",
  },
  not_applicable: {
    label: "N/A",
    bg: "var(--status-na-bg)",
    ink: "var(--status-na-ink)",
    border: "var(--status-na-border)",
    icon: Slash,
    explanation: "Legitimately outside this entity's jurisdiction or operating model.",
  },
  disputed_under_review: {
    label: "Under Review",
    bg: "var(--status-review-bg)",
    ink: "var(--status-review-ink)",
    border: "var(--status-review-border)",
    icon: Clock,
    explanation: "A formal factual update or right-of-reply inquiry is currently being verified.",
  },
};

export function EpistemicBadge({
  state,
  labelOverride,
  sourceTitle,
  sourceType,
  verifiedAt,
  notes,
}: EpistemicBadgeProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placeAbove: boolean } | null>(
    null
  );
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const cfg = STATE_CONFIG[state];
  const Icon = cfg.icon;
  const hasPopover = Boolean(sourceTitle || verifiedAt || notes);

  const computeCoords = () => {
    const el = buttonRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const popoverWidth = 288;
    const clampedLeft = Math.max(12, Math.min(rect.left, window.innerWidth - popoverWidth - 12));
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < 220 && rect.top > 220;
    const top = placeAbove ? rect.top - 8 : rect.bottom + 8;
    setCoords({ top, left: clampedLeft, placeAbove });
  };

  useEffect(() => {
    if (!open) return;

    computeCoords();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        dialogRef.current &&
        !dialogRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleCloseOnMove = () => setOpen(false);

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("scroll", handleCloseOnMove, true);
    window.addEventListener("resize", handleCloseOnMove);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("scroll", handleCloseOnMove, true);
      window.removeEventListener("resize", handleCloseOnMove);
    };
  }, [open]);

  const handleToggle = () => {
    if (!hasPopover) return;
    if (!open) computeCoords();
    setOpen((v) => !v);
  };

  return (
    <span className="inline-flex items-center">
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={hasPopover ? open : undefined}
        style={{
          backgroundColor: cfg.bg,
          color: cfg.ink,
          borderColor: cfg.border,
        }}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium leading-5 whitespace-nowrap ${
          hasPopover ? "cursor-pointer hover:opacity-90" : "cursor-default"
        }`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{labelOverride ?? cfg.label}</span>
      </button>

      {open &&
        hasPopover &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={dialogRef}
            role="dialog"
            aria-label="Provenance details"
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              transform: coords.placeAbove ? "translateY(-100%)" : undefined,
              width: "288px",
              zIndex: 9999,
            }}
            className="bg-white border border-subtleBorder rounded-xl shadow-cardHover p-3 text-left"
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-inkPrimary">{cfg.label}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close provenance details"
                className="text-inkMuted hover:text-inkPrimary"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-inkSecondary leading-relaxed mb-2">{cfg.explanation}</p>
            {sourceTitle && (
              <div className="text-[11px] text-inkPrimary">
                <span className="font-mono text-inkMuted">Source:</span> {sourceTitle}
              </div>
            )}
            {sourceType && (
              <div className="text-[11px] font-mono text-inkMuted mt-0.5">
                Type: {sourceType.replace(/_/g, " ")}
              </div>
            )}
            {verifiedAt && (
              <div className="text-[11px] font-mono text-inkMuted mt-0.5">
                Checked: {verifiedAt}
              </div>
            )}
            {notes && (
              <p className="text-[11px] text-inkSecondary mt-1.5 border-t pt-1.5">{notes}</p>
            )}
          </div>,
          document.body
        )}
    </span>
  );
}
