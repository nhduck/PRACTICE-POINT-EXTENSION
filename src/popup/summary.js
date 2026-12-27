// Thẻ sinh viên ở màn hình chính. Dựng bằng textContent, không chèn HTML.

// Chữ cái đầu của tên (tên là từ cuối cùng trong họ tên).
function avatarLetter(fullName) {
  const words = (fullName || '?').trim().split(/\s+/);
  const firstName = words[words.length - 1];
  return firstName[0].toUpperCase();
}

function aiBadgeText(settings, provider) {
  if (!settings.apiKey) return t('noKey');
  if (!provider) return t('keyUnknown');
  return provider.name;
}

function showSummary(settings) {
  const who = $('who');
  who.replaceChildren();
  if (!settings.apiKey && !settings.hoTen) {
    who.append(el('div', 'empty', t('empty')));
    return;
  }

  const top = el('div', 'top');
  const nameBox = el('div');
  nameBox.append(
    el('div', 'name', settings.hoTen || t('noName')),
    el('div', 'id mono', settings.mssv || t('noMssv')),
  );
  top.append(el('div', 'avatar', avatarLetter(settings.hoTen)), nameBox);

  const khoaLop = [settings.khoa, settings.lop].filter(Boolean).join(' · ');
  const meta = el('div', 'meta', khoaLop || t('noKhoaLop'));
  const provider = PROVIDERS[providerOf(settings)];
  meta.append(el('div', provider ? 'ai' : 'ai off', aiBadgeText(settings, provider)));

  const card = el('div', 'idcard');
  card.append(top, meta);
  who.append(card);
}
