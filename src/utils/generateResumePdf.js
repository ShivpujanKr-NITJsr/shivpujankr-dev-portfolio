import {
  ACHIEVEMENTS,
  EDUCATION,
  FOCUS_TRACKS,
  SKILLS,
} from '../data/portfolioData';

export function normalizeUrl(rawUrl) {
  const val = String(rawUrl || '').trim();
  if (!val) return '';
  if (/^(https?:|mailto:|tel:)/i.test(val)) return val;
  return `https://${val}`;
}

export function normalizeTelHref(phone) {
  const cleaned = String(phone || '').replace(/[^+\d]/g, '');
  return cleaned ? `tel:${cleaned}` : '';
}

function pdfSafe(text) {
  return String(text || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '|')
    .replace(/\u00b7/g, '|')
    .replace(/\u2605/g, '-Star')
    .replace(/\u2192/g, '->')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function formatExperienceForTrack(exp, track) {
  if (!track || track.id !== 'golang') return exp;
  if (exp.id !== 'gbtech' && !String(exp.company || '').toLowerCase().includes('gbtech')) {
    return exp;
  }
  return {
    ...exp,
    role: 'Full Stack Developer',
    highlights: (exp.highlights || []).map((h) => ({
      ...h,
      project: String(h.project || '')
        .replace(/\s*[—-]\s*TypeScript,\s*NestJS/i, '')
        .replace(/\s*\(TypeScript\)/i, ''),
    })),
  };
}

function matchesTrack(item, track) {
  if (!track || track.id === 'all') return true;
  if (Array.isArray(item.tracks) && item.tracks.length > 0) {
    return item.tracks.includes(track.id);
  }
  const blob = JSON.stringify(item).toLowerCase();
  return track.keywords.some((kw) => blob.includes(kw));
}

function scoreItemRelevance(item, track) {
  if (!track || track.id === 'all') return 0;
  let score = 0;
  if (Array.isArray(item.tracks) && item.tracks.includes(track.id)) score += 10;
  const blob = JSON.stringify(item).toLowerCase();
  for (const kw of track.keywords) {
    if (blob.includes(kw)) score += 1;
  }
  return score;
}

export async function downloadResumePdf({
  profile,
  experience,
  projects,
  track,
  override = null,
  filename = 'Shivpujan_Kumar_Resume.pdf',
}) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const effectiveTrack = track || FOCUS_TRACKS[0];
  const effectiveHeadline =
    (override?.headline && override.headline.trim()) || effectiveTrack.headline;
  const effectiveSummary =
    (override?.summary && override.summary.trim()) ||
    (effectiveTrack.id === 'all' ? profile.summary : effectiveTrack.summary);

  const visibleExp = (experience || []).filter((e) => e.visible !== false);
  const matchedExp = visibleExp.filter((e) => matchesTrack(e, effectiveTrack));
  const filteredExperience = (matchedExp.length ? matchedExp : visibleExp).map(
    (rawExp) => {
      const exp = formatExperienceForTrack(rawExp, effectiveTrack);
      return effectiveTrack.id === 'all'
        ? exp
        : {
            ...exp,
            highlights: [...(exp.highlights || [])].sort(
              (a, b) =>
                scoreItemRelevance(b, effectiveTrack) -
                scoreItemRelevance(a, effectiveTrack)
            ),
          };
    }
  );

  const visibleProj = (projects || []).filter((p) => p.visible !== false);
  const matchedProj = visibleProj.filter((p) =>
    matchesTrack(p, effectiveTrack)
  );
  const filteredProjects = (
    effectiveTrack.id === 'all'
      ? matchedProj.length
        ? matchedProj
        : visibleProj
      : [...(matchedProj.length ? matchedProj : visibleProj)].sort(
          (a, b) =>
            scoreItemRelevance(b, effectiveTrack) -
            scoreItemRelevance(a, effectiveTrack)
        )
  ).slice(0, 6);

  const orderedSkillGroups =
    effectiveTrack.skillOrder || FOCUS_TRACKS[0].skillOrder;

  // Layout constants (A4: 210 x 297 mm)
  const pageW = 210;
  const pageH = 297;
  const marginX = 12;
  const topY = 12;
  const bottomY = pageH - 12;
  const contentW = pageW - marginX * 2;
  let y = topY;

  const ensureSpace = (neededMm) => {
    if (y + neededMm > bottomY) {
      doc.addPage();
      y = topY;
    }
  };

  const drawLinkText = (label, x, baselineY, url, fontSize = 8, color = [30, 58, 138]) => {
    const safe = pdfSafe(label);
    const href = normalizeUrl(url);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.text(safe, x, baselineY);
    const width = doc.getTextWidth(safe);
    // Subtle underline for visual affordance
    doc.setDrawColor(color[0], color[1], color[2]);
    doc.setLineWidth(0.15);
    doc.line(x, baselineY + 0.55, x + width, baselineY + 0.55);
    if (href) {
      doc.link(x, baselineY - fontSize * 0.35, width, fontSize * 0.5, {
        url: href,
      });
    }
    doc.setTextColor(15, 23, 42);
    return width;
  };

  const drawInlineLinksRow = (items, rightAlign = false, startX = marginX, baselineY = y, fontSize = 8) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    const sep = '  |  ';
    const sepW = doc.getTextWidth(sep);

    let totalW = 0;
    items.forEach((item, idx) => {
      totalW += doc.getTextWidth(pdfSafe(item.label));
      if (idx < items.length - 1) totalW += sepW;
    });

    let cursorX = rightAlign ? pageW - marginX - totalW : startX;
    items.forEach((item, idx) => {
      if (item.url) {
        cursorX += drawLinkText(item.label, cursorX, baselineY, item.url, fontSize);
      } else {
        const safe = pdfSafe(item.label);
        doc.setTextColor(51, 65, 85);
        doc.text(safe, cursorX, baselineY);
        cursorX += doc.getTextWidth(safe);
        doc.setTextColor(15, 23, 42);
      }
      if (idx < items.length - 1) {
        doc.setTextColor(148, 163, 184);
        doc.text(sep, cursorX, baselineY);
        cursorX += sepW;
        doc.setTextColor(15, 23, 42);
      }
    });
  };

  const drawSectionTitle = (title) => {
    ensureSpace(11);
    y += 2.6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(15, 23, 42);
    doc.text(pdfSafe(title).toUpperCase(), marginX, y);
    y += 1.2;
    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.32);
    doc.line(marginX, y, pageW - marginX, y);
    y += 3.4;
  };

  const drawWrappedText = (text, x, width, lineH = 3.8, fontSize = 8.4, color = [30, 41, 59], style = 'normal') => {
    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(pdfSafe(text), width);
    for (const line of lines) {
      ensureSpace(lineH + 1);
      doc.text(line, x, y);
      y += lineH;
    }
    doc.setTextColor(15, 23, 42);
  };

  const drawSkillsBlock = (heading) => {
    drawSectionTitle(heading);
    for (const group of orderedSkillGroups) {
      const items = SKILLS.filter((s) => s.category === group).map((s) => pdfSafe(s.name));
      if (!items.length) continue;
      const prefix = `${group}: `;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      const prefixW = doc.getTextWidth(prefix);
      const rest = items.join(', ');
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(rest, contentW - prefixW);
      ensureSpace(lines.length * 3.7 + 1);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(prefix, marginX, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      lines.forEach((line, idx) => {
        doc.text(line, marginX + prefixW, y + idx * 3.7);
      });
      y += lines.length * 3.7 + 0.6;
    }
  };

  // ===== HEADER (name left, 3 contact lines right, full-width headline cleanly below both) =====
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19.5);
  doc.setTextColor(15, 23, 42);
  doc.text(pdfSafe(profile.name), marginX, y + 5.2);

  // Right-aligned clickable contact lines
  const linkedinShort = String(profile.socials.linkedin || '')
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/\/$/, '');
  const githubShort = String(profile.socials.github || '')
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/\/$/, '');

  drawInlineLinksRow(
    [
      { label: profile.email, url: `mailto:${profile.email}` },
      { label: profile.phone, url: normalizeTelHref(profile.phone) },
    ],
    true,
    marginX,
    y + 0.2,
    7.6
  );
  drawInlineLinksRow(
    [
      { label: linkedinShort, url: profile.socials.linkedin },
      { label: githubShort, url: profile.socials.github },
    ],
    true,
    marginX,
    y + 3.8,
    7.4
  );
  drawInlineLinksRow(
    [
      { label: profile.location, url: '' },
      {
        label: 'shivpujankr-dev-portfolio.vercel.app',
        url: 'https://shivpujankr-dev-portfolio.vercel.app',
      },
    ],
    true,
    marginX,
    y + 7.4,
    7.4
  );

  // Advance cleanly past both Name and all 3 contact lines before drawing headline
  y += 12.2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(51, 65, 85);
  const headlineLines = doc.splitTextToSize(pdfSafe(effectiveHeadline), contentW);
  headlineLines.forEach((line) => {
    doc.text(line, marginX, y);
    y += 3.5;
  });

  y += 0.6;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.6);
  doc.line(marginX, y, pageW - marginX, y);
  y += 1.6;

  // ===== SUMMARY =====
  drawSectionTitle('Summary');
  drawWrappedText(effectiveSummary, marginX, contentW, 3.8, 8.3, [30, 41, 59]);

  // Role-focused resumes show Skills right below Summary
  if (effectiveTrack.id !== 'all') {
    drawSkillsBlock('Technical Skills');
  }

  // ===== EXPERIENCE =====
  drawSectionTitle('Work Experience');
  for (const exp of filteredExperience) {
    ensureSpace(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    const leftTitle = pdfSafe(`${exp.company} | ${exp.role}`);
    const periodText = pdfSafe(exp.period);
    doc.setFontSize(7.8);
    const periodW = doc.getTextWidth(periodText);
    doc.setFontSize(9);
    const titleLines = doc.splitTextToSize(leftTitle, contentW - periodW - 4);
    doc.text(titleLines[0], marginX, y);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(51, 65, 85);
    doc.text(periodText, pageW - marginX - periodW, y);
    y += 3.6;
    if (titleLines.length > 1) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      titleLines.slice(1).forEach((ln) => {
        doc.text(ln, marginX, y);
        y += 3.4;
      });
    }

    if (exp.location) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.6);
      doc.setTextColor(100, 116, 139);
      doc.text(pdfSafe(exp.location), marginX, y);
      y += 3.5;
    }

    for (const group of exp.highlights || []) {
      ensureSpace(8);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(30, 41, 59);
      const projLines = doc.splitTextToSize(pdfSafe(group.project), contentW);
      projLines.forEach((ln) => {
        ensureSpace(4);
        doc.text(ln, marginX, y);
        y += 3.5;
      });

      for (const pt of group.points || []) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.1);
        doc.setTextColor(30, 41, 59);
        const bulletLines = doc.splitTextToSize(pdfSafe(pt), contentW - 5);
        ensureSpace(bulletLines.length * 3.25 + 0.4);
        doc.text('-', marginX + 1.5, y);
        bulletLines.forEach((ln, idx) => {
          doc.text(ln, marginX + 4.5, y + idx * 3.25);
        });
        y += bulletLines.length * 3.25 + 0.4;
      }
      y += 0.4;
    }

    if (exp.subtleNote) {
      drawWrappedText(exp.subtleNote, marginX, contentW, 3.2, 7.5, [71, 85, 105], 'italic');
    }
    y += 1.5;
  }

  // ===== PROJECTS =====
  drawSectionTitle('Key Projects');
  for (const proj of filteredProjects) {
    ensureSpace(14);
    const links = (proj.links || []).map((l) => ({
      label: l.label || l.type,
      url: normalizeUrl(l.url),
    }));

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    const sepW = doc.getTextWidth('  |  ');
    const linksTotalW = links.reduce(
      (sum, l, i) => sum + doc.getTextWidth(pdfSafe(l.label)) + (i ? sepW : 0),
      0
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(15, 23, 42);
    const maxTitleW = Math.max(60, contentW - linksTotalW - 6);
    const pTitle = doc.splitTextToSize(pdfSafe(proj.title), maxTitleW);
    doc.text(pTitle[0], marginX, y);

    if (links.length > 0) {
      drawInlineLinksRow(links, true, marginX, y, 7.8);
    }
    y += 3.6;

    drawWrappedText(proj.shortDesc, marginX, contentW, 3.3, 8, [30, 41, 59]);
    if (proj.tags?.length) {
      drawWrappedText(
        `Tech: ${proj.tags.join(', ')}`,
        marginX,
        contentW,
        3.2,
        7.5,
        [71, 85, 105],
        'italic'
      );
    }
    y += 1.2;
  }

  // Common resume places Skills after Projects
  if (effectiveTrack.id === 'all') {
    drawSkillsBlock('Technical Skills');
  }

  // ===== EDUCATION =====
  drawSectionTitle('Education');
  for (const edu of EDUCATION) {
    ensureSpace(6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    const periodText = pdfSafe(edu.period);
    const periodW = doc.getTextWidth(periodText);
    const leftText = pdfSafe(`${edu.degree} - ${edu.school} (${edu.location})`);
    const lines = doc.splitTextToSize(leftText, contentW - periodW - 4);
    doc.setTextColor(15, 23, 42);
    doc.text(lines[0], marginX, y);
    doc.setTextColor(51, 65, 85);
    doc.text(periodText, pageW - marginX - periodW, y);
    y += 3.7;
    if (lines.length > 1) {
      doc.setFont('helvetica', 'normal');
      lines.slice(1).forEach((ln) => {
        doc.text(ln, marginX, y);
        y += 3.5;
      });
    }
    y += 0.4;
  }

  // ===== ACHIEVEMENTS =====
  drawSectionTitle('Awards & Achievements');
  for (const a of ACHIEVEMENTS) {
    ensureSpace(4.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    const lineText = pdfSafe(`${a.title}: ${a.detail}`);
    const lines = doc.splitTextToSize(lineText, contentW - 5);
    doc.setTextColor(30, 41, 59);
    doc.text('-', marginX + 1.5, y);
    lines.forEach((ln, idx) => {
      doc.text(ln, marginX + 4.5, y + idx * 3.5);
    });
    y += lines.length * 3.5 + 0.4;
  }

  // ===== HOBBIES =====
  drawSectionTitle('Hobbies & Interests');
  drawWrappedText(
    profile.hobbies.map((h) => h.name).join('  |  '),
    marginX,
    contentW,
    3.6,
    8.1,
    [30, 41, 59]
  );

  doc.save(filename);
}
