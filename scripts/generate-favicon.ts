import { writeFileSync, mkdirSync } from "fs";
import sharp from "sharp";
import { profileInfo } from "../src/lib/site";

async function main() {
  const github = profileInfo.socials.find((s) => s.label === "GitHub")!;
  const res = await fetch(`${github.link}.png`);
  const buffer = await res.arrayBuffer();
  const input = Buffer.from(buffer);

  mkdirSync("public", { recursive: true });

  // Original favicon/avatar
  writeFileSync("src/app/icon.png", input);
  writeFileSync("public/avatar.png", input);

  // PWA icons
  await sharp(input).resize(192, 192).png().toFile("public/icon-192.png");
  await sharp(input).resize(512, 512).png().toFile("public/icon-512.png");

  console.log("\x1b[32m✓\x1b[0m favicon & PWA icons generated");
}

main();
