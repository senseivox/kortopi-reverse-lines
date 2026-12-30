// Last Line First, Every Byte Kept: reverse the lines of a file.
//
// Only LF (byte 10) ends a line. A CR, a byte-order mark, NUL, U+2028,
// blanks at either end of a line and every other byte belong to the line
// they stand in and are written back exactly where that line goes. The
// file is never decoded as text, so no character can be dropped,
// repaired, normalised or split in two.
//
// A trailing LF ends the last line and no empty line follows it; a last
// line without an LF is still a line and gains one in the answer. An
// empty file gives an empty answer file, which is still written.
//
// Method: one forward pass over the raw bytes records where each line
// starts in a typed array, then the lines are copied into one output
// buffer from last to first and written with a single writeFileSync.
// That is linear in the size of the file however many lines it holds:
// nothing is put at the front of a list, no buffer is rebuilt per line,
// and the output file is opened once. Empty lines cost one byte store
// each, short lines are copied byte by byte, and long lines use the
// native Buffer copy, so a file of a million empty lines and a file of
// one two-megabyte line are both handled by the same code path.
//
// Node.js 22, built-in modules only. With no argument it reads the only
// file in the input directory (MAKEFUN_INPUT_DIR, else /input) and
// writes the matching .out file in the output directory
// (MAKEFUN_OUTPUT_DIR, else /output), which is how the grader runs it:
// node /bot/main.ts with one test mounted at /input and an empty
// /output. Given a path as its first argument instead, it reads that
// file and writes the reversed lines to standard output, as the
// original brief describes.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const LF = 10;

function reversed(buf) {
  const n = buf.length;
  if (n === 0) return Buffer.alloc(0);

  // Where each line starts. The brief allows at most 1,000,000 lines,
  // but the table doubles if a file ever holds more, so no line is
  // ever lost for want of room.
  let capacity = n < 1024 ? 1024 : Math.min(n + 1, 1048576);
  let starts = new Int32Array(capacity);
  starts[0] = 0;
  let count = 1;

  for (let i = 0; i < n; i++) {
    if (buf[i] === LF && i + 1 < n) {
      if (count === capacity) {
        const grown = new Int32Array(capacity * 2);
        grown.set(starts);
        starts = grown;
        capacity *= 2;
      }
      starts[count] = i + 1;
      count++;
    }
  }

  // The answer is as long as the input, or one byte longer when the
  // last line has no LF of its own and gains one.
  const out = Buffer.allocUnsafe(buf[n - 1] === LF ? n : n + 1);
  let pos = 0;

  for (let k = count - 1; k >= 0; k--) {
    const start = starts[k];
    const end = k + 1 < count ? starts[k + 1] : n;
    const length = end - start;
    if (length === 1 && buf[start] === LF) {
      // An empty line: one LF, wherever it stood.
      out[pos] = LF;
      pos++;
    } else if (length < 64) {
      for (let i = start; i < end; i++) {
        out[pos] = buf[i];
        pos++;
      }
    } else {
      buf.copy(out, pos, start, end);
      pos += length;
    }
    if (buf[end - 1] !== LF) {
      // Only the file's last line can lack its LF; it is the first
      // line of the answer and it gets one like every other line.
      out[pos] = LF;
      pos++;
    }
  }

  return out;
}

const argument = process.argv[2];
if (argument !== undefined) {
  process.stdout.write(reversed(readFileSync(argument)));
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  // The grader mounts exactly one <id>.in file; prefer that name over
  // anything else that might share the directory.
  const entries = readdirSync(inputDir);
  const name = entries.find((entry) => entry.endsWith('.in')) ?? entries[0];
  const answer = reversed(readFileSync(inputDir + '/' + name));
  const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
  writeFileSync(outputDir + '/' + outName, answer);
}
