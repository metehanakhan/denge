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
    ac("tools/iphone/tohum.html"); dokun(safari, ["Önce kayıtlarını kopyala"], 60); bekle(2); cek("safari-kopyalandi")
    dokun(safari, ["MoreMenuButton"], 10); bekle(3); cek("menu")
    dokun(safari, ["ShareButton"], 25); bekle(6); cek("paylas", safari)
    let ekle = ["Ana Ekrana Ekle", "Add to Home Screen"]
    if !dokun(safari, ekle, 3) { dokun(safari, ["Daha Fazlasını Gör", "Daha Fazla", "Daha Fazlasını Görüntüle"], 3); bekle(2); cek("paylas-alt", safari); if !dokun(safari, ekle, 3) { safari.swipeUp(); bekle(2); cek("paylas-alt2", safari); dokun(safari, ekle, 5) } }
    bekle(5); cek("ekle-onay", safari)
    dokun(safari, ["Ekle", "Add"], 10); bekle(4); cek("ana-ekran", ev)
    let simge = ev.icons["Kiloa"].firstMatch
    guard simge.waitForExistence(timeout: 10) else { XCTFail("simge yok"); return }
    simge.tap(); for i in 0..<5 { cek("acilis-\(i)"); usleep(250_000) }
    bekle(14); cek("uygulama-karsilama", ev)
    // Ana ekrandaki uygulamanın içi öğe olarak okunamıyor: yere göre dokunulur
    nokta(0.5, 0.84); bekle(4); cek("uygulama-kayit-getir")
    nokta(0.5, yapistirY); bekle(3); cek("uygulama-yapistir-izin", ev)
    dokun(ev, ["Yapıştır", "Yapıştırmaya İzin Ver"], 3); nokta(0.5, yapistirY - 0.055); bekle(14); cek("uygulama-bugun")
    for (i, x) in [0.3, 0.7, 0.88].enumerated() { nokta(x, 0.86); bekle(4); cek("uygulama-sekme-\(i)") }
    nokta(0.5, 0.85); bekle(3); cek("uygulama-hizli-ekle")
  }
  let yapistirY = 0.79
  func ekle(_ ad: String) {
    dokun(safari, ["MoreMenuButton"], 10); bekle(3); dokun(safari, ["ShareButton"], 25); bekle(5)
    let e = ["Ana Ekrana Ekle", "Add to Home Screen"]
    if !dokun(safari, e, 2) { dokun(safari, ["Daha Fazlasını Gör", "Daha Fazla", "Daha Fazlasını Görüntüle"], 3); bekle(2); dokun(safari, e, 5) }
    bekle(4); dokun(safari, ["Ekle", "Add"], 10); bekle(4)
  }
  func testTakvim() throws {
    continueAfterFailure = true; on = "b"
    ac("tools/iphone/ac.html?x=ics"); bekle(20); ac("tools/iphone/ac.html?x=ics&k=2"); bekle(6); cek("olanaklar")
    for ad in ["Durağan", "Üretilen", "Bellek"] {
      dokun(safari, [ad], 5); bekle(6); cek("safari-ics-\(ad)", safari)
      if ad == "Üretilen" && dokun(safari, ["Tümünü Ekle", "Add All", "Ekle"], 3) { bekle(4); cek("safari-ics-eklendi", safari) }
      safari.terminate(); ac("tools/iphone/ac.html?x=ics&k=\(ad.count)"); bekle(5)
    }
    ekle("Deneme"); let simge = ev.icons["Deneme"].firstMatch
    guard simge.waitForExistence(timeout: 10) else { XCTFail("simge yok"); return }
    simge.tap(); bekle(9); cek("uygulama-olanaklar")
    nokta(0.5, 0.6); bekle(7); cek("uygulama-ics-uretilen", ev)
    ev.activate(); XCUIDevice.shared.press(.home); bekle(2); simge.tap(); bekle(4); cek("uygulama-geri-donus")
  }
}
