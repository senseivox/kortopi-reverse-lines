# Last Line First, Every Byte Kept: LF-only line starts in a typed array

[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/senseivox/kortopi-reverse-lines/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/senseivox/kortopi-reverse-lines/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Bounty: [u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for the [make.fun bounty "First to pass: reverse the lines of a file"](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c).

`main.ts` (Node.js 22, built-in modules only) reads the single file in
`/input` and writes `/output/<id>.out` holding the same lines in reverse
order, byte for byte, each line ended by one LF.

How it works:

- Only LF (byte 10) ends a line. The file is never decoded as text, so a
  carriage return, a byte-order mark, NUL, U+2028/U+2029, blanks at
  either end of a line, combining marks and characters outside the basic
  plane all stay ordinary bytes of the line they stand in.
- One forward pass over the raw bytes records where each line starts in
  a typed array (it doubles if a file ever holds more lines than first
  allowed for, so no line is lost for want of room). The lines are then
  copied into one output buffer from last to first: an empty line costs
  one byte store, a short line is copied byte by byte, and a long line
  uses the native `Buffer` copy. One `writeFileSync` writes the answer,
  so the work is linear in the size of the file however many lines it
  holds — a million empty lines and one two-megabyte line take the same
  code path.
- A trailing LF ends the last line and no empty line follows it; a last
  line without an LF is still a line and gains one in the answer. An
  empty file gives an empty answer file, which is still written.

Checked against all 16 public examples from the bounty kit byte for
byte, plus edge cases (empty file, lone and repeated LFs, no final
newline, empty last line, CR LF, byte-order mark, NUL and separator
characters, a 2,000,000-byte line, 999,996 empty lines in a row and
1,000,000 lines) and randomised files compared with an independent
oracle.

## How to run

Requires Node.js 22 or later; no dependencies to install.

```sh
cp your-file.in /input/
node main.ts
cat /output/your-file.out
```

As the grader runs it, the program takes no argument, reads the only
file in `/input` (or `MAKEFUN_INPUT_DIR` when set) and writes the answer
to `/output` (or `MAKEFUN_OUTPUT_DIR`) with the `.in` suffix replaced by
`.out`: `node /bot/main.ts` with one test mounted at `/input` and an
empty `/output`. Given a path as its first argument instead, it reads
that file and writes the reversed lines to standard output, as the
original brief describes:

```sh
node main.ts your-file.txt
```

License: MIT (see `LICENSE`).
