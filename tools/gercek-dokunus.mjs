// Gerçek dokunuş: olay sayfanın içinden .click() ile değil, tarayıcının kendi girdi hattından gider (DevTools Input.*). Böylece üstü örtülü,
// ekran dışında kalan ya da tıklaması karşılanmayan yazı testte de çalışmaz. Satıra bölünmüş bağlantının her parçası ayrı ölçülür.
/** Seçiciye uyan son görünür öğenin satır parçaları: { x, y, ustte } (ustte: o noktada parmağın altında gerçekten bu öğe var) */
export const parcalar = (js, sec) => js(`const e = [...document.querySelectorAll(${JSON.stringify(sec)})].filter((x) => x.getClientRects().length).at(-1); if (!e) return [];
  e.scrollIntoView({ block: 'center' }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return [...e.getClientRects()].filter((r) => r.width > 2).map((r) => { const x = r.left + r.width / 2, y = r.top + r.height / 2; return { x, y, ustte: !!document.elementFromPoint(x, y)?.closest(${JSON.stringify(sec)}) }; });`);
export async function dokun({ cdp }, { x, y }, fare = false) {
  if (fare) {
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    return;
  }
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await new Promise((r) => setTimeout(r, 40));
  await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); // tıklamayı tarayıcı kendisi üretir
}
