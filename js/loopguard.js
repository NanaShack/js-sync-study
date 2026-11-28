/*
 * loopguard.js — 無限ループでページ全体が固まるのを防ぐ
 *
 * 実行前のコードを書き換えて、while / for / do...while の「条件」の部分に
 * 回数チェック __lg() を差し込みます。
 *   while (x < 10)        →  while (__lg() && (x < 10))
 *   for (let i=0; i<3; i++) →  for (let i=0; __lg() && (i<3); i++)
 * 条件だけを書き換えるので、行数は変わりません(エラーの行番号がずれない)。
 *
 * 回数は「一続きの処理」ごとに数えます。setTimeout でイベントループに
 * 戻るたびに 0 に戻るので、時間をかけて何度も動くループは止めません。
 * limit 回を超え、さらに ms ミリ秒以上たっていたら LOOP_LIMIT エラーにします。
 */
(function (root) {
  'use strict';

  var REGEX_PREV_WORDS = ['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'instanceof', 'yield', 'await'];

  // コードの各文字が「コード」か(文字列・コメント・正規表現の中ではないか)を調べる
  function codeMask(src) {
    var n = src.length;
    var mask = new Array(n);
    var i = 0;
    var stack = []; // 'b' = 普通の { , 't' = テンプレートの ${
    var lastSig = ''; // 直前の意味のある文字(正規表現の判定用)
    var lastWord = '';

    function mark(a, b, v) { for (var k = a; k < b; k++) mask[k] = v; }

    function readTemplate(start) {
      // start は ` の位置か、${...} の } の直後。テンプレートの終わりか ${ まで進む
      var k = start;
      while (k < n) {
        var c = src[k];
        if (c === '\\') { k += 2; continue; }
        if (c === '`') { return { end: k + 1, open: false }; }
        if (c === '$' && src[k + 1] === '{') { return { end: k + 2, open: true }; }
        k++;
      }
      return { end: n, open: false };
    }

    while (i < n) {
      var c = src[i];
      var d = src[i + 1];
      if (c === '/' && d === '/') {
        var e = src.indexOf('\n', i);
        if (e < 0) e = n;
        mark(i, e, false); i = e; continue;
      }
      if (c === '/' && d === '*') {
        var e2 = src.indexOf('*/', i + 2);
        e2 = e2 < 0 ? n : e2 + 2;
        mark(i, e2, false); i = e2; continue;
      }
      if (c === '"' || c === "'") {
        var k = i + 1;
        while (k < n && src[k] !== c && src[k] !== '\n') { if (src[k] === '\\') k++; k++; }
        k = Math.min(n, k + 1);
        mark(i, k, false); i = k; lastSig = 'a'; lastWord = ''; continue;
      }
      if (c === '`') {
        var t = readTemplate(i + 1);
        mark(i, t.end, false); i = t.end;
        if (t.open) { stack.push('t'); lastSig = '('; } else { lastSig = 'a'; }
        lastWord = '';
        continue;
      }
      if (c === '}' && stack.length && stack[stack.length - 1] === 't') {
        stack.pop();
        var t2 = readTemplate(i + 1);
        mark(i, t2.end, false); i = t2.end;
        if (t2.open) { stack.push('t'); lastSig = '('; } else { lastSig = 'a'; }
        lastWord = '';
        continue;
      }
      if (c === '/') {
        var isRegex = !/[\w$)\]]/.test(lastSig) || REGEX_PREV_WORDS.indexOf(lastWord) >= 0;
        if (isRegex) {
          var k2 = i + 1, inClass = false;
          while (k2 < n && src[k2] !== '\n') {
            var ch = src[k2];
            if (ch === '\\') { k2 += 2; continue; }
            if (ch === '[') inClass = true;
            else if (ch === ']') inClass = false;
            else if (ch === '/' && !inClass) break;
            k2++;
          }
          k2++;
          while (k2 < n && /[a-z]/i.test(src[k2])) k2++;
          mark(i, k2, false); i = k2; lastSig = 'a'; lastWord = ''; continue;
        }
      }
      if (/[A-Za-z_$]/.test(c)) {
        var w = i;
        while (w < n && /[\w$]/.test(src[w])) w++;
        mark(i, w, true);
        lastWord = src.slice(i, w); lastSig = 'a'; i = w; continue;
      }
      if (c === '{') stack.push('b');
      else if (c === '}' && stack.length) stack.pop();
      mask[i] = true;
      if (!/\s/.test(c)) { lastSig = c; lastWord = ''; }
      i++;
    }
    return mask;
  }

  function loopGuard(src, limit, ms) {
    if (limit == null) limit = 100000;
    if (ms == null) ms = 1000;
    src = String(src);
    var mask = codeMask(src);
    var edits = []; // {pos, text}
    var re = /\b(for|while)\b/g;
    var m;
    while ((m = re.exec(src))) {
      var at = m.index;
      if (!mask[at]) continue;
      if (at > 0 && /[\w$.]/.test(src[at - 1])) continue;
      // ( を探す
      var p = at + m[0].length;
      while (p < src.length && (/\s/.test(src[p]) || mask[p] === false)) p++;
      if (m[0] === 'for' && src.slice(p, p + 5) === 'await') continue;
      if (src[p] !== '(') continue;
      // 対応する ) と、トップレベルの ; を探す
      var depth = 0, semis = [], close = -1;
      for (var q = p; q < src.length; q++) {
        if (!mask[q]) continue;
        var ch = src[q];
        if (ch === '(' || ch === '[' || ch === '{') depth++;
        else if (ch === ')' || ch === ']' || ch === '}') { depth--; if (depth === 0) { close = q; break; } }
        else if (ch === ';' && depth === 1) semis.push(q);
      }
      if (close < 0) continue;
      var a, b;
      if (m[0] === 'while') { a = p + 1; b = close; }
      else {
        if (semis.length !== 2) continue; // for...of / for...in は配列などの長さで終わるので対象外
        a = semis[0] + 1; b = semis[1];
      }
      var cond = src.slice(a, b);
      if (/^\s*$/.test(cond)) {
        edits.push({ pos: a, del: 0, text: ' __lg() ' });
      } else {
        edits.push({ pos: b, del: 0, text: ')' });
        edits.push({ pos: a, del: 0, text: ' __lg() && (' });
      }
    }
    if (!edits.length) return src;
    edits.sort(function (x, y) { return y.pos - x.pos; });
    var out = src;
    for (var e = 0; e < edits.length; e++) {
      out = out.slice(0, edits[e].pos) + edits[e].text + out.slice(edits[e].pos);
    }
    var header =
      'var __lgN=0,__lgT=0;function __lg(){if(__lgN===0){__lgT=Date.now();setTimeout(function(){__lgN=0;},0);}' +
      'if(++__lgN>' + Number(limit) + '&&Date.now()-__lgT>=' + Number(ms) + '){__lgN=0;throw new Error("LOOP_LIMIT");}return true;}';
    // 1行目の先頭に置く(行数を変えないため改行しない)
    return header + out;
  }

  root.loopGuard = loopGuard;
  if (typeof module !== 'undefined' && module.exports) module.exports = { loopGuard: loopGuard, codeMask: codeMask };
})(typeof window !== 'undefined' ? window : globalThis);
