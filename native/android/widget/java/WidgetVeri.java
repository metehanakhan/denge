package io.github.denge.saglik;

import android.content.Context;
import android.content.SharedPreferences;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Kiloa widget verisi (120/widget). Tek SharedPreferences dosyası, yalnız cihazda:
 *  - "ozet": web tarafının (js/widgetKopru.js) yazdığı günün özeti (JSON)
 *  - "suKuyruk": su widget'ına dokunuşlar; uygulama açılınca web tarafı veriye işler ve siler
 * Su sayacı = özetteki su (bugünse) + kuyruktaki bugünkü kayıtlar (özetin işlenmiş saydığı kimlikler hariç; çift sayım yok).
 */
public final class WidgetVeri {
    static final String DOSYA = "kiloa_widget";
    static final String OZET = "ozet";
    static final String KUYRUK = "suKuyruk";
    static final String SON_DOKUNUS = "suSonDokunus";
    /** Arka arkaya gelen çift dokunuşu (titreşen parmak) tek sayar. */
    static final long SEKME_MS = 400;
    private static final Object KILIT = new Object();

    private WidgetVeri() {}

    static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(DOSYA, Context.MODE_PRIVATE);
    }

    static String bugun() {
        return LocalDate.now().toString();
    }

    static JSONObject ozet(Context c) {
        String s = prefs(c).getString(OZET, null);
        if (s == null) return null;
        try { return new JSONObject(s); } catch (JSONException e) { return null; }
    }

    static void ozetYaz(Context c, String json) {
        synchronized (KILIT) { prefs(c).edit().putString(OZET, json).commit(); }
    }

    static JSONArray kuyruk(Context c) {
        String s = prefs(c).getString(KUYRUK, "[]");
        try { return new JSONArray(s); } catch (JSONException e) { return new JSONArray(); }
    }

    /** Bir bardak su kuyruğa eklenir. Döner: eklendi mi (çok hızlı ikinci dokunuş yok sayılır). */
    static boolean suEkle(Context c) {
        return suYaz(c, 1);
    }

    /** Son bardak geri alınır: kuyruğa eksi kayıt yazılır (web tarafı aynı kimlik kuralıyla işler). Su sıfırsa bir şey olmaz. */
    static boolean suAzalt(Context c) {
        return suMl(c, ozet(c)) > 0 && suYaz(c, -1);
    }

    private static boolean suYaz(Context c, int yon) {
        synchronized (KILIT) {
            SharedPreferences p = prefs(c);
            long simdi = System.currentTimeMillis();
            if (simdi - p.getLong(SON_DOKUNUS, 0) < SEKME_MS) return false;
            JSONObject oz = ozet(c);
            int ml = 250;
            if (oz != null) ml = Math.max(50, oz.optJSONObject("su") != null ? oz.optJSONObject("su").optInt("bardak", 250) : 250);
            if (yon < 0) ml = -Math.min(ml, suMl(c, oz));
            if (ml == 0) return false;
            JSONArray k = kuyruk(c);
            try {
                JSONObject o = new JSONObject();
                o.put("id", "w" + simdi + "-" + (int) (Math.random() * 1000));
                o.put("t", simdi);
                o.put("tarih", bugun());
                o.put("ml", ml);
                k.put(o);
            } catch (JSONException e) { return false; }
            p.edit().putString(KUYRUK, k.toString()).putLong(SON_DOKUNUS, simdi).commit();
            return true;
        }
    }

    /** Web tarafı işlediği kayıtları siler. */
    static void kuyrukSil(Context c, Set<String> idler) {
        synchronized (KILIT) {
            JSONArray k = kuyruk(c), yeni = new JSONArray();
            for (int i = 0; i < k.length(); i++) {
                JSONObject o = k.optJSONObject(i);
                if (o != null && !idler.contains(o.optString("id"))) yeni.put(o);
            }
            prefs(c).edit().putString(KUYRUK, yeni.toString()).commit();
        }
    }

    static Set<String> islenen(JSONObject oz) {
        Set<String> s = new HashSet<>();
        JSONArray a = oz == null ? null : oz.optJSONArray("islenen");
        if (a != null) for (int i = 0; i < a.length(); i++) s.add(a.optString(i));
        return s;
    }

    /** Özet bugüne mi ait (gün dönünce widget "yeni gün" hâline geçer). */
    static boolean bugunMu(JSONObject oz) {
        return oz != null && bugun().equals(oz.optString("tarih"));
    }

    /** Bugünkü su (ml): özetteki + kuyrukta bekleyen (işlenmemiş) bugünkü kayıtlar. */
    static int suMl(Context c, JSONObject oz) {
        int ml = 0;
        if (bugunMu(oz) && oz.optJSONObject("su") != null) ml = oz.optJSONObject("su").optInt("ml", 0);
        Set<String> isl = islenen(oz);
        JSONArray k = kuyruk(c);
        String bg = bugun();
        for (int i = 0; i < k.length(); i++) {
            JSONObject o = k.optJSONObject(i);
            if (o == null || isl.contains(o.optString("id")) || !bg.equals(o.optString("tarih"))) continue;
            ml = Math.max(0, ml + o.optInt("ml", 0));
        }
        return ml;
    }

    static int suHedef(JSONObject oz) {
        JSONObject su = oz == null ? null : oz.optJSONObject("su");
        return su == null ? 2000 : Math.max(250, su.optInt("hedef", 2000));
    }

    static int bardak(JSONObject oz) {
        JSONObject su = oz == null ? null : oz.optJSONObject("su");
        return su == null ? 250 : Math.max(50, su.optInt("bardak", 250));
    }
}
