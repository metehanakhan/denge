package io.github.denge.saglik;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import java.time.LocalTime;
import org.json.JSONObject;

/**
 * Mebran (2×2): asistan küresi, günün tek cümlelik koç notu (js/views/bugun.js mebranOnerisi ile aynı kurallar,
 * web tarafı hesaplar) ve "Mebran'a sor". Nota dokununca hazır soru sorulur; düğme sohbeti boş açar.
 * Gün döndüyse ve uygulama henüz açılmadıysa saate göre yeni günün cümlesi.
 */
public class MebranWidget extends WidgetTaban {
    @Override
    RemoteViews gorunum(Context c, JSONObject oz, float w, float h) {
        if (!hazir(oz)) return bos(c, oz);
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.wg_mebran);
        String ad = oz.optString("asistan", "Mebran");
        String yonelme = oz.optString("asistanYonelme", ad + "'a");
        String cumle, soru;
        if (WidgetVeri.bugunMu(oz) && !alt(oz, "koc").optString("cumle").isEmpty()) {
            cumle = alt(oz, "koc").optString("cumle");
            soru = alt(oz, "koc").optString("soru", "Bugün ne yapayım?");
        } else {
            int saat = LocalTime.now().getHour();
            boolean sabah = saat >= 5 && saat < 11;
            cumle = c.getString(sabah ? R.string.wg_koc_sabah : R.string.wg_koc_yeni_gun);
            soru = sabah ? "Kahvaltıya ne yesem?" : "Bugün ne yapayım?";
        }
        rv.setTextViewText(R.id.mebran_ad, ad);
        rv.setTextViewText(R.id.mebran_cumle, cumle);
        rv.setTextViewText(R.id.mebran_soru, "“" + soru + "”");
        rv.setViewVisibility(R.id.mebran_soru, h <= 0 || h >= 130 ? View.VISIBLE : View.GONE);
        rv.setTextViewText(R.id.mebran_sor_yazi, c.getString(R.string.wg_sor, yonelme));
        gorsel(c, rv, R.id.mebran_kure, (gece) -> WidgetCizim.kure(c, 30f));
        rv.setOnClickPendingIntent(KOK, ac(c, "mebran", soru));
        rv.setOnClickPendingIntent(R.id.mebran_sor, ac(c, "mebran", ""));
        rv.setContentDescription(R.id.mebran_sor, c.getString(R.string.wg_sor, yonelme));
        return rv;
    }
}
