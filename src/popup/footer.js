// Dòng chân: phiên bản và tác giả.

const GITHUB = 'https://github.com/nhduck';

function githubLink(text) {
  return externalLink(text, GITHUB);
}

function renderFooter() {
  const version = chrome.runtime.getManifest().version;
  $('footer').replaceChildren(`v${version} · ${t('madeBy')}`, githubLink('nhduck'));
}
