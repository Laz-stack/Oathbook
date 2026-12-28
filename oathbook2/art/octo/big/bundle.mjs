// Called by build.sh: puts the pictures of the small monsters together (src/art/big.js says which ones share a file), because the page on claude.ai holds 512 files at most.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { BIG } from '../../../src/art/big_list.js';
import { bigFile, packFile } from '../../../src/art/big.js';
const D = process.argv[2] + '/', P = {};
for (const n in BIG) { const p = packFile(n); if (p) { (P[p] ??= {})[n] = readFileSync(D + bigFile(n)).toString('base64'); rmSync(D + bigFile(n)); } }
for (const p in P) writeFileSync(D + p, JSON.stringify(P[p]));
