package io.github.denge.saglik;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Intent;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Kiloa ana ekran widget köprüsü (120/widget; web tarafı js/widgetKopru.js, yalnız APK).
 *  yaz({ json })        günün özetini SharedPreferences'a yazar, widget'ları günceller
 *  kuyruk()             su widget'ının bekleyen dokunuşları: { ogeler: [{ id, t, tarih, ml }] }
 *  kuyrukSil({ idler }) işlenen kayıtları siler
 *  bekleyen()           uygulamayı widget açtıysa eylem: { eylem, deger, zaman } ya da {}
 *  durum()              { sabitleme: bool, ekli: { ozet: n, hizli: n, su: n, kilo: n, mebran: n } }
 *  sabitle({ tur })     başlatıcıdan "ana ekrana ekle" ister (Android 8+, destekleyen başlatıcılar)
 * Olaylar: "eylem" (uygulama açıkken widget'a dokunuldu), "kuyruk" (su widget'ına dokunuldu).
 */
@CapacitorPlugin(name = "KiloaWidget")
public class KiloaWidgetPlugin extends Plugin {
    private static KiloaWidgetPlugin ornek;
    private JSObject bekleyenEylem;

    @Override
    public void load() {
        ornek = this;
        if (getActivity() != null) {
            JSObject e = eylemOku(getActivity().getIntent());
            if (e != null) bekleyenEylem = e;
        }
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        JSObject e = eylemOku(intent);
        if (e != null) {
            bekleyenEylem = e;
            notifyListeners("eylem", e, true);
        }
    }

    /** Widget'ın açtığı intent'ten eylemi okur ve siler (etkinlik yeniden kurulunca tekrar işlenmesin). */
    private static JSObject eylemOku(Intent i) {
        if (i == null || !i.hasExtra(WidgetTaban.EK_EYLEM)) return null;
        JSObject e = new JSObject();
        e.put("eylem", i.getStringExtra(WidgetTaban.EK_EYLEM));
        String d = i.getStringExtra(WidgetTaban.EK_DEGER);
        e.put("deger", d == null ? "" : d);
        e.put("zaman", System.currentTimeMillis());
        i.removeExtra(WidgetTaban.EK_EYLEM);
        i.removeExtra(WidgetTaban.EK_DEGER);
        return e;
    }

    static void kuyrukDegisti() {
        KiloaWidgetPlugin p = ornek;
        if (p != null && p.getBridge() != null) p.notifyListeners("kuyruk", new JSObject(), false);
    }

    @PluginMethod
    public void yaz(PluginCall call) {
        String json = call.getString("json");
        if (json == null) { call.reject("json yok"); return; }
        try { new JSONObject(json); } catch (JSONException e) { call.reject("geçersiz json"); return; }
        WidgetVeri.ozetYaz(getContext(), json);
        WidgetTaban.hepsiniGuncelle(getContext());
        call.resolve();
    }

    @PluginMethod
    public void kuyruk(PluginCall call) {
        JSONArray k = WidgetVeri.kuyruk(getContext());
        JSObject r = new JSObject();
        try { r.put("ogeler", new JSArray(k.toString())); } catch (JSONException e) { r.put("ogeler", new JSArray()); }
        call.resolve(r);
    }

    @PluginMethod
    public void kuyrukSil(PluginCall call) {
        JSArray a = call.getArray("idler");
        Set<String> idler = new HashSet<>();
        if (a != null) for (int i = 0; i < a.length(); i++) idler.add(a.optString(i));
        if (!idler.isEmpty()) {
            WidgetVeri.kuyrukSil(getContext(), idler);
            WidgetTaban.hepsiniGuncelle(getContext());
        }
        call.resolve();
    }

    @PluginMethod
    public void bekleyen(PluginCall call) {
        JSObject r = bekleyenEylem == null ? new JSObject() : bekleyenEylem;
        bekleyenEylem = null;
        call.resolve(r);
    }

    @PluginMethod
    public void durum(PluginCall call) {
        AppWidgetManager m = AppWidgetManager.getInstance(getContext());
        JSObject ekli = new JSObject();
        for (int i = 0; i < WidgetTaban.TURLER.length; i++) {
            int[] idler = m.getAppWidgetIds(new ComponentName(getContext(), WidgetTaban.TURLER[i]));
            ekli.put(WidgetTaban.TUR_ADLARI[i], idler == null ? 0 : idler.length);
        }
        JSObject r = new JSObject();
        r.put("sabitleme", m.isRequestPinAppWidgetSupported());
        r.put("ekli", ekli);
        call.resolve(r);
    }

    @PluginMethod
    public void sabitle(PluginCall call) {
        String tur = call.getString("tur", "");
        int i = java.util.Arrays.asList(WidgetTaban.TUR_ADLARI).indexOf(tur);
        if (i < 0) { call.reject("bilinmeyen widget: " + tur); return; }
        AppWidgetManager m = AppWidgetManager.getInstance(getContext());
        boolean istendi = m.isRequestPinAppWidgetSupported()
            && m.requestPinAppWidget(new ComponentName(getContext(), WidgetTaban.TURLER[i]), null, null);
        JSObject r = new JSObject();
        r.put("istendi", istendi);
        call.resolve(r);
    }
}
