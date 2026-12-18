// Renders original cropped PNG figures for Past Exams & Sabr,
// plus dynamic live-labeled SVG diagrams exclusively for freshly generated simulator questions.

export function renderFigureHtml(figure) {
  if (!figure) return '';
  if (typeof figure === 'string') {
    return `<div class="question-figure figure-img-wrap"><img src="${figure}" alt="Exam figure" loading="lazy"/></div>`;
  }
  if (figure.type === 'img' && figure.src) {
    return `<div class="question-figure figure-img-wrap"><img src="${figure.src}" alt="${figure.alt || 'Exam figure'}" loading="lazy"/></div>`;
  }
  if (figure.type === 'slide' && figure.src) {
    return `<div class="question-figure figure-slide-wrap"><img src="${figure.src}" alt="${figure.alt || 'Question image'}" loading="lazy"/></div>`;
  }
  if (figure.type === 'inline-svg' && figure.html) {
    return `<div class="question-figure figure-gen-svg-wrap">${figure.html}</div>`;
  }
  return '';
}
