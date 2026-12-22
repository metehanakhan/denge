package io.github.denge.saglik;

/**
 * "Sıradaki adım" kuralları: saate ve günün kaydına göre yapılacak TEK iş. Telefonda, widget her yenilendiğinde (30 dk)
 * hesaplanır; uygulama açılmasa da saatle birlikte değişir. Android sınıfı kullanmaz (tools/widget-cihaz/SiradakiDeneme.java dener).
 * Sıra: sabah tartısı (7 gündür yoksa) → saatin öğünü yazılmadıysa → su geride kaldıysa → hedef dolduysa → gece → her şey yolunda.
 * Suçlama yok, kırmızı yok. Ramazan'da gündüz yemek ve su önerilmez.
 */
final class Siradaki {
    enum Is { TARTI, OGUN, SU, DOLDU, GECE, IYI }

    final Is is;
    final String ogun;

    private Siradaki(Is is, String ogun) {
        this.is = is;
        this.ogun = ogun;
    }

    /** js/store.js OGUNLER saatleri: 5–11 kahvaltı, 11–16 öğle, 17–23 akşam, gerisi ara öğün. */
    static String ogun(int saat) {
        if (saat >= 5 && saat < 11) return "kahvalti";
        if (saat >= 11 && saat < 16) return "ogle";
        if (saat >= 17 && saat < 23) return "aksam";
        return "ara";
    }

    /** js/mod.js ramazanOgunu ile aynı. */
    static String ramazanOgunu(double saat, double iftar, double sahur) {
        if (saat >= sahur - 3 && saat < sahur + 1) return "kahvalti";
        if (saat >= iftar - 1 && saat < iftar + 2) return "aksam";
        return "ara";
    }

    /**
     * @param yazildi    o saatin öğünü bugün yazıldı mı
     * @param sonTarti   son tartının üstünden geçen gün (−1: hiç tartı yok)
     * @param suEksik    hedefe kalan bardak; suHedef: günün bardağı
     * @param hedefDoldu kalori hedefi geçildi (öğrenme haftası ve kayıt modunda hep false)
     */
    static Siradaki sec(int saat, String ogun, boolean yazildi, boolean ilkKayit, int sonTarti, int suEksik, int suHedef, boolean hedefDoldu, boolean oructa) {
        if (oructa) return new Siradaki(Is.IYI, ogun);
        if (saat >= 23 || saat < 5) return new Siradaki("kahvalti".equals(ogun) && !yazildi ? Is.OGUN : Is.GECE, ogun);
        if (saat < 11 && sonTarti >= 7 && ilkKayit) return new Siradaki(Is.TARTI, ogun);
        if (!"ara".equals(ogun) && !yazildi && !hedefDoldu) return new Siradaki(Is.OGUN, ogun);
        // Su temposu: 8'den 22'ye eşit; bir bardaktan çok geride kalınca hatırlat
        double beklenen = suHedef * Math.max(0, Math.min(1, (saat - 8) / 14.0));
        if (suEksik > 0 && beklenen - (suHedef - suEksik) > 1.5) return new Siradaki(Is.SU, ogun);
        return new Siradaki(hedefDoldu ? Is.DOLDU : Is.IYI, ogun);
    }
}
