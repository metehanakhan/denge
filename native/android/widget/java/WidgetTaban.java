package io.github.denge.saglik;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.os.Bundle;
import android.util.SizeF;
import android.widget.RemoteViews;
import java.text.NumberFormat;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import org.json.JSONObject;

/**
 * Kiloa widget'larının ortak tabanı (120/widget). Her widget özetten (WidgetVeri) bir RemoteViews kurar.
 * Android 12+: boyuta göre yerleşim (RemoteViews(Map<SizeF, RemoteViews>)), iki temalı görseller (setIcon gündüz/gece),
 * tema renkleri (setColorStateList ile kaynak). Eski sürümlerde boyut seçeneklerden, tema o anki yapılandırmadan okunur.
 */
public abstract class WidgetTaban extends AppWidgetProvider {
    static final String EK_EYLEM = "kiloa_widget";
    static final String EK_DEGER = "kiloa_widget_deger";
    static final Locale TR = new Locale("tr", "TR");
    /** Kök görünüm: Android 12+ açılış geçişi ve kırpma için @android:id/background. */
    static final int KOK = android.R.id.background;

    /** Bütün Kiloa widget sınıfları (güncelleme ve Ayarlar'daki durum için). */
    @SuppressWarnings("unchecked")
    static final Class<? extends WidgetTaban>[] TURLER = new Class[] {
        OzetWidget.class, HizliEkleWidget.class, SuWidget.class, KiloWidget.class, MebranWidget.class };
    static final String[] TUR_ADLARI = { "ozet", "hizli", "su", "kilo", "mebran" };

    interface Cizer { Bitmap ciz(boolean gece); }

    /** Boyuta göre yerleşim: Android 12+'da bu boyutların her biri için ayrı görünüm kurulur (dp). null = tek yerleşim. */
    SizeF[] boyutlar() { return null; }

    abstract RemoteViews gorunum(Context c, JSONObject oz, float genislikDp, float yukseklikDp);

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] idler) {
        for (int id : idler) ciz(c, m, id);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle secenek) {
        ciz(c, m, id);
    }

    void ciz(Context c, AppWidgetManager m, int id) {
        JSONObject oz = WidgetVeri.ozet(c);
        RemoteViews rv;
        SizeF[] b = boyutlar();
        if (Build.VERSION.SDK_INT >= 31 && b != null) {
            Map<SizeF, RemoteViews> harita = new HashMap<>();
            for (SizeF s : b) harita.put(s, gorunum(c, oz, s.getWidth(), s.getHeight()));
            rv = new RemoteViews(harita);
        } else {
            Bundle o = m.getAppWidgetOptions(id);
            int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
            int h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
            if (b != null && w == 0) { w = Math.round(b[b.length - 1].getWidth()); h = Math.round(b[b.length - 1].getHeight()); }
            rv = gorunum(c, oz, w, h);
        }
        try {
            m.updateAppWidget(id, rv);
        } catch (RuntimeException e) {
            // Görsel sınırı aşıldıysa (çok büyük başlatıcı ızgarası) widget eski hâlinde kalır; uygulama çökmesin.
        }
    }

    /** Bütün Kiloa widget'larını yeniden çiz (özet yazıldı, su eklendi). */
    static void hepsiniGuncelle(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (Class<? extends WidgetTaban> t : TURLER) {
            int[] idler = m.getAppWidgetIds(new ComponentName(c, t));
            if (idler == null || idler.length == 0) continue;
            try {
                t.getDeclaredConstructor().newInstance().onUpdate(c, m, idler);
            } catch (ReflectiveOperationException e) {
                // olmaz: her sınıfın boş kurucusu var
            }
        }
    }

    // ---------- Yardımcılar ----------

    static boolean gece(Context c) {
        return (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    /** İki temalı görsel: Android 12+'da gündüz ve gece görselleri birlikte verilir; eskide o anki tema çizilir. */
    static void gorsel(Context c, RemoteViews rv, int id, Cizer cizer) {
        if (Build.VERSION.SDK_INT >= 31) {
            rv.setIcon(id, "setImageIcon", Icon.createWithBitmap(cizer.ciz(false)), Icon.createWithBitmap(cizer.ciz(true)));
        } else {
            rv.setImageViewBitmap(id, cizer.ciz(gece(c)));
        }
    }

    /** Yazı rengi tema kaynağından (Android 12+'da başlatıcı tarafında, temaya göre çözülür). */
    static void yaziRengi(Context c, RemoteViews rv, int id, int renkKaynagi) {
        if (Build.VERSION.SDK_INT >= 31) rv.setColorStateList(id, "setTextColor", renkKaynagi);
        else rv.setTextColor(id, c.getColor(renkKaynagi));
    }

    /** Simge rengi tema kaynağından (Android 12+ tint listesi, eskide renk süzgeci). */
    static void ikonRengi(Context c, RemoteViews rv, int id, int renkKaynagi) {
        if (Build.VERSION.SDK_INT >= 31) rv.setColorStateList(id, "setImageTintList", renkKaynagi);
        else rv.setInt(id, "setColorFilter", c.getColor(renkKaynagi));
    }

    /** Uygulamayı bir eylemle aç (öğün ekle, sohbet, tartı…). Her eylem ayrı PendingIntent (eylem adı farklı). */
    static PendingIntent ac(Context c, String eylem, String deger) {
        Intent i = new Intent(c, MainActivity.class);
        i.setAction(c.getPackageName() + ".widget." + eylem + (deger == null ? "" : "." + deger.hashCode()));
        i.putExtra(EK_EYLEM, eylem);
        if (deger != null) i.putExtra(EK_DEGER, deger);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int istek = (eylem + "|" + deger).hashCode();
        return PendingIntent.getActivity(c, istek, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Uygulamayı açmadan +1 bardak su (WidgetEylemAlici). */
    static PendingIntent suEklePI(Context c) {
        Intent i = new Intent(c, WidgetEylemAlici.class);
        i.setAction(c.getPackageName() + WidgetEylemAlici.SU_EKLE);
        return PendingIntent.getBroadcast(c, 7101, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static String sayi(double v) {
        NumberFormat f = NumberFormat.getIntegerInstance(TR);
        f.setGroupingUsed(true);
        return f.format(Math.round(v));
    }

    static String ondalik(double v, int basamak) {
        NumberFormat f = NumberFormat.getNumberInstance(TR);
        f.setMinimumFractionDigits(0);
        f.setMaximumFractionDigits(basamak);
        return f.format(v);
    }

    static JSONObject alt(JSONObject o, String ad) {
        JSONObject x = o == null ? null : o.optJSONObject(ad);
        return x == null ? new JSONObject() : x;
    }

    /** Kurulum bitmemiş ya da özet hiç yazılmamış: tek yazı + uygulamayı aç. */
    static RemoteViews bos(Context c, JSONObject oz) {
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.wg_bos);
        rv.setTextViewText(R.id.wg_bos_yazi, oz == null ? c.getString(R.string.wg_bos_ac) : c.getString(R.string.wg_bos_kurulum));
        rv.setOnClickPendingIntent(KOK, ac(c, "bugun", null));
        return rv;
    }

    static boolean hazir(JSONObject oz) {
        return oz != null && oz.optBoolean("kurulum", false);
    }
}
