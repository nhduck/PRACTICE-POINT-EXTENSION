// Bấm "Tiếp" trên form rồi đợi trang mới hiện ra. Không bao giờ bấm Gửi.

const NEXT_PAGE_CHECKS = 25;      // số lần kiểm tra trang đã đổi chưa
const NEXT_PAGE_CHECK_MS = 400;   // tổng cộng khoảng 10 giây

async function goNext(tab) {
  const before = await run(tab, formPage, [true]);
  if (!before?.hasNext) return false;
  L('Next page');

  for (let check = 0; check < NEXT_PAGE_CHECKS; check++) {
    await sleep(NEXT_PAGE_CHECK_MS);
    if (controller.signal.aborted) return false;
    try {
      const now = await run(tab, formPage, [false]);
      const pageChanged = now?.sig && now.sig !== before.sig;
      if (pageChanged) return true;
    } catch {
      // Trang đang tải lại: đợi lần kiểm tra sau.
    }
  }
  return false;
}
