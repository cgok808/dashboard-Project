// Everyday words for icons that Phosphor names differently
const SYNONYMS = {
  ai: "robot",
  email: "envelope",
  inbox: "envelope",
  exercise: "barbell",
  gym: "barbell",
  home: "house",
  movie: "film",
  photo: "image",
  picture: "image",
  school: "student graduation",
  college: "student graduation",
  search: "magnifying",
  settings: "gear",
  shop: "shopping storefront",
  store: "storefront shopping",
  tv: "television",
  video: "video film",
  work: "briefcase",
};

// Every word typed must match the start of a word in the name
export const matchesIcon = (name, query) => {
  const words = name.split(" ");
  const starts = (text) => words.some((word) => word.startsWith(text));
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every(
      (term) =>
        starts(term) ||
        (Object.hasOwn(SYNONYMS, term) && SYNONYMS[term].split(" ").some(starts))
    );
};
