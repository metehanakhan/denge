package io.github.denge.saglik;

import java.util.TreeMap;

/**
 * Cihazın adım algılayıcısından (açılıştan beri toplam) saatlik adım çıkarır; Android sınıfı kullanmaz, bilgisayarda denenir
 * (tools/adim-deneme/AdimSayimDeneme.java). Anahtar: 1970'ten beri saat (UTC); yerel gün ayrımını js/telefonAdim.js yapar,
 * böylece gece yarısı, yaz saati ve saat dilimi değişimi kaydı bozmaz.
 */
public final class AdimSayim {
    public static final long SAAT = 3600000L;
    static final int EN_COK_SAAT = 10 * 24;
    /** Son okuma: an (ms), algılayıcı toplamı, telefonun kaçıncı açılışı (Settings.Global.BOOT_COUNT). an = 0: daha okuma yok */
    public long an, toplam, acilisNo;
    public final TreeMap<Long, Integer> saatler = new TreeMap<>();

    /** Yeni okuma. İlk okuma yalnız başlangıçtır (sayım o andan başlar). acilis: telefonun açıldığı an (ms). Eklenen adımı döndürür. */
    public int oku(long simdi, long yeniToplam, long acilis, long no) {
        // Yeniden açılmışsa toplam sıfırdan başlamıştır (açılış anına bakılmaz: saat elle değişince o da kayar)
        boolean yeniden = an > 0 && (no != acilisNo || yeniToplam < toplam);
        long bas = yeniden ? Math.max(an, Math.min(acilis, simdi)) : an;
        long fark = an == 0 ? 0 : yeniden ? yeniToplam : yeniToplam - toplam;
        if (an > simdi) fark = 0; // saat geri alınmış: bu aralık bilinmez, buradan sürer
        long enCok = Math.max(1, (simdi - bas) / 1000L) * 5; // saniyede 5 adımdan çoğu algılayıcı hatasıdır
        if (fark < 0 || fark > enCok) fark = 0;
        if (fark > 0) dagit(bas, simdi, fark);
        an = simdi; toplam = yeniToplam; acilisNo = no;
        while (saatler.size() > 0 && saatler.firstKey() < simdi / SAAT - EN_COK_SAAT) saatler.pollFirstEntry();
        return (int) fark;
    }

    // İki okuma arası saatlere süreye göre bölünür; toplam aynı kalır
    private void dagit(long bas, long son, long adim) {
        long kalan = adim;
        for (long s = bas / SAAT; s <= son / SAAT; s++) {
            long a = Math.max(bas, s * SAAT), b = Math.min(son, (s + 1) * SAAT);
            long pay = b >= son ? kalan : Math.round((double) adim * (b - a) / Math.max(1, son - bas));
            pay = Math.min(pay, kalan);
            if (pay > 0) saatler.merge(s, (int) pay, Integer::sum);
            kalan -= pay;
        }
    }

    public String yaz() {
        StringBuilder b = new StringBuilder().append(an).append(',').append(toplam).append(',').append(acilisNo);
        saatler.forEach((s, n) -> b.append(';').append(s).append(':').append(n));
        return b.toString();
    }

    public static AdimSayim coz(String m) {
        AdimSayim x = new AdimSayim();
        try {
            String[] p = m.split(";"), b = p[0].split(",");
            x.an = Long.parseLong(b[0]); x.toplam = Long.parseLong(b[1]); x.acilisNo = Long.parseLong(b[2]);
            for (int i = 1; i < p.length; i++) { String[] k = p[i].split(":"); x.saatler.put(Long.parseLong(k[0]), Integer.parseInt(k[1])); }
        } catch (RuntimeException e) {
            return new AdimSayim();
        }
        return x;
    }
}
