package io.github.denge.saglik;

import android.Manifest;
import android.content.Context;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.gms.common.ConnectionResult;
import com.google.android.gms.common.GoogleApiAvailability;
import com.google.android.gms.fitness.FitnessLocal;
import com.google.android.gms.fitness.LocalRecordingClient;
import com.google.android.gms.fitness.data.LocalBucket;
import com.google.android.gms.fitness.data.LocalDataPoint;
import com.google.android.gms.fitness.data.LocalDataSet;
import com.google.android.gms.fitness.data.LocalDataType;
import com.google.android.gms.fitness.data.LocalField;
import com.google.android.gms.fitness.request.LocalDataReadRequest;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.concurrent.TimeUnit;

/**
 * Telefonun kendi adım sayacı (22 Aralık 2026). Saati olmayanlar ve Health Connect'in telefon adımını saymadığı Android
 * sürümleri için: Google Play Hizmetleri'nin hesapsız "Recording API"si (LocalRecordingClient). Kayıt telefonda kalır,
 * en çok 10 gün tutulur, sayım abonelikle başlar. Belge: developer.android.com/health-and-fitness/recording-api
 * Play Hizmetleri yoksa ya da başlatamazsa cihazın adım algılayıcısı (AdimIs). İkisi aynı anda çalışmaz.
 * Tek izin: Fiziksel aktivite (Android 10+). Her hata "reject" olur; uygulamanın geri kalanı etkilenmez.
 */
@CapacitorPlugin(name = "TelefonAdim", permissions = { @Permission(alias = "adim", strings = { Manifest.permission.ACTIVITY_RECOGNITION }) })
public class TelefonAdimPlugin extends Plugin {
    private static final int EN_COK_GUN = 10;

    private boolean destek(Context c) {
        try {
            return GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(c, LocalRecordingClient.LOCAL_RECORDING_CLIENT_MIN_VERSION_CODE) == ConnectionResult.SUCCESS;
        } catch (RuntimeException e) {
            return false;
        }
    }

    private String izin() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return "granted"; // Android 9 ve altında çalışma anı izni yok
        PermissionState d = getPermissionState("adim");
        return d == null ? "prompt" : d.toString();
    }

    @PluginMethod
    public void durum(PluginCall call) {
        JSObject r = new JSObject();
        boolean play = destek(getContext()) && !AdimIs.acik(getContext());
        r.put("destek", play || AdimIs.algilayici(getContext()) != null);
        r.put("yontem", play ? "play" : "algilayici");
        r.put("izin", izin());
        r.put("sdk", Build.VERSION.SDK_INT);
        call.resolve(r);
    }

    /** İzni ister (gerekirse) ve sayımı başlatır. Sonuç: { ok, neden? } neden: destek | red | hata */
    @PluginMethod
    public void baslat(PluginCall call) {
        if (!destek(getContext()) && AdimIs.algilayici(getContext()) == null) { sonuc(call, false, "destek"); return; }
        if (!"granted".equals(izin())) { requestPermissionForAlias("adim", call, "izinSonucu"); return; }
        abone(call);
    }

    @PermissionCallback
    private void izinSonucu(PluginCall call) {
        if (call == null) return;
        if ("granted".equals(izin())) abone(call); else sonuc(call, false, "red");
    }

    private void abone(PluginCall call) {
        if (!destek(getContext()) || AdimIs.acik(getContext())) { algila(call); return; } // algılayıcıyla başlayan öyle sürer
        try {
            FitnessLocal.getLocalRecordingClient(getContext()).subscribe(LocalDataType.TYPE_STEP_COUNT_DELTA)
                .addOnSuccessListener(x -> sonuc(call, true, null))
                .addOnFailureListener(e -> algila(call));
        } catch (RuntimeException e) {
            algila(call);
        }
    }
    private void algila(PluginCall call) {
        if (AdimIs.algilayici(getContext()) == null) { sonuc(call, false, "destek"); return; }
        try {
            AdimIs.ac(getContext(), x -> sonuc(call, true, null)); // ilk değer yürüyünce gelebilir; iş yine kurulur
        } catch (RuntimeException e) {
            sonuc(call, false, "hata");
        }
    }

    private void sonuc(PluginCall call, boolean ok, String neden) {
        JSObject r = new JSObject();
        r.put("ok", ok);
        if (neden != null) r.put("neden", neden);
        call.resolve(r);
    }

    /** Son gun günün saatlik adımı: { saatler: [{ bas (ms), adim }] }; yerel gece yarısından başlar. */
    @PluginMethod
    public void oku(PluginCall call) {
        if (!"granted".equals(izin())) { call.reject("izin yok", "red"); return; }
        if (AdimIs.acik(getContext())) {
            AdimIs.oku(getContext(), x -> {
                JSArray l = new JSArray();
                AdimIs.sayim(getContext()).saatler.forEach((s, n) -> { JSObject o = new JSObject(); o.put("bas", s * AdimSayim.SAAT); o.put("adim", n); l.put(o); });
                JSObject r = new JSObject();
                r.put("saatler", l);
                call.resolve(r);
            });
            return;
        }
        int gun = Math.max(1, Math.min(EN_COK_GUN, call.getInt("gun", EN_COK_GUN)));
        long bas = LocalDate.now().minusDays(gun - 1L).atStartOfDay(ZoneId.systemDefault()).toEpochSecond();
        long son = System.currentTimeMillis() / 1000L;
        if (son <= bas) son = bas + 1;
        try {
            LocalDataReadRequest istek = new LocalDataReadRequest.Builder()
                .aggregate(LocalDataType.TYPE_STEP_COUNT_DELTA)
                .bucketByTime(1, TimeUnit.HOURS)
                .setTimeRange(bas, son, TimeUnit.SECONDS)
                .build();
            FitnessLocal.getLocalRecordingClient(getContext()).readData(istek)
                .addOnSuccessListener(y -> {
                    JSArray l = new JSArray();
                    for (LocalBucket k : y.getBuckets()) {
                        long adim = 0;
                        for (LocalDataSet ds : k.getDataSets()) for (LocalDataPoint n : ds.getDataPoints()) adim += n.getValue(LocalField.FIELD_STEPS).asInt();
                        if (adim <= 0) continue;
                        JSObject o = new JSObject();
                        o.put("bas", k.getStartTime(TimeUnit.MILLISECONDS));
                        o.put("adim", adim);
                        l.put(o);
                    }
                    JSObject r = new JSObject();
                    r.put("saatler", l);
                    call.resolve(r);
                })
                .addOnFailureListener(e -> call.reject("adım okunamadı", "hata"));
        } catch (RuntimeException e) {
            call.reject("adım okunamadı", "hata");
        }
    }

    @PluginMethod
    public void durdur(PluginCall call) {
        AdimIs.kapat(getContext());
        if (!destek(getContext())) { call.resolve(); return; }
        try {
            FitnessLocal.getLocalRecordingClient(getContext()).unsubscribe(LocalDataType.TYPE_STEP_COUNT_DELTA)
                .addOnCompleteListener(x -> call.resolve());
        } catch (RuntimeException e) {
            call.resolve();
        }
    }
}
