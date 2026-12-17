// Fastest Top-10 Word Frequency Sprint in Node.
//
// Input is one file of lowercase ASCII words separated by spaces, tabs,
// LFs and CRs. Output is the ten most frequent words as "<word> <count>",
// count descending, ties in ascending byte order.
//
// The scan is a single pass over the latin1-decoded text: a word is a
// maximal run of a-z, sliced out exactly once when its run ends, and
// counted in a Map (so words like "constructor" and hash-colliding words
// count correctly, and plain-number counts pass 65,535). Ranking sorts
// the distinct words by (-count, word); for a-z words the default string
// comparison is byte order.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const inputName = readdirSync(inDir)
  .filter((f) => f.endsWith('.in'))
  .sort()[0];
const text = readFileSync(join(inDir, inputName), 'latin1');

function countWords(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  let runStart = -1;
  for (let i = 0; i <= text.length; i++) {
    // A virtual separator past the end flushes a trailing word.
    const code = i < text.length ? text.charCodeAt(i) : 32;
    if (code >= 97 && code <= 122) {
      if (runStart < 0) runStart = i;
    } else if (runStart >= 0) {
      const word = text.slice(runStart, i);
      counts.set(word, (counts.get(word) ?? 0) + 1);
      runStart = -1;
    }
  }
  return counts;
}

function topTen(counts: Map<string, number>): string[] {
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, 10)
    .map(([word, count]) => `${word} ${count}`);
}

const lines = topTen(countWords(text));
mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, inputName.slice(0, -3) + '.out'),
  lines.join('\n') + (lines.length ? '\n' : ''),
);
