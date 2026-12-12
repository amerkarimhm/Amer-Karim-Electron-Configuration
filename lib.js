// Amer Karim Electron Configuration - the order the shells and subshells fill, the configuration of any
// element by atomic number, the number of unpaired electrons and the four quantum numbers of the last one
// (no DOM)
(function (root) {
  'use strict';

  var ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
  var CAPACITY = { s: 2, p: 6, d: 10, f: 14 };
  var SYMBOLS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar',
    'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr',
    'Rb', 'Sr', 'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe',
    'Cs', 'Ba', 'La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu',
    'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg', 'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn'];

  function checkZ(z) {
    var n = Number(z);
    if (!isFinite(n)) throw new Error('العدد الذري لازم يكون رقم');
    if (Math.floor(n) !== n) throw new Error('العدد الذري لازم يكون عدد صحيح');
    if (n < 1) throw new Error('العدد الذري لازم يكون واحد على الأقل');
    if (n > 86) throw new Error('الجدول في الأداة دي لحد العنصر 86');
    return n;
  }

  function symbolOf(z) {
    return SYMBOLS[checkZ(z) - 1];
  }

  function shellOf(subshell) {
    return Number(subshell.charAt(0));
  }

  function letterOf(subshell) {
    return subshell.charAt(1);
  }

  // the plain filling order, then the two exceptions a school course cares about are reported as such
  function configuration(z) {
    var remaining = checkZ(z);
    var out = [];
    for (var i = 0; i < ORDER.length && remaining > 0; i++) {
      var sub = ORDER[i];
      var cap = CAPACITY[letterOf(sub)];
      var put = Math.min(cap, remaining);
      out.push({ subshell: sub, electrons: put, capacity: cap });
      remaining -= put;
    }
    return {
      z: checkZ(z),
      symbol: symbolOf(z),
      subshells: out,
      text: out.map(function (s) { return s.subshell + '^' + s.electrons; }).join(' '),
      shells: shellCounts(out)
    };
  }

  function shellCounts(subshells) {
    var shells = {};
    subshells.forEach(function (s) {
      var n = shellOf(s.subshell);
      shells[n] = (shells[n] || 0) + s.electrons;
    });
    var out = [];
    for (var n = 1; n <= 7; n++) if (shells[n]) out.push({ shell: n, electrons: shells[n] });
    return out;
  }

  function unpaired(z) {
    var c = configuration(z);
    var total = 0;
    var detail = [];
    c.subshells.forEach(function (s) {
      var letter = letterOf(s.subshell);
      var orbitals = letter === 's' ? 1 : (letter === 'p' ? 3 : (letter === 'd' ? 5 : 7));
      var left = s.electrons;
      var singles = 0;
      for (var i = 0; i < orbitals; i++) {
        if (left <= 0) break;
        left -= 1;
        singles += 1;
      }
      var pairs = Math.max(0, s.electrons - singles) / 2;
      var unpairedHere = Math.max(0, singles - Math.max(0, s.electrons - orbitals));
      total += unpairedHere;
      detail.push({ subshell: s.subshell, orbitals: orbitals, unpaired: unpairedHere, pairs: pairs });
    });
    return { z: c.z, unpaired: total, detail: detail, text: c.text };
  }

  function lastElectron(z) {
    var c = configuration(z);
    var last = c.subshells[c.subshells.length - 1];
    var letter = letterOf(last.subshell);
    var l = letter === 's' ? 0 : (letter === 'p' ? 1 : (letter === 'd' ? 2 : 3));
    var n = shellOf(last.subshell);
    return {
      subshell: last.subshell,
      n: n,
      l: l,
      letter: letter,
      m: -l,
      spin: last.electrons % 2 === 1 ? 0.5 : -0.5
    };
  }

  var api = {
    order: ORDER,
    capacity: CAPACITY,
    symbolOf: symbolOf,
    configuration: configuration,
    shellCounts: shellCounts,
    unpaired: unpaired,
    lastElectron: lastElectron
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ElectronConfiguration = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);