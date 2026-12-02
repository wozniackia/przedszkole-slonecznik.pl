#!/usr/bin/env node
/**
 * Visual-diff tool: screenshots the same route on the live original site
 * and on the local dev server, pixel-diffs them, writes a diff image +
 * mismatch score.
 *
 * Usage:
 *   node tools/visual-diff.mjs [route] [--width=1600] [--height=1200] [--local=http://localhost:8787] [--original=https://przedszkole-slonecznik.pl]
 */
import { chromium } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

function parseArgs(argv) {
  const args = { route: "/", width: 1600, height: 1200, local: "http://localhost:8787", original: "https://przedszkole-slonecznik.pl" };
  for (const arg of argv) {
    if (arg.startsWith("--width=")) args.width = Number(arg.split("=")[1]);
    else if (arg.startsWith("--height=")) args.height = Number(arg.split("=")[1]);
    else if (arg.startsWith("--local=")) args.local = arg.split("=")[1];
    else if (arg.startsWith("--original=")) args.original = arg.split("=")[1];
    else if (!arg.startsWith("--")) args.route = arg;
  }
  return args;
}

async function screenshotRoute(browser, baseUrl, route, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(baseUrl + route, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(400);
  const buffer = await page.screenshot({ clip: { x: 0, y: 0, width, height } });
  await page.close();
  return PNG.sync.read(buffer);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const outDir = "diff-output";
  await mkdir(outDir, { recursive: true });
  const slug = args.route === "/" ? "home" : args.route.replace(/^\//, "").replace(/\//g, "_");

  const browser = await chromium.launch();
  const [originalPng, localPng] = await Promise.all([
    screenshotRoute(browser, args.original, args.route, args.width, args.height),
    screenshotRoute(browser, args.local, args.route, args.width, args.height),
  ]);
  await browser.close();

  const { width, height } = originalPng;
  const diff = new PNG({ width, height });
  const mismatchedPixels = pixelmatch(originalPng.data, localPng.data, diff.data, width, height, { threshold: 0.1 });
  const mismatchPercent = (mismatchedPixels / (width * height)) * 100;

  await writeFile(path.join(outDir, `${slug}-original.png`), PNG.sync.write(originalPng));
  await writeFile(path.join(outDir, `${slug}-local.png`), PNG.sync.write(localPng));
  await writeFile(path.join(outDir, `${slug}-diff.png`), PNG.sync.write(diff));

  console.log(`Route: ${args.route}`);
  console.log(`Mismatched pixels: ${mismatchedPixels} / ${width * height} (${mismatchPercent.toFixed(2)}%)`);
  console.log(`Diff images written to ${outDir}/${slug}-{original,local,diff}.png`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
