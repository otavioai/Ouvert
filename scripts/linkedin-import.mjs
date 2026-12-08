import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const queuePath = path.join(root, "content/linkedin-queue.json");
const configPath = path.join(root, "content/import-config.json");
const estudosPath = path.join(root, "content/copy/estudos.json");
const briefingsPath = path.join(root, "content/copy/briefings.json");
const imageDir = path.join(root, "public/linkedin");
const userAgent =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

function readJson(file) {
  return readFile(file, "utf8").then((text) => JSON.parse(text));
}

function writeJson(file, value) {
  return writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
}

function decode(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function meta(html, property) {
  const patterns = [
    new RegExp(`property="${property}"[^>]*content="([^"]*)"`, "i"),
    new RegExp(`content="([^"]*)"[^>]*property="${property}"`, "i"),
    new RegExp(`name="${property}"[^>]*content="([^"]*)"`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return decode(match[1]);
  }
  return "";
}

function cleanTitle(title) {
  return title
    .replace(/\s+\|\s+.*\|\s+LinkedIn\s*$/i, "")
    .replace(/\s+\|\s+LinkedIn\s*$/i, "")
    .trim();
}

function normalizeUrl(value) {
  try {
    const url = new URL(value.trim());
    url.hash = "";
    url.search = "";
    let text = url.toString();
    if (text.endsWith("/")) text = text.slice(0, -1);
    return text.toLowerCase();
  } catch {
    return value.trim().toLowerCase();
  }
}

async function fetchHtml(url) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": userAgent,
      Accept: "text/html,application/xhtml+xml",
      "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
    },
    redirect: "follow",
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

function fromHtml(html) {
  let title = cleanTitle(meta(html, "og:title"));
  let description = meta(html, "og:description") || meta(html, "description");
  let image = meta(html, "og:image");
  let date = meta(html, "article:published_time");
  const ld = html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (ld) {
    try {
      const data = JSON.parse(ld[1]);
      title = title || cleanTitle(data.headline || data.name || "");
      description = description || data.description || "";
      date = date || data.datePublished || "";
    } catch {
      // Public pages sometimes ship loose JSON-LD. The Open Graph tags still stand.
    }
  }
  const iso = String(date).slice(0, 10);
  return {
    title,
    description,
    image,
    date: /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : "",
  };
}

async function fetchMeta(url) {
  const html = await fetchHtml(url);
  let parsed = fromHtml(html);
  if (parsed.title && parsed.description) return parsed;
  const id = (html.match(/activity[:-](\d{8,})/i) || url.match(/(\d{12,})/))?.[1];
  if (!id) return parsed;
  try {
    const embed = await fetchHtml(`https://www.linkedin.com/embed/feed/update/urn:li:share:${id}`);
    const fallback = fromHtml(embed);
    parsed = {
      title: parsed.title || fallback.title,
      description: parsed.description || fallback.description,
      image: parsed.image || fallback.image,
      date: parsed.date || fallback.date,
    };
  } catch {
    // The public embed is a fallback only.
  }
  return parsed;
}

async function saveImage(imageUrl, id) {
  if (!imageUrl || imageUrl.includes("aero-v1/sc/h/")) return "";
  const response = await fetch(imageUrl, { headers: { "User-Agent": userAgent } });
  if (!response.ok) return "";
  const type = response.headers.get("content-type") || "";
  if (!type.startsWith("image/")) return "";
  const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
  await mkdir(imageDir, { recursive: true });
  const filename = `${id}.${ext}`;
  await writeFile(path.join(imageDir, filename), Buffer.from(await response.arrayBuffer()));
  return `/linkedin/${filename}`;
}

function leadOf(text) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  const match = clean.match(/^(.*?[.!?…]["'”’»]?)(?:\s+|$)/);
  return (match && match[1].trim()) || clean;
}

function itemFrom(entry, metaResult, image) {
  const manual = !metaResult.title;
  const excerpt = leadOf(metaResult.description || "");
  const format = entry.target === "estudos" ? "artigo" : "post";
  return {
    id: entry.id,
    title: metaResult.title || entry.url,
    date: metaResult.date,
    excerpt,
    lead: excerpt,
    url: entry.url,
    source: "linkedin",
    example: false,
    format,
    theme: "estrategia",
    status: "draft",
    hostFullText: false,
    ...(image ? { image } : {}),
    ...(manual ? { needsManual: true } : {}),
    body: metaResult.description ? [{ kind: "p", text: metaResult.description }] : [],
  };
}

async function importRss(config, lists) {
  const feedUrl = String(config.rssFeedUrl || "").trim();
  if (!feedUrl) return false;
  const response = await fetch(feedUrl, { headers: { "User-Agent": userAgent } });
  if (!response.ok) throw new Error(`RSS HTTP ${response.status}`);
  const xml = await response.text();
  const blocks = xml.match(/<item[\s\S]*?<\/item>/gi) || xml.match(/<entry[\s\S]*?<\/entry>/gi) || [];
  const target = config.rssTarget === "estudos" ? "estudos" : "briefings";
  const list = lists[target];
  let added = false;
  for (const block of blocks) {
    const link = decode((block.match(/<link[^>]*>([^<]+)<\/link>/i) || block.match(/href="([^"]+)"/i) || [])[1] || "");
    if (!link) continue;
    const key = normalizeUrl(link);
    if (lists.estudos.concat(lists.briefings).some((item) => normalizeUrl(item.url || "") === key)) continue;
    const title = decode((block.match(/<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i) || [])[1] || link).trim();
    const description = decode((block.match(/<description[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i) || [])[1] || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const dateRaw = (block.match(/<pubDate>([^<]+)<\/pubDate>/i) || block.match(/<updated>([^<]+)<\/updated>/i) || [])[1] || "";
    const parsed = new Date(dateRaw);
    const date = Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
    const excerpt = leadOf(description);
    list.unshift({
      id: `rss-${Date.now()}-${list.length}`,
      title: title || link,
      date,
      excerpt,
      lead: excerpt,
      url: link,
      source: "substack",
      example: false,
      format: target === "estudos" ? "artigo" : "post",
      theme: "estrategia",
      status: "draft",
      hostFullText: false,
      body: description ? [{ kind: "p", text: description }] : [],
    });
    added = true;
  }
  return added;
}

const queue = await readJson(queuePath);
const config = await readJson(configPath);
const lists = {
  estudos: await readJson(estudosPath),
  briefings: await readJson(briefingsPath),
};
let changed = false;

for (const entry of queue.items) {
  if (entry.status !== "pending") continue;
  const key = normalizeUrl(entry.url);
  const exists = lists.estudos.concat(lists.briefings).some((item) => normalizeUrl(item.url || "") === key);
  if (exists) {
    entry.status = "imported";
    entry.error = "";
    changed = true;
    continue;
  }
  try {
    const metaResult = await fetchMeta(entry.url);
    const image = await saveImage(metaResult.image, entry.id).catch(() => "");
    const target = entry.target === "estudos" ? "estudos" : "briefings";
    lists[target].unshift(itemFrom(entry, metaResult, image));
    entry.status = metaResult.title ? "imported" : "failed";
    entry.error = metaResult.title ? "" : "Sem título público. Preencha no painel.";
    changed = true;
  } catch (error) {
    lists[entry.target === "estudos" ? "estudos" : "briefings"].unshift(
      itemFrom(entry, { title: "", description: "", image: "", date: "" }, "")
    );
    entry.status = "failed";
    entry.error = error instanceof Error ? error.message : "Falha ao buscar a página.";
    changed = true;
  }
}

try {
  if (await importRss(config, lists)) changed = true;
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
}

if (!changed) {
  console.log("Nada novo para importar.");
  process.exit(0);
}

await writeJson(estudosPath, lists.estudos);
await writeJson(briefingsPath, lists.briefings);
await writeJson(queuePath, queue);
console.log("Fila atualizada.");
