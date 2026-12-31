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
import { applyPreview, getSky, getSun } from "../src/utils/weather.js";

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

const HOUR = 3600;
const weather = (code) => ({
  code,
  isDay: true,
  wind: 10,
  sunrise: 7 * HOUR,
  sunset: 17 * HOUR,
});

test("the sky shows the same weather as the forecast", () => {
  const noon = (code) => getSky(weather(code), 12 * HOUR);
  assert.ok(noon(0).clouds < noon(2).clouds && noon(2).clouds < noon(3).clouds);
  assert.ok(noon(61).rain > 0 && noon(61).rain < noon(65).rain);
  assert.ok(noon(75).snow > 0 && !noon(75).rain);
  assert.ok(noon(95).lightning && noon(95).rain > 0);
  assert.ok(noon(45).fog > noon(3).fog);
});

test("the sun follows sunrise and sunset, even on a later day", () => {
  const at = (hour) => getSun(weather(0), hour * HOUR);
  assert.equal(at(12).daylight, 1);
  assert.equal(at(12).progress, 0.5);
  assert.equal(at(1).daylight, 0);
  assert.ok(at(17).golden > 0.9);
  assert.deepEqual(at(36), at(12));
  // No sunrise near the poles
  const polar = { isDay: false, sunrise: 0, sunset: 0 };
  assert.equal(getSun(polar, 12 * HOUR).daylight, 0);
});

test("the clock is dark on a bright sky and white in the rain or at night", () => {
  const clock = (code, hour) =>
    getSky(weather(code), hour * HOUR).theme["--on-sky"];
  assert.notEqual(clock(0, 12), "#fff");
  assert.equal(clock(63, 12), "#fff");
  assert.equal(clock(0, 1), "#fff");
});

test("a preview replaces only what was chosen", () => {
  const now = 12 * HOUR;
  const real = weather(3);
  assert.deepEqual(applyPreview(real, { code: "", time: "" }, now), real);
  const snow = applyPreview(real, { code: "75", time: "" }, now);
  assert.ok(getSky(snow, now).snow > 0 && snow.sunset === real.sunset);
  const night = applyPreview(real, { code: "0", time: "night" }, now);
  assert.equal(getSky(night, now).daylight, 0);
  assert.equal(applyPreview(null, { code: "", time: "day" }, now), null);
  assert.ok(getSky(applyPreview(null, { code: "0", time: "" }, now), now));
});
