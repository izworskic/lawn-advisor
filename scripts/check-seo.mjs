import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const homepage = readFileSync("pages/index.js", "utf8");
const layout = readFileSync("components/Layout.js", "utf8");
const about = readFileSync("pages/about.js", "utf8");

assert.ok(
  homepage.includes('title="Personalized Lawn Care Plan by Address"'),
  "homepage needs an evergreen, query-focused title",
);
assert.ok(
  !homepage.includes("CURRENT_MONTH_NAME") && !homepage.includes("CURRENT_YEAR"),
  "homepage metadata and visible labels must not freeze a build-time month or year",
);
assert.ok(
  layout.includes('`${title} | Perfect Lawn Advisor`'),
  "layout must append the concise site name to page titles",
);
assert.ok(
  layout.includes('<title>{byline ? `${pageTitle} | Chris Izworski` : pageTitle}</title>') && /title="Personalized Lawn Care Plan by Address"\s+byline\b/.test(homepage),
  "the home page title must name its maker after the written title",
);
assert.ok(layout.includes('property="og:title" content={pageTitle}') && layout.includes('name="twitter:title" content={pageTitle}'), "social titles stay as written");

assert.ok(layout.includes('rel="author" href="https://chrisizworski.com/chris-izworski/"'), "layout needs canonical author link");
assert.ok(layout.includes('"@id": "https://chrisizworski.com/#person"'), "layout needs canonical Person ID");
assert.ok(layout.includes('url: "https://chrisizworski.com/"'), "shared Person URL must identify the creator homepage");
assert.ok(homepage.includes('url: "https://chrisizworski.com/"'), "homepage Person URL must identify the creator homepage");
assert.ok(about.includes('url: "https://chrisizworski.com/"'), "about Person URL must identify the creator homepage");
assert.ok(layout.includes('rel="author" href="https://chrisizworski.com/chris-izworski/"'), "head author link must use the canonical profile");
assert.ok(layout.includes('href="https://chrisizworski.com/chris-izworski/" style={{ color: "var(--green-bright)" }}>'), "visible creator credit must link to the canonical profile");

console.log("SEO checks passed.");
