package io.github.denge.saglik;

import android.content.Context;
import android.widget.RemoteViews;
import java.time.LocalTime;
import org.json.JSONObject;

/**
 * Hızlı ekle (4×1): Kahvaltı, Öğle, Akşam, Ara öğün. Dokununca uygulama o öğünün yemek ekleme ekranında açılır.
 * Şimdiki öğün vurgulu (js/yemekSec.js ogunTahmin ile aynı saatler); yazılan öğünün altında kcal, yazılmamışta "Ekle".
 * Ramazan modunda adlar Sahur / İftar (özetten).
 */
public class HizliEkleWidget extends WidgetTaban {
    static final String[] OGUNLER = { "kahvalti", "ogle", "aksam", "ara" };
    static final int[] DUGME = { R.id.hizli_kahvalti, R.id.hizli_ogle, R.id.hizli_aksam, R.id.hizli_ara };
    static final int[] AD = { R.id.hizli_ad_kahvalti, R.id.hizli_ad_ogle, R.id.hizli_ad_aksam, R.id.hizli_ad_ara };
    static final int[] ALT = { R.id.hizli_alt_kahvalti, R.id.hizli_alt_ogle, R.id.hizli_alt_aksam, R.id.hizli_alt_ara };
    static final int[] IKON = { R.id.hizli_ikon_kahvalti, R.id.hizli_ikon_ogle, R.id.hizli_ikon_aksam, R.id.hizli_ikon_ara };
    static final int[] IKON_RES = { R.drawable.wg_ikon_kahvalti, R.drawable.wg_ikon_ogle, R.drawable.wg_ikon_aksam, R.drawable.wg_ikon_ara };
    static final int[] IKON_VURGU = { R.drawable.wg_ikon_kahvalti_vurgu, R.drawable.wg_ikon_ogle_vurgu, R.drawable.wg_ikon_aksam_vurgu, R.drawable.wg_ikon_ara_vurgu };
    static final int[] VARSAYILAN_AD = { R.string.wg_kahvalti, R.string.wg_ogle, R.string.wg_aksam, R.string.wg_ara };

    /** js/store.js OGUNLER saatleri (js/yemekSec.js ogunTahmin): 5–11 kahvaltı, 11–16 öğle, 17–23 akşam, gerisi ara öğün. */
    static String simdikiOgun(int saat) {
        if (saat >= 5 && saat < 11) return "kahvalti";
        if (saat >= 11 && saat < 16) return "ogle";
        if (saat >= 17 && saat < 23) return "aksam";
        return "ara";
    }

    @Override
    RemoteViews gorunum(Context c, JSONObject oz, float w, float h) {
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.wg_hizli);
        boolean bugun = WidgetVeri.bugunMu(oz);
        JSONObject kcal = alt(oz, "ogunler"), adlar = alt(oz, "ogunAd");
        String simdi = simdikiOgun(LocalTime.now().getHour());
        boolean dar = w > 0 && w < 230;
        for (int i = 0; i < OGUNLER.length; i++) {
            String o = OGUNLER[i];
            String ad = adlar.optString(o, "");
            rv.setTextViewText(AD[i], ad.isEmpty() ? c.getString(VARSAYILAN_AD[i]) : ad);
            double k = bugun ? kcal.optDouble(o, 0) : 0;
            rv.setTextViewText(ALT[i], k > 0 ? sayi(k) + (dar ? "" : " kcal") : c.getString(R.string.wg_ekle));
            boolean vurgu = o.equals(simdi);
            rv.setInt(DUGME[i], "setBackgroundResource", vurgu ? R.drawable.wg_dugme_vurgu : R.drawable.wg_dugme);
            yaziRengi(c, rv, AD[i], vurgu ? R.color.wg_vurgu_yazi : R.color.wg_dugme_yazi);
            yaziRengi(c, rv, ALT[i], vurgu ? R.color.wg_vurgu_yazi : R.color.wg_yazi_2);
            rv.setImageViewResource(IKON[i], vurgu ? IKON_VURGU[i] : IKON_RES[i]);
            rv.setOnClickPendingIntent(DUGME[i], ac(c, "ogun", o));
            rv.setContentDescription(DUGME[i], c.getString(R.string.wg_ogun_ekle_aciklama, ad.isEmpty() ? c.getString(VARSAYILAN_AD[i]) : ad));
        }
        return rv;
    }
}
