// Apps live in numbered slots, shown in pages of seven. The arrow tile takes the
// eighth place and moves between pages. Empty slots are null.
export const PAGE_SIZE = 7;

export const DEFAULT_APPS = [
  { name: "YouTube", url: "https://youtube.com/", icon: "youtube" },
  { name: "Reddit", url: "https://reddit.com/", icon: "reddit" },
  { name: "Spotify", url: "https://spotify.com/", icon: "spotify" },
  { name: "Steam", url: "https://store.steampowered.com/", icon: "steam" },
  { name: "GitHub", url: "https://github.com/", icon: "github" },
  { name: "Google Drive", url: "https://drive.google.com/", icon: "drive" },
  { name: "Gmail", url: "https://mail.google.com/", icon: "mail" },
  { name: "Lamaku", url: "https://lamaku.hawaii.edu/d2l/home", icon: "school" },
];

const fill = (list, size) =>
  Array.from({ length: size }, (_, i) => list[i] ?? null);

// While editing there is always one empty page at the end to add to
export const getPages = (apps, isEditing) => {
  const count = Math.ceil(apps.length / PAGE_SIZE) + (isEditing ? 1 : 0);
  const pages = Array.from({ length: count }, (_, i) => {
    const start = i * PAGE_SIZE;
    return { start, slots: fill(apps.slice(start, start + PAGE_SIZE), PAGE_SIZE) };
  });
  return isEditing ? pages : pages.filter((page) => page.slots.some(Boolean));
};

export const setSlot = (apps, slot, app) => {
  const next = fill(apps, Math.max(apps.length, slot + 1));
  next[slot] = app;
  while (next.length && !next.at(-1)) next.pop();
  return next;
};

// Accepts "github.com" as well as full links; returns null for anything else
export const toUrl = (text) => {
  const trimmed = text.trim();
  try {
    const url = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    );
    const isSite = url.hostname.includes(".") || url.hostname === "localhost";
    return isSite ? url.href : null;
  } catch {
    return null;
  }
};

const KNOWN_SITES = {
  "youtube.com": ["YouTube", "youtube"],
  "reddit.com": ["Reddit", "reddit"],
  "spotify.com": ["Spotify", "spotify"],
  "steampowered.com": ["Steam", "steam"],
  "github.com": ["GitHub", "github"],
  "drive.google.com": ["Google Drive", "drive"],
  "mail.google.com": ["Gmail", "mail"],
  "calendar.google.com": ["Google Calendar", "calendar"],
  "maps.google.com": ["Google Maps", "map"],
  "outlook.com": ["Outlook", "mail"],
  "discord.com": ["Discord", "discord"],
  "instagram.com": ["Instagram", "instagram"],
  "tiktok.com": ["TikTok", "tiktok"],
  "twitch.tv": ["Twitch", "twitch"],
  "x.com": ["X", "x"],
  "facebook.com": ["Facebook", "facebook"],
  "linkedin.com": ["LinkedIn", "linkedin"],
  "pinterest.com": ["Pinterest", "pinterest"],
  "whatsapp.com": ["WhatsApp", "whatsapp"],
  "figma.com": ["Figma", "figma"],
  "notion.so": ["Notion", "notion"],
  "notion.com": ["Notion", "notion"],
  "slack.com": ["Slack", "slack"],
  "soundcloud.com": ["SoundCloud", "soundcloud"],
  "amazon.com": ["Amazon", "amazon"],
  "netflix.com": ["Netflix", "film"],
  "claude.ai": ["Claude", "chat"],
  "chatgpt.com": ["ChatGPT", "chat"],
};

// Suggests a name and icon from a link: known sites get their logo, and
// anything else gets its own first letter
export const describeUrl = (href) => {
  const host = new URL(href).hostname.replace(/^www\./, "");
  const match = Object.keys(KNOWN_SITES).find(
    (site) => host === site || host.endsWith(`.${site}`)
  );
  if (match) {
    const [name, icon] = KNOWN_SITES[match];
    return { name, icon };
  }
  const label = host.split(".").at(-2) ?? host;
  return { name: label[0].toUpperCase() + label.slice(1), icon: "letter" };
};
