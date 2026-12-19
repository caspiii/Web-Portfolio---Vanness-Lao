const $ = (s) => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const img = (name) => `assets/img/${name}.webp`;

const skills = {
  'UI/UX': ['User research', 'Wireframing', 'Prototyping', 'Design systems', 'User flows', 'Responsive design', 'Accessibility'],
  'Design tools': ['Figma', 'Webflow', 'Canva', 'CapCut'],
  'Front-end': ['HTML', 'CSS', 'React.js', 'Git', 'GitHub'],
  'Testing and teamwork': ['Manual testing', 'Bug reporting', 'Agile', 'Google Workspace'],
};

const notes = {
  cisco: 'Cisco NetConnect PUP Manila',
  aws: 'AWS Cloud Club Philippines',
  alf: 'AWS Cloud Club PUP Manila',
  bcc: 'Blockchain Campus Conference 2024',
};

// [file, title, note, category]
const work = [
  ['cisco-brand', 'Behind the Bridge', `Visual identity, ${notes.cisco}`, 'Brand identity'],
  ['sabado-shirt', 'Sabado Nights shirt', 'Graphic tee for a group of friends', 'Merchandise'],
  ['aws-cover', 'It’s Always Day One', `Cover photo, ${notes.aws}`, 'Posters'],
  ['aws-pins', 'Button pins', 'Pins and stickers, AWS Cloud Clubs PUP', 'Merchandise'],
  ['alf-missing', 'Alf is missing', `Event teaser, ${notes.alf}`, 'Posters'],
  ['cisco-stickers', 'Event stickers', notes.cisco, 'Merchandise'],
  ['cert-recognition', 'Certificate of recognition', notes.alf, 'Printables'],
  ['dbm-camp', 'DBM Camp 2025', `Event announcement, ${notes.aws}`, 'Posters'],
  ['bcc-stickers', 'Conference stickers', notes.bcc, 'Merchandise'],
  ['cisco-christmas', 'Merry Christmas', notes.cisco, 'Posters'],
  ['bcc-banner-1', 'Solana banner', notes.bcc, 'Merchandise'],
  ['bcc-banner-2', 'Partner banner', notes.bcc, 'Merchandise'],
  ['reinvent-teaser', 're:Invent teaser', notes.aws, 'Posters'],
  ['lister-phone', 'President’s Lister frame', 'Recognition frame', 'Posters'],
  ['cisco-leads', 'Call for executives and leads', notes.cisco, 'Posters'],
  ['rocket-landing', 'Emergency rocket landing', notes.alf, 'Posters'],
  ['cert-attendance', 'Certificate of attendance', notes.alf, 'Printables'],
  ['mentorship-closed', 'Mentorship applications closed', notes.aws, 'Posters'],
  ['cisco-attention', 'Tech Ciscolars notice', notes.cisco, 'Posters'],
  ['achievers', 'Academic Achievers', 'Banner', 'Posters'],
  ['alf-profile', 'Have you seen this alpaca?', notes.alf, 'Posters'],
  ['cisco-background', 'Virtual background', notes.cisco, 'Brand identity'],
  ['start-partnership', 'START partnership', notes.aws, 'Posters'],
  ['cisco-ai-talk', 'AI and data science talk', notes.cisco, 'Posters'],
  ['lister-disc', 'President’s Lister frame, disc edition', 'Recognition frame', 'Posters'],
  ['cert-appreciation', 'Certificate of appreciation', notes.alf, 'Printables'],
  ['alf-whereabouts', 'AWScertain Alf’s whereabouts', notes.alf, 'Posters'],
  ['cisco-closed', 'Applications closed', notes.cisco, 'Posters'],
  ['reinvent-recap', 'Student re:Invent recap', 'AWS Cloud Clubs Greece and Philippines', 'Posters'],
  ['wanted', 'Wanted: BSIT 3-1N', 'Class announcement', 'Posters'],
  ['cisco-newexec', 'New executives and leads', notes.cisco, 'Posters'],
].map(([file, title, note, cat]) => ({ file, title, note, cat }));

const mockups = [
  ['ux-uxhibit', 'UXhibit'], ['ux-pharmasee', 'PharmaSee'], ['ux-polytype', 'PolyType'], ['ux-petshop', 'Pet shop app'],
].map(([file, title]) => ({ file, title, note: 'UI/UX mockup' }));

// [name, file, wide, text]
const projects = [
  ['UXhibit', 'web-uxhibit', true, 'Capstone: an AI-powered UX evaluation platform, with a complete design system, branding and a responsive React.js interface.'],
  ['Learn by ALPs', 'web-alps', false, 'A learning management system: scalable dashboards and reusable UI components, from color and type to lo-fi and hi-fi screens.'],
  ['Gina Experiences', 'web-gina', true, 'The official company website, redesigned with a modern, user-centered interface, including booking flows.'],
  ['Marcburg', 'web-marcburg', true, 'A brand landing page and product pages for Naso-Care, Vagi-Guard Easy and Oralgel.'],
  ['PharmaSee', 'web-pharmasee', true, 'A school project: a pharmacy finder app with a map, shop and checkout, plus a web admin panel.'],
  ['MedGrocer', 'web-medgrocer', true, 'A redesign of the MedGrocer website for a UI/UX design challenge, with a full case study.'],
];

const make = (tag, props = {}) => Object.assign(document.createElement(tag), props);

/* toggle button group */
function group(host, names, pick) {
  names.forEach((name, i) => {
    const b = make('button', { type: 'button', textContent: name });
    b.setAttribute('aria-pressed', i === 0);
    b.onclick = () => {
      [...host.children].forEach((c) => c.setAttribute('aria-pressed', c === b));
      b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); // keeps the chosen tab visible in scrolling strips
      pick(name, i);
    };
    host.append(b);
  });
  pick(names[0], 0);
}

group($('#skillTabs'), Object.keys(skills), (name) => {
  $('#skills').replaceChildren(...skills[name].map((s, i) => {
    const li = make('li', { textContent: s });
    li.style.setProperty('--i', i);
    return li;
  }));
});

/* gallery and lightbox */
const box = $('#lightbox');
let list = [];
let at = 0;

function show(i) {
  at = (i + list.length) % list.length;
  const item = list[at];
  Object.assign($('#lbImg'), { src: img(item.file), alt: item.title });
  $('#lbTitle').textContent = item.title;
  $('#lbText').textContent = item.note;
  $('#lbCount').textContent = `${at + 1} of ${list.length}`;
}

function tiles(host, items) {
  host.replaceChildren(...items.map((item, i) => {
    const b = make('button', { type: 'button', className: 'tile' });
    b.style.setProperty('--i', Math.min(i, 14));
    b.append(
      make('img', { src: img(item.file), alt: '', loading: 'lazy' }),
      make('span', { textContent: item.title }),
    );
    b.onclick = () => { list = items; show(i); box.showModal(); };
    return b;
  }));
}

group($('#filters'), ['All', 'Brand identity', 'Merchandise', 'Posters', 'Printables'], (name) => {
  tiles($('#gallery'), name === 'All' ? work : work.filter((w) => w.cat === name));
});
tiles($('#mockups'), mockups);

/* featured pieces: vortex.js flies through these in 3D; the plain grid shows if 3D can't load */
const featured = ['alf-whereabouts', 'cisco-christmas', 'dbm-camp', 'bcc-stickers', 'start-partnership', 'cert-recognition', 'reinvent-recap', 'cisco-leads']
  .map((f) => work.find((w) => w.file === f)).filter(Boolean);
tiles($('#vxPlain'), featured);
window.portfolio = {
  featured,
  open(i) { list = featured; show(i); box.showModal(); },
};

$('#lbPrev').onclick = () => show(at - 1);
$('#lbNext').onclick = () => show(at + 1);
$('#lbClose').onclick = () => box.close();
box.onclick = (e) => { if (e.target === box) box.close(); };
box.onkeydown = (e) => {
  if (e.key === 'ArrowLeft') show(at - 1);
  if (e.key === 'ArrowRight') show(at + 1);
};
let touchX = 0;
box.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
box.addEventListener('touchend', (e) => {
  const d = e.changedTouches[0].clientX - touchX;
  if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1));
});

/* web design showcase */
group($('#projects'), projects.map((p) => p[0]), (_, i) => {
  const [name, file, wide, text] = projects[i];
  const pic = $('#winImg');
  pic.classList.remove('swap');
  void pic.offsetWidth; // restart the fade
  Object.assign(pic, { src: img(file), alt: `${name} screens`, className: 'swap' });
  // tall pages are narrowed so they stay sharp while scrolling
  pic.style.maxWidth = wide ? '100%' : '34rem';
  pic.style.margin = wide ? '0' : '0 auto';
  $('#screen').classList.toggle('wide', wide);
  $('#screen').scrollTop = 0;
  $('#winName').textContent = name;
  $('#winText').textContent = text;
});

/* experience */
const jobs = [
  ['ATDX Incorporated', 'Digital Creative & Multimedia Designer', 'March 2026 to present', ['Designed the UI/UX of the company website, improving usability, navigation and visual consistency.', 'Developed digital learning materials and produced video courses for the company’s LMS.', 'Designed marketing materials, event graphics and social media content.', 'Maintained consistent branding across digital platforms.']],
  ['Advanced Learning Programs', 'IT Intern (UI/UX Designer)', 'February to May 2026', ['Designed wireframes and prototypes for the ALPs LMS.', 'Collaborated with developers in Agile sprint cycles.', 'Improved user flows and interface consistency.']],
  ['Concentrix CVG Philippines', 'Advisor I, Chat Support', 'October to December 2025', ['Handled customer inquiries, refunds and order concerns while maintaining customer satisfaction.']],
  ['Gina Experiences', 'UI/UX Designer', 'October 2024 to July 2025', ['Designed responsive web interfaces.', 'Collaborated with developers.', 'Improved online brand presence.']],
  ['Chimes Consulting', 'IT Intern', 'October 2024 to January 2025', ['Performed manual testing and usability evaluation.', 'Redesigned website interfaces.']],
];
jobs.forEach(([company, role, dates, points], i) => {
  const d = make('details', { open: i === 0 });
  const s = make('summary');
  s.append(make('b', { textContent: company }), make('span', { textContent: role }), make('span', { textContent: dates }));
  const ul = make('ul');
  ul.append(...points.map((p) => make('li', { textContent: p })));
  d.append(s, ul);
  $('#jobs').append(d);
});

/* menu */
const menu = $('#menu');
const menuBtn = $('#menuBtn');
const setMenu = (open) => {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Close' : 'Menu';
};
menuBtn.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = (e) => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* scroll: progress, header, current section, heading rules */
const links = [...menu.querySelectorAll('a')];
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
  $('#nav').classList.toggle('solid', scrollY > 20);
  let current = '';
  document.querySelectorAll('main section').forEach((s) => {
    if (s.getBoundingClientRect().top < innerHeight * .4) current = `#${s.id}`;
  });
  links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === current));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}));
document.querySelectorAll('.section .rule').forEach((r) => seen.observe(r));

/* hero art follows the pointer */
const art = $('#heroArt');
$('#top').addEventListener('pointermove', (e) => {
  if (still.matches || e.pointerType !== 'mouse') return;
  art.style.setProperty('--x', `${(e.clientX / innerWidth - .5) * 28}px`);
  art.style.setProperty('--y', `${(e.clientY / innerHeight - .5) * 16}px`);
});

/* the web design window tilts in 3D toward the pointer */
const win = $('#stage');
win.parentElement.addEventListener('pointermove', (e) => {
  if (still.matches || e.pointerType !== 'mouse') return;
  const r = win.getBoundingClientRect();
  win.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 7}deg`);
  win.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - .5) * -5}deg`);
});
win.parentElement.addEventListener('pointerleave', () => {
  win.style.setProperty('--ry', '0deg');
  win.style.setProperty('--rx', '0deg');
});

/* copy email */
$('#copy').onclick = async (e) => {
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(b.dataset.email);
    b.textContent = 'Email address copied';
  } catch {
    b.textContent = b.dataset.email;
  }
  setTimeout(() => { b.textContent = 'Copy email address'; }, 2500);
};
