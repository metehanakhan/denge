import XCTest
// Gerçek iOS Safari ve ana ekran: Kiloa eklenir, simgesinden açılır, kayıt taşıma, takvim ve ekran yerleşimi görüntülenir.
// Görüntüler ve öğe dökümleri doğrudan bilgisayarın /tmp/cekim klasörüne yazılır.
final class Sina: XCTestCase {
  let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
  let ev = XCUIApplication(bundleIdentifier: "com.apple.springboard")
  let adres = "http://localhost:8080/"
  var n = 0, on = "a"
  func cek(_ ad: String, _ a: XCUIApplication? = nil) {
    n += 1; let k = String(format: "/tmp/cekim/%@%02d-%@", on, n, ad)
    try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: k + ".png"))
    if let a { try? a.debugDescription.write(toFile: k + ".txt", atomically: true, encoding: .utf8) }
  }
  // Yalnız düğme ve hücrelerde arar: sayfadaki anlatım yazıları iPhone'un düğmeleriyle karışmasın
  @discardableResult func dokun(_ a: XCUIApplication, _ adlar: [String], _ sure: Double = 6) -> Bool {
    let son = Date().addingTimeInterval(sure)
    let p = NSPredicate(format: "(elementType == 9 OR elementType == 75 OR elementType == 39) AND (label IN %@ OR identifier IN %@ OR label BEGINSWITH %@)", adlar, adlar, adlar[0])
    repeat {
      let e = a.descendants(matching: .any).matching(p).firstMatch
      if e.exists { if e.isHittable { e.tap() } else { e.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap() }; return true }
      usleep(300_000)
    } while Date() < son
    print("BULUNAMADI:", adlar); return false
  }
  func bekle(_ s: Double) { Thread.sleep(forTimeInterval: s) }
  func nokta(_ x: Double, _ y: Double) { ev.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap() }
  func ac(_ yol: String) { XCUIDevice.shared.system.open(URL(string: adres + yol)!); _ = safari.wait(for: .runningForeground, timeout: 10); bekle(3) }

  func testAkis() throws {
    continueAfterFailure = true
    ac("tools/iphone/tohum.html"); bekle(7); cek("safari-anlatim")
    dokun(safari, ["Önce kayıtlarını kopyala"], 5); bekle(1); cek("safari-kopyalandi")
    dokun(safari, ["MoreMenuButton"], 4); bekle(1.5); cek("menu", safari)
    dokun(safari, ["Share", "Paylaş", "ShareButton"], 4); bekle(2.5); cek("paylas", safari)
    let ekle = ["Ana Ekrana Ekle", "Add to Home Screen"]
    if !dokun(safari, ekle, 1) { dokun(safari, ["Daha Fazla", "View More", "More", "Daha Fazlasını Gör"], 1); bekle(1); safari.swipeUp(); bekle(1); cek("paylas-alt", safari); dokun(safari, ekle, 3) }
    bekle(2.5); cek("ekle-onay", safari)
    dokun(safari, ["Ekle", "Add"], 3); bekle(3); cek("ana-ekran", ev)
    let simge = ev.icons["Kiloa"].firstMatch
    guard simge.waitForExistence(timeout: 6) else { XCTFail("simge yok"); return }
    simge.tap(); for i in 0..<4 { cek("acilis-\(i)"); usleep(150_000) }
    bekle(4); cek("uygulama-karsilama", ev)
    dokun(ev, ["Yedekten geri yükle"], 2); bekle(2); cek("uygulama-kayit-getir", ev)
    dokun(ev, ["Yapıştır"], 2); bekle(1.5); cek("uygulama-yapistir-izin", ev)
    dokun(ev, ["Paste", "Yapıştır"], 2); bekle(6); cek("uygulama-bugun", ev)
    for (i, x) in [0.3, 0.7, 0.88].enumerated() { nokta(x, 0.925); bekle(2.5); cek("uygulama-sekme-\(i)") }
    nokta(0.12, 0.925); bekle(1.5); nokta(0.5, 0.92); bekle(1.5); cek("uygulama-hizli-ekle")
  }
  func testTakvim() throws {
    continueAfterFailure = true; on = "b"
    ac("tools/iphone/ac.html?x=bildirim"); cek("olanaklar")
    ac("tools/iphone/ac.html?x=saglik"); bekle(1); cek("saglik")
    ac("tools/iphone/ac.html?x=takvim"); bekle(1); cek("takvim")
    dokun(safari, ["Takvime ekle"], 4); bekle(3); cek("takvim-paylas", safari)
    if dokun(safari, ["Calendar", "Takvim", "Add to Calendar", "Takvime Ekle", "Takvim’e Ekle"], 3) { bekle(3); cek("takvim-ekle", safari); dokun(safari, ["Add All", "Tümünü Ekle"], 3); bekle(2); cek("takvim-sonra", safari) }
    ac("tools/iphone/ornek.ics"); bekle(2); cek("ics-baglanti", safari)
  }
}
