package io.github.denge.saglik;

/** AdimSayim kuralları (bilgisayarda): javac -d /tmp/k native/android/adim/AdimSayim.java tools/adim-deneme/AdimSayimDeneme.java && java -cp /tmp/k io.github.denge.saglik.AdimSayimDeneme */
public class AdimSayimDeneme {
    static void esit(String ad, long a, long b) { if (a != b) throw new AssertionError(ad + ": " + a + ", beklenen " + b); }
    static int top(AdimSayim s) { return s.saatler.values().stream().mapToInt(x -> x).sum(); }
    public static void main(String[] x) {
        final long S = AdimSayim.SAAT, G = 19000L * 24 * S, B = G - 50 * S; // B: telefonun açılışı
        AdimSayim s = new AdimSayim();
        esit("ilk okuma sayılmaz", s.oku(G + 9 * S, 54321, B, 1), 0); esit("önceki günler boş", top(s), 0);
        esit("yarım saatte 1000", s.oku(G + 9 * S + S / 2, 55321, B, 1), 1000); esit("saat 9", s.saatler.get(G / S + 9), 1000);
        s.oku(G + 11 * S, 56821, B, 1); esit("saatlere bölünür, toplam aynı", top(s), 2500);
        esit("9.30-11.00: üçte biri 9'da", s.saatler.get(G / S + 9), 1500); esit("10", s.saatler.get(G / S + 10), 1000);
        // Yeniden açılış: toplam sıfırlanır
        esit("yeniden açılış", s.oku(G + 13 * S, 300, G + 12 * S, 2), 300); esit("açılıştan önceye yazılmaz", s.saatler.getOrDefault(G / S + 11, 0), 0); esit("12", s.saatler.get(G / S + 12), 300);
        // Yeniden açılıp eskisinden çok adım: açılış sayısından anlaşılır
        esit("uzun açılış", s.oku(G + 20 * S, 4000, G + 14 * S, 3), 4000); esit("toplam", top(s), 6800);
        // Gece yarısı: iki güne bölünür
        AdimSayim g = new AdimSayim(); g.oku(G + 23 * S + S / 2, 100, B, 1); g.oku(G + 24 * S + S / 2, 1100, B, 1);
        esit("gece yarısı önce", g.saatler.get(G / S + 23), 500); esit("gece yarısı sonra", g.saatler.get(G / S + 24), 500);
        // Saat geri alındı, sonra sürer; algılayıcı hatası sayılmaz
        esit("saat geri", g.oku(G + 22 * S, 1200, B - 2 * S, 1), 0); esit("sürer", g.oku(G + 23 * S, 1500, B - 2 * S, 1), 300); esit("hata", g.oku(G + 23 * S + 60000, 90000, B - 2 * S, 1), 0);
        esit("saat ileri alınınca yeniden açılış sanılmaz", g.oku(G + 25 * S, 90400, B + 3 * S, 1), 400);
        // Kaydedip okuma, eskiyen saatler, bozuk kayıt
        AdimSayim k = AdimSayim.coz(s.yaz()); esit("kayıt", top(k), 6800); esit("an", k.an, s.an);
        k.oku(G + 20 * S + 15 * 24 * S, 4100, G + 14 * S, 3); esit("10 günden eskisi silinir", k.saatler.firstKey() >= (k.an / S - 240) ? 1 : 0, 1);
        esit("bozuk", AdimSayim.coz("abc;1").an, 0); esit("boş", AdimSayim.coz("").an, 0);
        System.out.println("AdimSayim tamam");
    }
}
