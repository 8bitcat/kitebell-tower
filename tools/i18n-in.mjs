// Lägger in nya översättningar i js/i18n/<id>.js från en JSON-fil { id: { 'English': 'Översättning' } }.
// Befintliga nycklar skrivs över, nya läggs sist.   node tools/i18n-in.mjs nya.json
import fs from 'fs';
const ny = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const [id, t] of Object.entries(ny)) {
  const p = `js/i18n/${id}.js`;
  const gammal = (await import('file:///' + process.cwd().replace(/\\/g, '/') + '/' + p + '?' + Date.now())).default.t;
  const alla = { ...gammal, ...t };
  const rader = Object.entries(alla).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)},`);
  fs.writeFileSync(p, `export default {\n  t: {\n${rader.join('\n')}\n  },\n};\n`);
  console.log(id, Object.keys(t).length, 'nya/ändrade,', rader.length, 'totalt');
}
