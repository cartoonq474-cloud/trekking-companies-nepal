import manifest from "./logos.generated.json";

interface LogoEntry {
  file: string;
  sourceUrl: string;
  kind: string;
  fetchedAt: string;
}

const typedManifest = manifest as unknown as Record<string, LogoEntry | Record<string, string>>;

export function getCompanyLogo(slug: string): { file: string } | null {
  if (slug.startsWith("_")) return null;
  const entry = typedManifest[slug];
  if (!entry || typeof (entry as LogoEntry).file !== "string") {
    return null;
  }
  return { file: (entry as LogoEntry).file };
}
