import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

function run(src) {
  let n = src.length;
  if (n === 0) return src;
  let buf = src;
  if (src[n - 1] !== 10) { buf = Buffer.allocUnsafe(n + 1); src.copy(buf, 0, 0, n); buf[n++] = 10; }
  // byte -> value: digits 0..9, letters 10..35 (case-insensitive), everything else 99
  // (space and LF are tested directly as 32 / 10 before any lookup)
  const T = new Uint8Array(256).fill(99);
  for (let c = 0; c < 10; c++) T[48 + c] = c;
  for (let c = 0; c < 26; c++) { T[65 + c] = 10 + c; T[97 + c] = 10 + c; }
  buf = new Uint8Array(buf.buffer, buf.byteOffset, n);
  let cap = (n >> 1) + 64, out = new Uint8Array(cap), o = 0, i = 0, b = 0;
  while (i < n) {
    if (o + 11 > cap) { const nb = new Uint8Array(cap = cap * 2 + 64); nb.set(out.subarray(0, o)); out = nb; }
    while ((b = buf[i]) === 32) i++;
    let ok = 0, c0 = 99, c1 = 99;
    if (b !== 10) {
      c0 = T[b];
      while ((b = buf[++i]) === 32);
      if (b !== 10) {
        c1 = T[b];
        if (c0 > 9 && c0 < 36 && c1 > 9 && c1 < 36) {
          while ((b = buf[++i]) === 32);
          const c2 = T[b];
          if (c2 < 10) {
            while ((b = buf[++i]) === 32);
            const c3 = T[b];
            if (c3 < 10) {
              let acc = 0, sp = 0; const st = i;
              ok = 1;
              while ((b = buf[++i]) !== 10) {
                const d = b - 48;
                if (d >>> 0 < 10) acc = acc * 10 + d;
                else if (b === 32) sp++;
                else { const u = (b | 32) - 97; if (u >>> 0 < 26) acc = acc * 100 + u + 10; else { ok = 0; break; } }
                if (acc > 20000000) acc %= 97;
              }
              const pos = i - st - sp + 3;
              if (ok === 1 && (pos < 15 || pos > 34 || ((((acc % 97) * 100 + c0) * 100 + c1) * 100 + c2 * 10 + c3) % 97 !== 1)) ok = 0;
            }
          }
        }
      }
    }
    if (c1 < 36 && c0 > 9 && c0 < 36 && c1 > 9) { out[o] = 55 + c0; out[o + 1] = 55 + c1; }
    else { out[o] = 88; out[o + 1] = 88; }
    out[o + 2] = 32;
    if (ok === 1) { out[o + 3] = 86; out[o + 4] = 65; out[o + 5] = 76; out[o + 6] = 73; out[o + 7] = 68; out[o + 8] = 10; o += 9; }
    else {
      out[o + 3] = 73; out[o + 4] = 78; out[o + 5] = 86; out[o + 6] = 65; out[o + 7] = 76; out[o + 8] = 73; out[o + 9] = 68; out[o + 10] = 10; o += 11;
      while (b !== 10) b = buf[++i];
    }
    i++;
  }
  return new Uint8Array(out.buffer, 0, o);
}

let inDir = '/input', outDir = '/output', files;
try { files = readdirSync(inDir); } catch (e) { inDir = 'C:/input'; outDir = 'C:/output'; files = readdirSync(inDir); }
let name = '';
for (let k = 0; k < files.length; k++) if (files[k].endsWith('.in')) { name = files[k]; break; }
const res = run(readFileSync(inDir + '/' + name));
try { mkdirSync(outDir, { recursive: true }); } catch (e) {}
writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', res);
