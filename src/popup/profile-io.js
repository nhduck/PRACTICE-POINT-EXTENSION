// Xuất / nhập hồ sơ ra file JSON. Chỉ có thông tin sinh viên, không bao giờ có API key.

function todayText() {
  return new Date().toISOString().slice(0, 10);
}

function downloadJson(data, fileName) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function exportProfiles() {
  profiles[active] = profileFromInputs();
  await persist();
  const data = { app: 'drl-form-filler', profiles: profiles.map(pick) };
  downloadJson(data, `ho-so-${todayText()}.json`);
  $('saved').textContent = t('exported', { n: profiles.length });
}

// File có thể là { profiles: [...] } hoặc chỉ là một mảng. Bỏ các mục rỗng hoặc sai kiểu.
function readProfilesFromJson(data) {
  const items = Array.isArray(data) ? data : data.profiles || [];
  return items
    .filter(item => item && typeof item === 'object')
    .map(pick)
    .filter(hasAnyInfo);
}

function sameStudentKey(profile) {
  return `${profile.mssv}|${profile.hoTen}`;
}

// Thêm hồ sơ mới, bỏ qua người đã có (trùng MSSV và họ tên). Trả về số hồ sơ đã thêm.
function addNewProfiles(list) {
  const existing = new Set(profiles.map(sameStudentKey));
  const fresh = list.filter(profile => !existing.has(sameStudentKey(profile)));

  const onlyEmptyProfile = profiles.length === 1 && !hasAnyInfo(profiles[0]);
  if (onlyEmptyProfile) profiles = [];
  profiles.push(...fresh);
  if (!profiles.length) profiles = [{}];
  active = Math.min(active, profiles.length - 1);
  return fresh.length;
}

async function importProfiles(file) {
  try {
    const list = readProfilesFromJson(JSON.parse(await file.text()));
    if (!list.length) throw new Error('no profiles');
    const added = addNewProfiles(list);
    loadForm();
    await persist();
    const skipped = list.length - added;
    let message = t('imported', { n: added });
    if (skipped > 0) message += t('importedSkip', { n: skipped });
    $('saved').textContent = message;
  } catch {
    $('saved').textContent = t('importBad');
  }
}

$('exportProfiles').onclick = exportProfiles;
$('importProfiles').onclick = () => $('importFile').click();
$('importFile').addEventListener('change', () => {
  const file = $('importFile').files[0];
  $('importFile').value = '';  // để chọn lại cùng file vẫn chạy
  if (file) importProfiles(file);
});
