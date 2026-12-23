package io.github.denge.saglik;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;

/**
 * Google Play Hizmetleri olmayan telefonda (yeni Huawei gibi) adım: cihazın adım algılayıcısı. Toplamı çip sayar; bu iş
 * uygulama kapalıyken de yaklaşık 15 dakikada bir toplamı okuyup saatlere yazar (AdimSayim). Sürekli çalışan hizmet ve
 * bildirim yok. Kayıt telefonda kalır, en çok 10 gün tutulur.
 */
public class AdimIs extends JobService {
    private static final int NO = 7411;
    private static final String DOSYA = "telefon_adim", KAYIT = "sayim", ACIK = "acik";

    interface Bitti { void son(boolean oldu); }

    static SharedPreferences depo(Context c) { return c.getSharedPreferences(DOSYA, Context.MODE_PRIVATE); }
    static Sensor algilayici(Context c) {
        SensorManager m = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
        return m == null ? null : m.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
    }
    static boolean acik(Context c) { return depo(c).getBoolean(ACIK, false); }
    static AdimSayim sayim(Context c) { return AdimSayim.coz(depo(c).getString(KAYIT, "")); }

    static void ac(Context c, Bitti b) {
        depo(c).edit().putBoolean(ACIK, true).apply();
        JobScheduler js = c.getSystemService(JobScheduler.class);
        if (js != null) js.schedule(new JobInfo.Builder(NO, new ComponentName(c, AdimIs.class)).setPeriodic(15 * 60 * 1000L).setPersisted(true).build());
        oku(c, b);
    }
    static void kapat(Context c) {
        JobScheduler js = c.getSystemService(JobScheduler.class);
        if (js != null) js.cancel(NO);
        depo(c).edit().clear().apply();
    }

    /** Algılayıcının ilk değerini alıp kaydeder; 6 saniyede değer gelmezse oldu = false. */
    static void oku(Context c, Bitti b) {
        Context u = c.getApplicationContext();
        SensorManager m = (SensorManager) u.getSystemService(Context.SENSOR_SERVICE);
        Sensor a = algilayici(u);
        if (m == null || a == null) { b.son(false); return; }
        Handler h = new Handler(Looper.getMainLooper());
        boolean[] bitti = { false };
        SensorEventListener[] d = new SensorEventListener[1];
        Runnable sure = () -> { if (!bitti[0]) { bitti[0] = true; m.unregisterListener(d[0]); b.son(false); } };
        d[0] = new SensorEventListener() {
            @Override public void onAccuracyChanged(Sensor s, int x) { }
            @Override public void onSensorChanged(SensorEvent e) {
                if (bitti[0]) return;
                bitti[0] = true;
                h.removeCallbacks(sure);
                m.unregisterListener(this);
                synchronized (AdimIs.class) {
                    if (acik(u)) {
                        long simdi = System.currentTimeMillis();
                        AdimSayim s = sayim(u);
                        s.oku(simdi, (long) e.values[0], simdi - SystemClock.elapsedRealtime(), Settings.Global.getInt(u.getContentResolver(), Settings.Global.BOOT_COUNT, 0));
                        depo(u).edit().putString(KAYIT, s.yaz()).apply();
                    }
                }
                b.son(true);
            }
        };
        if (!m.registerListener(d[0], a, SensorManager.SENSOR_DELAY_NORMAL, h)) { b.son(false); return; }
        h.postDelayed(sure, 6000);
    }

    @Override
    public boolean onStartJob(JobParameters p) {
        if (!acik(this)) return false;
        try { oku(this, x -> jobFinished(p, false)); } catch (RuntimeException e) { return false; }
        return true;
    }
    @Override
    public boolean onStopJob(JobParameters p) { return false; }
}
