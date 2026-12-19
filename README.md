# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/t-hoshino0329/makefun-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/t-hoshino0329/makefun-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Bounty: https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

Reads the single `/input/*.in` file and writes one verdict per line (`<CC> VALID` / `<CC> INVALID`, or `XX INVALID`) to `/output/<stem>.out`. Run with `node main.ts` (Node 22+, standard library only).

## Approach

- **One pass over raw bytes.** The input is read once with `readFileSync`, and there are no strings, regexes, `split`, or BigInt. Spaces are skipped in place, and a-z is folded to A-Z through a 256-entry lookup table (or `(b|32)-97` arithmetic for letters in the hot loop).
- **Early exit.** The first four cleaned characters are checked as they arrive (two letters, then two digits). As soon as a line can't be valid (bad prefix, punctuation, non-ASCII byte), the scanner jumps straight to the next LF.
- **Streaming mod-97.** Characters from position 4 onward go into an accumulator (`acc*10+d` for digits, `acc*100+v` for letters, where v = 10..35). The first four characters are added at the end of the line, which is the same as the IBAN rotation. `acc` is reduced only when it exceeds 2·10⁷, which keeps it in V8's int32 range. Larger thresholds (1e9, 1e11, 1e13) measured about 25% slower because the math falls back to doubles.
- **Length without per-byte counting.** The cleaned length is computed at end of line as `index span − spaces`.
- **Trailing-LF sentinel.** A file without a final LF is copied once with a LF appended, so the inner loops only test `b !== 10` and need no bounds checks.
- **Byte-level output.** Answers are written byte by byte into a preallocated `Uint8Array` that grows when needed, then saved with a single `writeFileSync`.

The scan takes about 16 ms for a 2.7 MB / 95k-line file. Most of the remaining wall time is Node startup and TypeScript type-stripping.

## License

MIT — see [LICENSE](LICENSE).
