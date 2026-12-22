package io.github.denge.saglik;

/** Sıradaki adım kuralları, Android olmadan: javac Siradaki.java SiradakiDeneme.java && java io.github.denge.saglik.SiradakiDeneme */
public final class SiradakiDeneme {
    static int n = 0;
    static void esit(String ad, Siradaki.Is beklenen, Siradaki s) {
        n++;
        if (s.is != beklenen) throw new AssertionError(ad + ": beklenen " + beklenen + ", gelen " + s.is);
    }
    static Siradaki s(int saat, boolean yazildi, boolean ilk, int tarti, int eksik, boolean doldu) {
        return Siradaki.sec(saat, Siradaki.ogun(saat), yazildi, ilk, tarti, eksik, 8, doldu, false);
    }
    public static void main(String[] a) {
        esit("sabah tartı 9 gün", Siradaki.Is.TARTI, s(8, false, true, 9, 8, false));
        esit("kahvaltı yazıldıysa tartı istenmez", Siradaki.Is.IYI, s(8, true, false, 9, 8, false));
        esit("hiç tartı yok", Siradaki.Is.OGUN, s(8, false, true, -1, 8, false));
        esit("öğle", Siradaki.Is.OGUN, s(13, false, false, 1, 4, false));
        esit("öğle yazıldı, su geride", Siradaki.Is.SU, s(15, true, false, 1, 7, false));
        esit("öğle yazıldı, su iyi", Siradaki.Is.IYI, s(15, true, false, 1, 4, false));
        esit("ikindi ara öğün istenmez", Siradaki.Is.IYI, s(16, false, false, 1, 3, false));
        esit("hedef dolduysa akşam yemeği istenmez", Siradaki.Is.DOLDU, s(19, false, false, 1, 0, true));
        esit("gece", Siradaki.Is.GECE, s(23, false, false, 1, 5, false));
        esit("gece yarısı", Siradaki.Is.GECE, s(2, false, true, 9, 8, false));
        esit("oruçta yemek ve su önerilmez", Siradaki.Is.IYI, Siradaki.sec(13, "ara", false, true, 9, 8, 8, false, true));
        esit("sahur", Siradaki.Is.OGUN, Siradaki.sec(4, "kahvalti", false, true, 1, 8, 8, false, false));
        esit("iftar", Siradaki.Is.OGUN, Siradaki.sec(19, "aksam", false, false, 1, 8, 8, false, false));
        if (!"kahvalti".equals(Siradaki.ramazanOgunu(4, 18.5, 5.5)) || !"aksam".equals(Siradaki.ramazanOgunu(18, 18.5, 5.5)) || !"ara".equals(Siradaki.ramazanOgunu(12, 18.5, 5.5))) throw new AssertionError("ramazan");
        System.out.println(n + " kural denemesi geçti");
    }
}
