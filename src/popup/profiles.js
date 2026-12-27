// Nhiều hồ sơ sinh viên: thêm, đổi, xóa.
// Danh sách lưu trong "profiles"; hồ sơ đang chọn được chép ra các khóa mssv, hoTen...
// ở ngoài để phần Fill dùng như cũ. Chỉ lưu trên máy, không gửi cho AI.

const PFIELDS = ['mssv', 'hoTen', 'khoa', 'lop', 'email', 'emailSv'];
let profiles = [{}];
let active = 0;  // vị trí hồ sơ đang chọn trong profiles

// Lấy đúng các ô thông tin sinh viên từ một object, bỏ khoảng trắng thừa.
function pick(source) {
  const profile = {};
  for (const field of PFIELDS) profile[field] = String(source[field] ?? '').trim();
  return profile;
}

function hasAnyInfo(profile) {
  return PFIELDS.some(field => profile[field]);
}

// Hồ sơ đang gõ trong ô nhập ở Cài đặt.
function profileFromInputs() {
  const values = {};
  for (const field of PFIELDS) values[field] = $(field).value;
  return pick(values);
}

function profileName(profile, index) {
  if (!profile.hoTen) return t('profileN', { n: index + 1 });
  if (!profile.mssv) return profile.hoTen;
  return `${profile.hoTen} · ${profile.mssv}`;
}

function renderProfiles() {
  for (const select of [$('profile'), $('editProfile')]) {
    const options = profiles.map((profile, index) => new Option(profileName(profile, index), index));
    select.replaceChildren(...options);
    select.value = active;
  }
  $('pickRow').hidden = profiles.length < 2;
}

function loadForm() {
  for (const field of PFIELDS) $(field).value = profiles[active][field] || '';
}

async function persist() {
  await chrome.storage.local.set({ profiles, active, ...pick(profiles[active]) });
  renderProfiles();
  showSummary(await chrome.storage.local.get(null));
}

// fromSettings = true: giữ lại những gì đang gõ dở trước khi đổi hồ sơ.
async function switchTo(index, fromSettings) {
  if (fromSettings) profiles[active] = profileFromInputs();
  active = index;
  loadForm();
  await persist();
}

async function addProfile() {
  profiles[active] = profileFromInputs();
  profiles.push({});
  await switchTo(profiles.length - 1, false);
  $('hoTen').focus();
}

// Bấm 2 lần mới xóa, tránh lỡ tay mất thông tin.
let deleteTimer = null;

function resetDeleteButton() {
  clearTimeout(deleteTimer);
  deleteTimer = null;
  label($('delProfile'), t('delProfile'));
}

async function deleteProfile() {
  if (!deleteTimer) {
    label($('delProfile'), t('delConfirm'));
    deleteTimer = setTimeout(resetDeleteButton, 3000);
    return;
  }
  resetDeleteButton();
  profiles.splice(active, 1);
  if (!profiles.length) profiles = [{}];
  await switchTo(Math.min(active, profiles.length - 1), false);
}

$('profile').addEventListener('change', () => switchTo(Number($('profile').value), false));
$('editProfile').addEventListener('change', () => switchTo(Number($('editProfile').value), true));
$('addProfile').onclick = addProfile;
$('delProfile').onclick = deleteProfile;
