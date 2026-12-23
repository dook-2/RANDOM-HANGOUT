import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('index-v2.html', 'utf8');
const blocks = [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)]
  .map(match => match[1])
  .filter(source => source.trim());

if (!blocks.length) throw new Error('No inline application scripts were found.');
blocks.forEach((source, index) => new vm.Script(source, { filename: `index-v2.inline-${index + 1}.js` }));
console.log(`Validated ${blocks.length} inline script block(s).`);
