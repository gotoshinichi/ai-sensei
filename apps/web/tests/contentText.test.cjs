const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
const path = require('node:path');
const Module = require('node:module');
const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function(name, ...args) {
  return resolveFilename.call(this, name.startsWith('@/') ? path.resolve(__dirname, '../src', name.slice(2)) : name, ...args);
};

require.extensions['.tsx'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true},
}).outputText, filename);
require.extensions['.ts'] = require.extensions['.tsx'];
const {default: ContentParagraph, ContentInline, contentUrl} = require('../src/components/ContentText.tsx');
const render = (text, props = {}) => renderToStaticMarkup(React.createElement(ContentParagraph, props, text));

test('renders strong, links, nested unordered lists and ordered list start values', () => {
  const html = render('**大切なこと**\n\n[復習する](/grade6#math)\n\n- 観察する\n- 比べる\n  - 条件を変える\n\n3. 考える\n4. 説明する');
  assert.match(html, /<strong>大切なこと<\/strong>/);
  assert.match(html, /href="\/grade6#math"/);
  assert.equal((html.match(/<ul>/g) || []).length, 2);
  assert.match(html, /<ol start="3">/);
  assert.doesNotMatch(html, /<p>\s*<(?:div|ul|ol)/);
});

test('preserves ordinary text, mixed JSX, line breaks and math inside emphasis/link labels', () => {
  assert.equal(render('説明文'), '<p>説明文</p>');
  assert.match(render('一行目\n二行目'), /一行目\n二行目/);
  const html = render('**1/2** と [3/4を調べる](https://example.com/1/2) と x', {math: true});
  assert.match(html, /href="https:\/\/example.com\/1\/2"/);
  assert.equal((html.match(/class="math-fraction"/g) || []).length, 2);
  assert.match(html, /<var class="math-variable">x<\/var>/);
  assert.match(render([React.createElement('b', {key: 'b'}, '理由：'), '**確かめよう**']), /<b>理由：<\/b><strong>確かめよう<\/strong>/);
});

test('does not execute HTML, load images or allow unsafe URLs', () => {
  const html = render('<script>alert(1)</script>\n\n<img src="x" onerror="alert(1)">\n\n[危険](javascript:alert%281%29)\n\n![画像](https://example.com/image.png)');
  assert.doesNotMatch(html, /<(?:script|img)\b|href="javascript:/);
  for (const url of ['javascript:alert(1)', 'data:text/html,test', 'vbscript:test', '//example.com', '\\example.com']) assert.equal(contentUrl(url), '');
  for (const url of ['#math', '/grade5#math', 'https://example.com', 'mailto:test@example.com']) assert.equal(contentUrl(url), url);
});

test('card labels avoid nested links and block lists', () => {
  const html = render('**読む** [参考](https://example.com)\n\n- 比べる', {compact: true});
  assert.match(html, /<strong>読む<\/strong>/);
  assert.doesNotMatch(html, /<(?:a|ul|li|div)\b/);
  assert.match(renderToStaticMarkup(React.createElement(ContentInline, {text: '**分数 1/2**', math: true})), /math-fraction/);
});

test('grade 5 unit prose and science references use the shared block renderer', () => {
  const course = structuredClone(require('../../../content/courses/math-grade5/math-grade5/v1/courses.json')[0]);
  course.units[0].text = '**手がかり**\n\n- 1/2を比べる\n- [算数へ](/grade5#math)';
  const MathCourse = require('../src/features/grade5/MathCourse.tsx').default;
  const html = renderToStaticMarkup(React.createElement(MathCourse, {course, initialUnit: 1}));
  assert.match(html, /<strong>手がかり<\/strong>/);
  assert.match(html, /<ul>\s*<li>/);
  assert.match(html, /aria-label="2分の1"/);
  assert.match(html, /href="\/grade5#math"/);
  const ScienceFurtherReading = require('../src/components/ScienceFurtherReading.tsx').default;
  const science = renderToStaticMarkup(React.createElement(ScienceFurtherReading, {
    reading: {title: '探究', sections: [{title: '観察', text: '**比べよう**\n\n1. 予想する\n2. 観察する'}], flow: [], reflection: '[復習](/grade6#science)'},
  }));
  assert.match(science, /<strong>比べよう<\/strong>/);
  assert.match(science, /<ol>/);
  assert.match(science, /href="\/grade6#science"/);
});
