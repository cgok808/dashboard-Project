import * as phosphor from "react-icons/pi";

const ID = "virtual:all-icons";

// "PiShoppingCart" -> ["shopping cart", "<svg path>"]
const listIcons = () =>
  Object.keys(phosphor)
    // Every icon also comes in heavier weights; keep only the regular one
    .filter((name) => phosphor[`${name}Bold`] && phosphor[`${name}Duotone`])
    .map((name) => [
      name
        .slice(2)
        .replace(/([a-z])([A-Z0-9])/g, "$1 $2")
        .toLowerCase(),
      [phosphor[name]({}).props.children].flat(Infinity)[0].props.d,
    ]);

// Offers every Phosphor icon as plain data, much smaller than importing them
// all as components
export default () => ({
  name: "all-icons",
  resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
  load: (id) =>
    id === `\0${ID}`
      ? `export default ${JSON.stringify(listIcons())}`
      : undefined,
});
