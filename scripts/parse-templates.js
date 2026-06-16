const fs = require('fs');
const path = require('path');

let AdmZip;
try {
  AdmZip = require('adm-zip');
} catch {
  require('child_process').execSync('npm install adm-zip --no-save', {
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit',
  });
  AdmZip = require('adm-zip');
}

const xlsx = String.raw`c:\Users\Joaquín Moya\Desktop\Levantamiento\Plantilla de Levantamiento en terreno - Grupo Generadores.xlsx`;
const docx = String.raw`c:\Users\Joaquín Moya\Desktop\Levantamiento\ITS-LSD-001.docx`;

function readDocx(p) {
  const zip = new AdmZip(p);
  const xml = zip.readAsText('word/document.xml');
  const parts = xml.split(/<w:p[ >]/).slice(1);
  const paras = [];
  for (const part of parts) {
    const ts = [...part.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('');
    if (ts.trim()) paras.push(ts.trim());
  }
  console.log('=== DOCX ===');
  paras.forEach((p, i) => console.log(`${String(i + 1).padStart(3, '0')}: ${p}`));
  console.log('TOTAL:', paras.length);
}

function readXlsx(p) {
  const zip = new AdmZip(p);
  const shared = [];
  const ss = zip.getEntry('xl/sharedStrings.xml');
  if (ss) {
    const xml = ss.getData().toString('utf8');
    for (const part of xml.split('</si>')) {
      const ts = [...part.matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map((m) => m[1]).join('');
      if (ts) shared.push(ts);
    }
  }
  const sheets = zip.getEntries().filter((e) => /xl\/worksheets\/sheet\d+\.xml/.test(e.entryName));
  console.log('=== XLSX SHEETS ===', sheets.length);
  for (const sheet of sheets) {
    console.log('\nSHEET:', sheet.entryName);
    const xml = sheet.getData().toString('utf8');
    const rowMatches = [...xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)];
    for (const rm of rowMatches) {
      const rowXml = rm[1];
      const cellMatches = [...rowXml.matchAll(/<c([^>]*)>[\s\S]*?<v>([^<]*)<\/v>/g)];
      const vals = cellMatches.map((cm) => {
        const attrs = cm[1];
        const v = cm[2];
        return attrs.includes('t="s"') ? shared[Number(v)] ?? v : v;
      });
      if (vals.length) console.log(vals.join(' | '));
    }
  }
}

if (fs.existsSync(docx)) readDocx(docx);
else console.log('DOCX missing');
console.log('');
if (fs.existsSync(xlsx)) readXlsx(xlsx);
else console.log('XLSX missing');
