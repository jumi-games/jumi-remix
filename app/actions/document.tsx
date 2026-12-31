import type { Handle, RemixNode } from 'remix/component'

export interface DocumentProps {
  children?: RemixNode
  title?: string
  lang?: string
  description?: string
}

// Design tokens cloned from the main site's design system:
// cream paper, ink brown, one orange voltage, awning stripes.
const CSS = `
:root{--paper:#fff6e9;--surface:#fffdf7;--ink:#3a2415;--muted:#7a5c44;--accent:#f07818;--accent-ink:#fff;--line:#e8d5bd;--radius:16px;--control-h:48px}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;overflow-x:hidden;background:var(--paper);color:var(--ink);font-family:"Noto Sans TC",system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.55}
a{color:inherit}
.awning{height:14px;background:repeating-linear-gradient(90deg,var(--accent) 0 28px,#fff6e9 28px 56px)}
.topbar{position:sticky;top:0;z-index:10;display:flex;gap:10px;align-items:center;padding:10px 14px;white-space:nowrap;overflow-x:auto;scrollbar-width:none}background:color-mix(in srgb,var(--paper) 88%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.topbar .brand{font-weight:900;font-size:20px;text-decoration:none}
.topbar nav{margin-left:auto;display:flex;gap:12px;font-weight:700;font-size:15px}
.topbar nav a{text-decoration:none}
.topbar nav a:hover{color:var(--accent)}
.badge-b{background:var(--ink);color:#fff;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:800}
.wrap{max-width:1180px;margin:0 auto;padding:0 18px 64px}
.hero{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;padding:34px 0 10px}
.hero h1{font-family:"Noto Serif TC",serif;font-size:clamp(44px,9vw,84px);line-height:1.05;margin:0}
.hero p{font-size:18px;color:var(--muted);max-width:34em}
.hero img.cat{width:min(220px,38vw);height:auto;filter:drop-shadow(0 10px 18px rgba(58,36,21,.25))}
.sentence{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 6px}
.sentence input{flex:1 1 260px;height:var(--control-h);border:2px solid var(--ink);border-radius:999px;padding:0 20px;font-size:17px;background:var(--surface);color:var(--ink)}
.btn{display:inline-flex;align-items:center;justify-content:center;height:var(--control-h);padding:0 24px;border-radius:999px;border:2px solid var(--ink);background:var(--accent);color:var(--accent-ink);font-weight:900;font-size:17px;cursor:pointer;text-decoration:none;box-shadow:3px 3px 0 var(--ink);transition:transform .06s,box-shadow .35s cubic-bezier(.34,1.56,.64,1)}
.btn:active{transform:scale(.96,.94);box-shadow:1px 1px 0 var(--ink)}
.btn.ghost{background:var(--surface);color:var(--ink)}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
.chip{display:inline-flex;align-items:center;height:40px;padding:0 16px;border-radius:999px;border:1.5px solid var(--line);background:var(--surface);text-decoration:none;font-weight:700}
.chip[aria-current="true"]{background:var(--ink);color:#fff;border-color:var(--ink)}
.toolbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:22px 0 14px}
.toolbar input[type=search]{height:var(--control-h);border:1.5px solid var(--line);border-radius:var(--radius);padding:0 16px;font-size:16px;background:var(--surface);color:var(--ink);min-width:200px;flex:1 1 200px}
.toolbar .btn{height:var(--control-h);border-radius:var(--radius);box-shadow:none}
.count{color:var(--muted);font-weight:700}
h2{font-family:"Noto Serif TC",serif;font-size:30px;margin:30px 0 6px}
.sub{color:var(--muted);margin:0 0 14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:16px}
.card{background:var(--surface);border:1.5px solid var(--line);border-radius:var(--radius);overflow:hidden;text-decoration:none;display:block;transition:transform .18s,box-shadow .18s}
.card:hover{transform:translateY(-3px);box-shadow:0 10px 22px rgba(58,36,21,.14)}
.card img{width:100%;aspect-ratio:8/5;object-fit:cover;display:block;background:#f3e3cb}
.card .body{padding:10px 12px 12px}
.card .title{font-weight:900;line-height:1.3}
.card .desc{color:var(--muted);font-size:13px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:4px}
.card .tag{display:inline-block;margin-top:8px;font-size:12px;font-weight:800;color:var(--accent)}
.marquee{background:var(--ink);color:#fff6e9;padding:8px 0;overflow:hidden;white-space:nowrap;font-weight:800;transform:rotate(-.6deg);margin:18px 0}
.marquee span{display:inline-block;animation:slide 28s linear infinite}
@keyframes slide{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.marquee span{animation:none}html{scroll-behavior:auto}}
footer{border-top:1px solid var(--line);padding:22px 18px;color:var(--muted);text-align:center}
.list{list-style:none;padding:0}.list li{padding:12px 4px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:12px}
.list a{font-weight:800;text-decoration:none}.list a:hover{color:var(--accent)}
@media (max-width:560px){.hero{grid-template-columns:1fr auto;padding-top:22px}.hero img.cat{width:118px}.hero p{font-size:16px}.badge-b{display:none}.grid{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}}
`

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    let { children, title = '一句話做遊戲｜焗米', lang = 'zh-Hant', description } = handle.props
    return (
      <html lang={lang}>
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="color-scheme" content="light" />
          <meta name="description" content={description ?? '你出句子，焗米把你變成一關，丟給朋友比誰厲害。'} />
          <link rel="icon" href="https://jumi-games.pages.dev/favicon.ico" />
          <title>{title}</title>
          <style>{CSS}</style>
        </head>
        <body>{children}</body>
      </html>
    )
  }
}
