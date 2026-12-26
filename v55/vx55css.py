# VERTEX V5.5 stylesheet: "the sky over the site". base vx.css -> v55/theme/assets/vx.css
import re
R='/home/user/neoncut-lab-shopify/v55/'
s=open(R+'base/assets/vx.css').read()
i=s.index('@font-face'); j=s.index('*,*::before')
s='''/* VERTEX CONSTRUCTION GROUP: interactive website concept by NEONCUT LAB (fictional company). V5.5: the sky over the site */
@font-face{font-family:"VX Jost";src:url("vx-jost-latin.woff2") format("woff2");font-weight:300 700;font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"VX Jost";src:url("vx-jost-cyrillic.woff2") format("woff2");font-weight:300 700;font-display:swap;unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}
:root{
  --sky:#2e6b88;--sky-d:#1d3b4a;--carbon:#1e2326;--carbon-2:#25485a;--carbon-3:#2c5468;--concrete:#fafaf8;--concrete-2:#eef0ef;--concrete-3:#dfe4e5;
  --steel:#8a979d;--steel-d:#566168;--orange:#a63a22;--orange-d:#8e2f20;--ink:#1e2326;--line:rgba(30,35,38,.16);--line-d:rgba(255,255,255,.24);
  --sans:"VX Jost","Century Gothic",Futura,ui-sans-serif,system-ui,sans-serif;--mono:var(--sans);
  --ease:cubic-bezier(.16,1,.3,1);--ease-in:cubic-bezier(.5,0,.75,0);--t1:180ms;--t2:420ms;--t3:900ms;
  --wrap:1440px;--gut:clamp(20px,3.2vw,44px);--hdr:76px;--bar:34px;
}
'''+s[j:]
# dead parts of the old look
for a,b in (('/* architectural grid overlay */','/* hero */'),):
    x,y=s.index(a),s.index(b); s=s[:x]+s[y:]
s=re.sub(r'\.vx-callout[^{]*\{[^}]*\}\n?','',s); s=re.sub(r'@media \(max-width:900px\)\{\}\n?','',s)
s=re.sub(r'@keyframes vx-(lead|ping)\{(?:[^{}]*\{[^}]*\})+\}\n?','',s)
s=re.sub(r'\.vx-cursor[^{]*\{[^}]*\}\n?','',s); s=re.sub(r'@media \(hover:none\),\(pointer:coarse\)\{\}\n?','',s)
s=re.sub(r'\.vx-ftr__word\{[^}]*\}\n?','',s)
s=s.replace('stroke=\'%23101214\'','stroke=\'%231e2326\'')
s=s.replace('rgba(16,18,20,','rgba(30,35,38,').replace('rgba(244,242,237,','rgba(255,255,255,').replace('rgba(10,11,12,.95)','rgba(20,42,53,.97)').replace('rgba(255,99,40,.55)','rgba(255,255,255,.3)')
s+='''
/* ================= V5.5 ================= */
[hidden]{display:none!important}
body{font-size:1.125rem;line-height:1.5;font-feature-settings:normal}
.vx-mono,.vx-eyebrow.vx-mono{font:400 1rem/1.35 var(--sans);letter-spacing:0;text-transform:none}
.vx-dark{background:var(--sky-d);color:#fff}
.vx-dark,.vx-phero,.vx-skysec,.vx-hero,.vx-ftr,.vx-nc,.vx-done,.vx-est__out,.vx-lb{--orange:#fff;--steel-d:#c9d8df}
.vx-dark ::selection,.vx-phero ::selection,.vx-hero ::selection{background:#fff;color:var(--sky-d)}
:focus-visible{outline-color:var(--orange-d)}
.vx-dark :focus-visible,.vx-phero :focus-visible,.vx-skysec :focus-visible,.vx-hero :focus-visible,.vx-ftr :focus-visible,.vx-nc :focus-visible,.vx-hdr:not(.is-solid) :focus-visible,.vx-demobar :focus-visible{outline-color:#fff}
.vx-dark .vx-muted,.vx-skysec .vx-muted{color:#dbe6eb}
.vx-skip{background:#fff;color:var(--ink)}

/* type: one geometric face, medium weight, never tight */
.vx-h1{font-weight:500;font-size:clamp(2.9rem,7.2vw,7rem);line-height:.98;letter-spacing:-.025em;text-wrap:balance}
.vx-h2{font-weight:500;font-size:clamp(2.05rem,4vw,3.6rem);line-height:1.04;letter-spacing:-.018em;text-wrap:balance}
.vx-h3{font-weight:500;font-size:clamp(1.35rem,1.9vw,1.65rem);line-height:1.18;letter-spacing:-.006em}
.vx-lead{font-size:clamp(1.16rem,1.5vw,1.36rem);line-height:1.45;letter-spacing:0;max-width:44ch}
.vx-lines .l{padding-bottom:.14em;margin-bottom:-.14em;padding-top:.08em;margin-top:-.08em}
.vx-sec{padding:clamp(72px,9vw,136px) 0}
.vx-sechead{margin-bottom:clamp(32px,4.4vw,64px)}
.vx-sechead{row-gap:0}.vx-sechead .vx-h2{grid-column:1/10}.vx-sechead p{grid-column:1/8}

/* demo bar and header */
.vx-demobar{background:var(--sky-d);color:#dbe6eb;font:400 .88rem/1 var(--sans);letter-spacing:0}
.vx-demobar b{color:#fff;font-weight:600}.vx-demobar a{text-decoration:underline;text-underline-offset:.22em}.vx-demobar a:hover{color:#fff;text-decoration-thickness:2px}
.vx-hdr{color:#fff}
.vx-hdr.is-solid,.vx-page-light .vx-hdr{background:rgba(250,250,248,.97);color:var(--ink);box-shadow:0 1px 0 var(--line)}
.vx-logo{font:600 1.32rem/1 var(--sans);letter-spacing:.02em}
.vx-logo small{font:400 .82rem/1 var(--sans);letter-spacing:0;color:inherit;opacity:.86;margin-top:3px;text-transform:none}
.vx-nav a{font-weight:400;font-size:1.06rem;opacity:1}
.vx-nav .vx-btn{border-radius:2px}
.vx-hdr:not(.is-solid) .vx-nav .vx-btn{--bg:#fff;--fg:var(--ink)}
@media (max-width:960px){
  .vx-hdr.menu-open{background:var(--sky);color:#fff;box-shadow:none}
  .vx-nav{background:var(--sky);color:#fff}
  .vx-nav a{font-size:1.9rem;font-weight:500;letter-spacing:-.01em}
  .vx-hdr .vx-nav .vx-btn,.vx-hdr:not(.is-solid) .vx-nav .vx-btn{--bg:#fff;--fg:var(--ink);font-size:1.15rem;min-height:56px;margin-left:0;border-bottom:0}
}

/* buttons */
.vx-btn{--bg:var(--orange-d);--fg:#fff;font:500 1.06rem/1.1 var(--sans);letter-spacing:0;min-height:52px;padding:0 24px;border-radius:2px}
.vx-btn:hover{--bg:#74251a}
.vx-hero .vx-btn,.vx-phero .vx-btn,.vx-dark .vx-btn,.vx-skysec .vx-btn,.vx-est__out .vx-btn,.vx-done .vx-btn{--bg:#fff;--fg:var(--ink)}
.vx-hero .vx-btn:hover,.vx-phero .vx-btn:hover,.vx-dark .vx-btn:hover,.vx-skysec .vx-btn:hover,.vx-est__out .vx-btn:hover,.vx-done .vx-btn:hover{--bg:#dfe9ee}
.vx-btn.vx-btn--ghost,.vx-hero .vx-btn--ghost,.vx-phero .vx-btn--ghost,.vx-dark .vx-btn--ghost,.vx-skysec .vx-btn--ghost{--bg:transparent;--fg:currentColor;border-color:currentColor}
.vx-hero .vx-btn--ghost,.vx-phero .vx-btn--ghost,.vx-dark .vx-btn--ghost,.vx-done .vx-btn--ghost{color:#fff}
.vx-hero .vx-btn--ghost:hover,.vx-phero .vx-btn--ghost:hover,.vx-dark .vx-btn--ghost:hover{--bg:#fff;color:var(--ink);border-color:#fff}
.vx-link{font-weight:500;border-bottom-width:2px;border-color:var(--orange)}
.vx-link:hover{color:var(--orange-d)}.vx-dark .vx-link:hover{color:#fff;opacity:.85}

/* hero: the headline stands in the open sky, the scaffold holds the left edge */
.vx-hero{background:var(--sky);color:#fff;justify-content:center;min-height:min(calc(100svh - var(--bar)),980px)}
.vx-hero__media img{object-position:0 50%;transform:none;animation:none}
.vx-hero::after{background:linear-gradient(180deg,rgba(29,59,74,.82) 0%,rgba(29,59,74,0) 19%),linear-gradient(90deg,rgba(46,107,136,0) 30%,rgba(46,107,136,.55) 52%,rgba(46,107,136,0) 100%)}
.vx-hero__body{padding:calc(var(--hdr) + 40px) 0 clamp(32px,4vw,56px)}
.vx-hero .vx-h1{max-width:none;font-size:clamp(3rem,7.4vw,7.6rem)}
.vx-hero .vx-hero__h,.vx-hero .vx-hero__sub,.vx-hero .vx-hero__ctas{margin-left:47%}
.vx-hero__meta strong,.vx-hero__meta p{text-wrap:balance}
.vx-hero__sub{color:#fff;max-width:38ch;font-size:clamp(1.16rem,1.5vw,1.4rem)}
.vx-hero__meta{margin:clamp(40px,5vw,72px) 0 0 47%;grid-template-columns:1fr 1fr;gap:18px var(--gut);color:#e3edf1;border-color:rgba(255,255,255,.4)}
.vx-hero__meta > *{grid-column:auto}
.vx-hero__meta strong{color:#fff;font:500 1.12rem/1.3 var(--sans);margin-top:2px}
@media (max-width:900px){
  .vx-hero{justify-content:flex-end;min-height:min(calc(100svh - var(--bar)),860px)}
  .vx-hero__media img{height:62%;object-position:24% 0}
  .vx-hero::after{background:linear-gradient(180deg,rgba(29,59,74,.8) 0%,rgba(29,59,74,0) 20%,rgba(46,107,136,0) 24%,#2e6b88 56%)}
  .vx-hero .vx-hero__h,.vx-hero .vx-hero__sub,.vx-hero .vx-hero__ctas,.vx-hero__meta{margin-left:0}
  .vx-hero .vx-h1{font-size:clamp(2.9rem,14vw,5.4rem)}
  .vx-hero .vx-hero__sub{margin:20px 0 26px}.vx-hero__meta{margin-top:30px}
  .vx-hero__body{padding-top:calc(var(--hdr) + 150px)}
}

/* figures: plain numbers on one line, no boxes */
.vx-fig,.vx-fig + .vx-fig{border-right:0;padding-left:0}
.vx-fig b{font-weight:400;font-size:clamp(2.8rem,5vw,4.8rem);letter-spacing:-.03em}
.vx-fig b sup{color:inherit}
.vx-fig span{margin-top:6px}

/* a day on site */
.vx-onsite figcaption{font-size:1.02rem}

/* 3D: the scene fills the width, its sky is the section colour */
.vx-skysec{background:var(--sky);color:#fff;overflow:clip;padding-bottom:0}
.vx-skysec .vx-sechead{margin-bottom:0;position:relative;z-index:2}
.vx-stages{display:flex;flex-direction:column}.vx-stages__view{order:-1}
.vx-stages__view{min-height:0;height:clamp(420px,70vh,760px);margin:0 calc(50% - 50vw);border:0;background:linear-gradient(180deg,#2e6b88,#a9c6d3)}
.vx-stages__label{width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}
@media (min-width:1500px){.vx-stages__hud{padding-inline:calc(50vw - 720px + var(--gut) - 18px)}}
.vx-stages__hud{color:var(--ink);left:var(--gut);right:var(--gut)}
@media (min-width:1500px){.vx-stages__hud{left:18px;right:18px}}
.vx-stages__hud > span:last-child{flex-wrap:wrap;justify-content:flex-end}
.vx-stages__hud button{background:#fff;color:var(--ink);border:0;border-radius:2px;min-height:46px;padding:0 18px;font:500 1rem/1 var(--sans)}
.vx-stages__hud button:hover{background:#dfe9ee}
.vx-stages__hud [data-autoplay]{background:var(--orange-d);color:#fff}.vx-stages__hud [data-autoplay]:hover{background:#74251a}
.vx-stages__list{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin:0 calc(50% - 50vw);padding:0 max(0px,calc(50vw - 720px));background:var(--sky-d)}
.vx-stage{border:0!important;border-left:1px solid var(--line-d)!important;padding:26px var(--gut) 30px;color:#c9d8df;position:relative}
.vx-stage:first-child{border-left:0!important}
.vx-stage .vx-mono b{font-weight:400;color:inherit!important}
.vx-stage strong{margin-top:2px;font-weight:500;font-size:1.5rem;letter-spacing:-.005em}
.vx-stage p,.vx-stage[aria-pressed=true] p{max-height:none;opacity:1;color:#c9d8df;font-size:1.02rem}
.vx-stage[aria-pressed=true]{background:var(--sky);color:#fff}.vx-stage[aria-pressed=true] p{color:#fff}
.vx-stage:hover{color:#fff}
.vx-stage .bar{position:absolute;left:0;right:0;top:0;margin:0;height:4px;background:none}
.vx-stage:focus-visible{outline-offset:-4px}
@media (max-width:960px){.vx-stages__view{height:clamp(380px,62vh,560px);min-height:0}.vx-stages__list{grid-template-columns:1fr 1fr}.vx-stage{padding:16px var(--gut)}.vx-stage:nth-child(3){border-left:0!important}.vx-stage:nth-child(n+3){border-top:1px solid var(--line-d)!important}.vx-stage strong{font-size:1.2rem}.vx-stage p,.vx-stage[aria-pressed=true] p{font-size:.98rem;margin-top:6px}}
@media (max-width:560px){.vx-stage p,.vx-stage[aria-pressed=true] p{display:none}}

/* services index */
.vx-svc a{padding:26px 0}
.vx-svc .t{grid-column:1/7;font-weight:500;font-size:clamp(1.5rem,2.6vw,2.3rem);letter-spacing:-.012em}
.vx-svc .d{grid-column:7/13}.vx-svc .a{display:none}
.vx-svc a:hover .t{transform:none;color:var(--orange-d)}
@media (max-width:760px){.vx-svc a{display:block;padding:20px 0}.vx-svc .d{display:block;margin-top:6px;font-size:1.04rem}}

/* projects */
.vx-card__img{aspect-ratio:4/3}.vx-card.is-wide .vx-card__img{aspect-ratio:auto;height:100%}
@media (min-width:1001px){.vx-card__img{aspect-ratio:auto;height:clamp(280px,29vw,440px)}.vx-card.is-wide .vx-card__img{height:clamp(280px,29vw,440px)}}
@media (max-width:1000px){.vx-card.is-wide .vx-card__img{aspect-ratio:4/3;height:auto}}
.vx-card a:hover .vx-card__img img{transform:scale(1.02)}
.vx-card h2,.vx-card h3{margin:0;line-height:1.15;font-weight:500;font-size:1.5rem;letter-spacing:-.008em}
.vx-card a:hover :is(h2,h3){color:var(--orange-d)}
.vx-card__tag{left:0;top:auto;bottom:0;background:#fafaf8;padding:7px 14px 5px 0;font-size:1rem}
.vx-card p{font-size:1.06rem}
.vx-chip{border-radius:2px;font-weight:400;min-height:46px}.vx-chip sup{font:400 .8rem var(--sans);opacity:.85}
.vx-chip[aria-pressed=true]{background:var(--sky);border-color:var(--sky);color:#fff}

.vx-split .vx-card__img{height:auto;width:100%}
.vx-prose h2{margin:1.5em 0 .35em}.vx-prose > h2:first-child{margin-top:0}
fieldset.vx-step{border:0;padding:0;margin:0;min-width:0}

/* before and after */
.vx-ba__lab{background:#fff;color:var(--ink);padding:8px 14px}
.vx-ba__handle{width:3px;background:#fff}

/* process */
.vx-light .vx-proc::before{background:var(--line)}
.vx-light .vx-proc .k,.vx-light .vx-proc .dur{color:var(--steel-d)}
.vx-proc h3{font-weight:500}
.vx-proc .dot{border-color:var(--steel)}
.vx-proc .k{font-size:1.1rem}

/* estimator and forms */
.vx-est__out{background:var(--sky);color:#fff;border-radius:2px}
.vx-est__out .big{font-weight:500;letter-spacing:-.02em;font-size:clamp(2rem,3.3vw,3rem)}
.vx-est__out dt,.vx-est__out small,.vx-est__out .vx-mono,.vx-est__out .vx-muted{color:#e6eff3!important}
.vx-dark .vx-est__out,.vx-dark .vx-est__out .vx-btn{color:inherit}
.vx-dark .vx-est__out{background:#fff;color:var(--ink)}
.vx-dark .vx-est__out .vx-btn{--bg:var(--orange-d);--fg:#fff;color:#fff}.vx-dark .vx-est__out .vx-btn:hover{--bg:#74251a}
.vx-dark .vx-est__out dt,.vx-dark .vx-est__out small,.vx-dark .vx-est__out .vx-mono,.vx-dark .vx-est__out .vx-muted{color:#566168!important}
.vx-opts{display:flex;flex-wrap:wrap}.vx-opt{flex:1 1 168px}.vx-opt span{height:100%}
.vx-est__out .vx-btn{justify-content:center!important}
.vx-nc .vx-btn{text-align:center;justify-content:center}
.vx-fs legend,.vx-range-row output{font-weight:500;letter-spacing:0}
.vx-opt span{border-radius:2px;font-size:1.06rem;line-height:1.25;padding-right:26px}
.vx-opt small{font-size:.95rem}
.vx-opt input:checked + span{border-color:var(--orange-d);box-shadow:inset 0 0 0 1px var(--orange-d);background:#fff}
.vx-opt input:checked + span::after{border-radius:50%;background:var(--orange-d)}
.vx-dark .vx-opt input:checked + span{background:#fff;color:var(--ink);border-color:#fff;box-shadow:none}.vx-dark .vx-opt input:checked + span small{color:#566168}
.vx-dark .vx-opt small{color:#dbe6eb}
.vx-range{accent-color:var(--orange-d)}.vx-dark .vx-range{accent-color:#fff}
.vx-field > span{font-weight:500;font-size:1.02rem}
.vx-field input,.vx-field select,.vx-field textarea{font-size:1.06rem;border-color:#7b878d;border-radius:2px}
.vx-err{font-size:1rem}
.vx-steps__nav li::before{content:counter(s);font:500 1rem var(--sans)}
.vx-steps__nav li[aria-current=step]{font-weight:500}
.vx-done{background:var(--sky);color:#fff}

/* page heads */
.vx-phero{background:var(--sky);color:#fff;padding-bottom:0}
.vx-phero .vx-h1{font-size:clamp(2.7rem,6.2vw,6rem);max-width:16ch}
.vx-phero > .vx-wrap{padding-bottom:clamp(44px,5vw,76px)}
.vx-phero:has(.vx-phero__img) > .vx-wrap{padding-bottom:0}
.vx-phero:has(.vx-phero__img){background:linear-gradient(180deg,var(--sky) calc(100% - 13vw),var(--concrete) calc(100% - 13vw))}
.vx-phero__img{aspect-ratio:2/1;max-height:78vh;width:100%}
.vx-crumbs{color:#e3edf1;margin-bottom:22px}.vx-crumbs a{text-decoration:underline;text-underline-offset:.2em}
.vx-phero .vx-lead{color:#fff}

/* details */
.vx-facts dt{font-size:1rem}.vx-facts dd{font-weight:500;font-size:1.2rem;letter-spacing:0;margin-top:2px}
.vx-values h3{margin-top:0}.vx-values p,.vx-proc p{color:#dbe6eb}.vx-light .vx-proc p{color:var(--steel-d)}
.vx-ticks li::before{width:14px;height:2px;transform:translateY(-6px)}
.vx-faq details > div{color:#dbe6eb}.vx-faq summary{font-weight:500;letter-spacing:0}
.vx-chart i{background:var(--sky)}.vx-chart div:last-child i{background:var(--orange-d)}.vx-chart span{font:400 .95rem var(--sans)}
.vx-zoom__ic{border-radius:2px;background:#fff;color:var(--ink)}.vx-zoom:hover .vx-zoom__ic,.vx-zoom:focus-visible .vx-zoom__ic{background:var(--orange-d);color:#fff}
.vx-gal .vx-zoom img{width:100%;aspect-ratio:4/3;object-fit:cover}.vx-gal figure:first-child .vx-zoom img{aspect-ratio:16/9.4}
.vx-next strong{font-weight:500;letter-spacing:-.01em}
.vx-map{background:#dfe4e5}.vx-map__pin span{background:var(--orange-d);color:#fff;font-weight:500}.vx-map__pin::after{background:var(--orange-d)}
.vx-cards > div{border-top-color:var(--sky)}
.vx-lb__btn{border-radius:2px;background:rgba(255,255,255,.12)}.vx-lb__btn:hover{background:#fff;border-color:#fff;color:var(--ink)}
.vx-lb__fig figcaption,.vx-lb__n{color:#dbe6eb}

/* closing call, studio band, footer */
.vx-cta{background:var(--sky)}
.vx-nc{background:var(--concrete-2);color:var(--ink);border-top:0}
.vx-nc h2{color:var(--ink);font-weight:500;letter-spacing:-.01em}.vx-nc p{color:var(--steel-d)}
.vx-nc{--steel-d:#566168}
.vx-nc .vx-btn{--bg:var(--orange-d);--fg:#fff}.vx-nc .vx-btn:hover{--bg:#74251a}
.vx-nc :focus-visible{outline-color:var(--orange-d)!important}
.vx-ftr{background:var(--sky-d);color:#dbe6eb}
.vx-ftr h3,.vx-ftr__base{color:#a9c0ca}.vx-ftr h3{font-weight:400}
.vx-ftr a:hover{color:#fff;text-decoration:underline;text-underline-offset:.2em}
.vx-ncpill{background:var(--ink);border-radius:4px;font:400 1rem/1.2 var(--sans);letter-spacing:0;color:#e3e8ea}
.vx-ncpill b{border-radius:2px;background:#fff;color:var(--ink);font:500 1rem/1 var(--sans)}
.vx-ncpill:hover b{background:#dfe9ee}
@media (max-width:640px){.vx-ncpill{font-size:.92rem}.vx-ncpill b{font-size:.94rem}.vx-demobar,.vx-demobar__long,.vx-demobar a{font-size:.8rem}}
'''
open(R+'theme/assets/vx.css','w').write(s)
j=open(R+'base/assets/vx.js').read()
a,b=j.index('  /* hero callouts follow'),j.index('  /* project filter with FLIP */'); j=j[:a]+j[b:]
j=j.replace("L('Stage 0', 'Етап 0')","L('Stage ', 'Етап ')")
j=j.replace("    reset.addEventListener('click', function () { if (api) api.reset(); });","    reset.addEventListener('click', function () { if (api) api.reset(); });\n    var dusk = $('[data-dusk]', root);\n    if (dusk) dusk.addEventListener('click', function () { var on = dusk.getAttribute('aria-pressed') !== 'true'; dusk.setAttribute('aria-pressed', String(on)); dusk.textContent = on ? L('Daylight', 'Дневна светлина') : L('Evening light', 'Вечерна светлина'); if (api) api.setDusk(on); });")
j=j.replace("root.classList.add('has-3d');","root.classList.add('has-3d'); if (dusk) dusk.hidden = false;")
assert j.count('dusk.hidden')==1 and j.count('setDusk')==1
open(R+'theme/assets/vx.js','w').write(j)
