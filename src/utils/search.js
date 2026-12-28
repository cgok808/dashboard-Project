export const engines = {
  r: { name: "Reddit", url: (q) => `https://www.reddit.com/search/?q=${q}` },
  yt: {
    name: "YouTube",
    url: (q) => `https://www.youtube.com/results?search_query=${q}`,
  },
  am: { name: "Amazon", url: (q) => `https://www.amazon.com/s?k=${q}` },
  sp: { name: "Spotify", url: (q) => `https://open.spotify.com/search/${q}` },
};

// "yt lofi" searches YouTube for "lofi"; anything else goes to Google
export const getSearch = (query) => {
  const [prefix, ...rest] = query.trim().split(/\s+/);
  if (Object.hasOwn(engines, prefix)) {
    const { name, url } = engines[prefix];
    return { name, url: url(encodeURIComponent(rest.join(" "))) };
  }
  return {
    name: "Google",
    url: `https://www.google.com/search?q=${encodeURIComponent(query.trim())}`,
  };
};
