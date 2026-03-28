const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, 'styles', 'global.css');
let css = fs.readFileSync(cssPath, 'utf8');

// 1. Root Variables
css = css.replace(/:root\s*\{[\s\S]*?\}/, `:root {
  --bg-base:        #111319;
  --surface:        #1e1f26;
  --surface-low:    #191b22;
  --surface-lowest: #0c0e14;
  --elevated:       #282a30;
  
  --text-primary:   #e2e2eb;
  --text-secondary: #d0c5b5;
  --text-muted:     #998f81;
  --border-color:   #4d463a;
  
  --primary-gold:   #C9A96E;
  --gps-teal:       #4ECDC4;
  --sun-yellow:     #FFB703;
  --wind-blue:      #74C0FC;
  --veg-green:      #52B788;
  --error-danger:   #E63946;

  --font-hero:      'Fraunces', serif;
  --font-body:      'Manrope', sans-serif;
  --font-label:     'Space Grotesk', sans-serif;
  --font-mono:      'Space Mono', monospace;

  --shadow:         0 8px 32px rgba(0,0,0,0.4);
  --shadow-gold:    0 4px 20px rgba(201, 169, 110, 0.25);
  --shadow-sm:      0 2px 8px rgba(0,0,0,0.2);
  --r:              12px;
  --r-sm:           8px;
  --nav-h:          60px;
  --sidebar-w:      300px;
  --right-w:        260px;
}`);

// 2. Global variable mappings
const rules = [
  [/var\(--white\)/g, 'var(--bg-base)'],
  [/var\(--off-white\)/g, 'var(--surface-low)'],
  [/var\(--warm-grey\)/g, 'var(--border-color)'],
  [/var\(--text-dark\)/g, 'var(--text-primary)'],
  [/var\(--accent\)/g, 'var(--primary-gold)'],
  [/var\(--accent-light\)/g, '#d4b882'],
  [/var\(--accent-pale\)/g, 'rgba(201, 169, 110, 0.15)'],
  [/var\(--danger\)/g, 'var(--error-danger)'],
  [/var\(--danger-pale\)/g, 'rgba(230, 57, 70, 0.15)'],
  [/var\(--gold\)/g, 'var(--sun-yellow)'],
  [/var\(--gold-pale\)/g, 'rgba(255, 183, 3, 0.15)'],
  [/var\(--mid-grey\)/g, 'var(--border-color)'],
  [/'Noto Sans Arabic', 'DM Sans', sans-serif/g, 'var(--font-body)'],
  [/'Cormorant Garamond', serif/g, 'var(--font-hero)'],
  [/font-family: monospace;/g, 'font-family: var(--font-mono);'],
];

rules.forEach(([regex, repl]) => {
  css = css.replace(regex, repl);
});

// 3. Components Mapping

// Ensure html/body uses correct bg
css = css.replace(/background: var\(--bg-base\);/g, 'background: var(--bg-base);');

css = css.replace(/\.btn-primary\s*\{[\s\S]*?\}/, `.btn-primary {
  background: var(--primary-gold); color: #261900; border: none;
  padding: 0 24px; height: 56px; border-radius: var(--r-sm);
  font-family: var(--font-label); font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;
  display: inline-flex; justify-content: center; align-items: center; white-space: nowrap;
  transition: all 0.2s; box-shadow: var(--shadow-gold);
}`);

css = css.replace(/\.btn-secondary\s*\{[\s\S]*?\}/, `.btn-secondary {
  background: transparent; border: 1px solid var(--primary-gold); color: var(--primary-gold);
  padding: 0 24px; height: 56px; border-radius: var(--r-sm);
  font-family: var(--font-label); font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;
  display: inline-flex; justify-content: center; align-items: center; white-space: nowrap;
  transition: all 0.2s; flex: 1;
}`);

css = css.replace(/\.form-input, \.form-textarea, select\.form-input\s*\{[\s\S]*?\}/, `.form-input, .form-textarea, select.form-input {
  background: var(--surface-lowest); border: 1px solid var(--border-color);
  border-radius: var(--r-sm); padding: 12px 14px; font-size: 14px;
  color: var(--text-primary); outline: none; transition: border-color 0.2s, background 0.2s;
  width: 100%; -webkit-appearance: none; font-family: var(--font-mono);
}`);

css = css.replace(/\.form-input:focus, \.form-textarea:focus, select\.form-input:focus\s*\{[\s\S]*?\}/, `.form-input:focus, .form-textarea:focus, select.form-input:focus {
  border-color: var(--gps-teal); background: var(--surface-low);
}`);

css = css.replace(/\.project-card\s*\{[\s\S]*?\}/, `.project-card {
  background: var(--surface-low); border: none;
  border-radius: var(--r); padding: 20px; cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: var(--shadow-sm);
}`);

css = css.replace(/\.project-card:hover\s*\{[\s\S]*?\}/, `.project-card:hover { transform: translateY(-3px); box-shadow: var(--shadow); border-left: 3px solid var(--primary-gold); }`);

css = css.replace(/\.live-bar\s*\{[\s\S]*?\}/, `.live-bar {
  position: absolute; top: 14px; right: 14px; z-index: 500;
  background: rgba(14,16,20,0.85); backdrop-filter: blur(12px); border-radius: var(--r-sm); padding: 11px 14px;
  box-shadow: var(--shadow); min-width: 150px; border: 1px solid var(--border-color);
}`);

css = css.replace(/\.cap-main-btn\s*\{[\s\S]*?\}/, `.cap-main-btn {
  width: 72px; height: 72px; border-radius: 50%; background: var(--primary-gold);
  border: 3px solid #e4c285; font-size: 26px; box-shadow: var(--shadow-gold);
  transition: all 0.2s; display: flex; align-items: center; justify-content: center;
}`);

fs.writeFileSync(cssPath, css, 'utf8');
console.log('CSS transformed successfully.');
