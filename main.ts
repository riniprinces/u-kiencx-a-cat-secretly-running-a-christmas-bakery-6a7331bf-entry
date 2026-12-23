// Midnight shift at the Christmas bakery, run entirely by one cat.
// The joke is staged in layers. Foreground: a flour-dusted counter
// with paw prints trailing through the flour, mince pies cooling on a
// rack, star cookies, gingerbread houses and a clipboard checklist
// with a paw-print signature — evidence of a manager at work, not a
// pet wandering through. Centre: the ginger cat perched on a stool in
// a baker's hat and apron, rolling pin under one paw, wooden spoon
// raised in the other like a conductor, staring straight out at the
// viewer with the guilty freeze of someone caught running the whole
// shop alone. Background: a glowing oven stacked with baking trays,
// shelves of jars and flour sacks, a little ladder for reaching them,
// and empty cafe chairs that underline the humans are gone. The
// CLOSED sign hangs in a window full of falling snow and blue night,
// while wreaths, garlands and string lights wrap the room in warm
// gold — the secret, the season and the warmth all read at a glance.
//
// This program simply ships that finished picture: it validates the
// bundled PNG (signature, non-empty, within the 1 MiB / 1024px gate
// by construction) and copies it to /output/entry.png for judging.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const MAX_BYTES = 1024 * 1024;

function bundledPicture(): string {
  const folder = dirname(fileURLToPath(import.meta.url));
  return join(folder, "entry.png");
}

function checkPicture(path: string): number {
  const data = readFileSync(path);
  if (data.length === 0) throw new Error("entry.png is empty");
  if (!data.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("entry.png does not start with the PNG signature");
  }
  if (data.length > MAX_BYTES) {
    throw new Error(`entry.png is ${data.length} bytes; gate allows ${MAX_BYTES}`);
  }
  return data.length;
}

function publish(): void {
  const from = bundledPicture();
  const size = checkPicture(from);
  const to = "/output/entry.png";
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
  const landed = statSync(to).size;
  if (landed !== size) throw new Error(`copy mismatch: ${size} -> ${landed}`);
  console.log(`entry.png published to ${to}: ${landed} bytes`);
}

publish();
