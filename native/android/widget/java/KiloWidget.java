package io.github.denge.saglik;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Kilo eğilimi (4×2): son 14 günün eğilim çizgisi (tartı noktaları soluk), hedefe kalan ve bu haftaki değişim.
 * Gizlilik: kilo varsayılan olarak yazılmaz (ANA_PLAN §4.3); Ayarlar > Ana ekran widget'ları'ndan açılır ("goster").
 * Tartı yoksa: "Henüz tartı yok" ve "Tartı ekle" (uygulama tartı penceresiyle açılır).
 */
public class KiloWidget extends WidgetTaban {
    @Override
    RemoteViews gorunum(Context c, JSONObject oz, float w, float h) {
        if (!hazir(oz)) return bos(c, oz);
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.wg_kilo);
        JSONObject k = alt(oz, "kilo");
        JSONArray n = k.optJSONArray("noktalar");
        boolean var = n != null && n.length() > 0;
        rv.setViewVisibility(R.id.kilo_dolu, var ? View.VISIBLE : View.GONE);
        rv.setViewVisibility(R.id.kilo_bos, var ? View.GONE : View.VISIBLE);
        rv.setOnClickPendingIntent(KOK, ac(c, var ? "kilo" : "tarti", null));
        rv.setOnClickPendingIntent(R.id.kilo_tarti, ac(c, "tarti", null));
        if (!var) {
            rv.setTextViewText(R.id.kilo_bos_yazi, c.getString(k.optBoolean("eski", false) ? R.string.wg_kilo_eski : R.string.wg_kilo_yok));
            return rv;
        }
        final float[] x = new float[n.length()], e = new float[n.length()], t = new float[n.length()];
        for (int i = 0; i < n.length(); i++) {
            JSONObject p = n.optJSONObject(i);
            x[i] = (float) Math.max(0, Math.min(1, (p.optDouble("g", 0) + 13) / 13.0));
            e[i] = (float) p.optDouble("tr", p.optDouble("kg", 0));
            t[i] = p.has("kg") ? (float) p.optDouble("kg") : Float.NaN;
        }
        final float hedef = k.has("hedef") ? (float) k.optDouble("hedef") : Float.NaN;
        final float gw = Math.max(140f, (w > 0 ? w : 300f) - 128f), gh = Math.max(60f, (h > 0 ? h : 120f) - 54f);
        gorsel(c, rv, R.id.kilo_grafik, (gece) -> WidgetCizim.egilim(c, x, e, t, hedef, gece, Math.min(gw, 260f), Math.min(gh, 110f)));

        double kalan = k.optDouble("kalan", Double.NaN);
        String yon = k.optString("yon", "ver");
        if (Double.isNaN(kalan) || Math.abs(kalan) < 0.15) {
            rv.setTextViewText(R.id.kilo_kalan_bas, c.getString(R.string.wg_hedef));
            rv.setTextViewText(R.id.kilo_kalan, c.getString(R.string.wg_hedefte));
        } else {
            rv.setTextViewText(R.id.kilo_kalan_bas, c.getString(R.string.wg_hedefe_kalan));
            rv.setTextViewText(R.id.kilo_kalan, ondalik(Math.abs(kalan), 1) + " kg");
        }
        if (k.has("haftalik") && !k.isNull("haftalik")) {
            double hf = k.optDouble("haftalik");
            String isaret = hf < -0.05 ? "−" : hf > 0.05 ? "+" : "±";
            rv.setTextViewText(R.id.kilo_hafta, c.getString(R.string.wg_bu_hafta, isaret + ondalik(Math.abs(hf), 1)));
            boolean iyi = ("ver".equals(yon) && hf < -0.05) || ("al".equals(yon) && hf > 0.05) || ("koru".equals(yon) && Math.abs(hf) <= 0.25);
            yaziRengi(c, rv, R.id.kilo_hafta, iyi ? R.color.wg_iyi : R.color.wg_yazi_2);
        } else {
            rv.setTextViewText(R.id.kilo_hafta, c.getString(R.string.wg_hafta_yok));
            yaziRengi(c, rv, R.id.kilo_hafta, R.color.wg_yazi_2);
        }
        boolean goster = k.optBoolean("goster", false) && k.has("son");
        rv.setViewVisibility(R.id.kilo_simdi, goster ? View.VISIBLE : View.GONE);
        if (goster) rv.setTextViewText(R.id.kilo_simdi, c.getString(R.string.wg_simdi_kg, ondalik(k.optDouble("son"), 1)));
        return rv;
    }
}
