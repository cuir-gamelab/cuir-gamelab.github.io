import {
  SECTION_META,
  GAME_CATEGORIES,
  PUBLICATION_TYPES,
  EVENT_TYPES,
  PEOPLE_GROUPS,
  escapeHtml,
  formatMultiline,
  safeUrl,
  resolveAssetUrl,
  toPersianDigits,
  getInitials,
} from './schema.js';

const SECTION_ICONS = {
  games: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1"/><circle cx="18" cy="13" r="1"/></svg>`,
  publications: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h6"/></svg>`,
  events: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h3M8 18h6"/></svg>`,
  news: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M10 6h8M10 10h8M10 14h5"/></svg>`,
  people: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  equipment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
  contact: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  pillars: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
};

function statusTagClass(status) {
  if (!status) return 'tag--muted';
  if (['فعال', 'منتشرشده', 'ثبت‌نام باز'].includes(status)) return 'tag--ok';
  if (['در حال توسعه', 'در حال تجهیز', 'در پیش رو', 'نسخه آزمایشی', 'قابل رزرو'].includes(status)) {
    return 'tag--warn';
  }
  return 'tag--muted';
}

function renderSectionHeader(metaKey, subtitle, rightHtml = '') {
  const meta = SECTION_META.find((s) => s.key === metaKey) || { en: '', label: '' };
  const icon = SECTION_ICONS[metaKey] || SECTION_ICONS.pillars;
  return `
    <div class="section-header">
      <div class="section-header__start">
        <div class="section-icon">${icon}</div>
        <div class="section-header__titles">
          <div class="section-title-row">
            <h2 class="section-title">${escapeHtml(meta.label)}</h2>
            <span class="section-en-tag" dir="ltr">${escapeHtml(meta.en)}</span>
          </div>
          ${subtitle ? `<p class="section-subtitle">${escapeHtml(subtitle)}</p>` : ''}
        </div>
      </div>
      ${rightHtml ? `<div>${rightHtml}</div>` : ''}
    </div>
  `;
}

function renderEmptyState(iconKey, title, desc) {
  const icon = SECTION_ICONS[iconKey] || SECTION_ICONS.pillars;
  return `
    <div class="empty-state">
      <div class="empty-state__icon">${icon}</div>
      <div class="empty-state__content">
        <h3 class="empty-state__title">${escapeHtml(title)}</h3>
        <p class="empty-state__desc">${escapeHtml(desc)}</p>
      </div>
    </div>
  `;
}

export function renderHeaderAndFooter(content, pendingUploads) {
  document.title = `${content.site.name} | ${content.site.university}`;

  const headerName = document.getElementById('headerSiteName');
  const headerUni = document.getElementById('headerUniversity');
  const brandMark = document.getElementById('brandMark');
  const footerNote = document.getElementById('footerNote');
  const footerEnglish = document.getElementById('footerEnglish');

  if (headerName) headerName.textContent = content.site.name;
  if (headerUni) headerUni.textContent = content.site.university;
  if (footerNote) footerNote.textContent = `© ${content.site.footerNote || content.site.name}`;
  if (footerEnglish) footerEnglish.textContent = content.site.englishName || '';

  if (brandMark) {
    const logoUrl = resolveAssetUrl(content.site.logo, { pendingUploads });
    brandMark.classList.toggle('brand__mark--img', Boolean(logoUrl));
    if (logoUrl) {
      brandMark.innerHTML = `<img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(content.site.name)}">`;
    } else {
      brandMark.innerHTML = `
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="14" height="14" rx="3" fill="#38BDF8"/>
          <rect x="20" y="2" width="14" height="14" rx="3" stroke="#FFFFFF" stroke-opacity="0.88" stroke-width="2"/>
          <rect x="2" y="20" width="14" height="14" rx="3" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="2"/>
          <rect x="20" y="20" width="14" height="14" rx="3" fill="#14B8A6"/>
        </svg>
      `;
    }
  }

  const visibleSections = SECTION_META.filter((s) => content.sections[s.key] !== false);
  const navHtml = visibleSections
    .map((s, i) => `<a href="#${s.key}" class="nav-link${i === 0 ? ' is-active' : ''}" data-nav-target="${s.key}">${escapeHtml(s.label)}</a>`)
    .join('');

  const desktopNav = document.getElementById('desktopNav');
  const mobileNav = document.getElementById('mobileNav');
  if (desktopNav) desktopNav.innerHTML = navHtml;
  if (mobileNav) mobileNav.innerHTML = navHtml;

  SECTION_META.forEach((s) => {
    const el = document.querySelector(`[data-section="${s.key}"]`);
    if (el) {
      el.hidden = content.sections[s.key] === false;
    }
  });
}

export function renderOverview(content, pendingUploads) {
  const mount = document.getElementById('overviewMount');
  if (!mount) return;

  const ov = content.overview;
  const heroUrl = resolveAssetUrl(ov.heroImage, { pendingUploads });

  const totalPeople =
    content.people.resident.length +
    content.people.visiting.length +
    content.people.students.length +
    content.people.alumni.length;

  const glassCardHtml = `
    <div class="hero-glass-card">
      <div class="hero-glass-card__head">
        <span class="hero-glass-card__title">شاخص‌های کلان آزمایشگاه</span>
        <span class="hero-status-chip">${escapeHtml(content.site.statusLabel || 'فعال')}</span>
      </div>
      <div class="hero-stats-grid">
        <div class="hero-stat-box">
          <span class="hero-stat-box__val hero-stat-box__val--sky">${toPersianDigits(content.games.length)}</span>
          <span class="hero-stat-box__label">بازی و نمونه‌ی اولیه</span>
        </div>
        <div class="hero-stat-box">
          <span class="hero-stat-box__val">${toPersianDigits(content.publications.length)}</span>
          <span class="hero-stat-box__label">انتشارات علمی</span>
        </div>
        <div class="hero-stat-box">
          <span class="hero-stat-box__val">${toPersianDigits(content.events.length)}</span>
          <span class="hero-stat-box__label">کارگاه و رویداد</span>
        </div>
        <div class="hero-stat-box">
          <span class="hero-stat-box__val">${toPersianDigits(totalPeople)}</span>
          <span class="hero-stat-box__label">اعضای آزمایشگاه</span>
        </div>
      </div>
      <div class="hero-pillars-preview">
        <div class="hero-focus-row"><span class="hero-focus-dot"></span><span>پژوهش کاربردی و توسعه‌ی فناوری‌های بازی (R&amp;D)</span></div>
        <div class="hero-focus-row"><span class="hero-focus-dot"></span><span>نمونه‌سازی تعاملی، پلی‌تست علمی و ارزیابی تجربه‌ی بازیکن</span></div>
        <div class="hero-focus-row"><span class="hero-focus-dot"></span><span>برگزاری کارگاه‌های تخصصی، سمینارها و رویدادهای گیم‌جم</span></div>
      </div>
    </div>
  `;

  const pillarsHtml =
    ov.pillars && ov.pillars.length > 0
      ? `
        <div class="pillars-band">
          <div class="container">
            <div class="section-panel">
              <div class="section-header">
                <div class="section-header__start">
                  <div class="section-icon">${SECTION_ICONS.pillars}</div>
                  <div class="section-header__titles">
                    <div class="section-title-row">
                      <h2 class="section-title">محورهای پژوهش و توسعه‌ی کاربردی (R&amp;D)</h2>
                      <span class="section-en-tag" dir="ltr">RESEARCH PILLARS</span>
                    </div>
                    <p class="section-subtitle">حوزه‌های تخصصی پژوهش، طراحی و فناوری در آزمایشگاه</p>
                  </div>
                </div>
              </div>
              <div class="pillars-grid">
                ${ov.pillars
                  .map(
                    (p, idx) => `
                  <article class="pillar-card">
                    <div class="pillar-card__head">
                      <span class="pillar-card__num" dir="ltr">${String(idx + 1).padStart(2, '0')}</span>
                      ${p.tag ? `<span class="tag tag--accent">${escapeHtml(p.tag)}</span>` : ''}
                    </div>
                    <h3 class="pillar-card__title">${escapeHtml(p.title)}</h3>
                    ${p.description ? `<p class="pillar-card__desc">${formatMultiline(p.description)}</p>` : ''}
                  </article>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      `
      : '';

  mount.innerHTML = `
    <div class="hero-banner${heroUrl ? ' hero-banner--has-bg' : ''}">
      ${heroUrl ? `<img class="hero-banner__bg-img" src="${escapeHtml(heroUrl)}" alt="${escapeHtml(ov.heroCaption || ov.headline)}"><div class="hero-banner__scrim" aria-hidden="true"></div>` : ''}
      <div class="container hero-banner__inner">
        <div class="hero-grid">
          <div>
            <div class="hero-pills">
              <span class="hero-uni-pill">${escapeHtml(ov.badge || content.site.university)}</span>
              <span class="hero-en-pill" dir="ltr">${escapeHtml(content.site.englishName)}</span>
            </div>
            <h1 class="hero-headline">${escapeHtml(ov.headline || content.site.name)}</h1>
            ${ov.lead ? `<p class="hero-lead">${escapeHtml(ov.lead)}</p>` : ''}
            ${ov.description ? `<p class="hero-desc">${formatMultiline(ov.description)}</p>` : ''}
            <div class="hero-actions">
              ${content.sections.games !== false ? `<a href="#games" class="btn btn--hero-primary">ویترین بازی‌ها و پروژه‌ها</a>` : ''}
              ${content.sections.contact !== false ? `<a href="#contact" class="btn btn--hero-outline">ارتباط با آزمایشگاه</a>` : ''}
            </div>
            ${heroUrl && ov.heroCaption ? `<div class="hero-banner__caption">${escapeHtml(ov.heroCaption)}</div>` : ''}
          </div>
          <div>
            ${glassCardHtml}
          </div>
        </div>
      </div>
    </div>
    ${pillarsHtml}
  `;
}

export function renderGames(content, state, pendingUploads) {
  const mount = document.getElementById('gamesMount');
  if (!mount) return;

  const list = content.games || [];
  const activeFilter = state.gameFilter || 'all';

  const filtersHtml =
    list.length > 0
      ? `
        <div class="filter-bar" role="tablist" aria-label="فیلتر ویترین بازی‌ها">
          <button type="button" class="filter-btn${activeFilter === 'all' ? ' is-active' : ''}" data-game-filter="all">
            همه<span class="filter-btn__count">${toPersianDigits(list.length)}</span>
          </button>
          ${Object.entries(GAME_CATEGORIES)
            .map(([key, label]) => {
              const count = list.filter((g) => g.category === key).length;
              if (count === 0) return '';
              return `<button type="button" class="filter-btn${activeFilter === key ? ' is-active' : ''}" data-game-filter="${key}">
                ${escapeHtml(label)}<span class="filter-btn__count">${toPersianDigits(count)}</span>
              </button>`;
            })
            .join('')}
        </div>
      `
      : '';

  const filtered = activeFilter === 'all' ? list : list.filter((g) => g.category === activeFilter);

  const bodyHtml =
    list.length === 0
      ? renderEmptyState(
          'games',
          'ویترین بازی‌ها و نمونه‌های اولیه به‌زودی تکمیل می‌شود',
          'نخستین بازی‌ها، نمونه‌های اولیه (Prototypes) و ابزارهای متن‌باز ساخته‌شده در آزمایشگاه پس از انتشار در این بخش قرار می‌گیرند.'
        )
      : `
        <div class="games-grid">
          ${filtered
            .map((g) => {
              const imgUrl = resolveAssetUrl(g.image, { pendingUploads });
              return `
                <article class="game-card" data-open-modal="game" data-item-id="${escapeHtml(g.id)}" tabindex="0" role="button">
                  <div class="game-card__media">
                    ${
                      imgUrl
                        ? `<img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(g.title)}" loading="lazy">`
                        : `<div class="media-placeholder">
                             <span class="mono-label" dir="ltr">${escapeHtml(GAME_CATEGORIES[g.category] || 'GAME')}</span>
                           </div>`
                    }
                  </div>
                  <div class="game-card__body">
                    <div class="game-card__meta">
                      <span class="tag tag--accent">${escapeHtml(GAME_CATEGORIES[g.category] || 'بازی')}</span>
                      <span class="tag ${statusTagClass(g.status)}">${escapeHtml(g.status)}</span>
                    </div>
                    <h3 class="game-card__title">${escapeHtml(g.title)}</h3>
                    ${g.englishTitle ? `<p class="game-card__en" dir="ltr">${escapeHtml(g.englishTitle)}</p>` : ''}
                    ${g.summary ? `<p class="game-card__summary">${escapeHtml(g.summary)}</p>` : ''}
                    ${
                      g.tags && g.tags.length > 0
                        ? `<div class="card-tags">${g.tags.slice(0, 4).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>`
                        : ''
                    }
                    <div class="game-card__footer">
                      <span>${escapeHtml(g.team || g.year || 'تیم آزمایشگاه')}</span>
                      <span class="read-more-hint">مشاهده جزئیات ←</span>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  mount.innerHTML =
    renderSectionHeader('games', 'بازی‌ها، نمونه‌های اولیه‌ی تجربی و ابزارهای متن‌باز آزمایشگاه', filtersHtml) + bodyHtml;
}

export function renderPublications(content, state) {
  const mount = document.getElementById('publicationsMount');
  if (!mount) return;

  const list = content.publications || [];
  const activeFilter = state.pubFilter || 'all';

  const filtersHtml =
    list.length > 0
      ? `
        <div class="filter-bar" role="tablist" aria-label="فیلتر انتشارات">
          <button type="button" class="filter-btn${activeFilter === 'all' ? ' is-active' : ''}" data-pub-filter="all">
            همه<span class="filter-btn__count">${toPersianDigits(list.length)}</span>
          </button>
          ${Object.entries(PUBLICATION_TYPES)
            .map(([key, label]) => {
              const count = list.filter((p) => p.type === key).length;
              if (count === 0) return '';
              return `<button type="button" class="filter-btn${activeFilter === key ? ' is-active' : ''}" data-pub-filter="${key}">
                ${escapeHtml(label)}<span class="filter-btn__count">${toPersianDigits(count)}</span>
              </button>`;
            })
            .join('')}
        </div>
      `
      : '';

  const filtered = activeFilter === 'all' ? list : list.filter((p) => p.type === activeFilter);

  const bodyHtml =
    list.length === 0
      ? renderEmptyState(
          'publications',
          'هنوز مقاله یا پروژه‌ی پژوهشی ثبت نشده است',
          'مقالات علمی، پروژه‌های پژوهشی، گزارش‌های فنی و پایان‌نامه‌های اعضای آزمایشگاه پس از انتشار در این بخش نمایه می‌شوند.'
        )
      : `
        <div class="pub-list">
          ${filtered
            .map((p) => {
              const pdf = safeUrl(p.pdfUrl);
              const code = safeUrl(p.codeUrl);
              const doi = safeUrl(p.doiUrl);
              return `
                <article class="pub-row">
                  <div class="pub-row__year">
                    <span class="mono-label" style="font-size:0.86rem; color:var(--ink); font-weight:700;">${escapeHtml(toPersianDigits(p.year || '—'))}</span>
                    <span class="tag tag--accent">${escapeHtml(PUBLICATION_TYPES[p.type] || 'مقاله')}</span>
                  </div>
                  <div>
                    <h3 class="pub-row__title" data-open-modal="publication" data-item-id="${escapeHtml(p.id)}" tabindex="0" role="button">${escapeHtml(p.title)}</h3>
                    ${p.authors ? `<p class="pub-row__authors">${escapeHtml(p.authors)}</p>` : ''}
                    ${p.venue ? `<p class="pub-row__venue">${escapeHtml(p.venue)}</p>` : ''}
                  </div>
                  <div class="pub-row__links">
                    ${p.abstract ? `<button type="button" class="btn btn--subtle btn--xs" data-open-modal="publication" data-item-id="${escapeHtml(p.id)}">چکیده</button>` : ''}
                    ${pdf ? `<a href="${escapeHtml(pdf)}" target="_blank" rel="noopener noreferrer" class="btn btn--subtle btn--xs" dir="ltr">PDF</a>` : ''}
                    ${doi ? `<a href="${escapeHtml(doi)}" target="_blank" rel="noopener noreferrer" class="btn btn--subtle btn--xs" dir="ltr">DOI</a>` : ''}
                    ${code ? `<a href="${escapeHtml(code)}" target="_blank" rel="noopener noreferrer" class="btn btn--subtle btn--xs" dir="ltr">Code</a>` : ''}
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  mount.innerHTML =
    renderSectionHeader('publications', 'مقالات علمی، پروژه‌های پژوهشی، گزارش‌های فنی و پایان‌نامه‌ها', filtersHtml) + bodyHtml;
}

export function renderEvents(content, state, pendingUploads) {
  const mount = document.getElementById('eventsMount');
  if (!mount) return;

  const list = content.events || [];
  const activeFilter = state.eventFilter || 'all';

  const filtersHtml =
    list.length > 0
      ? `
        <div class="filter-bar" role="tablist" aria-label="فیلتر رویدادها">
          <button type="button" class="filter-btn${activeFilter === 'all' ? ' is-active' : ''}" data-event-filter="all">
            همه<span class="filter-btn__count">${toPersianDigits(list.length)}</span>
          </button>
          ${Object.entries(EVENT_TYPES)
            .map(([key, label]) => {
              const count = list.filter((e) => e.type === key).length;
              if (count === 0) return '';
              return `<button type="button" class="filter-btn${activeFilter === key ? ' is-active' : ''}" data-event-filter="${key}">
                ${escapeHtml(label)}<span class="filter-btn__count">${toPersianDigits(count)}</span>
              </button>`;
            })
            .join('')}
        </div>
      `
      : '';

  const filtered = activeFilter === 'all' ? list : list.filter((e) => e.type === activeFilter);

  const bodyHtml =
    list.length === 0
      ? renderEmptyState(
          'events',
          'برنامه‌ی کارگاه‌ها و رویدادها به‌زودی اعلام می‌شود',
          'کارگاه‌های آموزشی، ارائه‌های علمی، جلسات پلی‌تست هفتگی، گیم‌جم‌ها و Demo Day در این بخش اطلاع‌رسانی می‌شوند.'
        )
      : `
        <div class="events-grid">
          ${filtered
            .map((ev) => {
              const imgUrl = resolveAssetUrl(ev.image, { pendingUploads });
              return `
                <article class="event-card" data-open-modal="event" data-item-id="${escapeHtml(ev.id)}" tabindex="0" role="button">
                  ${
                    imgUrl
                      ? `<div class="event-card__img"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(ev.title)}" loading="lazy"></div>`
                      : ''
                  }
                  <div class="event-card__body">
                    <div class="event-card__top">
                      <span class="tag tag--accent">${escapeHtml(ev.code || EVENT_TYPES[ev.type] || 'رویداد')}</span>
                      <span class="tag ${statusTagClass(ev.status)}">${escapeHtml(ev.status)}</span>
                    </div>
                    <h3 class="event-card__title">${escapeHtml(ev.title)}</h3>
                    ${ev.subtitle ? `<p class="game-card__en" dir="ltr">${escapeHtml(ev.subtitle)}</p>` : ''}
                    ${ev.summary ? `<p class="game-card__summary">${escapeHtml(ev.summary)}</p>` : ''}
                    <ul class="event-card__meta-list">
                      ${ev.instructors ? `<li><strong>ارائه‌دهنده / مدرس:</strong> ${escapeHtml(ev.instructors)}</li>` : ''}
                      ${ev.date || ev.time ? `<li><strong>زمان:</strong> ${escapeHtml([ev.date, ev.time].filter(Boolean).join(' | '))}</li>` : ''}
                      ${ev.mode || ev.location ? `<li><strong>شیوه‌ی برگزاری:</strong> ${escapeHtml([ev.mode, ev.location].filter(Boolean).join(' — '))}</li>` : ''}
                    </ul>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  mount.innerHTML =
    renderSectionHeader('events', 'کارگاه‌های آموزشی، ارائه‌ها، جلسات پلی‌تست هفتگی، گیم‌جم و Demo Day', filtersHtml) + bodyHtml;
}

export function renderNews(content, pendingUploads) {
  const mount = document.getElementById('newsMount');
  if (!mount) return;

  const list = [...(content.news || [])].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  const bodyHtml =
    list.length === 0
      ? renderEmptyState(
          'news',
          'هنوز خبر یا اطلاعیه‌ای منتشر نشده است',
          'تازه‌ترین خبرها، فراخوان‌های جذب و اطلاعیه‌های آزمایشگاه پس از ثبت در پنل مدیریت اینجا نمایش داده می‌شوند.'
        )
      : `
        <div class="news-grid">
          ${list
            .map((item) => {
              const imgUrl = resolveAssetUrl(item.image, { pendingUploads });
              return `
                <article class="news-card${item.pinned ? ' news-card--pinned' : ''}" data-open-modal="news" data-item-id="${escapeHtml(item.id)}" tabindex="0" role="button">
                  ${
                    imgUrl
                      ? `<div class="news-card__img"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)}" loading="lazy"></div>`
                      : ''
                  }
                  <div class="news-card__body">
                    <div class="news-card__meta">
                      <span class="tag${item.pinned ? ' tag--teal' : ' tag--accent'}">${escapeHtml(item.pinned ? `${item.category} · ویژه` : item.category)}</span>
                      <span>${escapeHtml(item.date)}</span>
                    </div>
                    <h3 class="news-card__title">${escapeHtml(item.title)}</h3>
                    ${item.summary ? `<p class="news-card__summary">${escapeHtml(item.summary)}</p>` : ''}
                    <span class="read-more-hint">ادامه‌ی خبر ←</span>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  mount.innerHTML = renderSectionHeader('news', 'تازه‌ترین خبرها، اطلاعیه‌ها و فراخوان‌های آزمایشگاه') + bodyHtml;
}

export function renderPeople(content, state, pendingUploads) {
  const mount = document.getElementById('peopleMount');
  if (!mount) return;

  const activeGroup = state.peopleGroup || 'resident';
  const totalPeople = PEOPLE_GROUPS.reduce((sum, g) => sum + (content.people[g.key]?.length || 0), 0);

  const tabsHtml = `
    <div class="filter-bar" role="tablist" aria-label="گروه‌های اعضای آزمایشگاه">
      ${PEOPLE_GROUPS.map((g) => {
        const count = content.people[g.key]?.length || 0;
        return `
          <button type="button" class="filter-btn${activeGroup === g.key ? ' is-active' : ''}" data-people-group="${g.key}">
            ${escapeHtml(g.label)}${count > 0 ? `<span class="filter-btn__count">${toPersianDigits(count)}</span>` : ''}
          </button>
        `;
      }).join('')}
    </div>
  `;

  const groupList = content.people[activeGroup] || [];
  const activeGroupLabel = PEOPLE_GROUPS.find((g) => g.key === activeGroup)?.label || '';

  let bodyHtml;
  if (totalPeople === 0) {
    bodyHtml = renderEmptyState(
      'people',
      'فهرست اعضای آزمایشگاه در حال تکمیل است',
      'اطلاعات اساتید مقیم، اساتید مدعو و منتورها، دانشجویان پژوهشگر و فارغ‌التحصیلان به‌زودی در این بخش ثبت خواهد شد.'
    );
  } else if (groupList.length === 0) {
    bodyHtml = renderEmptyState(
      'people',
      `در بخش «${activeGroupLabel}» هنوز عضوی ثبت نشده است`,
      'می‌توانید سایر گروه‌های اعضای آزمایشگاه را از تب‌های بالا مشاهده کنید.'
    );
  } else {
    bodyHtml = `
      <div class="people-grid">
        ${groupList
          .map((person) => {
            const avatarUrl = resolveAssetUrl(person.avatar, { pendingUploads });
            const email = person.email ? person.email.trim() : '';
            const website = safeUrl(person.website);
            return `
              <article class="person-card">
                <div class="person-avatar">
                  ${
                    avatarUrl
                      ? `<img src="${escapeHtml(avatarUrl)}" alt="${escapeHtml(person.name)}" loading="lazy">`
                      : `<span>${escapeHtml(getInitials(person.name))}</span>`
                  }
                </div>
                <div class="person-info">
                  <h3 class="person-name">${escapeHtml(person.name)}</h3>
                  ${person.role ? `<p class="person-role">${escapeHtml(person.role)}</p>` : ''}
                  ${person.focus ? `<p class="person-focus">${escapeHtml(person.focus)}</p>` : ''}
                  ${
                    email || website
                      ? `<div class="person-links">
                           ${email ? `<a href="mailto:${escapeHtml(email)}" class="person-link" dir="ltr">${escapeHtml(email)}</a>` : ''}
                           ${website ? `<a href="${escapeHtml(website)}" target="_blank" rel="noopener noreferrer" class="person-link">وب‌سایت / پروفایل</a>` : ''}
                         </div>`
                      : ''
                  }
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  }

  mount.innerHTML =
    renderSectionHeader('people', 'اعضای هیئت علمی، منتورهای صنعتی، پژوهشگران و دانشجویان', tabsHtml) + bodyHtml;
}

export function renderEquipment(content, pendingUploads) {
  const mount = document.getElementById('equipmentMount');
  if (!mount) return;

  const list = content.equipment || [];

  const bodyHtml =
    list.length === 0
      ? renderEmptyState(
          'equipment',
          'فهرست تجهیزات و امکانات در حال آماده‌سازی است',
          'اطلاعات اتاق پلی‌تست، آرشیو کنسول‌ها و بردگیم‌ها، سیستم‌های توسعه و زیرساخت‌های آزمایشگاه در این بخش قرار می‌گیرد.'
        )
      : `
        <div class="equipment-grid">
          ${list
            .map((eq) => {
              const imgUrl = resolveAssetUrl(eq.image, { pendingUploads });
              return `
                <article class="equipment-card">
                  <div class="equipment-card__media">
                    ${
                      imgUrl
                        ? `<img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(eq.name)}" loading="lazy">`
                        : `<div class="media-placeholder"><span class="mono-label">${escapeHtml(eq.category || 'LAB')}</span></div>`
                    }
                  </div>
                  <div class="equipment-card__body">
                    <div class="equipment-card__head">
                      <span class="tag tag--accent">${escapeHtml(eq.category || 'تجهیزات')}</span>
                      <span class="tag ${statusTagClass(eq.status)}">${escapeHtml(eq.status)}</span>
                    </div>
                    <h3 class="equipment-card__name">${escapeHtml(eq.name)}</h3>
                    ${eq.specs ? `<p class="equipment-card__specs">${escapeHtml(eq.specs)}</p>` : ''}
                    ${eq.description ? `<p class="equipment-card__desc">${formatMultiline(eq.description)}</p>` : ''}
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

  mount.innerHTML =
    renderSectionHeader('equipment', 'اتاق پلی‌تست، آرشیو کنسول‌ها و بردگیم‌ها، سیستم‌های توسعه و زیرساخت') + bodyHtml;
}

export function renderContact(content) {
  const mount = document.getElementById('contactMount');
  if (!mount) return;

  const c = content.contact || {};
  const socials = (c.socials || []).filter((s) => s.label && safeUrl(s.url));

  const infoItems = [];
  if (c.address) {
    infoItems.push(`
      <div>
        <span class="contact-info-item__label">نشانی آزمایشگاه</span>
        <p class="contact-info-item__value">${formatMultiline(c.address)}</p>
      </div>
    `);
  }
  if (c.phone) {
    infoItems.push(`
      <div>
        <span class="contact-info-item__label">تلفن تماس</span>
        <p class="contact-info-item__value">
          <bdi dir="ltr">${escapeHtml(c.phone)}</bdi>
          ${c.extension ? ` <span>(داخلی <bdi dir="ltr">${escapeHtml(c.extension)}</bdi>)</span>` : ''}
        </p>
      </div>
    `);
  }
  if (c.hours) {
    infoItems.push(`
      <div>
        <span class="contact-info-item__label">ساعات پاسخگویی</span>
        <p class="contact-info-item__value">${escapeHtml(c.hours)}</p>
      </div>
    `);
  }
  if (c.email) {
    infoItems.push(`
      <div>
        <span class="contact-info-item__label">پست الکترونیکی</span>
        <div class="contact-email-row">
          <a href="mailto:${escapeHtml(c.email)}" class="contact-info-item__value" style="color:var(--blue); font-weight:600;" dir="ltr">${escapeHtml(c.email)}</a>
          <button type="button" class="btn btn--subtle btn--xs" data-copy-text="${escapeHtml(c.email)}">کپی ایمیل</button>
        </div>
      </div>
    `);
  }
  if (socials.length > 0) {
    infoItems.push(`
      <div>
        <span class="contact-info-item__label">کانال‌ها و شبکه‌های ارتباطی</span>
        <div class="contact-socials">
          ${socials
            .map((s) => `<a href="${escapeHtml(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer" class="btn btn--subtle btn--xs">${escapeHtml(s.label)}</a>`)
            .join('')}
        </div>
      </div>
    `);
  }

  const infoColumnHtml =
    infoItems.length > 0
      ? `<div class="contact-info-list">${infoItems.join('')}</div>`
      : `<p class="empty-state__desc">اطلاعات تماس آزمایشگاه به‌زودی از طریق پنل مدیریت تکمیل می‌شود.</p>`;

  const formColumnHtml =
    c.formEnabledShell !== false
      ? `
        <div class="contact-form-card">
          <div class="form-shell-header">
            <h3>فرم ارسال پیام به آزمایشگاه</h3>
            <span class="tag tag--teal">پوسته‌ی آماده (نسخه‌ی بعدی)</span>
          </div>
          <div class="form-notice">
            ${escapeHtml(
              c.formNotice ||
                'فرم ارسال آنلاین پیام در نسخه‌ی بعدی سامانه به پنل مدیریت متصل خواهد شد.'
            )}
          </div>
          <form id="contactShellForm" novalidate>
            <div class="form-grid form-grid--2">
              <div class="field">
                <label for="cfName">نام و نام خانوادگی</label>
                <input id="cfName" type="text" class="input" placeholder="مثال: علی رضایی">
              </div>
              <div class="field">
                <label for="cfEmail">ایمیل پاسخگو</label>
                <input id="cfEmail" type="email" class="input" dir="ltr" placeholder="name@example.com">
              </div>
            </div>
            <div class="form-grid" style="margin-block-start:0.9rem;">
              <div class="field">
                <label for="cfSubject">موضوع پیام</label>
                <select id="cfSubject" class="select">
                  <option value="همکاری پژوهشی و دانشجویی">همکاری پژوهشی و دانشجویی</option>
                  <option value="ثبت‌نام در کارگاه یا جلسات پلی‌تست">ثبت‌نام در کارگاه یا جلسات پلی‌تست</option>
                  <option value="پیشنهاد پروژه‌ی صنعتی">پیشنهاد پروژه‌ی صنعتی</option>
                  <option value="سایر موارد">سایر موارد</option>
                </select>
              </div>
              <div class="field">
                <label for="cfBody">متن پیام</label>
                <textarea id="cfBody" rows="3" class="textarea" placeholder="پیام خود را بنویسید..."></textarea>
              </div>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn btn--primary">ارسال پیام</button>
              <span id="contactShellFeedback" class="form-feedback" aria-live="polite"></span>
            </div>
          </form>
        </div>
      `
      : '';

  mount.innerHTML =
    renderSectionHeader('contact', 'راه‌های ارتباطی، نشانی و مکاتبه با آزمایشگاه') +
    `
      <div class="contact-grid">
        <div class="contact-card">
          ${infoColumnHtml}
        </div>
        ${formColumnHtml}
      </div>
    `;
}

export function buildModalContent(type, item, pendingUploads) {
  if (!item) return null;

  if (type === 'game') {
    const imgUrl = resolveAssetUrl(item.image, { pendingUploads });
    const demoUrl = safeUrl(item.demoUrl);
    const repoUrl = safeUrl(item.repoUrl);
    return {
      meta: `
        <span class="tag tag--accent">${escapeHtml(GAME_CATEGORIES[item.category] || 'بازی')}</span>
        <span class="tag ${statusTagClass(item.status)}">${escapeHtml(item.status)}</span>
      `,
      body: `
        ${imgUrl ? `<div class="modal__cover"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)}"></div>` : ''}
        <h2 class="modal__title" id="modalTitle">${escapeHtml(item.title)}</h2>
        ${item.englishTitle ? `<p class="modal__sub" dir="ltr">${escapeHtml(item.englishTitle)}</p>` : ''}
        <div class="modal__details-grid">
          ${item.team ? `<div><span>تیم سازنده</span><strong>${escapeHtml(item.team)}</strong></div>` : ''}
          ${item.year ? `<div><span>سال</span><strong>${escapeHtml(toPersianDigits(item.year))}</strong></div>` : ''}
          <div><span>وضعیت</span><strong>${escapeHtml(item.status)}</strong></div>
        </div>
        ${item.description || item.summary ? `<p class="modal__text">${formatMultiline(item.description || item.summary)}</p>` : ''}
        ${
          item.tags && item.tags.length > 0
            ? `<div class="card-tags">${item.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>`
            : ''
        }
        ${
          demoUrl || repoUrl
            ? `<div class="modal__actions">
                 ${demoUrl ? `<a href="${escapeHtml(demoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">اجرا / دانلود دمو</a>` : ''}
                 ${repoUrl ? `<a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--outline btn--sm">مخزن کد / مستندات</a>` : ''}
               </div>`
            : ''
        }
      `,
    };
  }

  if (type === 'publication') {
    const pdf = safeUrl(item.pdfUrl);
    const code = safeUrl(item.codeUrl);
    const doi = safeUrl(item.doiUrl);
    return {
      meta: `
        <span class="tag tag--accent">${escapeHtml(PUBLICATION_TYPES[item.type] || 'انتشارات')}</span>
        ${item.year ? `<span class="tag">${escapeHtml(toPersianDigits(item.year))}</span>` : ''}
      `,
      body: `
        <h2 class="modal__title" id="modalTitle">${escapeHtml(item.title)}</h2>
        <div class="modal__details-grid">
          ${item.authors ? `<div><span>نویسندگان / مجریان</span><strong>${escapeHtml(item.authors)}</strong></div>` : ''}
          ${item.venue ? `<div><span>محل انتشار / کارفرما</span><strong>${escapeHtml(item.venue)}</strong></div>` : ''}
        </div>
        ${item.abstract ? `<p class="modal__text">${formatMultiline(item.abstract)}</p>` : ''}
        ${
          pdf || doi || code
            ? `<div class="modal__actions">
                 ${pdf ? `<a href="${escapeHtml(pdf)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">دریافت فایل PDF</a>` : ''}
                 ${doi ? `<a href="${escapeHtml(doi)}" target="_blank" rel="noopener noreferrer" class="btn btn--outline btn--sm">مشاهده DOI</a>` : ''}
                 ${code ? `<a href="${escapeHtml(code)}" target="_blank" rel="noopener noreferrer" class="btn btn--subtle btn--sm">کد و داده</a>` : ''}
               </div>`
            : ''
        }
      `,
    };
  }

  if (type === 'event') {
    const imgUrl = resolveAssetUrl(item.image, { pendingUploads });
    const regUrl = safeUrl(item.registerUrl);
    return {
      meta: `
        <span class="tag tag--accent">${escapeHtml(item.code || EVENT_TYPES[item.type] || 'رویداد')}</span>
        <span class="tag ${statusTagClass(item.status)}">${escapeHtml(item.status)}</span>
      `,
      body: `
        ${imgUrl ? `<div class="modal__cover"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)}"></div>` : ''}
        <h2 class="modal__title" id="modalTitle">${escapeHtml(item.title)}</h2>
        ${item.subtitle ? `<p class="modal__sub" dir="ltr">${escapeHtml(item.subtitle)}</p>` : ''}
        <div class="modal__details-grid">
          ${item.instructors ? `<div><span>مدرس / ارائه‌دهنده</span><strong>${escapeHtml(item.instructors)}</strong></div>` : ''}
          ${item.date ? `<div><span>تاریخ</span><strong>${escapeHtml(item.date)}</strong></div>` : ''}
          ${item.time ? `<div><span>ساعت</span><strong>${escapeHtml(item.time)}</strong></div>` : ''}
          ${item.mode ? `<div><span>شیوه‌ی برگزاری</span><strong>${escapeHtml(item.mode)}</strong></div>` : ''}
          ${item.location ? `<div><span>محل / بستر</span><strong>${escapeHtml(item.location)}</strong></div>` : ''}
        </div>
        ${item.description || item.summary ? `<p class="modal__text">${formatMultiline(item.description || item.summary)}</p>` : ''}
        ${
          regUrl
            ? `<div class="modal__actions">
                 <a href="${escapeHtml(regUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">لینک ثبت‌نام / جزئیات</a>
               </div>`
            : ''
        }
      `,
    };
  }

  if (type === 'news') {
    const imgUrl = resolveAssetUrl(item.image, { pendingUploads });
    const linkUrl = safeUrl(item.linkUrl);
    return {
      meta: `
        <span class="tag tag--teal">${escapeHtml(item.category || 'خبر')}</span>
        ${item.date ? `<span class="tag">${escapeHtml(item.date)}</span>` : ''}
      `,
      body: `
        ${imgUrl ? `<div class="modal__cover"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)}"></div>` : ''}
        <h2 class="modal__title" id="modalTitle">${escapeHtml(item.title)}</h2>
        ${item.body || item.summary ? `<p class="modal__text">${formatMultiline(item.body || item.summary)}</p>` : ''}
        ${
          linkUrl
            ? `<div class="modal__actions">
                 <a href="${escapeHtml(linkUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">مشاهده لینک مرتبط</a>
               </div>`
            : ''
        }
      `,
    };
  }

  return null;
}
