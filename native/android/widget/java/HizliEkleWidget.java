package io.github.denge.saglik;

import android.content.Context;
import android.util.SizeF;
import android.widget.RemoteViews;
import org.json.JSONObject;

/**
 * Öğünler: "Neyi yazdım, sırada ne var?" Dört öğünün durumu (yazılanda onay ve kcal). Saatin öğünü geniş ve renkli:
 * dokununca o öğünün yemek ekranı açılır. Büyük boyda üstte "Ne yedin?" araması ve barkod düğmesi.
 * Ramazan'da adlar Sahur ve İftar (özetten).
 */
public class HizliEkleWidget extends WidgetTaban {
    static final float BUYUK = 160f;
    static final int[] KUTU = { R.id.hizli_kahvalti, R.id.hizli_ogle, R.id.hizli_aksam, R.id.hizli_ara };
    static final int[] GENIS = { R.id.hizli_genis_kahvalti, R.id.hizli_genis_ogle, R.id.hizli_genis_aksam, R.id.hizli_genis_ara };
    static final int[] AD = { R.id.hizli_ad_kahvalti, R.id.hizli_ad_ogle, R.id.hizli_ad_aksam, R.id.hizli_ad_ara };
    static final int[] ALT = { R.id.hizli_alt_kahvalti, R.id.hizli_alt_ogle, R.id.hizli_alt_aksam, R.id.hizli_alt_ara };
    static final int[] DURUM = { R.id.hizli_durum_kahvalti, R.id.hizli_durum_ogle, R.id.hizli_durum_aksam, R.id.hizli_durum_ara };
    static final int[] ONAY = { R.id.hizli_onay_kahvalti, R.id.hizli_onay_ogle, R.id.hizli_onay_aksam, R.id.hizli_onay_ara };
    static final int[] GENIS_AD = { R.id.hizli_genis_ad_kahvalti, R.id.hizli_genis_ad_ogle, R.id.hizli_genis_ad_aksam, R.id.hizli_genis_ad_ara };
    static final int[] GENIS_ALT = { R.id.hizli_genis_alt_kahvalti, R.id.hizli_genis_alt_ogle, R.id.hizli_genis_alt_aksam, R.id.hizli_genis_alt_ara };
    static final int[] GENIS_IKON = { R.id.hizli_genis_ikon_kahvalti, R.id.hizli_genis_ikon_ogle, R.id.hizli_genis_ikon_aksam, R.id.hizli_genis_ikon_ara };
    static final int[] IKON = { R.id.hizli_ikon_kahvalti, R.id.hizli_ikon_ogle, R.id.hizli_ikon_aksam, R.id.hizli_ikon_ara };

    @Override
    SizeF[] boyutlar() {
        return new SizeF[] { new SizeF(150f, 40f), new SizeF(290f, 40f), new SizeF(290f, 76f), new SizeF(170f, BUYUK), new SizeF(290f, BUYUK) };
    }

    @Override
    RemoteViews gorunum(Context c, JSONObject oz, float w, float h) {
        boolean buyuk = h >= BUYUK, dar = w > 0 && w < 290f, alcak = h > 0 && h < 76f;
        RemoteViews rv = new RemoteViews(c.getPackageName(), buyuk ? R.layout.wg_hizli_buyuk : R.layout.wg_hizli);
        boolean bugun = WidgetVeri.bugunMu(oz);
        JSONObject kcal = alt(oz, "ogunler");
        String simdi = simdikiOgun(oz);
        for (int i = 0; i < OGUNLER.length; i++) {
            String o = OGUNLER[i], ad = ogunAdi(c, oz, o);
            double k = bugun ? kcal.optDouble(o, 0) : 0;
            boolean secili = o.equals(simdi), yazildi = k > 0;
            String sesli = yazildi ? c.getString(R.string.wg_yazildi, ad, sayi(k)) : c.getString(R.string.wg_ad_ekle, ad);
            rv.setTextViewText(AD[i], ad);
            rv.setTextViewText(ALT[i], yazildi ? sayi(k) : c.getString(R.string.wg_ekle));
            yaziRengi(c, rv, ALT[i], yazildi ? R.color.wg_yazi : R.color.wg_yazi_2);
            yaziBoyu(c, rv, AD[i], 12f, buyuk ? 1.25f : 1.05f);
            yaziBoyu(c, rv, ALT[i], 11f, dar ? 1f : 1.1f);
            goster(rv, ONAY[i], yazildi && !(dar && k >= 1000));
            // Alçak ya da dar kutuda tek satır: yazıldıysa kcal, yazılmadıysa öğünün adı; çok darda yalnız simge
            goster(rv, AD[i], !dar && !(alcak && yazildi));
            goster(rv, DURUM[i], buyuk ? !dar || yazildi : !dar && (!alcak || yazildi));
            goster(rv, IKON[i], !(alcak && !dar));
            rv.setOnClickPendingIntent(KUTU[i], ac(c, "ogun", o));
            rv.setContentDescription(KUTU[i], sesli);
            if (buyuk) {
                rv.setInt(KUTU[i], "setBackgroundResource", secili ? R.drawable.wg_kutu_secili : R.drawable.wg_kutu_yan);
                continue;
            }
            goster(rv, KUTU[i], !secili);
            goster(rv, GENIS[i], secili);
            rv.setTextViewText(GENIS_AD[i], ad);
            yaziBoyu(c, rv, GENIS_AD[i], dar ? 14f : 15f, dar ? 1f : 1.2f);
            yaziBoyu(c, rv, GENIS_ALT[i], 12f, dar ? 1f : 1.2f);
            rv.setTextViewText(GENIS_ALT[i], yazildi ? c.getString(R.string.wg_kcal, sayi(k)) : c.getString(dar ? R.string.wg_ekle : R.string.wg_yemek_ekle));
            goster(rv, GENIS_IKON[i], !dar);
            rv.setOnClickPendingIntent(GENIS[i], ac(c, "ogun", o));
            rv.setContentDescription(GENIS[i], sesli);
        }
        if (buyuk) {
            goster(rv, R.id.hizli_bul_ikon, !dar);
            yaziBoyu(c, rv, R.id.hizli_ara_yazi, 15f, dar ? 1f : 1.3f);
            rv.setOnClickPendingIntent(R.id.hizli_ara_kutu, ac(c, "ogun", simdi));
            rv.setOnClickPendingIntent(R.id.hizli_barkod, ac(c, "barkod", null));
            rv.setContentDescription(R.id.hizli_barkod, c.getString(R.string.wg_barkod));
        }
        return rv;
    }
}
