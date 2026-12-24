const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('portfolio keeps all 73 original Instagram service entries as the starting catalog', () => {
  assert.equal((html.match(/class="offer-no"/g) || []).length, 73);
});

test('checkout and payment details stay hidden until the user requests a service', () => {
  assert.match(html, /id="service-order"[^>]*hidden/);
  assert.match(html, /data-open-order/);
});

test('page uses cacheable external CSS and deferred JavaScript assets', () => {
  assert.match(html, /href="\/assets\/profile\.css(?:\?[^"]*)?"/);
  assert.match(html, /src="\/assets\/profile\.js(?:\?[^"]*)?" defer/);
  assert.ok(fs.existsSync(path.join(root, 'assets/profile.css')));
  assert.ok(fs.existsSync(path.join(root, 'assets/profile.js')));
});

test('page includes accessible skip navigation and search metadata', () => {
  assert.match(html, /class="skip-link"[^>]*href="#main-content"/);
  assert.match(html, /<main[^>]*id="main-content"/);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /application\/ld\+json/);
});

test('external browser code parses without syntax errors', () => {
  const js = fs.readFileSync(path.join(root, 'assets/profile.js'), 'utf8');
  assert.doesNotThrow(() => new Function(js));
});

test('SEO discovery files and Vercel configuration are valid', () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  assert.ok(vercel.headers.some(rule => rule.source === '/assets/(.*)'));
  assert.match(fs.readFileSync(path.join(root, 'robots.txt'), 'utf8'), /Sitemap:/);
  assert.match(fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8'), /<loc>https:\/\/laythaziz\.vercel\.app\//);
  assert.ok(fs.existsSync(path.join(root, 'assets/favicon.svg')));
});

test('all remembered public social destinations are present and open safely', () => {
  for (const url of ['https://www.tiktok.com/@i713l', 'https://youtube.com/@lynz317', 'https://www.facebook.com/share/19qB1j43an/?mibextid=wwXIfr']) {
    assert.ok(html.includes(url), 'Missing social URL: ' + url);
  }
  assert.doesNotMatch(html, /target="_blank"(?![^>]*rel="[^"]*noopener)/);
  assert.doesNotMatch(html, /github\.com\/LaythAziz|<strong>GitHub<\/strong>/);
});

test('service checkout validates Instagram usernames', () => {
  const js = fs.readFileSync(path.join(root, 'assets/profile.js'), 'utf8');
  assert.match(js, /input\.setCustomValidity/);
  assert.ok(js.includes("].join('\\n')"));
  assert.match(js, /replace\(\/\^@\//);
});

test('admin email OTP input accepts Supabase codes from 6 through 10 digits', () => {
  const adminHtml = fs.readFileSync(path.join(root, 'admin.html'), 'utf8');
  const adminJs = fs.readFileSync(path.join(root, 'assets/admin.js'), 'utf8');
  assert.match(adminHtml, /pattern="\[0-9\]\{6,10\}"/);
  assert.match(adminHtml, /maxlength="10" minlength="6"/);
  assert.match(adminJs, /\/\^\\d\{6,10\}\$\//);
  assert.match(adminJs, /token,\s*type:\s*'email'/);
});

test('admin login uses a versioned script URL to bypass stale cached OTP validation', () => {
  const adminHtml = fs.readFileSync(path.join(root, 'admin.html'), 'utf8');
  assert.match(adminHtml, /src="\/assets\/admin\.js\?v=control-center-20261118"/);
});

test('admin email validation accepts normal Gmail addresses with whitespace trimmed', () => {
  const adminJs = fs.readFileSync(path.join(root, 'assets/admin.js'), 'utf8');
  assert.match(adminJs, /emailInput\.validity\.valid/);
  assert.match(adminJs, /function enteredEmail\(\) \{ return emailInput\.value\.trim\(\)\.toLowerCase\(\); \}/);
});

test('visitor analytics runs without requesting or collecting visitor names', () => {
  const js = fs.readFileSync(path.join(root, 'assets/profile.js'), 'utf8');
  assert.match(js, /profileAnalyticsSession/);
  assert.match(js, /sessionId:getSession\(\)/);
  assert.match(js, /10000/);
  assert.doesNotMatch(js, /privacy-consent|privacy-name|visitorName|getName\(|اسمك \(اختياري\)/);
});

test('public services catalog renders newly created services instead of only the original static 73', () => {
  const js = fs.readFileSync(path.join(root, 'assets/profile.js'), 'utf8');
  assert.match(js, /createElement\('details'\)/);
  assert.match(js, /service\.service_code/);
  assert.match(js, /offer-count/);
});

test('admin dashboard supports anonymous visitor search and service create/delete actions', () => {
  const html = fs.readFileSync(path.join(root, 'control-center.html'), 'utf8');
  const js = fs.readFileSync(path.join(root, 'assets/admin-dashboard.js'), 'utf8');
  assert.match(html, /visitor-search/);
  assert.match(html, /visitor-table/);
  assert.doesNotMatch(html, /اسم الزائر/);
  assert.doesNotMatch(js, /visitor_name/);
  assert.match(js, /get_profile_visitor_summary/);
  assert.match(js, /ip_address/);
  assert.match(html, /data-add-service/);
  assert.match(js, /data-delete-service/);
  assert.match(js, /10000/);
});

test('admin visitor records are protected by owner-only database access', () => {
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261118000000_owner_visitor_analytics_and_service_management.sql'), 'utf8');
  assert.match(sql, /Only active owner can manage analytics/);
  assert.match(sql, /role = 'owner'/);
  assert.match(sql, /ip_address/);
});

test('admin dashboard restores the last selected section after refresh and places site link on the left', () => {
  const html = fs.readFileSync(path.join(root, 'control-center.html'), 'utf8');
  const js = fs.readFileSync(path.join(root, 'assets/admin-dashboard.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'assets/admin.css'), 'utf8');
  assert.match(js, /profileAdminView/);
  assert.match(js, /sessionStorage\.getItem\(VIEW_KEY\)/);
  assert.match(css, /\.dashboard-header[^{]*\{[^}]*direction:ltr/s);
  assert.match(css, /\.dashboard-header \.back-link[^}]*order:-1/s);
});

test('admin service editor updates descriptions, toggles visibility, and permanently deletes a selected service', () => {
  const html = fs.readFileSync(path.join(root, 'control-center.html'), 'utf8');
  const js = fs.readFileSync(path.join(root, 'assets/admin-dashboard.js'), 'utf8');
  assert.match(html, /id="new-service-form"/);
  assert.match(js, /service-description-input/);
  assert.match(js, /data-toggle-service/);
  assert.match(js, /\.from\('services'\)\.delete\(\)/);
  assert.match(js, /data-save-service/);
  assert.match(js, /activeCount/);
});

test('project showcase uses the Arabic Al-Arkhas name and clear icon links instead of decorative arrows', () => {
  const projectsStart = html.indexOf('<div class="projects">');
  const projectsEnd = html.indexOf('</div></div></section>', projectsStart);
  const projects = html.slice(projectsStart, projectsEnd);
  assert.match(projects, /<h3>الأرخص<\/h3>/);
  assert.doesNotMatch(projects, /CyberCore|↗/);
  assert.match(projects, /class="project-link-icon"/);
  assert.match(projects, /aria-label="فتح مستودع GitHub"/);
});
