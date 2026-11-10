// Wine olmadan .exe simgesini ve sürüm bilgisini ayarlar (resedit saf JS)
const fs = require('fs');
const path = require('path');
const ResEdit = require('resedit');

const V = require('./package.json').version.split('.').map((x) => parseInt(x, 10) || 0);
exports.default = async function afterPack(ctx) {
  if (ctx.electronPlatformName !== 'win32') return;
  const exe = path.join(ctx.appOutDir, 'WorkDraw.exe');
  const ico = path.join(__dirname, 'build', 'icon.ico');
  const exeObj = ResEdit.NtExecutable.from(fs.readFileSync(exe), { ignoreCert: true });
  const res = ResEdit.NtExecutableResource.from(exeObj);
  const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(ico));
  const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const target = groups.length ? groups[0] : { id: 1, lang: 1033 };
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, target.id, target.lang, iconFile.icons.map((i) => i.data));
  const vis = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  if (vis.length) {
    const vi = vis[0];
    const langs = vi.getAllLanguagesForStringValues();
    const lang = langs[0] || { lang: 1033, codepage: 1200 };
    vi.setStringValues(lang, {
      ProductName: 'WorkDraw',
      FileDescription: 'WorkDraw',
      CompanyName: 'Kutay Soysal',
      LegalCopyright: '© 2026 Kutay Soysal',
      OriginalFilename: 'WorkDraw.exe',
      InternalName: 'WorkDraw',
    });
    vi.setFileVersion(V[0], V[1], V[2], 0, lang.lang);
    vi.setProductVersion(V[0], V[1], V[2], 0, lang.lang);
    vi.outputToResourceEntries(res.entries);
  }
  res.outputResource(exeObj);
  fs.writeFileSync(exe, Buffer.from(exeObj.generate()));
  console.log('  • simge ve sürüm bilgisi işlendi:', exe);
};
