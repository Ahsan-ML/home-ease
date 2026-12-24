import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(__dirname, "..");
const imagesDir = path.join(frontendDir, "public", "images");
const categoriesDir = path.join(imagesDir, "categories");
const sourcesFile = path.join(imagesDir, "SOURCES.txt");

function loadApiKey() {
  if (process.env.PEXELS_API_KEY) {
    return process.env.PEXELS_API_KEY.trim();
  }
  const envLocalPath = path.join(frontendDir, ".env.local");
  if (fs.existsSync(envLocalPath)) {
    const lines = fs.readFileSync(envLocalPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq !== -1 && trimmed.slice(0, eq).trim() === "PEXELS_API_KEY") {
        return trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      }
    }
  }
  return "";
}

function toSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const CATEGORY_QUERIES = [
  { name: "Electrical", query: "electrician working" },
  { name: "Plumbing", query: "plumber repairing pipe" },
  { name: "AC Repair", query: "air conditioner technician" },
  { name: "Cleaning", query: "home cleaning service" },
  { name: "Painting", query: "painter painting wall" },
  { name: "Handyman", query: "handyman repair home" },
  { name: "Carpentry", query: "carpenter woodwork" },
  { name: "Pest Control", query: "pest control spraying" },
  { name: "Water Tank Cleaning", query: "water tank cleaning" },
  { name: "Appliance Repair", query: "appliance repair technician" },
  { name: "Solar & UPS", query: "solar panel installation" },
  { name: "Car Care", query: "car wash detailing" },
  { name: "CCTV & Security", query: "cctv camera installation" },
  { name: "Shifting", query: "movers carrying boxes" }
];

const SERVICE_QUERIES = [
  { file: "fan-switch-repair.jpg", query: "electrician ceiling fan repair", fallbackQuery: "ceiling fan" },
  { file: "electrician-inspection.jpg", query: "electrician inspecting electrical panel" },
  { file: "tap-leak-repair.jpg", query: "plumber fixing tap" },
  { file: "bathroom-pipe-fitting.jpg", query: "plumber bathroom pipes" },
  { file: "ac-service.jpg", query: "technician servicing split air conditioner", fallbackQuery: "air conditioner" },
  { file: "ac-gas-refill.jpg", query: "air conditioner gas refill", fallbackQuery: "hvac repair" },
  { file: "deep-cleaning.jpg", query: "deep cleaning house" },
  { file: "sofa-shampooing.jpg", query: "sofa upholstery cleaning" },
  { file: "room-painting.jpg", query: "painting room walls" },
  { file: "door-lock-fixing.jpg", query: "installing door lock" }
];

async function downloadFromPexels(apiKey, item) {
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(item.query)}&orientation=landscape&per_page=5`;
  const res = await fetch(url, { headers: { Authorization: apiKey } });
  if (!res.ok) {
    throw new Error(`Pexels search failed (${res.status} ${res.statusText})`);
  }
  const data = await res.json();
  const photos = Array.isArray(data.photos) ? data.photos : [];
  if (photos.length === 0) {
    throw new Error("No photos returned");
  }

  let lastErr = null;
  for (const photo of photos) {
    const imgUrl = `${photo.src.original}?auto=compress&cs=tinysrgb&fit=crop&w=800&h=500`;
    try {
      const imgRes = await fetch(imgUrl);
      if (!imgRes.ok) throw new Error(`Image HTTP ${imgRes.status}`);
      const buf = Buffer.from(await imgRes.arrayBuffer());
      if (buf.length === 0) throw new Error("Empty image response");
      fs.mkdirSync(path.dirname(item.dest), { recursive: true });
      fs.writeFileSync(item.dest, buf);
      return { relPath: item.relPath, url: photo.url, photographer: photo.photographer };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("All candidate downloads failed");
}

async function downloadFromOpenverse(item) {
  const headers = { "User-Agent": "HomeEaseImageFetcher/1.0 (http://localhost:5173)" };
  const searchUrl =
    `https://api.openverse.org/v1/images/?q=${encodeURIComponent(item.query)}` +
    `&aspect_ratio=wide&page_size=10`;

  let res = await fetch(searchUrl, { headers });
  if (!res.ok) {
    throw new Error(`Openverse search failed (${res.status} ${res.statusText})`);
  }
  let data = await res.json();
  let results = Array.isArray(data.results) ? data.results : [];

  if (results.length === 0) {
    const q2 = item.fallbackQuery || item.query.split(/\s+/).slice(0, 2).join(" ");
    const fallbackUrl = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q2)}&page_size=10`;
    res = await fetch(fallbackUrl, { headers });
    if (res.ok) {
      data = await res.json();
      results = Array.isArray(data.results) ? data.results : [];
    }
  }

  if (results.length === 0) {
    throw new Error("No open-source photos returned");
  }

  let lastErr = null;
  for (const photo of results) {
    const candidates = [photo.thumbnail, photo.url].filter(Boolean);
    for (const imgUrl of candidates) {
      try {
        const imgRes = await fetch(imgUrl, { headers, signal: AbortSignal.timeout(10000) });
        if (!imgRes.ok) throw new Error(`Image HTTP ${imgRes.status}`);
        const contentType = imgRes.headers.get("content-type") || "";
        if (!contentType.startsWith("image/")) {
          throw new Error(`Unexpected content-type: ${contentType}`);
        }
        const buf = Buffer.from(await imgRes.arrayBuffer());
        if (buf.length < 1000) throw new Error("Image too small or empty");
        fs.mkdirSync(path.dirname(item.dest), { recursive: true });
        fs.writeFileSync(item.dest, buf);
        return {
          relPath: item.relPath,
          url: photo.foreign_landing_url || photo.url,
          photographer: `${photo.creator || "Unknown"} (${photo.license || "CC"})`
        };
      } catch (err) {
        lastErr = err;
      }
    }
  }
  throw lastErr || new Error("All Openverse candidate downloads failed");
}

async function main() {
  const apiKey = loadApiKey();
  const provider = apiKey ? "Pexels" : "Openverse (Creative Commons / Open-Source)";
  console.log(`Using image source: ${provider}`);

  fs.mkdirSync(categoriesDir, { recursive: true });

  const tasks = [
    ...CATEGORY_QUERIES.map((c) => {
      const file = `${toSlug(c.name)}.jpg`;
      return {
        label: `category:${c.name}`,
        query: c.query,
        relPath: `categories/${file}`,
        dest: path.join(categoriesDir, file)
      };
    }),
    ...SERVICE_QUERIES.map((s) => ({
      label: `service:${s.file}`,
      query: s.query,
      relPath: s.file,
      dest: path.join(imagesDir, s.file)
    }))
  ];

  const onlyMissing = process.argv.includes("--missing");
  const existingSources = new Map();
  if (onlyMissing && fs.existsSync(sourcesFile)) {
    for (const line of fs.readFileSync(sourcesFile, "utf8").split(/\r?\n/)) {
      const rel = line.split(" | ")[0]?.trim();
      if (rel) existingSources.set(rel, line);
    }
  }

  const sources = [];
  const failed = [];

  for (let i = 0; i < tasks.length; i++) {
    const item = tasks[i];
    if (onlyMissing && fs.existsSync(item.dest) && fs.statSync(item.dest).size > 1000) {
      if (existingSources.has(item.relPath)) {
        sources.push(existingSources.get(item.relPath));
      }
      continue;
    }
    try {
      const info = apiKey ? await downloadFromPexels(apiKey, item) : await downloadFromOpenverse(item);
      sources.push(`${info.relPath} | ${info.url} | ${info.photographer}`);
      console.log(`OK: ${info.relPath} (${info.photographer})`);
    } catch (err) {
      failed.push({ relPath: item.relPath, query: item.query, error: err.message });
      console.error(`FAIL: ${item.relPath} -> ${err.message}`);
    }
    if (i < tasks.length - 1) {
      await sleep(300);
    }
  }

  fs.writeFileSync(sourcesFile, sources.join("\n") + (sources.length ? "\n" : ""), "utf8");
  console.log(`\nSaved ${sources.length}/${tasks.length} images. Attribution written to public/images/SOURCES.txt.`);

  if (failed.length > 0) {
    console.log("\nFailed downloads:");
    for (const f of failed) {
      console.log(`- ${f.relPath} (query: "${f.query}"): ${f.error}`);
    }
    process.exitCode = 1;
  } else {
    console.log("\nFailed downloads: none");
  }
}

main();
