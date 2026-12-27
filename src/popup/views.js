// Chuyển giữa màn hình chính, Cài đặt và Giới thiệu.

function showView(name) {
  $('mainView').hidden = name !== 'main';
  $('settingsView').hidden = name !== 'settings';
  $('introView').hidden = name !== 'intro';
}

$('openSettings').onclick = () => showView('settings');
$('back').onclick = () => showView('main');
