export const STYLES = /* css */ `
:host, .root {
  --bg: #fff; --card: #fff; --ink: #0b1220; --muted: #4a5361; --line: #e4e4e2; --zebra: #f4f4f2;
  --accent: #0b5cad; --accent-soft: #e2f6fd; --hero-top: #cfeefb; --hero-bottom: #e2f6fd;
  --minus: #d92d20; --plus: #1a7f37;
  --slice-1: #00214d; --slice-2: #0b6fdb; --slice-3: #6cc7ea; --slice-4: #dcebfd;
  color: var(--ink);
  font: 14px/1.4 Roboto, system-ui, -apple-system, 'Segoe UI', sans-serif;
}
@media (prefers-color-scheme: dark) {
  :host, .root {
    --bg: #12161c; --card: #1a2028; --ink: #eef1f5; --muted: #a3adba; --line: #2c343e; --zebra: #222a33;
    --accent: #7cc4f5; --accent-soft: #1b3345; --hero-top: #17384d; --hero-bottom: #1d4259;
    --minus: #ff8a7a; --plus: #6fcf97;
    --slice-1: #9cc9ff; --slice-2: #3d8ff0; --slice-3: #2aa3c9; --slice-4: #2c3a4d;
  }
}
* { box-sizing: border-box; }
.payslip { max-width: 900px; margin: 0 auto; padding: 24px 16px 40px; display: grid; gap: 20px; }
.muted { color: var(--muted); font-size: 12.5px; }
p { margin: 0; }
h1 { margin: 0 0 14px; font: 700 34px/1.1 Georgia, 'Times New Roman', serif; letter-spacing: -.01em; }
h2 { margin: 0; font-size: 19px; font-weight: 700; }
.num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }

.hero { border-radius: 14px; overflow: hidden; }
.hero-top { background: var(--hero-top); padding: 22px 20px 16px; display: grid; gap: 10px; }
.hero-bottom { background: var(--hero-bottom); padding: 20px; }
.hero-intro { font-size: 15px; margin-bottom: 6px; }
.hero-row { display: grid; gap: 2px; }
.hero-line { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; font-size: 15px; }
.hero-line.sub { font-size: 13px; color: var(--muted); }
.hero-line.total { font-size: 20px; }
.hero-note { margin-top: 2px; font-size: 13px; color: var(--muted); }
.chip { display: inline-block; margin-top: 10px; padding: 3px 10px; border-radius: 999px; font-size: 12.5px; background: var(--card); }
.chip.up { color: var(--plus); }
.chip.down { color: var(--minus); }

.columns { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: start; }
.column { display: grid; gap: 20px; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 18px 14px; }
.card > * + * { margin-top: 10px; }
.panel-head { display: flex; align-items: center; gap: 14px; padding: 4px 6px 14px; }
.panel-head h2 { flex: 1; }
.panel-icon { font-size: 30px; line-height: 1; }
.panel-aside { font-size: 19px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.lines { margin-top: 0; }
.line { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 7px 6px; }
.lines .line:nth-child(odd) { background: var(--zebra); }
.line-text { display: grid; }
.line-value { white-space: nowrap; font-variant-numeric: tabular-nums; }
.line.strong > .line-text > span:first-child, .line.strong > .line-value { font-weight: 700; }
.panel > .line.strong { margin-top: 0; }
.panel > .lines + .line.strong { font-size: 15px; }
.warning { padding: 8px 12px; border-radius: 8px; background: #fff4d6; color: #6b4e00; font-size: 12.5px; }

.donut-wrap { display: flex; justify-content: center; padding: 8px 0 12px; }
.donut { width: 180px; height: 180px; transform: rotate(-90deg); }
.legend { list-style: none; margin: 0; padding: 0 6px; display: grid; grid-template-columns: 1fr 1fr; gap: 6px 14px; font-size: 13px; }
.legend li { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
.dot { width: 10px; height: 10px; flex: none; }

.section-title { margin-top: 8px; padding: 0 6px; }
.family { border-top: 1px solid var(--line); padding: 10px 6px 2px; }
.family summary { display: flex; gap: 16px; justify-content: space-between; align-items: center; cursor: pointer; list-style: none; }
.family summary::-webkit-details-marker { display: none; }
.family summary::before { content: '›'; color: var(--muted); font-size: 18px; transition: transform .15s; }
.family[open] summary::before { transform: rotate(90deg); }
.family-text { display: grid; flex: 1; }
.family-label { font-weight: 600; }
.family-amounts { display: grid; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th { font-weight: 700; text-align: left; }
th, td { padding: 6px; border-bottom: 1px solid var(--line); }
tr:last-child td { border-bottom: 0; }
.panel td:first-child, .panel th:first-child { text-align: center; font-weight: 700; }
.panel td:last-child, .panel th:last-child { background: var(--zebra); font-weight: 700; }
.facts { margin: 8px 0 0; padding: 0 6px; display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px 20px; }
.facts div { display: grid; }
.facts dd { margin: 0; font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; }
.card > h2, .card > .muted { padding: 0 6px; }
.footnote { color: var(--muted); font-size: 12px; text-align: center; }
@media (max-width: 720px) {
  .columns { grid-template-columns: 1fr; }
  h1 { font-size: 28px; }
}
`;
