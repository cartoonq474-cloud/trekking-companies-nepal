import { getCompanyLogo } from "@/lib/data/logos";

interface CompanyLogoProps {
  slug: string;
  name: string;
  size?: number;
  onDark?: boolean;
}

function getInitials(name: string): string {
  const words = name
    .replace(/&/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "TC";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function CompanyLogo({ slug, name, size = 48, onDark = false }: CompanyLogoProps) {
  const logo = getCompanyLogo(slug);
  const fontSize = size <= 30 ? 11 : size <= 44 ? 13 : 16;

  if (logo) {
    const padClass = size <= 32 ? "p-1" : "p-1.5";
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 rounded-lg bg-white border border-stone-200 overflow-hidden ${padClass}`}
        style={{ width: size, height: size }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logo.file}
          alt={`${name} logo`}
          width={size}
          height={size}
          decoding="async"
          className="w-full h-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={
        onDark
          ? "inline-flex items-center justify-center shrink-0 rounded-lg bg-[#16344D] border border-white/25 text-white font-heading font-semibold tracking-tight select-none shadow-sm"
          : "inline-flex items-center justify-center shrink-0 rounded-lg bg-[#0C1E2E] text-white font-heading font-semibold tracking-tight select-none"
      }
      style={{ width: size, height: size, fontSize }}
    >
      {getInitials(name)}
    </span>
  );
}
