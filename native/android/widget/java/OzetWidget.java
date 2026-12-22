package io.github.denge.saglik;

import android.content.Context;
import android.util.SizeF;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Bugün: "Daha ne kadar yiyebilirim?" Gösterge ve kalan kcal; yanında protein, su, adım. Büyük boyda saatin öğününü ve
 * suyu ekleyen iki düğme, en büyükte son 7 gün. İlk hafta (öğrenme) ve kayıt modunda "kcal yedin" dili; aşımda sarı (kırmızı yok).
 * Dokunuş: Bugün ekranı; düğmeler: o öğünün yemek ekranı, uygulamayı açmadan +1 bardak.
 */
public class OzetWidget extends WidgetTaban {
    static final float GENIS = 220f, YUKSEK = 172f, DEV = 310f;

    @Override
    SizeF[] boyutlar() {
        return new SizeF[] { new SizeF(100f, 100f), new SizeF(100f, YUKSEK), new SizeF(GENIS, 100f), new SizeF(GENIS, YUKSEK), new SizeF(GENIS, DEV) };
    }

    @Override
    RemoteViews gorunum(Context c, JSONObject oz, float w, float h) {
        if (!hazir(oz)) return bos(c, oz);
        boolean genis = w >= GENIS, yuksek = h >= YUKSEK, dev = genis && h >= DEV;
        boolean bugun = WidgetVeri.bugunMu(oz);
        RemoteViews rv = new RemoteViews(c.getPackageName(), dev ? R.layout.wg_ozet_dev
            : genis ? (yuksek ? R.layout.wg_ozet_buyuk : R.layout.wg_ozet_genis) : yuksek ? R.layout.wg_ozet_dik : R.layout.wg_ozet_kucuk);

        JSONObject kc = alt(oz, "kcal");
        final boolean ogrenme = oz.optBoolean("ogrenme", false);
        double hedef = bugun ? kc.optDouble("hedef", 0) : kc.optDouble("hedefTaban", kc.optDouble("hedef", 0));
        double yenen = bugun ? kc.optDouble("yenen", 0) : 0;
        double kalan = hedef - yenen;
        final float oran = hedef > 0 ? (float) (yenen / hedef) : 0f;
        final boolean asim = !ogrenme && yenen > hedef * 1.05;
        final String buyuk = sayi(ogrenme ? yenen : Math.abs(kalan));
        final String etiket = c.getString(ogrenme ? R.string.wg_kcal_yedin : kalan >= 0 ? R.string.wg_kcal_kaldi : R.string.wg_kcal_fazla);
        final String altYazi = ogrenme ? "" : c.getString(R.string.wg_yedin_hedef, sayi(yenen), sayi(hedef));
        final float boy = dev ? 150f : genis ? 140f : 148f;
        gorsel(c, rv, R.id.ozet_gosterge, (gece) -> WidgetCizim.gosterge(c, oran, asim, ogrenme, buyuk, etiket, altYazi, gece, boy));

        String ogun = simdikiOgun(oz);
        StringBuilder sesli = new StringBuilder(buyuk + " " + etiket);
        if (genis) {
            JSONObject pr = alt(oz, "protein"), ad = alt(oz, "adim");
            double pg = bugun ? pr.optDouble("g", 0) : 0, ph = pr.optDouble("hedef", 0);
            int suMl = WidgetVeri.suMl(c, oz), suH = WidgetVeri.suHedef(oz), bardak = WidgetVeri.bardak(oz);
            double adim = bugun ? ad.optDouble("sayi", 0) : 0, adimH = ad.optDouble("hedef", 0);
            boolean adimVar = ad.optBoolean("var", false) || adim > 0;
            String p = c.getString(R.string.wg_gram, sayi(pg), sayi(ph));
            String s = c.getString(R.string.wg_bolu, String.valueOf(suMl / bardak), String.valueOf(SuWidget.toplam(suH, bardak)));
            rv.setTextViewText(R.id.deger_protein, p);
            rv.setTextViewText(R.id.deger_su, s);
            float satir = yuksek ? 1.1f : 1.05f; // ad ve değer aynı satırda: ikisi de sığsın
            for (int id : new int[] { R.id.ad_protein, R.id.ad_su, R.id.ad_adim }) yaziBoyu(c, rv, id, 12f, satir);
            for (int id : new int[] { R.id.deger_protein, R.id.deger_su, R.id.deger_adim }) yaziBoyu(c, rv, id, 13f, satir);
            rv.setProgressBar(R.id.cubuk_protein, 1000, ph > 0 ? binde(pg / ph) : 0, false);
            rv.setProgressBar(R.id.cubuk_su, 1000, binde((double) suMl / suH), false);
            goster(rv, R.id.satir_adim, adimVar);
            sesli.append(". ").append(c.getString(R.string.wg_protein)).append(' ').append(p).append(". ").append(c.getString(R.string.wg_su)).append(' ').append(s);
            if (adimVar) {
                rv.setTextViewText(R.id.deger_adim, c.getString(R.string.wg_bolu, sayi(adim), sayi(adimH)));
                rv.setProgressBar(R.id.cubuk_adim, 1000, adimH > 0 ? binde(adim / adimH) : 0, false);
            }
        }
        if (yuksek) {
            rv.setTextViewText(R.id.ozet_ogun_yazi, ogunEkleYazisi(c, oz, ogun, genis));
            yaziBoyu(c, rv, R.id.ozet_ogun_yazi, genis ? 14f : 13f, genis ? 1.25f : 1.1f);
            rv.setOnClickPendingIntent(R.id.ozet_ogun, ac(c, "ogun", ogun));
            if (genis) {
                rv.setOnClickPendingIntent(R.id.ozet_su, suPI(c, true));
                rv.setContentDescription(R.id.ozet_su, c.getString(R.string.wg_su_ekle_aciklama));
            }
        }
        if (dev) hafta(c, rv, oz, bugun, ogrenme);
        rv.setOnClickPendingIntent(KOK, ac(c, "bugun", null));
        rv.setContentDescription(KOK, sesli.toString());
        return rv;
    }

    /** Son 7 gün: günlük kcal çubukları, hedef çizgisi. Özet eskiyse günler kaydırılmaz, olduğu gibi tarihiyle çizilir. */
    private static void hafta(Context c, RemoteViews rv, JSONObject oz, boolean bugun, boolean ogrenme) {
        JSONArray a = oz.optJSONArray("hafta");
        int n = a == null ? 0 : a.length();
        final float[] k = new float[n], hd = new float[n];
        final String[] gun = new String[n];
        double top = 0;
        int dolu = 0;
        for (int i = 0; i < n; i++) {
            JSONObject o = a.optJSONObject(i);
            k[i] = (float) o.optDouble("k", 0);
            hd[i] = ogrenme ? 0f : (float) o.optDouble("h", 0);
            gun[i] = o.optString("g", "");
            boolean son = i == n - 1;
            if (k[i] > 0 && !(son && bugun)) { top += k[i]; dolu++; } // bugün bitmedi, ortalamaya girmez
        }
        rv.setTextViewText(R.id.hafta_ort, dolu > 0 ? c.getString(R.string.wg_ort, sayi(top / dolu)) : "");
        gorsel(c, rv, R.id.ozet_hafta, (gece) -> WidgetCizim.hafta(c, k, hd, gun, bugun, gece, 330f, 84f));
    }
}
