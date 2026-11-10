def patch(s):
    def rep(o, n):
        nonlocal s
        assert s.count(o) == 1, o[:70]
        s = s.replace(o, n)

    rep('  <div class="pal" id="pal"></div>\n',
        '  <div class="pal" id="pal"></div>\n'
        '  <div class="rc-h" id="rcH"><span>Özel renklerim</span><button class="rc-x" id="rcClr" title="Özel renk listesini temizle">Temizle</button></div>\n'
        '  <div class="pal" id="palRc"></div>\n')
    rep('<input type="color" id="bgCustom" aria-label="Özel arka plan rengi"></div>\n',
        '<input type="color" id="bgCustom" aria-label="Özel arka plan rengi"></div>\n'
        '  <div class="rc-h rc-bg" id="bgRcH"><span>Özel renklerim</span></div>\n'
        '  <div class="pal rc-bgp" id="bgRc"></div>\n')
    rep("$('#noneBtn').hidden=!allowNone;p.hidden=false;placePop(p,btn);",
        "rcRender();$('#noneBtn').hidden=!allowNone;p.hidden=false;placePop(p,btn);")
    rep("  $('#bgCustom').value=c||'#ffffff';\n}",
        "  $('#bgCustom').value=c||'#ffffff';rcRender();\n}")
    rep("$('#customColor').onchange=e=>{if(colorCb){colorCb(e.target.value);closePops()}};",
        r"""$('#customColor').onchange=e=>{if(colorCb){colorCb(e.target.value);closePops()}};
/* ---- 1.9.2: özel renk geçmişi ---- */
const RC_KEY='wd-rc';
function rcList(){try{const a=JSON.parse(localStorage.getItem(RC_KEY)||'[]');return Array.isArray(a)?a.filter(c=>/^#[0-9a-f]{6}$/.test(c)):[]}catch(_){return []}}
function rcSave(a){try{localStorage.setItem(RC_KEY,JSON.stringify(a))}catch(_){}}
function rcAdd(c){c=String(c||'').toLowerCase();if(!/^#[0-9a-f]{6}$/.test(c)||PALETTE.includes(c))return;
  rcSave([c,...rcList().filter(x=>x!==c)].slice(0,16));rcRender()}
function rcRender(){const a=rcList(),h=a.map(c=>`<button style="background:${c}" data-c="${c}" title="${c} (silmek için sağ tık)" aria-label="${c}"></button>`).join('');
  const pr=$('#palRc'),br=$('#bgRc');if(pr){pr.innerHTML=h;pr.hidden=!a.length;$('#rcH').hidden=!a.length}
  if(br){br.innerHTML=h;br.hidden=!a.length;$('#bgRcH').hidden=!a.length}
  const dl=document.getElementById('rcDL');if(dl)dl.innerHTML=a.map(c=>`<option value="${c}">`).join('')}
function rcInit(){const dl=document.createElement('datalist');dl.id='rcDL';document.body.appendChild(dl);
  for(const i of document.querySelectorAll('input[type=color]'))i.setAttribute('list','rcDL');rcRender()}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.type==='color')rcAdd(t.value)},true);
$('#palRc').onclick=e=>{const b=e.target.closest('button');if(b&&colorCb){colorCb(b.dataset.c);closePops()}};
$('#bgRc').onclick=e=>{const b=e.target.closest('button');if(b)setBg({c:b.dataset.c})};
for(const id of ['palRc','bgRc'])$('#'+id).addEventListener('contextmenu',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();rcSave(rcList().filter(c=>c!==b.dataset.c));rcRender()});
$('#rcClr').onclick=()=>{rcSave([]);rcRender()};
rcInit();""")
    rep(".pal button:hover{transform:scale(1.12)}",
        ".pal button:hover{transform:scale(1.12)}\n"
        ".rc-h{display:flex;align-items:center;justify-content:space-between;margin:10px 0 6px;font-size:11px;font-weight:600;color:var(--mut,#5b6475);letter-spacing:.02em}\n"
        ".rc-h[hidden],.pal[hidden]{display:none}\n"
        ".rc-x{border:0;background:none;color:var(--mut,#5b6475);font-size:11px;cursor:pointer;padding:2px 4px;border-radius:4px}\n"
        ".rc-x:hover{background:var(--hover,#eceff5)}\n"
        ".rc-bgp{grid-template-columns:repeat(10,1fr)}\n"
        ".rc-bgp button{width:auto;aspect-ratio:1}")
    return s
