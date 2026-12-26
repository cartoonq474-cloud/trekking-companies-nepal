"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, CheckSquare, ClipboardCopy, RotateCcw, Square } from "lucide-react";

interface ChecklistItem {
  id: string;
  section: string;
  prompt: string;
  why: string;
}

const ROUTES = [
  { slug: "everest-base-camp", name: "Everest Base Camp (Khumbu)" },
  { slug: "manaslu-circuit", name: "Manaslu Circuit (RAP)" },
  { slug: "annapurna-base-camp", name: "Annapurna Base Camp (ACAP)" },
  { slug: "annapurna-circuit", name: "Annapurna Circuit (ACAP)" },
  { slug: "langtang-valley", name: "Langtang Valley (Langtang NP)" },
  { slug: "upper-mustang", name: "Upper Mustang (RAP)" },
  { slug: "kanchenjunga", name: "Kanchenjunga (RAP)" },
];

export function BookingChecklistClient() {
  const [routeSlug, setRouteSlug] = useState("everest-base-camp");
  const [operatorRole, setOperatorRole] = useState<"direct_nepal_operator" | "intl_reseller_dmc">(
    "direct_nepal_operator"
  );
  const [isSolo, setIsSolo] = useState(false);
  const [isWoman, setIsWoman] = useState(false);
  const [isFirstTimer, setIsFirstTimer] = useState(true);
  const [isLuxuryPrivate, setIsLuxuryPrivate] = useState(false);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const items = useMemo<ChecklistItem[]>(() => {
    const list: ChecklistItem[] = [];

    if (operatorRole === "direct_nepal_operator") {
      list.push(
        {
          id: "legal-ocr",
          section: "1. Legal & registry checks",
          prompt:
            "Confirm exact registered legal entity name (Pvt. Ltd.), OCR CAMIS number, and active TAAN / TAAN Gandaki ID.",
          why: "Separates licensed Nepal operators from informal brokers.",
        },
        {
          id: "legal-direct",
          section: "1. Legal & registry checks",
          prompt:
            "Confirm the company directly employs your trekking guide (rather than subcontracting without disclosure).",
          why: "Establishes clear safety, insurance, and refund accountability.",
        }
      );
    } else {
      list.push(
        {
          id: "legal-bond",
          section: "1. Legal & registry checks",
          prompt:
            "Verify active consumer financial protection ID (e.g., UK CAA ATOL, ABTA, or ABTOT) for your booking currency.",
          why: "Justifies the higher overseas price premium with statutory insolvency protection.",
        },
        {
          id: "legal-partner",
          section: "1. Legal & registry checks",
          prompt: "Ask which licensed local partner agency in Kathmandu runs the ground trek in Nepal.",
          why: "Clarifies local guide oversight and emergency escalation responsibility.",
        }
      );
    }

    list.push(
      {
        id: "cost-allin",
        section: "2. All-in cost & hidden exclusions",
        prompt:
          "Confirm in writing which items are included: domestic flights, permits, trail meals (B/L/D), city hotel nights, drinking water, showers/Wi-Fi/charging, and tipping norms.",
        why: "Exclusions routinely add $350–$900+ on top of an advertised base price.",
      },
      {
        id: "cost-cancel",
        section: "2. All-in cost & hidden exclusions",
        prompt:
          "Verify deposit percentage, refund/rescheduling window, and single-supplement charges before transferring funds.",
        why: "Avoids non-refundable deposit disputes if flight dates shift.",
      }
    );

    if (routeSlug === "everest-base-camp") {
      list.push(
        {
          id: "route-ramechhap",
          section: "3. Route-specific rules & logistics",
          prompt:
            "Confirm whether Lukla departures divert to Ramechhap (Manthali), whether the 4–5 hr round-trip transfer is included (~$70 baseline), and the exact departure hour.",
          why: "Peak-season diversions add early-morning drives and hidden vehicle fees.",
        },
        {
          id: "route-delay",
          section: "3. Route-specific rules & logistics",
          prompt:
            "Confirm who pays extra Lukla/Manthali/Kathmandu hotel nights and meals if weather delays flights for 1–3 days — and build 2 buffer days before your international flight.",
          why: "Weather cancellations are the single most common source of surprise EBC costs.",
        }
      );
    } else if (routeSlug === "manaslu-circuit") {
      list.push(
        {
          id: "route-manaslu-rap",
          section: "3. Route-specific rules & logistics",
          prompt: isSolo
            ? "Confirm the agency files your individual solo Restricted Area Permit (RAP) directly via the Department of Immigration portal (March 2026 reform removed the 2-trekker minimum; licensed guide remains mandatory)."
            : "Confirm the agency files Manaslu RAP + MCAP + ACAP permits directly via the Department of Immigration portal with seasonal fee breakdown.",
          why: "Prevents legacy 'second ghost permit' markups and invalid permits.",
        },
        {
          id: "route-manaslu-jeep",
          section: "3. Route-specific rules & logistics",
          prompt:
            "Confirm overland jeep vs. local bus trailhead transport (Machha Khola / Dharapani) and whether seat upgrades cost extra.",
          why: "Long mountain road days differ greatly in comfort and safety.",
        }
      );
    } else if (routeSlug === "upper-mustang") {
      list.push(
        {
          id: "route-mustang-rap",
          section: "3. Route-specific rules & logistics",
          prompt:
            "Confirm the exact number of Upper Mustang restricted-area days included ($50/day per person; traditionally $500 10-day baseline) plus your ACAP permit.",
          why: "Upper Mustang carries Nepal's highest statutory permit fee, so missing or understated days add $50+/day fast.",
        },
        {
          id: "route-mustang-jomsom",
          section: "3. Route-specific rules & logistics",
          prompt:
            "Confirm whether Pokhara–Jomsom flights are included and what the 4WD overland jeep backup costs if high winds cancel flights.",
          why: "Jomsom flights cancel frequently in late morning winds; overland jeep backup prevents missed return flights.",
        }
      );
    } else if (routeSlug === "kanchenjunga") {
      list.push(
        {
          id: "route-kanchenjunga-rap",
          section: "3. Route-specific rules & logistics",
          prompt:
            "Confirm Kanchenjunga RAP fees ($20/week for first 4 weeks, $25/week thereafter), KCAP permit, and whether your itinerary covers North Base Camp, South Base Camp, or both.",
          why: "Single-base-camp vs. full North & South circuits differ sharply in duration and cost.",
        },
        {
          id: "route-kanchenjunga-transit",
          section: "3. Route-specific rules & logistics",
          prompt:
            "Confirm Kathmandu–Bhadrapur domestic flights versus overland jeep days, plus remote satellite/helicopter evacuation procedures for eastern Nepal.",
          why: "Kanchenjunga is far from Kathmandu hospitals and has limited road access.",
        }
      );
    } else {
      list.push({
        id: "route-acap-langtang",
        section: "3. Route-specific rules & logistics",
        prompt:
          "Confirm statutory ACAP / Langtang NP entry permits, TIMS equivalent, and mandatory-guide QR checkpoint compliance (plus non-SAARC vs. SAARC nationality tier).",
        why: "Eliminates checkpoint refusals and nationality pricing surprises.",
      });
    }

    list.push(
      {
        id: "rescue-hotline",
        section: "4. Evacuation & rescue-fraud protection",
        prompt:
          "Confirm the agency agrees to contact your insurer's 24/7 assistance hotline BEFORE authorizing any non-life-threatening helicopter charter.",
        why: "Protects against unnecessary rescue flights and multi-billed shuttle claims.",
      },
      {
        id: "rescue-acclim",
        section: "4. Evacuation & rescue-fraud protection",
        prompt: isFirstTimer
          ? "Verify the itinerary includes recommended acclimatization rest days (e.g., 2 rest days for EBC, 1 for AC/Manaslu) and your guide carries a pulse oximeter and medical kit."
          : "Confirm daily elevation gain caps and emergency descent plan if mild AMS worsens.",
        why: "Rushed itineraries increase AMS risk and expensive evacuation exposure.",
      }
    );

    if (routeSlug === "everest-base-camp") {
      list.push({
        id: "rescue-hra",
        section: "4. Evacuation & rescue-fraud protection",
        prompt:
          "Save independent Himalayan Rescue Association (HRA) clinic locations (Pheriche / Machermo) for unbiased altitude checks.",
        why: "Provides independent medical evaluation outside commercial agency referrals.",
      });
    }

    list.push({
      id: "welfare-porter",
      section: "5. Staff welfare & traveler fit",
      prompt:
        "Confirm written porter maximum load limit (typically 20–25 kg), porter ratio (e.g., 1:2), and guide/porter medical and helicopter evacuation insurance.",
      why: "Core indicator of responsible operational standards.",
    });

    if (isWoman) {
      list.push({
        id: "fit-female-guide",
        section: "5. Staff welfare & traveler fit",
        prompt:
          "If requesting a female trekking guide, confirm availability and name assignment in writing prior to paying the deposit.",
        why: "Seasonal demand for licensed female guides outstrips supply during peak windows.",
      });
    }

    if (isLuxuryPrivate) {
      list.push({
        id: "fit-luxury-lodges",
        section: "5. Staff welfare & traveler fit",
        prompt:
          "Confirm exact mountain lodge brands by village (e.g., Yeti Mountain Home / Everest Summit Lodges) and private attached-bath room availability at high altitude.",
        why: "Distinguishes true luxury lodge access from marketing labels.",
      });
    }

    if (isSolo) {
      list.push({
        id: "fit-solo-supp",
        section: "5. Staff welfare & traveler fit",
        prompt:
          "Confirm single-room availability and exact solo supplement fee across Kathmandu hotels and peak-season mountain teahouses.",
        why: "Peak-season mountain lodges sometimes share rooms unless confirmed upfront.",
      });
    }

    return list;
  }, [isFirstTimer, isLuxuryPrivate, isSolo, isWoman, operatorRole, routeSlug]);

  const sections = useMemo(() => {
    const map = new Map<string, ChecklistItem[]>();
    for (const item of items) {
      const existing = map.get(item.section) ?? [];
      existing.push(item);
      map.set(item.section, existing);
    }
    return Array.from(map.entries());
  }, [items]);

  const checkedCount = items.filter((item) => checkedIds[item.id]).length;
  const progressPct = items.length > 0 ? Math.round((checkedCount / items.length) * 100) : 0;

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async () => {
    const routeName = ROUTES.find((r) => r.slug === routeSlug)?.name ?? routeSlug;
    const text = [
      `Hello, before confirming my deposit for the ${routeName} trek, could you please confirm the following in writing?`,
      "",
      ...items.map((item, idx) => `${idx + 1}. ${item.prompt}`),
      "",
      "Thank you!",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Customizer Card */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="chk-route"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Target route
            </label>
            <select
              id="chk-route"
              value={routeSlug}
              onChange={(e) => setRouteSlug(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
            >
              {ROUTES.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="chk-role"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Operator type
            </label>
            <select
              id="chk-role"
              value={operatorRole}
              onChange={(e) =>
                setOperatorRole(e.target.value as "direct_nepal_operator" | "intl_reseller_dmc")
              }
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
            >
              <option value="direct_nepal_operator">
                Nepal-based operator (Kathmandu / Pokhara)
              </option>
              <option value="intl_reseller_dmc">International brand / overseas operator</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-stone-700">
            Traveler profile (adds tailored questions)
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Solo traveler", state: isSolo, set: setIsSolo },
              { label: "Woman traveler", state: isWoman, set: setIsWoman },
              { label: "First-time high altitude", state: isFirstTimer, set: setIsFirstTimer },
              { label: "Luxury / private", state: isLuxuryPrivate, set: setIsLuxuryPrivate },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                aria-pressed={opt.state}
                onClick={() => opt.set(!opt.state)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  opt.state
                    ? "bg-[#0D6E6E] text-white border-[#0D6E6E]"
                    : "bg-[#FAF8F5] text-stone-700 border-stone-200 hover:border-[#0D6E6E]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dark Navy Progress & Copy Action Bar */}
      <div className="bg-[#0C1E2E] text-white rounded-2xl p-5 sm:p-6 shadow-[0_6px_20px_rgba(12,30,46,0.12)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-xs text-teal-200 font-medium">Pre-deposit progress</div>
            <div className="font-heading font-bold text-2xl tabular-nums">
              {checkedCount} of {items.length} checked
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              {copied ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ClipboardCopy className="w-4 h-4" aria-hidden="true" />
              )}
              {copied ? "Copied!" : "Copy questions for email / WhatsApp"}
            </button>
            <button
              type="button"
              onClick={() => setCheckedIds({})}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-semibold px-3.5 py-2.5 rounded-full transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0D6E6E] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Checklist Sections */}
      <div className="space-y-5">
        {sections.map(([sectionTitle, sectionItems]) => (
          <section
            key={sectionTitle}
            className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-[0_1px_2px_rgba(12,30,46,0.06)]"
          >
            <h2 className="bg-[#FAF8F5] border-b border-stone-200 px-5 py-3.5 font-heading font-bold text-sm sm:text-base text-[#0C1E2E]">
              {sectionTitle}
            </h2>
            <ul className="divide-y divide-stone-100">
              {sectionItems.map((item) => {
                const done = Boolean(checkedIds[item.id]);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-pressed={done}
                      className={`w-full text-left px-5 py-4 flex items-start gap-3 transition-colors hover:bg-[#FAF8F5]/70 ${
                        done ? "bg-emerald-50/50" : ""
                      }`}
                    >
                      {done ? (
                        <CheckSquare
                          className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="w-5 h-5 text-stone-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div className="space-y-1">
                        <div
                          className={`text-sm font-medium leading-relaxed ${
                            done ? "line-through text-stone-500" : "text-[#0C1E2E]"
                          }`}
                        >
                          {item.prompt}
                        </div>
                        <div className="text-xs text-stone-600">{item.why}</div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 text-sm font-semibold">
        <Link href="/tools/cost-calculator/" className="text-[#0D6E6E] hover:underline">
          Open Trek Cost Calculator →
        </Link>
        <Link href="/verify/" className="text-[#0C1E2E] hover:text-[#0D6E6E] hover:underline">
          Check operator credentials →
        </Link>
      </div>
    </div>
  );
}
