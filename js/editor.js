/*
 * editor.js — コードエディタ(CodeMirror 5)を作る
 * CodeMirror が読み込めなかったときは、ふつうの <textarea> で代用します。
 */
(function (root) {
  'use strict';

  var MODES = { js: 'javascript', css: 'css', html: 'htmlmixed', gs: 'javascript' };

  function createEditor(host, opts) {
    opts = opts || {};
    var lang = opts.lang || 'js';
    var onChange = opts.onChange || function () {};

    if (root.CodeMirror) {
      var cm = root.CodeMirror(host, {
        value: opts.value || '',
        mode: MODES[lang] || 'javascript',
        lineNumbers: true,
        tabSize: 2,
        indentUnit: 2,
        indentWithTabs: false,
        lineWrapping: !!opts.wrap,
        autoCloseBrackets: true,
        matchBrackets: true,
        readOnly: opts.readOnly ? 'nocursor' : false,
        viewportMargin: Infinity,
        extraKeys: {
          Tab: function (c) {
            if (c.somethingSelected()) c.indentSelection('add');
            else c.replaceSelection('  ', 'end');
          },
          'Shift-Tab': function (c) { c.indentSelection('subtract'); },
          'Ctrl-Enter': function () { if (opts.onRun) opts.onRun(); },
          'Cmd-Enter': function () { if (opts.onRun) opts.onRun(); }
        }
      });
      cm.on('change', function () { onChange(cm.getValue()); });
      return {
        kind: 'codemirror',
        getValue: function () { return cm.getValue(); },
        setValue: function (v) { cm.setValue(v); },
        focus: function () { cm.focus(); },
        refresh: function () { cm.refresh(); }
      };
    }

    var ta = document.createElement('textarea');
    ta.className = 'fallback-editor';
    ta.value = opts.value || '';
    ta.spellcheck = false;
    ta.setAttribute('autocapitalize', 'off');
    ta.setAttribute('autocomplete', 'off');
    ta.readOnly = !!opts.readOnly;
    ta.addEventListener('input', function () { onChange(ta.value); });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        var s = ta.selectionStart;
        ta.setRangeText('  ', s, ta.selectionEnd, 'end');
        onChange(ta.value);
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && opts.onRun) {
        e.preventDefault();
        opts.onRun();
      }
    });
    host.appendChild(ta);
    return {
      kind: 'textarea',
      getValue: function () { return ta.value; },
      setValue: function (v) { ta.value = v; },
      focus: function () { ta.focus(); },
      refresh: function () {}
    };
  }

  // 読むだけのコードに色を付ける(CodeMirror の runmode を使う)
  function highlightAll(scope) {
    var blocks = (scope || document).querySelectorAll('pre > code:not([data-hl])');
    Array.prototype.forEach.call(blocks, function (el) {
      el.setAttribute('data-hl', '1');
      if (!root.CodeMirror || !root.CodeMirror.runMode) return;
      var lang = el.getAttribute('data-lang') || 'js';
      if (lang === 'text' || lang === 'bash') return;
      var text = el.textContent;
      el.textContent = '';
      el.classList.add('cm-s-default');
      root.CodeMirror.runMode(text, MODES[lang] || 'javascript', el);
    });
  }

  root.Editor = { create: createEditor, highlightAll: highlightAll };
})(window);
