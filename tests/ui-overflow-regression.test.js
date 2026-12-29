import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const theme = readFileSync(new URL('../theme.js', import.meta.url), 'utf8');

test('sidebar legal links remain in a separate non-overlapping footer row', () => {
  assert.match(theme, /\.sidebar-legal\s*\{[\s\S]*?position:\s*static\s*!important/);
  assert.match(theme, /\.sidebar-legal\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,1fr\) auto minmax\(0,1fr\)/);
  assert.match(theme, /\.sidebar-legal a\s*\{[\s\S]*?overflow-wrap:\s*anywhere/);
});

test('mobile sidebar has bounded viewport height and independent vertical scrolling', () => {
  assert.match(theme, /@media\(max-width:760px\)[\s\S]*?\.sidebar\s*\{[\s\S]*?height:\s*100dvh\s*!important/);
  assert.match(theme, /overflow-y:\s*auto\s*!important/);
});

test('responsive cards and flex rows can shrink and wrap instead of overlapping', () => {
  assert.match(theme, /\.content,\.panel,\.stat,\.event-card,\.settings-section[\s\S]*?min-width:\s*0/);
  assert.match(theme, /\.panelhead,\.event-top,\.event-bottom,\.row,\.line[\s\S]*?flex-wrap:\s*wrap/);
  assert.match(theme, /grid-template-columns:\s*repeat\(2,minmax\(0,1fr\)\)/);
});

test('card hierarchy and dark theme retain consistent surfaces', () => {
  assert.match(theme, /\.panelhead\s*\{[^}]*border-bottom:\s*1px solid var\(--line\)/);
  assert.match(theme, /html\[data-theme="dark"\] body :is\(\.panel,\.settings-section,\.event-card,\.stat\)/);
});


const landing = readFileSync(new URL('../welcome.html', import.meta.url), 'utf8');
const polish = readFileSync(new URL('../polish.css', import.meta.url), 'utf8');
const privacy = readFileSync(new URL('../privacy.html', import.meta.url), 'utf8');
const terms = readFileSync(new URL('../terms.html', import.meta.url), 'utf8');

test('public landing page has a clear mobile-first navigation and primary conversion path', () => {
  assert.match(landing, /<nav aria-label="Main navigation">/);
  assert.match(landing, /class="nav-links"/);
  assert.match(landing, /class="hero-grid"/);
  assert.match(landing, /href="\/signin"[^>]*>Get started<\/a>/);
  assert.match(landing, /max-width:820px[\s\S]*?overflow-x:auto/);
  assert.match(landing, /alt="The Random Hangout group dashboard/);
});

test('mobile workspace retains the drawer and bottom-navigation architecture', () => {
  assert.match(polish, /Responsive workspace system: preserve the drawer \+ bottom-nav interaction model/);
  assert.doesNotMatch(polish, /\.sidebar\s*\{[^}]*flex-direction:\s*row\s*!important/);
  assert.match(polish, /\.chat-shell\s*\{[^}]*height:/);
  assert.match(polish, /min-height:\s*46px/);
});

test('legal pages return to the public landing route and use responsive layouts', () => {
  assert.match(privacy, /class="brand" href="\/">/);
  assert.match(terms, /class="brand" href="\/">/);
  assert.match(privacy, /@media\(max-width:560px\)/);
  assert.match(terms, /@media\(max-width:560px\)/);
});

test('sign-in group selection does not show an inactive workspace menu', () => {
  const app = readFileSync(new URL('../v2.js', import.meta.url), 'utf8');
  const picker = readFileSync(new URL('../src/react/WelcomeDashboard.jsx', import.meta.url), 'utf8');
  assert.match(app, /module\.mountGroupPicker/);
  assert.match(picker, /<h1 id="rh-group-picker-title">Choose a group<\/h1>/);
  assert.doesNotMatch(app, /Choose a group[\s\S]*data-group-form="join"/);
  assert.match(polish, /body:has\(\.login\) \.topbar #menu\{display:none!important\}/);
});

const appPage = readFileSync(new URL('../index-v2.html', import.meta.url), 'utf8');
const appScript = readFileSync(new URL('../v2.js', import.meta.url), 'utf8');

test('group settings has dedicated semantic cards and a mobile-first action layout', () => {
  assert.match(appPage, /class="group-settings-page"/);
  assert.match(appPage, /class="panel group-settings-card group-name-panel"/);
  assert.match(appPage, /class="panel group-settings-card group-membership-panel"/);
  assert.match(appScript, /class="panel group-settings-card invite-management"/);
  assert.match(appScript, /class="panel group-settings-card group-drive-panel"/);
  assert.match(polish, /\.group-settings-page\{display:grid;gap:14px/);
  assert.match(polish, /\.invite-management \.formactions\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(polish, /\.group-membership-actions\{grid-template-columns:minmax\(0,1fr\)\}/);
});

const groupSettingsScript = readFileSync(new URL('../v2.js', import.meta.url), 'utf8');
const groupSettingsCss = readFileSync(new URL('../polish.css', import.meta.url), 'utf8');

test('event and poll scheduling use the shared calendar and time picker', () => {
  assert.match(appPage, /const dateTimeField=/);
  assert.match(appPage, /data-date-picker-wrap/);
  assert.match(appPage, /data-picker-nav/);
  assert.match(appPage, /data-picker-day/);
  assert.match(appPage, /data-picker-hour/);
  assert.match(appPage, /data-picker-minute/);
  assert.match(appPage, /data-picker-period/);
  assert.match(appPage, /data-picker-clear>Clear/);
  assert.match(appPage, /pickerDateString/);
  assert.match(appPage, /dateTimeField\('when'/);
  assert.match(appPage, /dateTimeField\('deadline'/);
  assert.match(groupSettingsCss, /\.date-time-popover/);
  assert.match(groupSettingsCss, /\.picker-days/);
  assert.match(groupSettingsCss, /@media\(max-width:540px\)\{\.date-time-popover/);
});

test('group settings invitation and removal actions use accessible icons', () => {
  assert.match(groupSettingsScript, /class="formactions invite-icon-actions"/);
  for (const action of ['copycode', 'copy', 'share', 'newlink']) {
    assert.ok(groupSettingsScript.includes('data-manage="' + action + '"'));
  }
  assert.match(groupSettingsScript, /aria-label="Copy invitation code"/);
  assert.match(groupSettingsScript, /aria-label="Copy invitation link"/);
  const copyCodeIcon = groupSettingsScript.match(/data-manage="copycode"[\s\S]*?(<svg[\s\S]*?<\/svg>)/)?.[1];
  const copyLinkIcon = groupSettingsScript.match(/data-manage="copy"[\s\S]*?(<svg[\s\S]*?<\/svg>)/)?.[1];
  assert.ok(copyCodeIcon && copyLinkIcon && copyCodeIcon !== copyLinkIcon, 'Copy code and Copy link must use visually distinct icons');
  assert.match(copyCodeIcon, /M9 4 7 20/);
  assert.match(copyLinkIcon, /M10 13a5 5 0 0 0/);
  const shareIcon = groupSettingsScript.match(/data-manage="share"[\s\S]*?(<svg[\s\S]*?<\/svg>)/)?.[1];
  assert.ok(shareIcon, "Share invitation must have an icon");
  assert.match(shareIcon, /<circle cx="18" cy="5" r="3"\/>/);
  assert.match(shareIcon, /<circle cx="6" cy="12" r="3"\/>/);
  assert.match(shareIcon, /<circle cx="18" cy="19" r="3"\/>/);
  assert.match(shareIcon, /m8\.7 10\.7 6\.6-3\.4M8\.7 13\.3l6\.6 3\.4/);
  assert.doesNotMatch(shareIcon, /M12 3v12m-5-5 5 5 5-5/);
  assert.match(groupSettingsScript, /aria-label="Share invitation"/);
  assert.match(groupSettingsScript, /navigator\.share\(\{ title, text, url: link \}\)/);
  assert.doesNotMatch(groupSettingsScript, /wa\.me\//);
  for (const label of ["Copy code", "Copy link", "Share", "Regenerate"]) {
    assert.ok(groupSettingsScript.includes('<span class="icon-action-label">' + label + "</span>"), "Missing visible invitation action label: " + label);
  }
  assert.match(groupSettingsScript, /aria-label="Regenerate invitation code"/);
  assert.match(groupSettingsScript, /aria-label="Remove selected member"/);
  assert.match(groupSettingsCss, /\.group-membership-actions\{display:flex;align-items:center;justify-content:flex-end/);
  assert.match(groupSettingsCss, /\.group-membership-actions\{justify-content:center/);
  assert.match(groupSettingsCss, /\.invite-icon-actions \.icon-action\{display:flex;flex-direction:column/);
});


test('mobile event workspace keeps sticky swipeable tabs, compact header and drawer navigation', () => {
  const ui = readFileSync(new URL('../ui.js', import.meta.url), 'utf8');
  assert.match(ui, /\.tabs\{display:flex!important\}/);
  assert.match(ui, /revealActiveEventTab/);
  assert.match(ui, /tabs\.scrollBy\(\{ left: delta, behavior: 'smooth' \}\)/);
  assert.match(ui, /\.map\(t => t\.outerHTML\.replace/);
  assert.match(appPage, /class="eventhero mobile-event-header"/);
  assert.match(polish, /html body #app \.tabs\{[\s\S]*?position:sticky/);
  assert.match(polish, /overflow-x:auto/);
});
test('mobile member actions fit and task edit stays in its task row', () => {
  const people = readFileSync(new URL('../people.js', import.meta.url), 'utf8');
  const script = readFileSync(new URL('../v2.js', import.meta.url), 'utf8');
  assert.match(script, /member-management-panel/);
  assert.match(script, /member-management-actions/);
  assert.match(people, /class="task-row"/);
  assert.match(people, /class="task-row-actions"/);
  assert.match(polish, /member-management-actions>[\s\S]*?min-height:44px/);
  assert.match(polish, /details\.task-edit\{display:contents\}/);
});
test('mobile form controls and buttons meet 44px target and 16px input text', () => {
  assert.match(polish, /#app input:not\(\[type="hidden"\]\),[\s\S]*?font-size:16px/);
  assert.match(polish, /#app \.btn,[\s\S]*?min-height:44px/);
});

test('desktop task layout remains a two-column row with its edit panel below', () => {
  assert.match(polish, /\.task-row\{display:grid;grid-template-columns:minmax\(0,1fr\) auto/);
  assert.match(polish, /\.task-row-actions\{display:contents\}/);
  assert.match(polish, /@media\(max-width:760px\)[\s\S]*?\.task-row\{display:flex/);
});


test('calendar and date controls follow active theme tokens', () => {
  assert.match(polish, /\.date-time-trigger[\s\S]*?background:var\(--surface\)[\s\S]*?color:var\(--ink\)/);
  assert.match(polish, /\.picker-day:hover[\s\S]*?color-mix\(in srgb,var\(--purple2\)/);
  assert.match(polish, /\.picker-day\.is-selected[\s\S]*?background:var\(--purple\)/);
  assert.match(polish, /\.picker-time select[\s\S]*?color-scheme:light/);
  assert.match(polish, /html\[data-theme="dark"\][\s\S]*?color-scheme:dark/);
  assert.match(polish, /html\[data-theme="dark"\].*calendar-picker-indicator/);
});
