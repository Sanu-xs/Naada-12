import fs from "fs";

const filePath = "./src/lib/tracks.ts";
let content = fs.readFileSync(filePath, "utf8");

const regex = /t\(\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"([^"]+)"\s*\)/g;
const matches = [...content.matchAll(regex)];

console.log(`සිංදු ${matches.length} ක් හමු වුණා. Lyrics හොයමින් පවතී...`);

async function findLyrics(title, artist) {
  const cleanTitle = title.replace(/\(.*?\)|\[.*?\]/g, "").trim();
  const cleanArtist = artist.split(/ft\.|feat\.|&|x|·/i)[0].trim();

  // 1. LRCLIB API
  try {
    const q = encodeURIComponent(`${cleanTitle} ${cleanArtist}`);
    const url1 = "https://lrclib.net" + "/api/search?q=" + q;
    const res = await fetch(url1);
    if (res.ok) {
      const list = await res.json();
      const hit = Array.isArray(list) ? list.find((i) => i.plainLyrics || i.syncedLyrics) : null;
      if (hit) {
        return (hit.plainLyrics || hit.syncedLyrics).replace(/\[\d{2}:\d{2}\.\d{2,3}\]/g, "").trim();
      }
    }
  } catch {}

  // 2. Lyrics.ovh API
  try {
    const url2 = "https://lyrics.ovh" + "/v1/" + encodeURIComponent(cleanArtist) + "/" + encodeURIComponent(cleanTitle);
    const res = await fetch(url2);
    if (res.ok) {
      const data = await res.json();
      if (data?.lyrics) return data.lyrics.trim();
    }
  } catch {}

  return null;
}

for (const m of matches) {
  const [fullMatch, id, title, artist, length, category] = m;
  if (category === "sinhala-dj") continue;

  process.stdout.write(`Searching: ${title} - ${artist}... `);
  const lyrics = await findLyrics(title, artist);

  if (lyrics) {
    const safeLyrics = lyrics.replace(/`/g, "'").replace(/\$\{/g, "");
    const replacement = `t("${id}", "${title}", "${artist}", "${length}", "${category}", \`\n${safeLyrics}\n\`)`;
    content = content.replace(fullMatch, replacement);
    console.log("✅ Found!");
  } else {
    console.log("❌ Not found");
  }
}

fs.writeFileSync(filePath, content, "utf8");
console.log("\n🎉 වැඩේ ඉවරයි! tracks.ts file එකට auto lyrics save වුණා.");