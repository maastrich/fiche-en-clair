export const STYLES = /* css */ `
:host, .root {
  --bg: #f5f3ee; --card: #fff; --ink: #1c2530; --muted: #66707c; --line: #e6e2d9;
  --accent: #0f6b5c; --accent-soft: #e2f1ed; --minus: #c2553d; --plus: #2e8b57;
  color: var(--ink);
  font: 14px/1.45 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
}
@media (prefers-color-scheme: dark) {
  :host, .root {
    --bg: #14181d; --card: #1e242b; --ink: #edf0f3; --muted: #9aa5b1; --line: #2d353e;
    --accent: #58c4ad; --accent-soft: #1d3a35; --minus: #f08a72; --plus: #6fcf97;
  }
}
* { box-sizing: border-box; }
.payslip { max-width: 860px; margin: 0 auto; padding: 20px 16px 40px; display: grid; gap: 14px; }
.muted { color: var(--muted); font-size: 12.5px; }
p { margin: 0; }
h2 { margin: 0 0 4px; font-size: 15px; }
.card, .hero { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 18px 20px; }
.card > * + * { margin-top: 10px; }
.hero { background: var(--accent); border-color: var(--accent); color: #fff; }
@media (prefers-color-scheme: dark) { .hero { color: #0d1512; } }
.eyebrow { font-size: 12px; letter-spacing: .06em; text-transform: uppercase; opacity: .8; }
.hero-label { margin-top: 12px; font-size: 13px; opacity: .85; }
.hero-amount { font-size: 44px; font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }
.hero-sub { opacity: .85; font-size: 13px; }
.chip { display: inline-block; margin-top: 10px; padding: 3px 10px; border-radius: 999px; font-size: 12.5px; background: rgba(255,255,255,.18); }
.stats { display: flex; flex-wrap: wrap; gap: 10px 28px; margin-top: 16px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,.25); }
.stat { display: grid; }
.stat .muted { color: inherit; opacity: .8; }
.stat strong { font-size: 16px; font-variant-numeric: tabular-nums; }
.cascade { list-style: none; margin: 10px 0 0; padding: 0; display: grid; gap: 8px; }
.step { display: grid; grid-template-columns: minmax(150px, 1.2fr) 2fr auto; gap: 12px; align-items: center; }
.step-text { display: grid; }
.step-amount { min-width: 96px; text-align: right; font-variant-numeric: tabular-nums; }
.track { height: 14px; border-radius: 7px; background: var(--bg); overflow: hidden; }
.bar { display: block; height: 100%; border-radius: 7px; background: var(--accent); min-width: 2px; }
.step.minus .bar { background: var(--minus); }
.step.minus .step-amount { color: var(--minus); }
.step.plus .bar { background: var(--plus); }
.step.plus .step-amount { color: var(--plus); }
.step.total .step-label { font-weight: 600; }
.warning { padding: 8px 12px; border-radius: 8px; background: #fff4d6; color: #6b4e00; font-size: 12.5px; }
.family { border-top: 1px solid var(--line); padding: 10px 0 2px; }
.family summary { display: flex; gap: 16px; justify-content: space-between; align-items: center; cursor: pointer; list-style: none; }
.family summary::-webkit-details-marker { display: none; }
.family summary::before { content: '›'; color: var(--muted); font-size: 18px; transition: transform .15s; }
.family[open] summary::before { transform: rotate(90deg); }
.family-text { display: grid; flex: 1; }
.family-label { font-weight: 600; }
.family-amounts { display: grid; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 8px; }
th { text-align: left; font-weight: 500; color: var(--muted); font-size: 12px; }
th, td { padding: 5px 8px 5px 0; border-bottom: 1px solid var(--line); }
tr:last-child td { border-bottom: 0; }
.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.facts { margin: 8px 0 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px 20px; }
.facts div { display: grid; }
.facts dd { margin: 0; font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; }
.leaves { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
.leave { display: grid; padding: 12px 14px; border-radius: 10px; background: var(--accent-soft); }
.leave strong { font-size: 22px; font-variant-numeric: tabular-nums; }
.footnote { color: var(--muted); font-size: 12px; text-align: center; }
@media (max-width: 560px) {
  .step { grid-template-columns: 1fr auto; }
  .track { display: none; }
  .hero-amount { font-size: 36px; }
}
`;
