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
    let r = XCUIScreen.main.screenshot(); try? r.pngRepresentation.write(to: URL(fileURLWithPath: k + ".png"))
    if let a { try? a.debugDescription.write(toFile: k + ".txt", atomically: true, encoding: .utf8) }
  }
  // Yalnız düğme, hücre ve bağlantılarda arar: sayfadaki anlatım yazıları iPhone'un düğmeleriyle karışmasın
  @discardableResult func dokun(_ a: XCUIApplication, _ adlar: [String], _ sure: Double = 6) -> Bool {
    let son = Date().addingTimeInterval(sure), p = NSPredicate(format: "label IN %@ OR identifier IN %@ OR label BEGINSWITH %@", adlar, adlar, adlar[0])
    repeat {
      for t in [a.buttons, a.cells, a.links] { let e = t.matching(p).firstMatch
        if e.exists { if e.isHittable { e.tap() } else { e.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap() }; return true } }
      usleep(300_000)
    } while Date() < son
    print("BULUNAMADI:", adlar); return false
  }
  func bekle(_ s: Double) { Thread.sleep(forTimeInterval: s) }
  func nokta(_ x: Double, _ y: Double) { ev.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap() }
  func ac(_ yol: String) { XCUIDevice.shared.system.open(URL(string: adres + yol)!); _ = safari.wait(for: .runningForeground, timeout: 10); bekle(3) }

  func testAkis() throws { akis("koyu") }
  func testAkisAcik() throws { akis("acik") }
  func akis(_ tema: String) {
    continueAfterFailure = true
    ac("tools/iphone/tohum.html?tema=\(tema)"); _ = safari.buttons["Önce kayıtlarını kopyala"].firstMatch.waitForExistence(timeout: 150); bekle(8); dokun(safari, ["Önce kayıtlarını kopyala"], 20); bekle(2); cek("safari-kopyalandi")
    ekle(resim: true); cek("ana-ekran", ev)
    let simge = ev.icons["Kiloa"].firstMatch
    guard simge.waitForExistence(timeout: 10) else { XCTFail("simge yok"); return }
    simge.tap(); for i in 0..<3 { cek("acilis-\(i)"); usleep(250_000) }
    bekle(24); cek("uygulama-karsilama", ev)
    // Ana ekrandaki uygulamanın içi öğe olarak okunamıyor: yere göre dokunulur
    nokta(0.5, 0.905); bekle(9); cek("uygulama-kayit-getir")
    nokta(0.5, yapistirY); bekle(9); cek("uygulama-yapistir-izin")
    nokta(0.5, 0.60); bekle(16); cek("uygulama-bugun")
    for (i, x) in [0.3, 0.7, 0.88].enumerated() { nokta(x, 0.93); bekle(4); cek("uygulama-sekme-\(i)") }
    nokta(0.5, 0.92); bekle(3); cek("uygulama-hizli-ekle")
    nokta(0.5, 0.1); bekle(3); nokta(0.3, 0.93); bekle(12); cek("uygulama-ogunler-son")
  }
  let yapistirY = 0.838
  // Sanal telefon yavaş: her düğme, bir sonraki ekran gelene kadar yeniden denenir
  func ekle(resim: Bool = false) {
    let paylas = safari.buttons["ShareButton"].firstMatch, menu = safari.buttons["MoreMenuButton"].firstMatch
    for _ in 0..<4 { _ = menu.waitForExistence(timeout: 15); if !paylas.exists { menu.tap() }; if paylas.waitForExistence(timeout: 8) { break } }
    bekle(1); if resim { cek("menu") }; if paylas.exists { paylas.tap() }
    let e = NSPredicate(format: "label == 'Ana Ekrana Ekle' OR label == 'Add to Home Screen'")
    let hucre = safari.cells.matching(e).firstMatch, dugme = safari.buttons.matching(e).firstMatch
    bekle(6); if resim { cek("paylas") }
    for _ in 0..<4 where !hucre.exists && !dugme.exists { dokun(safari, ["Daha Fazla"], 8); bekle(3) }
    if resim { cek("paylas-acik", safari) }
    if hucre.exists { hucre.tap() } else if dugme.exists { dugme.tap() }
    let son = safari.buttons.matching(NSPredicate(format: "label == 'Ekle' OR label == 'Add'")).firstMatch
    _ = son.waitForExistence(timeout: 20)
    for _ in 0..<40 where !(son.exists && son.isEnabled) { bekle(1) } // sayfa bilgisi gelene kadar düğme soluktur
    bekle(1); if resim { cek("ekle-onay") }
    for _ in 0..<3 where son.exists { son.tap(); bekle(4) }
  }
  func simgeyeDokun(_ ad: String) -> Bool {
    let s = ev.icons[ad].firstMatch; guard s.waitForExistence(timeout: 10) else { print("simge yok:", ad); return false }
    if !s.isHittable { ev.swipeLeft(); bekle(2) }; s.tap(); return true
  }
  // Takvim: Safari'de ve ana ekrandaki uygulamada
  func testTakvim() throws {
    continueAfterFailure = true; on = "b"
    ac("tools/iphone/ac.html?x=ics"); _ = safari.links["Durağan"].waitForExistence(timeout: 150); bekle(25); ac("tools/iphone/ac.html?x=ics&k=2"); bekle(8)
    ekle() // Safari'de "Tümünü Ekle" 22 Aralık'ta görüldü; burada yalnız uygulamanın içi
    guard simgeyeDokun("Deneme") else { return }
    bekle(12); cek("uygulama-1"); XCUIDevice.shared.press(.home); bekle(2); _ = simgeyeDokun("Deneme"); bekle(6)
    nokta(0.5, 0.645); bekle(7); cek("uygulama-ics-uretilen", ev); nokta(0.87, 0.115); bekle(4); cek("uygulama-ics-hesap", ev)
    nokta(0.87, 0.115); bekle(4); cek("uygulama-ics-sonra", ev)
    let takvim = XCUIApplication(bundleIdentifier: "com.apple.mobilecal"); takvim.launch(); bekle(8); cek("takvim-uygulamasi", takvim)
  }
  // Simgede sayı: ana ekrandaki uygulamada izin bir kez sorulur, çıkınca simgede sayı durur (24 Aralık 2026)
  func testSimge() throws {
    continueAfterFailure = true; on = "d"
    ac("tools/iphone/ac.html?x=simge"); bekle(40); ac("tools/iphone/ac.html?x=simge&k=2"); bekle(10); cek("safari"); ekle()
    guard simgeyeDokun("Deneme") else { cek("simge-yok"); return }
    bekle(25); cek("uygulama-acik")
    let izin = ev.alerts.firstMatch
    for y in [0.812, 0.80, 0.83] where !izin.exists { nokta(0.83, y); _ = izin.waitForExistence(timeout: 6) }
    cek("izin-penceresi", ev); print("izin penceresi:", izin.exists)
    if izin.exists { let e = izin.buttons.matching(NSPredicate(format: "label IN %@", ["İzin Ver", "Allow"])).firstMatch; if e.exists { e.tap() } else { izin.buttons.element(boundBy: izin.buttons.count - 1).tap() } }
    bekle(5); cek("anahtar-acik")
    XCUIDevice.shared.press(.home); bekle(4); if !ev.icons["Deneme"].firstMatch.isHittable { ev.swipeLeft(); bekle(2) }; cek("simgede-sayi", ev)
    print("simge değeri:", ev.icons["Deneme"].firstMatch.value ?? "yok")
    _ = simgeyeDokun("Deneme"); bekle(8); cek("yeniden-acilis"); print("ikinci açılışta pencere:", ev.alerts.firstMatch.exists)
    nokta(0.83, 0.812); bekle(4); XCUIDevice.shared.press(.home); bekle(4); if !ev.icons["Deneme"].firstMatch.isHittable { ev.swipeLeft(); bekle(2) }; cek("sayi-kapali", ev)
    print("kapatınca simge değeri:", ev.icons["Deneme"].firstMatch.value ?? "yok")
  }
  // Alttaki boş şerit: tek kurulumda sırayla çözümler (ac.html ?x=boy), sonra arkaya atılıp dönülür
  func testBoy() throws {
    continueAfterFailure = true; on = "c"
    ac("tools/iphone/ac.html?x=boy"); bekle(30); ac("tools/iphone/ac.html?x=boy&k=2"); bekle(8); ekle()
    guard simgeyeDokun("Deneme") else { cek("simge-yok"); return }
    for i in 0..<9 { bekle(6); cek("boy-\(i)") }
    XCUIDevice.shared.press(.home); bekle(3); _ = simgeyeDokun("Deneme"); bekle(5); cek("boy-donus")
  }
}
