// Static export (PowerPoint): ?export in the page URL swaps controls that need a presenter for static equivalents.
// The live deck never sets it, so nothing changes there.
export const EXPORTING = typeof location !== 'undefined' && new URLSearchParams(location.search).has('export')
if (EXPORTING) document.documentElement.classList.add('export')
