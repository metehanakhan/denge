package io.github.denge.saglik;

import android.content.Context;
import android.util.SizeF;
import android.widget.RemoteViews;
import org.json.JSONObject;

/**
 * Su: "Kaç bardak içtim, kaç kaldı?" Kutunun kendisi suyla dolar. Küçükte her yeri +1 bardak; genişte ve büyükte
 * "+" ve son bardağı geri alan "−". Uygulama açılmadan kuyruğa yazılır, sayaç hemen değişir (çift sayım yok, bkz. WidgetVeri).
 * Kurulum gerekmez.
 */
public class SuWidget extends WidgetTaban {
    static final float GENIS = 130f, BUYUK = 130f, HAP = 230f;

    static int toplam(int hedefMl, int bardak) {
        return (int) Math.ceil(hedefMl / (double) bardak);
    }

    @Override
    SizeF[] boyutlar() {
        return new SizeF[] { new SizeF(40f, 40f), new SizeF(40f, 80f), new SizeF(GENIS, 40f), new SizeF(HAP, 40f), new SizeF(HAP, 84f), new SizeF(GENIS, BUYUK) };
    }

    @Override
    RemoteViews gorunum(Context c, JSONObject oz, float w, float h) {
        boolean genis = w >= GENIS, buyuk = genis && h >= BUYUK;
        RemoteViews rv = new RemoteViews(c.getPackageName(), buyuk ? R.layout.wg_su_buyuk : genis ? R.layout.wg_su_genis : R.layout.wg_su_kucuk);
        int ml = WidgetVeri.suMl(c, oz), hedef = WidgetVeri.suHedef(oz), bardak = WidgetVeri.bardak(oz);
        final int dolu = ml / bardak, toplam = toplam(hedef, bardak);
        int kalan = Math.max(0, (int) Math.ceil((hedef - ml) / (double) bardak));
        final float oran = (float) ml / hedef;
        final float sayiBoy = buyuk ? 58f : genis ? 34f : h >= 80f ? 34f : 24f;
        gorsel(c, rv, R.id.su_sayi, (gece) -> WidgetCizim.rakam(c, String.valueOf(dolu), sayiBoy, buyuk ? 1.2f : 1.1f, gece));
        rv.setTextViewText(R.id.su_toplam, c.getString(buyuk || w >= HAP ? R.string.wg_su_toplam : R.string.wg_su_toplam_kisa, toplam));
        String aciklama = c.getString(R.string.wg_su_aciklama, dolu, toplam);
        if (buyuk || !genis) {
            boolean eski = android.os.Build.VERSION.SDK_INT < 31 && w > 0 && h > 0;
            final float zw = eski ? w : buyuk ? 172f : 84f, zh = eski ? h : buyuk ? 200f : 96f, kose = eski ? 24f : 0f;
            gorsel(c, rv, R.id.su_zemin, (gece) -> WidgetCizim.suZemin(c, oran, gece, zw, zh, kose));
        }
        if (!genis) {
            goster(rv, R.id.su_arti_ikon, h >= 80f);
            rv.setOnClickPendingIntent(KOK, suPI(c, true));
            rv.setContentDescription(KOK, aciklama + ". " + c.getString(R.string.wg_su_ekle_aciklama));
            return rv;
        }
        rv.setTextViewText(R.id.su_kalan, kalan == 0 ? c.getString(R.string.wg_su_tamam) : c.getString(buyuk || w >= HAP ? R.string.wg_su_kaldi : R.string.wg_su_kaldi_kisa, kalan));
        if (!buyuk) {
            boolean hap = w >= HAP;
            goster(rv, R.id.su_haplar, hap && h >= 84f);
            goster(rv, R.id.su_eksi, hap && ml > 0);
            if (hap) gorsel(c, rv, R.id.su_haplar, (gece) -> WidgetCizim.haplar(c, dolu, toplam, gece, 210f, 14f));
        }
        rv.setOnClickPendingIntent(R.id.su_arti, suPI(c, true));
        rv.setOnClickPendingIntent(R.id.su_eksi, suPI(c, false));
        rv.setOnClickPendingIntent(R.id.su_yazi_alan, ac(c, "bugun", null));
        rv.setContentDescription(R.id.su_arti, c.getString(R.string.wg_su_ekle_aciklama));
        rv.setContentDescription(R.id.su_eksi, c.getString(R.string.wg_su_azalt_aciklama));
        rv.setContentDescription(R.id.su_yazi_alan, aciklama);
        return rv;
    }
}
