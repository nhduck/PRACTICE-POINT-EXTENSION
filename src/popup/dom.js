// Tiện ích nhỏ dùng chung cho giao diện popup.

function $(id) {
  return document.getElementById(id);
}

// Dòng trạng thái dưới nút Fill. isError = true thì hiện màu lỗi.
function status(message, isError) {
  $('status').textContent = message;
  $('status').className = isError ? 'err' : '';
}

// Tạo một thẻ HTML với class và chữ (không dùng innerHTML).
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

// Nút có icon: chỉ đổi chữ trong <span>, giữ nguyên icon.
function label(button, text) {
  button.querySelector('span').textContent = text;
}

// Số có dấu phân cách hàng nghìn theo ngôn ngữ đang chọn.
function num(value) {
  const locale = LANG === 'vi' ? 'vi-VN' : 'en-US';
  return value.toLocaleString(locale);
}

// Icon lấy từ bộ <symbol id="i-..."> trong popup.html.
function icon(name) {
  const SVG = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'i');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(SVG, 'use');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}

// Link mở ở tab mới.
function externalLink(text, url) {
  const link = el('a', null, text);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}
