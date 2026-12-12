import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const E = require("../lib.js");

test("the filling order starts with 1s then 2s then 2p", () => {
  assert.deepEqual(E.order.slice(0, 5), ["1s", "2s", "2p", "3s", "3p"]);
  assert.equal(E.capacity.s, 2);
  assert.equal(E.capacity.p, 6);
  assert.equal(E.capacity.d, 10);
});

test("a few elements' configurations", () => {
  assert.equal(E.configuration(1).text, "1s^1");
  assert.equal(E.configuration(2).text, "1s^2");
  assert.equal(E.configuration(6).text, "1s^2 2s^2 2p^2");
  assert.equal(E.configuration(10).text, "1s^2 2s^2 2p^6");
  assert.equal(E.configuration(11).text, "1s^2 2s^2 2p^6 3s^1");
  assert.equal(E.configuration(18).text, "1s^2 2s^2 2p^6 3s^2 3p^6");
});

test("the transition metals fill 4s before 3d", () => {
  assert.equal(E.configuration(19).text, "1s^2 2s^2 2p^6 3s^2 3p^6 4s^1");
  assert.equal(E.configuration(20).text, "1s^2 2s^2 2p^6 3s^2 3p^6 4s^2");
  const iron = E.configuration(26);
  assert.equal(iron.text, "1s^2 2s^2 2p^6 3s^2 3p^6 4s^2 3d^6");
  assert.equal(iron.symbol, "Fe");
});

test("the electrons in each shell", () => {
  const sodium = E.configuration(11);
  assert.deepEqual(sodium.shells, [{ shell: 1, electrons: 2 }, { shell: 2, electrons: 8 }, { shell: 3, electrons: 1 }]);
  const iron = E.configuration(26);
  assert.deepEqual(iron.shells, [{ shell: 1, electrons: 2 }, { shell: 2, electrons: 8 }, { shell: 3, electrons: 14 }, { shell: 4, electrons: 2 }]);
});

test("the unpaired electrons", () => {
  assert.equal(E.unpaired(2).unpaired, 0);
  assert.equal(E.unpaired(6).unpaired, 2);
  assert.equal(E.unpaired(7).unpaired, 3);
  assert.equal(E.unpaired(8).unpaired, 2);
  assert.equal(E.unpaired(10).unpaired, 0);
  assert.equal(E.unpaired(26).unpaired, 4);
  assert.equal(E.unpaired(11).unpaired, 1);
});

test("the quantum numbers of the last electron", () => {
  const h = E.lastElectron(1);
  assert.equal(h.n, 1);
  assert.equal(h.l, 0);
  assert.equal(h.letter, "s");
  const oxygen = E.lastElectron(8);
  assert.equal(oxygen.subshell, "2p");
  assert.equal(oxygen.n, 2);
  assert.equal(oxygen.l, 1);
  // the spin follows the count in that subshell: an odd count leaves the last one up, an even one down
  assert.equal(oxygen.spin, -0.5);
  assert.equal(E.lastElectron(7).spin, 0.5);
  assert.equal(E.lastElectron(7).subshell, "2p");
});

test("the symbols and the edges", () => {
  assert.equal(E.symbolOf(1), "H");
  assert.equal(E.symbolOf(26), "Fe");
  assert.equal(E.symbolOf(86), "Rn");
  assert.equal(E.configuration(86).subshells.length, 15);
  assert.equal(E.configuration(86).symbol, "Rn");
});

test("what it refuses, and the global for a bare page", () => {
  assert.throws(() => E.configuration(0), /واحد على الأقل/);
  assert.throws(() => E.configuration(87), /لحد العنصر 86/);
  assert.throws(() => E.configuration(2.5), /عدد صحيح/);
  assert.throws(() => E.configuration("abc"), /لازم يكون رقم/);

  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.ElectronConfiguration.configuration, "function");
  assert.equal(box.ElectronConfiguration.configuration(26).text, "1s^2 2s^2 2p^6 3s^2 3p^6 4s^2 3d^6");
  assert.equal(box.ElectronConfiguration.unpaired(26).unpaired, 4);
});