package io.github.denge.saglik;

import android.app.Activity;
import android.appwidget.AppWidgetHost;
import android.appwidget.AppWidgetHostView;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.util.Log;
import android.util.SizeF;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.util.Collections;

/**
 * Widget sahnesi: gerçek AppWidgetHost. Verilen boylarda widget bağlar ve yerleştirir (başlatıcının yaptığı iş).
 * Ekler: veri (özet JSON, base64), duzen ("OzetWidget:genişlik x yükseklik @ x,y;..." dp), kuyruk (1: su kuyruğu dursun).
 * Widget kimlikleri saklanır: uygulama güncellendiğinde aynı kimlikler yeniden gösterilir (güncelleme denemesi).
 */
public class SahneActivity extends Activity {
    private AppWidgetHost host;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        host = new AppWidgetHost(this, 7) {
            @Override protected AppWidgetHostView onCreateView(Context c, int id, AppWidgetProviderInfo i) {
                return new AppWidgetHostView(c) {
                    @Override protected View getErrorView() {
                        Log.e("KILOAWG", "HATA widget çizilemedi");
                        TextView t = new TextView(getContext());
                        t.setText("HATA");
                        t.setBackgroundColor(0xFFFF00FF);
                        return t;
                    }
                };
            }
        };
        host.startListening();
        kur(getIntent());
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); kur(i); }

    private void kur(Intent i) {
        String veri = i.getStringExtra("veri"), duzen = i.getStringExtra("duzen");
        if (duzen == null) return;
        if (i.getStringExtra("kuyruk") == null) WidgetVeri.prefs(this).edit().putString("suKuyruk", "[]").commit();
        if ("yok".equals(veri)) WidgetVeri.prefs(this).edit().remove("ozet").commit();
        else if (veri != null) WidgetVeri.ozetYaz(this, new String(Base64.decode(veri, Base64.DEFAULT), java.nio.charset.StandardCharsets.UTF_8));
        float d = getResources().getDisplayMetrics().density;
        FrameLayout kok = new FrameLayout(this);
        boolean gece = WidgetTaban.gece(this);
        kok.setBackground(new GradientDrawable(GradientDrawable.Orientation.TL_BR, gece ? new int[] { 0xFF3A4A6B, 0xFF1B2236, 0xFF4A3550 } : new int[] { 0xFFBFD6E8, 0xFFE9DFD2, 0xFFC9D8C4 }));
        SharedPreferences sp = getSharedPreferences("sahne", MODE_PRIVATE);
        AppWidgetManager m = AppWidgetManager.getInstance(this);
        int sira = 0;
        for (String s : duzen.split(";")) {
            String[] p = s.split("[:x@,]");
            int w = Integer.parseInt(p[1]), h = Integer.parseInt(p[2]);
            String anah = p[0] + "#" + (sira++);
            int id = sp.getInt(anah, 0);
            if (id == 0 || m.getAppWidgetInfo(id) == null) {
                if (id != 0) Log.e("KILOAWG", "KAYIP " + anah);
                id = host.allocateAppWidgetId();
                boolean ok = m.bindAppWidgetIdIfAllowed(id, new ComponentName(this, getPackageName() + "." + p[0]));
                Log.i("KILOAWG", "BAGLA " + anah + " " + ok);
                sp.edit().putInt(anah, id).commit();
            } else Log.i("KILOAWG", "DURUYOR " + anah);
            Bundle o = new Bundle();
            o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, w);
            o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, w);
            o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, h);
            o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, h);
            if (Build.VERSION.SDK_INT >= 31) o.putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, new java.util.ArrayList<>(Collections.singletonList(new SizeF(w, h))));
            m.updateAppWidgetOptions(id, o);
            AppWidgetHostView v = host.createView(getApplicationContext(), id, m.getAppWidgetInfo(id));
            v.setPadding(0, 0, 0, 0);
            FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(Math.round(w * d), Math.round(h * d));
            lp.leftMargin = Math.round(Integer.parseInt(p[3]) * d);
            lp.topMargin = Math.round(Integer.parseInt(p[4]) * d);
            kok.addView(v, lp);
        }
        setContentView(kok);
        WidgetTaban.hepsiniGuncelle(this);
        String ad = i.getStringExtra("ad");
        kok.postDelayed(new Runnable() { int deneme; @Override public void run() {
            // Başlatıcı görünümü o an yeniden yerleştiriyorsa ölçü sıfır olabilir: yerleşim durunca ölç
            if (yerlesiyor(kok) && deneme++ < 8) { kok.postDelayed(this, 80); return; }
            for (int j = 0; j < kok.getChildCount(); j++) denetle(ad + " " + duzen.split(";")[j], kok.getChildAt(j), kok.getChildAt(j));
        } }, 1500);
    }

    private static boolean yerlesiyor(View v) {
        if (v.getVisibility() != View.VISIBLE) return false;
        if (v.isLayoutRequested() || (v instanceof TextView && ((TextView) v).getLayout() == null)) return true;
        if (v instanceof android.view.ViewGroup) for (int i = 0; i < ((android.view.ViewGroup) v).getChildCount(); i++) if (yerlesiyor(((android.view.ViewGroup) v).getChildAt(i))) return true;
        return false;
    }

    /** Taşma denetimi: görünen her yazı kesilmeden (üç nokta yok) ve widget'ın içinde bütünüyle görünür olmalı. */
    private static void denetle(String yer, View widget, View v) {
        if (v.getVisibility() != View.VISIBLE) return;
        if (v instanceof android.view.ViewGroup) {
            android.view.ViewGroup g = (android.view.ViewGroup) v;
            for (int i = 0; i < g.getChildCount(); i++) denetle(yer, widget, g.getChildAt(i));
        }
        if (!(v instanceof TextView) || ((TextView) v).length() == 0) return;
        TextView t = (TextView) v;
        String neden = null;
        android.text.Layout l = t.getLayout();
        if (l == null || v.getWidth() == 0 || v.getHeight() == 0) neden = "yer kalmadı";
        else {
            for (int k = 0; k < l.getLineCount(); k++) if (l.getEllipsisCount(k) > 0) neden = "kesildi";
            if (l.getLineEnd(l.getLineCount() - 1) < t.length()) neden = "kesildi";
            for (int k = 0; k < l.getLineCount() - 1; k++) if (!Character.isWhitespace(t.getText().charAt(l.getLineEnd(k) - 1))) neden = "kelime bölündü";
            android.graphics.Rect r = new android.graphics.Rect();
            if (!v.getGlobalVisibleRect(r) || r.width() < v.getWidth() - 1 || r.height() < v.getHeight() - 1) neden = "dışarı taştı";
            if (l.getHeight() + t.getPaddingTop() + t.getPaddingBottom() > v.getHeight() + 2) neden = "yüksekliği sığmadı";
            // Kap içinde komşusuna binmesin: ebeveynin sınırlarını aşan yazı
            View e = (View) v.getParent();
            if (v.getLeft() < -1 || v.getRight() > e.getWidth() + 1 || v.getTop() < -1 || v.getBottom() > e.getHeight() + 1) neden = "kutusunu aştı";
        }
        if (neden != null) Log.w("KILOAWG", "TASMA " + yer + " \"" + t.getText() + "\" " + neden);
    }
}
