import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_APPS,
  describeUrl,
  getPages,
  setSlot,
  toUrl,
} from "../src/utils/apps.js";
import { matchesIcon } from "../src/utils/iconSearch.js";
import { getSearch } from "../src/utils/search.js";
import { getTheme } from "../src/utils/wallpaper.js";

test("search prefixes pick the site", () => {
  assert.equal(
    getSearch("yt lofi beats").url,
    "https://www.youtube.com/results?search_query=lofi%20beats"
  );
  assert.equal(getSearch("r react").name, "Reddit");
});

test("everything else goes to Google", () => {
  assert.equal(
    getSearch("a & b").url,
    "https://www.google.com/search?q=a%20%26%20b"
  );
  // Names built in to every object must not count as prefixes
  assert.equal(getSearch("constructor injection").name, "Google");
});

// A 10 by 10 photo: `behind` fills the area under the clock, `rest` the edges
const photo = (behind, rest) =>
  Array.from({ length: 100 }, (_, i) => {
    const x = i % 10;
    const y = Math.floor(i / 10);
    return [...(x >= 2 && x < 8 && y >= 1 && y < 4 ? behind : rest), 255];
  }).flat();

test("the clock is light on dark photos and dark on light ones", () => {
  const night = getTheme(photo([10, 20, 40], [200, 200, 200]));
  const snow = getTheme(photo([240, 240, 250], [20, 20, 20]));
  assert.equal(night["--on-sky"], "#fff");
  assert.notEqual(snow["--on-sky"], "#fff");
});

test("the glass tint is always dark enough for white text", () => {
  const { "--panel": panel } = getTheme(photo([255, 255, 255], [255, 240, 0]));
  assert.ok(panel.split(" ").every((c) => Number(c) <= 55));
});

test("app links work with or without https, and nothing else gets in", () => {
  assert.equal(toUrl(" github.com "), "https://github.com/");
  assert.equal(toUrl("http://localhost:3000"), "http://localhost:3000/");
  for (const bad of ["", "hello", "javascript:alert(1)", "two words.com"])
    assert.equal(toUrl(bad), null);
});

test("names and icons are suggested from the link", () => {
  assert.deepEqual(describeUrl("https://www.twitch.tv/"), {
    name: "Twitch",
    icon: "twitch",
  });
  assert.equal(describeUrl("https://notx.com/").icon, "letter");
  assert.equal(describeUrl("https://news.example.com/").name, "Example");
});

test("apps can be added, replaced and removed by slot", () => {
  const app = { name: "New", url: "https://new.com/", icon: "star" };
  assert.equal(setSlot(DEFAULT_APPS, 0, app)[0], app);
  assert.equal(setSlot(DEFAULT_APPS, 10, app).length, 11);
  assert.equal(setSlot(DEFAULT_APPS, 7, null).length, 7);
});

test("apps are split into pages of seven, plus an empty one to edit", () => {
  const pages = getPages(DEFAULT_APPS, false);
  assert.equal(pages.length, 2);
  assert.equal(pages[1].slots[0].name, "Lamaku");
  assert.equal(pages[1].start, 7);
  assert.ok(getPages(DEFAULT_APPS, true).at(-1).slots.every((s) => !s));
  assert.equal(getPages([], false).length, 0);
  assert.equal(getPages([], true).length, 1);
});

test("icon search matches word starts and everyday words", () => {
  assert.ok(matchesIcon("shopping cart", "cart shop"));
  assert.ok(matchesIcon("envelope open", "email"));
  assert.ok(matchesIcon("globe", ""));
  assert.ok(!matchesIcon("shopping cart", "art"));
  assert.ok(!matchesIcon("globe", "constructor"));
});
