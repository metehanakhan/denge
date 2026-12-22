package io.github.denge.saglik;

import android.content.Context;
import android.util.SizeF;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Hedefe yol: "Doğru yolda mıyım?" Hedefe kalan, bu haftaki değişim, son 14 günün eğilimi ve yolun yüzdesi.
 * Gizlilik (Ayarlar > Ana ekran widget'ları, özetteki "gizlilik"): "sade" kg yazmaz, yalnız yüzde ve yön; "kalan" (varsayılan)
 * hedefe kalanı yazar; "acik" bugünkü kiloyu da. Kayıt modunda (hamilelik, emzirme) hedef ve yüzde yok, yalnız eğilim.
 * 7 gündür tartı yoksa "Tartı ekle" düğmesi çıkar.
 */
public class KiloWidget extends WidgetTaban {
    static final float GENIS = 220f, YUKSEK = 172f;
    static final int TARTI_GUN = 7;

    @Override
    SizeF[] boyutlar() {
        return new SizeF[] { new SizeF(100f, 100f), new SizeF(100f, 140f), new SizeF(GENIS, 100f), new SizeF(GENIS, YUKSEK), new SizeF(GENIS, 215f) };
    }

    @Override
    RemoteViews gorunum(Context c, JSONObject oz, float w, float h) {
        if (!hazir(oz)) return bos(c, oz);
        JSONObject k = alt(oz, "kilo");
        JSONArray n = k.optJSONArray("noktalar");
        if (n == null || n.length() == 0) {
            RemoteViews b = new RemoteViews(c.getPackageName(), R.layout.wg_kilo_bos);
            b.setTextViewText(R.id.wg_bos_yazi, c.getString(k.optBoolean("eski", false) ? R.string.wg_kilo_eski : R.string.wg_kilo_yok));
            b.setOnClickPendingIntent(KOK, ac(c, "tarti", null));
            b.setOnClickPendingIntent(R.id.wg_bos_dugme, ac(c, "tarti", null));
            return b;
        }
        boolean genis = w >= GENIS, yuksek = h >= YUKSEK;
        RemoteViews rv = new RemoteViews(c.getPackageName(), genis ? (yuksek ? R.layout.wg_kilo_buyuk : R.layout.wg_kilo) : R.layout.wg_kilo_kucuk);
        String gizlilik = k.optString("gizlilik", k.optBoolean("goster", false) ? "acik" : "kalan");
        boolean sade = "sade".equals(gizlilik);
        boolean yolVar = k.has("yol") && !k.isNull("yol");
        final float yol = (float) Math.max(0, Math.min(1, k.optDouble("yol", 0)));
        final int yuzde = Math.round(yol * 100);
        double kalan = k.optDouble("kalan", Double.NaN);
        boolean hedefte = k.optBoolean("hedefte", false);

        // Kahraman sayı ve başlığı
        String baslik, deger;
        if (hedefte) { baslik = c.getString(R.string.wg_yol); deger = c.getString(R.string.wg_hedefte); }
        else if (!sade && !Double.isNaN(kalan)) { baslik = c.getString(R.string.wg_hedefe_kalan); deger = c.getString(R.string.wg_kg, kg(Math.abs(kalan))); }
        else if (yolVar) { baslik = c.getString(R.string.wg_yol); deger = c.getString(R.string.wg_yuzde, yuzde); }
        else if (!sade && k.has("son")) { baslik = c.getString(R.string.wg_kilo_baslik); deger = c.getString(R.string.wg_kg, kg(k.optDouble("son"))); }
        else { baslik = c.getString(R.string.wg_kilo_baslik); deger = c.getString(R.string.wg_son_14); }
        if (genis && "acik".equals(gizlilik) && k.has("son") && !baslik.equals(c.getString(R.string.wg_kilo_baslik))) {
            baslik = baslik + ", " + c.getString(R.string.wg_simdi_kg, kg(k.optDouble("son"))).toLowerCase(TR);
        }
        final String sayi = deger;

        // Bu hafta: istenen yönde ise yeşil, değilse nötr (kırmızı yok)
        int sonGun = k.optInt("sonGun", 0);
        // Özet eski günden kaldıysa aradaki günleri de say
        if (!WidgetVeri.bugunMu(oz)) {
            try { sonGun += (int) java.time.temporal.ChronoUnit.DAYS.between(java.time.LocalDate.parse(oz.optString("tarih")), java.time.LocalDate.now()); } catch (RuntimeException e) { /* tarih yok */ }
        }
        boolean tartil = sonGun >= TARTI_GUN;
        String hafta;
        boolean iyi = false;
        if (k.has("haftalik") && !k.isNull("haftalik")) {
            double hf = k.optDouble("haftalik");
            String yon = k.optString("yon", "ver");
            boolean az = hf < -0.05, art = hf > 0.05;
            iyi = ("ver".equals(yon) && az) || ("al".equals(yon) && art) || ("koru".equals(yon) && Math.abs(hf) <= 0.25);
            hafta = sade ? c.getString(az ? R.string.wg_hafta_az : art ? R.string.wg_hafta_art : R.string.wg_hafta_ayni)
                : c.getString(R.string.wg_hafta_kg, (az ? "−" : art ? "+" : "") + kg(Math.abs(hf)));
        } else hafta = c.getString(R.string.wg_hafta_yok);
        rv.setTextViewText(R.id.kilo_hafta, hafta);
        yaziRengi(c, rv, R.id.kilo_hafta, iyi ? R.color.wg_iyi : R.color.wg_yazi_2);
        rv.setInt(R.id.kilo_hafta, "setBackgroundResource", iyi ? R.drawable.wg_cip_iyi : R.drawable.wg_cip);
        yaziBoyu(c, rv, R.id.kilo_hafta, 12f, genis && yuksek ? 1.2f : 1.05f);
        goster(rv, R.id.kilo_hafta, !tartil);
        goster(rv, R.id.kilo_tarti, tartil);
        rv.setOnClickPendingIntent(R.id.kilo_tarti, ac(c, "tarti", null));
        rv.setOnClickPendingIntent(KOK, ac(c, "kilo", null));
        rv.setContentDescription(KOK, baslik + " " + sayi + ". " + hafta);

        if (!genis) {
            final String etiket = hedefte ? "" : !sade && !Double.isNaN(kalan) ? c.getString(R.string.wg_kaldi_kucuk) : yolVar ? c.getString(R.string.wg_bitti_kucuk) : "";
            goster(rv, R.id.kilo_alt, h >= 140f);
            gorsel(c, rv, R.id.kilo_halka, (gece) -> WidgetCizim.yolHalka(c, hedefte ? 1f : yol, sayi, etiket, gece, 140f));
            return rv;
        }
        rv.setTextViewText(R.id.kilo_baslik, baslik);
        gorsel(c, rv, R.id.kilo_sayi, (gece) -> WidgetCizim.rakam(c, sayi, yuksek ? 38f : 32f, yuksek ? 1.2f : 1f, gece));
        goster(rv, R.id.kilo_cubuk, yolVar);
        if (yolVar) rv.setProgressBar(R.id.kilo_cubuk, 1000, binde(yol), false);

        final float[] x = new float[n.length()], e = new float[n.length()], t = new float[n.length()];
        for (int i = 0; i < n.length(); i++) {
            JSONObject p = n.optJSONObject(i);
            x[i] = (float) Math.max(0, Math.min(1, (p.optDouble("g", 0) + 13) / 13.0));
            e[i] = (float) p.optDouble("tr", p.optDouble("kg", 0));
            t[i] = p.has("kg") ? (float) p.optDouble("kg") : Float.NaN;
        }
        final float grafikBoy = h >= 215f ? 96f : yuksek ? 52f : 74f;
        final float hedef = k.has("hedef") && !sade ? (float) k.optDouble("hedef") : Float.NaN;
        gorsel(c, rv, R.id.kilo_grafik, (gece) -> WidgetCizim.egilim(c, x, e, t, hedef, gece, yuksek ? 320f : 190f, grafikBoy));
        if (yuksek) {
            rv.setTextViewText(R.id.kilo_yol, yolVar && !hedefte ? c.getString(R.string.wg_yuzde_tamam, yuzde) : c.getString(R.string.wg_son_14));
            rv.setTextViewText(R.id.kilo_son, sonGun <= 0 ? c.getString(R.string.wg_tarti_bugun) : sonGun == 1 ? c.getString(R.string.wg_tarti_dun) : c.getString(R.string.wg_tarti_once, sonGun));
        }
        return rv;
    }
}
