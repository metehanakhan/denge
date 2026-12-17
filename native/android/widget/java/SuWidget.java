package io.github.denge.saglik;

import android.content.Context;
import android.util.SizeF;
import android.widget.RemoteViews;
import org.json.JSONObject;

/**
 * Su (1×1 ve 2×1): dolan bardak ve sayaç. Bardağa (ya da "+"ya) dokununca uygulama açılmadan +1 bardak kuyruğa eklenir,
 * sayaç hemen artar; uygulama açılınca kuyruk veriye işlenir (çift sayım yok, bkz. WidgetVeri). Kurulum gerekmez.
 */
public class SuWidget extends WidgetTaban {
    static final float GENIS_ESIK = 100f;

    @Override
    SizeF[] boyutlar() {
        return new SizeF[] { new SizeF(40f, 40f), new SizeF(GENIS_ESIK, 40f) };
    }

    @Override
    RemoteViews gorunum(Context c, JSONObject oz, float w, float h) {
        boolean genis = w >= GENIS_ESIK;
        RemoteViews rv = new RemoteViews(c.getPackageName(), genis ? R.layout.wg_su_genis : R.layout.wg_su_kucuk);
        int ml = WidgetVeri.suMl(c, oz), hedef = WidgetVeri.suHedef(oz), bardak = WidgetVeri.bardak(oz);
        int dolu = ml / bardak, toplam = (int) Math.ceil(hedef / (double) bardak);
        final float oran = (float) ml / hedef;
        final float bw = genis ? 34f : 30f, bh = genis ? 42f : 36f;
        gorsel(c, rv, R.id.su_bardak, (gece) -> WidgetCizim.bardak(c, oran, gece, bw, bh));
        rv.setTextViewText(R.id.su_sayi, String.valueOf(dolu));
        rv.setTextViewText(R.id.su_toplam, "/" + toplam);
        String aciklama = c.getString(R.string.wg_su_aciklama, dolu, toplam);
        if (genis) {
            rv.setTextViewText(R.id.su_litre, ondalik(ml / 1000.0, 2) + " / " + ondalik(hedef / 1000.0, 1) + " L");
            rv.setTextViewText(R.id.su_durum, ml >= hedef ? c.getString(R.string.wg_su_tamam) : c.getString(R.string.wg_bardak_su));
            rv.setOnClickPendingIntent(R.id.su_bardak_alan, suEklePI(c));
            rv.setOnClickPendingIntent(R.id.su_arti, suEklePI(c));
            rv.setOnClickPendingIntent(R.id.su_yazi_alan, ac(c, "bugun", null));
            rv.setContentDescription(R.id.su_arti, c.getString(R.string.wg_su_ekle_aciklama));
            rv.setContentDescription(R.id.su_yazi_alan, aciklama);
        } else {
            rv.setOnClickPendingIntent(KOK, suEklePI(c));
            rv.setContentDescription(KOK, aciklama + ". " + c.getString(R.string.wg_su_ekle_aciklama));
        }
        return rv;
    }
}
