# Amer Karim — Electron Configuration

The atomic-structure part of the chemistry course as a working page: the order the shells and subshells fill, the
configuration of any element up to radon by its atomic number, the electrons in each shell, the number of unpaired
electrons and the quantum numbers of the last electron.

Live page: <https://amerkarimhm.github.io/Amer-Karim-Electron-Configuration/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The filling order** 1s 2s 2p 3s 3p 4s 3d 4p and on, with each subshell's capacity, so 4s fills before 3d and
  the page shows it happening at potassium and calcium.
- **The configuration** written the way a paper wants it, 1s^2 2s^2 2p^6 and so on, with the element's symbol and
  the number of electrons in each shell (2, 8, 14, 2 for iron).
- **The unpaired electrons**, counted subshell by subshell from the number of orbitals each one has, which is the
  number a question about magnetism is really asking for.
- **The quantum numbers of the last electron**: n from the shell, l from the letter, the first allowed m, and the
  spin from the parity of the count in that subshell.
- Refusals: an atomic number below 1, above 86 (where the table stops), fractional, or not a number.

## Worked cases

- Sodium: 1s^2 2s^2 2p^6 3s^1 with shells 2, 8, 1 and one unpaired electron.
- Iron: 1s^2 2s^2 2p^6 3s^2 3p^6 4s^2 3d^6 with shells 2, 8, 14, 2 and four unpaired electrons.
- Oxygen: 2p^4 gives two unpaired electrons, and its last electron has n = 2, l = 1.

## What it does not do

No Hund's-rule derivation beyond counting, no exceptions such as chromium and copper (the page follows the plain
filling order and says so), no ions, and nothing above radon. The spin is the parity convention described above,
not a full term-symbol analysis.

## Why the numbers can be trusted

`lib.js` holds the table and the maths, and is loaded by both the page and the suite. The suite checks the start of
the filling order and the capacities, six configurations including the 4s-before-3d case at potassium and iron, the
shell counts for sodium and iron, seven unpaired counts from helium to iron, the quantum numbers for hydrogen,
oxygen and nitrogen, the symbols at the two ends of the table with the fifteen subshells of radon, every refusal,
and that the file defines its global in a bare context with no module.

```
npm test
```

## Files

- `lib.js` — the table and the maths, no DOM, works in the page and in Node.
- `index.html` — the page, two sections, Arabic labels, notation isolated left to right.
- `test/config.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.