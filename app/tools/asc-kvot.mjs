// Apples timkvot (delas av alla spel): skriver user-hour-rem och går klart med 0 när minst <behov> anrop är kvar.
//   node app/tools/asc-kvot.mjs 1500 [--vanta]   --vanta: kolla var 5:e minut tills det räcker (högst 3 timmar)
// Respekterar den gemensamma pausen i D:\GamesProjects\_lock\asc-paus.json.
import fs from 'fs'; import crypto from 'crypto';
const KID = '94H7H2CY53', ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const behov = +process.argv[2] || 1500, vanta = process.argv.includes('--vanta'), b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const paus = () => { try { return JSON.parse(fs.readFileSync('D:/GamesProjects/_lock/asc-paus.json', 'utf8')).till - Date.now(); } catch { return 0; } };
for (let i = 0; i < 36; i++) {
  const p = paus(); let kvar = 0;
  if (p > 0) console.log(`paus ${Math.ceil(p / 60000)} min till`);
  else {
    const now = Math.floor(Date.now() / 1000), hp = `${b64({ alg: 'ES256', kid: KID, typ: 'JWT' })}.${b64({ iss: ISS, iat: now - 60, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
    const r = await fetch('https://api.appstoreconnect.apple.com/v1/apps?limit=1&fields[apps]=bundleId', { headers: { Authorization: `Bearer ${hp}.${crypto.sign('sha256', Buffer.from(hp), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}` } });
    kvar = +(r.headers.get('x-rate-limit') || '').match(/user-hour-rem:(-?\d+)/)?.[1] || 0; console.log(`${new Date().toTimeString().slice(0, 5)} ${r.status} kvar ${kvar}`);
  }
  if (kvar >= behov) process.exit(0);
  if (!vanta) process.exit(1);
  await new Promise((ok) => setTimeout(ok, p > 0 ? Math.min(p + 5000, 300000) : 300000));
}
process.exit(1);
