import XCTest
// Gerçek iOS Safari ve ana ekran: Kiloa eklenir, simgesinden açılır, kayıt taşıma, takvim ve ekran yerleşimi görüntülenir.
// Görüntüler ve öğe dökümleri doğrudan bilgisayarın /tmp/cekim klasörüne yazılır.
final class Sina: XCTestCase {
  let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
  let ev = XCUIApplication(bundleIdentifier: "com.apple.springboard")
  let adres = "http://localhost:8080/"
  var n = 0
  func cek(_ ad: String, _ a: XCUIApplication? = nil) {
    n += 1; let k = String(format: "/tmp/cekim/%02d-%@", n, ad)
    try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: k + ".png"))
    if let a { try? a.debugDescription.write(toFile: k + ".txt", atomically: true, encoding: .utf8) }
  }
  @discardableResult func dokun(_ a: XCUIApplication, _ adlar: [String], _ sure: Double = 6) -> Bool {
    let son = Date().addingTimeInterval(sure)
    repeat {
      for ad in adlar { for t in [a.buttons, a.cells, a.links, a.staticTexts, a.icons] {
        let e = t.matching(NSPredicate(format: "label == %@ OR label BEGINSWITH %@", ad, ad)).firstMatch
        if e.exists && e.isHittable { e.tap(); return true } } }
      usleep(300_000)
    } while Date() < son
    print("BULUNAMADI:", adlar); return false
  }
  func bekle(_ s: Double) { Thread.sleep(forTimeInterval: s) }
  func ac(_ yol: String) { XCUIDevice.shared.system.open(URL(string: adres + yol)!); bekle(1); _ = safari.wait(for: .runningForeground, timeout: 10) }

  func testAkis() throws {
    continueAfterFailure = true
    ac(""); dokun(ev, ["Aç", "Open"], 2); dokun(safari, ["Devam", "Continue", "Şimdi Değil"], 2); bekle(7)
    cek("safari-ilk-acilis", safari)
    dokun(safari, ["Şimdilik burada kalayım"], 4); bekle(1); cek("safari-karsilama")
    // Safari'de örnek kayıtlar, sonra kayıtlı kullanıcının anlatımı ve kopyalama
    ac("tools/iphone/tohum.html"); bekle(6); cek("safari-bugun")
    dokun(safari, ["Önce kayıtlarını kopyala"], 8); bekle(1); cek("safari-kopyalandi", safari)
    // Ana ekrana ekle
    if !dokun(safari, ["Paylaş", "Share"], 1) { dokun(safari, ["Daha Fazla", "Sayfa Menüsü", "More", "Menü"], 3); bekle(1); cek("safari-menu", safari); dokun(safari, ["Paylaş", "Share"], 3) }
    bekle(2); cek("paylas", safari)
    if !dokun(safari, ["Ana Ekrana Ekle", "Add to Home Screen"], 2) { dokun(safari, ["Daha Fazlasını Gör", "Daha Fazla", "View More"], 1); safari.swipeUp(); bekle(1); cek("paylas-alt", safari); dokun(safari, ["Ana Ekrana Ekle", "Add to Home Screen"], 4) }
    bekle(2); cek("ekle-onay", safari)
    dokun(safari, ["Ekle", "Add"], 4); bekle(3); cek("ana-ekran", ev)
    // Uygulama
    let simge = ev.icons["Kiloa"].firstMatch
    guard simge.waitForExistence(timeout: 8) else { XCTFail("simge yok"); return }
    simge.tap(); for i in 0..<3 { usleep(250_000); cek("acilis-\(i)") }
    bekle(4)
    let uyg = XCUIApplication(bundleIdentifier: "com.apple.webapp"); cek("uygulama", ev)
    print("ÖN UYGULAMA:", uyg.state.rawValue)
    let w = webUyg(); cek("uygulama-karsilama", w)
    dokun(w, ["Yedekten geri yükle"], 4); bekle(1.5); cek("uygulama-kayit-getir", w)
    dokun(w, ["Yapıştır"], 3); bekle(1); cek("uygulama-yapistir-izin", w); dokun(w, ["Yapıştır", "Paste"], 3); dokun(ev, ["Yapıştırmaya İzin Ver", "Yapıştır", "Allow Paste"], 1); bekle(5)
    cek("uygulama-bugun", w)
    for s in ["Öğünler", "İlerleme", "Ölçüm"] { dokun(w, [s], 3); bekle(2); cek("uygulama-" + s) }
    dokun(w, ["Bugün"], 3); bekle(1); dokun(w, ["Hızlı ekle"], 3); bekle(1.5); cek("uygulama-hizli-ekle", w)
  }
  func webUyg() -> XCUIApplication {
    for k in ["com.apple.webapp", "com.apple.WebAppViewService", "com.apple.webappd"] { let a = XCUIApplication(bundleIdentifier: k); if a.state == .runningForeground { return a } }
    return ev
  }
}
