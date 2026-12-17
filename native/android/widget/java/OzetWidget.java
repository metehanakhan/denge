package io.github.denge.saglik;

import android.content.Context;
import android.util.SizeF;
import android.widget.RemoteViews;
import org.json.JSONObject;

/**
 * Günün özeti (2×2 dar, 4×2 geniş): kalori yayı ve kalan kcal; protein, su, adım halkaları.
 * İlk hafta (öğrenme) ve kayıt modunda "kcal yedin" dili; aşımda yay sarı (kırmızı yok, suçlama yok).
 */
public class OzetWidget extends WidgetTaban {
    static final float GENIS_ESIK = 220f;

    @Override
    SizeF[] boyutlar() {
        return new SizeF[] { new SizeF(110f, 110f), new SizeF(GENIS_ESIK, 100f) };
    }

    @Override
    RemoteViews gorunum(Context c, JSONObject oz, float w, float h) {
        if (!hazir(oz)) return bos(c, oz);
        boolean genis = w >= GENIS_ESIK;
        boolean bugun = WidgetVeri.bugunMu(oz);
        RemoteViews rv = new RemoteViews(c.getPackageName(), genis ? R.layout.wg_ozet_genis : R.layout.wg_ozet_kucuk);

        JSONObject kc = alt(oz, "kcal");
        boolean ogrenme = oz.optBoolean("ogrenme", false);
        double hedef = bugun ? kc.optDouble("hedef", 0) : kc.optDouble("hedefTaban", kc.optDouble("hedef", 0));
        double yenen = bugun ? kc.optDouble("yenen", 0) : 0;
        double kalan = hedef - yenen;
        final float oran = hedef > 0 ? (float) (yenen / hedef) : 0f;
        final boolean asim = !ogrenme && yenen > hedef * 1.05;
        rv.setTextViewText(R.id.ozet_sayi, sayi(ogrenme ? yenen : Math.abs(kalan)));
        rv.setTextViewText(R.id.ozet_etiket, c.getString(ogrenme ? R.string.wg_kcal_yedin : kalan >= 0 ? R.string.wg_kcal_kaldi : R.string.wg_kcal_fazla));
        final float yayBoy = genis ? 104f : 96f;
        gorsel(c, rv, R.id.ozet_yay, (gece) -> WidgetCizim.yay(c, oran, asim, gece, yayBoy));

        JSONObject pr = alt(oz, "protein");
        double pg = bugun ? pr.optDouble("g", 0) : 0, ph = pr.optDouble("hedef", 0);
        int suMl = WidgetVeri.suMl(c, oz), suH = WidgetVeri.suHedef(oz), bardak = WidgetVeri.bardak(oz);
        JSONObject ad = alt(oz, "adim");
        boolean adimVar = ad.optBoolean("var", false);
        double adim = bugun ? ad.optDouble("sayi", 0) : 0, adimH = ad.optDouble("hedef", 0);

        final float halkaBoy = genis ? 30f : 34f, kalin = genis ? 4f : 4.2f;
        final float pO = ph > 0 ? (float) (pg / ph) : 0f, sO = (float) suMl / suH, aO = adimH > 0 ? (float) (adim / adimH) : 0f;
        gorsel(c, rv, R.id.halka_protein, (gece) -> WidgetCizim.halka(c, pO, WidgetCizim.PROTEIN, gece, halkaBoy, kalin));
        gorsel(c, rv, R.id.halka_su, (gece) -> WidgetCizim.halka(c, sO, WidgetCizim.SU, gece, halkaBoy, kalin));
        gorsel(c, rv, R.id.halka_adim, (gece) -> WidgetCizim.halka(c, aO, WidgetCizim.ADIM, gece, halkaBoy, kalin));

        int dolu = suMl / bardak, toplam = (int) Math.ceil(suH / (double) bardak);
        if (genis) {
            rv.setTextViewText(R.id.deger_protein, sayi(pg) + " / " + sayi(ph) + " g");
            rv.setTextViewText(R.id.deger_su, dolu + " / " + toplam + " " + c.getString(R.string.wg_bardak));
            rv.setTextViewText(R.id.deger_adim, adimVar || adim > 0 ? sayi(adim) + " / " + sayi(adimH) : c.getString(R.string.wg_adim_yok));
            int ogun = bugun ? oz.optInt("ogunSay", 0) : 0;
            rv.setTextViewText(R.id.ozet_alt, ogrenme
                ? (ogun > 0 ? c.getString(R.string.wg_ogun_sayisi, ogun) : c.getString(R.string.wg_henuz_ogun_yok))
                : c.getString(R.string.wg_hedef_kcal, sayi(hedef)));
        } else {
            rv.setTextViewText(R.id.deger_protein, sayi(pg) + " g");
            rv.setTextViewText(R.id.deger_su, dolu + "/" + toplam);
            rv.setTextViewText(R.id.deger_adim, adimVar || adim > 0 ? kisaAdim(adim) : "—");
        }
        rv.setOnClickPendingIntent(KOK, ac(c, "bugun", null));
        return rv;
    }

    /** 6240 → "6,2 bin" yerine dar alanda "6.240" (en çok 5 karakter) */
    static String kisaAdim(double a) {
        return a >= 100000 ? ondalik(a / 1000, 0) + " b" : sayi(a);
    }
}
