package io.github.denge.saglik;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.DashPathEffect;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;

/**
 * Widget görselleri (bitmap): kalori yayı, halkalar, su bardağı, kilo eğilim çizgisi, Mebran küresi.
 * Her görsel gündüz ve gece için ayrı çizilir (Android 12+'da RemoteViews.setIcon ile ikisi birden verilir).
 * Konu renkleri uygulamayla aynı (css/app.css): kalori mercan, protein mor, su mavi, adım yeşil, kilo sarı.
 */
final class WidgetCizim {
    private WidgetCizim() {}

    // Konu renkleri: [gündüz, gece]
    static final int[] KALORI = { 0xFFFF6B4A, 0xFFFF7A5C };
    static final int[] KALORI_2 = { 0xFFFF8F6B, 0xFFFF9A6B };
    static final int[] ASIM = { 0xFFE0A100, 0xFFFBBF24 };
    static final int[] PROTEIN = { 0xFF8B5CF6, 0xFFB48CFF };
    static final int[] SU = { 0xFF2F74E0, 0xFF7CC4FF };
    static final int[] SU_2 = { 0xFF3D8BFD, 0xFF3D8BFD };
    static final int[] ADIM = { 0xFF22B573, 0xFF5BE49B };
    static final int[] KILO = { 0xFFE09B00, 0xFFFFC857 };
    static final int[] NANE = { 0xFF1A9E62, 0xFF5BE49B };
    static final int[] IZ = { 0x1F14201B, 0x2EFFFFFF };
    static final int[] IZGARA = { 0x2414201B, 0x24FFFFFF };

    static int renk(int[] r, boolean gece) {
        return r[gece ? 1 : 0];
    }

    static float dp(Context c, float d) {
        return d * c.getResources().getDisplayMetrics().density;
    }

    private static Bitmap tuval(int w, int h) {
        return Bitmap.createBitmap(Math.max(1, w), Math.max(1, h), Bitmap.Config.ARGB_8888);
    }

    private static Paint cizgi(float kalinlik, int renk) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(kalinlik);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setStrokeJoin(Paint.Join.ROUND);
        p.setColor(renk);
        return p;
    }

    /** Kalori yayı: 270°, alttan açık, yuvarlak uçlu. oran 0..1+; aşımda dolu yay sarıya döner (kırmızı yok). */
    static Bitmap yay(Context c, float oran, boolean asim, boolean gece, float boyDp) {
        int boy = Math.round(dp(c, boyDp));
        Bitmap b = tuval(boy, boy);
        Canvas cv = new Canvas(b);
        float k = boy * 0.085f;
        RectF r = new RectF(k / 2 + 1, k / 2 + 1, boy - k / 2 - 1, boy - k / 2 - 1);
        cv.drawArc(r, 135, 270, false, cizgi(k, renk(IZ, gece)));
        float o = Math.max(0f, Math.min(1f, oran));
        if (o > 0.003f) {
            Paint p = cizgi(k, renk(asim ? ASIM : KALORI, gece));
            if (!asim) {
                p.setShader(new LinearGradient(0, boy, boy, 0, renk(KALORI_2, gece), renk(KALORI, gece), Shader.TileMode.CLAMP));
            }
            cv.drawArc(r, 135, Math.max(2f, 270 * o), false, p);
        }
        return b;
    }

    /** Tam halka (tepeden saat yönünde). */
    static Bitmap halka(Context c, float oran, int[] konu, boolean gece, float boyDp, float kalinlikDp) {
        int boy = Math.round(dp(c, boyDp));
        Bitmap b = tuval(boy, boy);
        Canvas cv = new Canvas(b);
        float k = dp(c, kalinlikDp);
        RectF r = new RectF(k / 2 + 1, k / 2 + 1, boy - k / 2 - 1, boy - k / 2 - 1);
        cv.drawArc(r, 0, 360, false, cizgi(k, renk(IZ, gece)));
        float o = Math.max(0f, Math.min(1f, oran));
        if (o >= 0.999f) cv.drawArc(r, 0, 360, false, cizgi(k, renk(konu, gece)));
        else if (o > 0.003f) cv.drawArc(r, -90, Math.max(3f, 360 * o), false, cizgi(k, renk(konu, gece)));
        return b;
    }

    /** Su bardağı: hafif konik, yuvarlak dipli; doluluk dalgalı yüzeyle. */
    static Bitmap bardak(Context c, float oran, boolean gece, float wDp, float hDp) {
        int w = Math.round(dp(c, wDp)), h = Math.round(dp(c, hDp));
        Bitmap b = tuval(w, h);
        Canvas cv = new Canvas(b);
        float k = Math.max(2f, w * 0.06f);
        float ust = k, alt = h - k, sol = k, sag = w - k;
        float daral = w * 0.12f, yc = w * 0.14f;
        Path govde = new Path();
        govde.moveTo(sol, ust);
        govde.lineTo(sol + daral, alt - yc);
        govde.quadTo(sol + daral + yc * 0.15f, alt, sol + daral + yc, alt);
        govde.lineTo(sag - daral - yc, alt);
        govde.quadTo(sag - daral - yc * 0.15f, alt, sag - daral, alt - yc);
        govde.lineTo(sag, ust);
        float o = Math.max(0f, Math.min(1f, oran));
        if (o > 0.003f) {
            cv.save();
            Path kap = new Path(govde);
            kap.close();
            cv.clipPath(kap);
            float sev = alt - (alt - ust) * (0.06f + 0.86f * o);
            Path su = new Path();
            float dalga = h * 0.035f;
            su.moveTo(0, sev);
            int adim = 4;
            for (int i = 0; i < adim; i++) {
                float x1 = w * (i + 0.5f) / adim, x2 = w * (i + 1f) / adim;
                su.quadTo(x1, sev + (i % 2 == 0 ? -dalga : dalga), x2, sev);
            }
            su.lineTo(w, h);
            su.lineTo(0, h);
            su.close();
            Paint ps = new Paint(Paint.ANTI_ALIAS_FLAG);
            ps.setShader(new LinearGradient(0, sev, 0, alt, renk(SU, gece), renk(SU_2, gece), Shader.TileMode.CLAMP));
            cv.drawPath(su, ps);
            Paint parlak = new Paint(Paint.ANTI_ALIAS_FLAG);
            parlak.setColor(0x40FFFFFF);
            cv.drawRoundRect(new RectF(sol + daral + w * 0.08f, sev + h * 0.08f, sol + daral + w * 0.14f, alt - yc), w, w, parlak);
            cv.restore();
        }
        cv.drawPath(govde, cizgi(k, renk(SU, gece)));
        return b;
    }

    /**
     * Kilo eğilim çizgisi. xler: 0..1 (gün konumu), egilim: eğilim kg, tarti: o günün tartısı (NaN = yok).
     * hedef: hedef kilo (aralıktaysa kesik yeşil çizgi). Değer etiketi yok (gizlilik); ölçek yalnız biçim içindir.
     */
    static Bitmap egilim(Context c, float[] xler, float[] egilim, float[] tarti, float hedef, boolean gece, float wDp, float hDp) {
        int w = Math.round(dp(c, wDp)), h = Math.round(dp(c, hDp));
        Bitmap b = tuval(w, h);
        Canvas cv = new Canvas(b);
        float pay = dp(c, 6);
        float mn = Float.MAX_VALUE, mx = -Float.MAX_VALUE;
        for (int i = 0; i < egilim.length; i++) {
            mn = Math.min(mn, egilim[i]); mx = Math.max(mx, egilim[i]);
            if (!Float.isNaN(tarti[i])) { mn = Math.min(mn, tarti[i]); mx = Math.max(mx, tarti[i]); }
        }
        if (egilim.length == 0) return b;
        float aralik = Math.max(1.2f, mx - mn);
        float orta = (mx + mn) / 2f;
        mn = orta - aralik * 0.62f;
        mx = orta + aralik * 0.62f;
        final float fmn = mn, fmx = mx;
        // Yatay ızgara: üç ince kesik çizgi
        Paint iz = cizgi(dp(c, 1), renk(IZGARA, gece));
        iz.setPathEffect(new DashPathEffect(new float[] { dp(c, 3), dp(c, 4) }, 0));
        for (int i = 1; i <= 3; i++) {
            float y = pay + (h - 2 * pay) * i / 4f;
            cv.drawLine(pay, y, w - pay, y, iz);
        }
        if (!Float.isNaN(hedef) && hedef > fmn && hedef < fmx) {
            Paint hp = cizgi(dp(c, 1.5f), renk(NANE, gece));
            hp.setPathEffect(new DashPathEffect(new float[] { dp(c, 5), dp(c, 4) }, 0));
            float y = yHesap(hedef, fmn, fmx, h, pay);
            cv.drawLine(pay, y, w - pay, y, hp);
        }
        float[] px = new float[egilim.length], py = new float[egilim.length];
        for (int i = 0; i < egilim.length; i++) {
            px[i] = pay + (w - 2 * pay) * xler[i];
            py[i] = yHesap(egilim[i], fmn, fmx, h, pay);
        }
        Path yol = new Path();
        yol.moveTo(px[0], py[0]);
        for (int i = 1; i < px.length; i++) {
            float mx1 = (px[i - 1] + px[i]) / 2f;
            yol.cubicTo(mx1, py[i - 1], mx1, py[i], px[i], py[i]);
        }
        int ana = renk(KILO, gece);
        if (px.length > 1) {
            Path alan = new Path(yol);
            alan.lineTo(px[px.length - 1], h);
            alan.lineTo(px[0], h);
            alan.close();
            Paint ap = new Paint(Paint.ANTI_ALIAS_FLAG);
            ap.setShader(new LinearGradient(0, 0, 0, h, Color.argb(gece ? 90 : 70, Color.red(ana), Color.green(ana), Color.blue(ana)),
                Color.argb(0, Color.red(ana), Color.green(ana), Color.blue(ana)), Shader.TileMode.CLAMP));
            cv.drawPath(alan, ap);
            cv.drawPath(yol, cizgi(dp(c, 2.6f), ana));
        }
        // Tartı noktaları (soluk), son eğilim noktası belirgin
        Paint nokta = new Paint(Paint.ANTI_ALIAS_FLAG);
        nokta.setColor(Color.argb(gece ? 150 : 130, Color.red(ana), Color.green(ana), Color.blue(ana)));
        for (int i = 0; i < tarti.length; i++) {
            if (Float.isNaN(tarti[i])) continue;
            cv.drawCircle(px[i], yHesap(tarti[i], fmn, fmx, h, pay), dp(c, 2.2f), nokta);
        }
        int son = px.length - 1;
        Paint hale = new Paint(Paint.ANTI_ALIAS_FLAG);
        hale.setColor(Color.argb(70, Color.red(ana), Color.green(ana), Color.blue(ana)));
        cv.drawCircle(px[son], py[son], dp(c, 7), hale);
        Paint sp = new Paint(Paint.ANTI_ALIAS_FLAG);
        sp.setColor(ana);
        cv.drawCircle(px[son], py[son], dp(c, 3.8f), sp);
        return b;
    }

    private static float yHesap(float v, float mn, float mx, int h, float pay) {
        return pay + (h - 2 * pay) * (1f - (v - mn) / (mx - mn));
    }

    /** Mebran küresi (css .mbr-kure ile aynı ışık): turuncudan mora küre, iki beyaz göz. */
    static Bitmap kure(Context c, float boyDp) {
        int boy = Math.round(dp(c, boyDp));
        Bitmap b = tuval(boy, boy);
        Canvas cv = new Canvas(b);
        float r = boy / 2f;
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setShader(new RadialGradient(boy * 0.32f, boy * 0.24f, boy * 0.95f,
            new int[] { 0xFFFFE1D3, 0xFFFF9472, 0xFFFF5E3A, 0xFF8A43FF, 0xFF3B1F8E },
            new float[] { 0f, 0.22f, 0.48f, 0.86f, 1f }, Shader.TileMode.CLAMP));
        cv.drawCircle(r, r, r, p);
        Paint alt = new Paint(Paint.ANTI_ALIAS_FLAG);
        alt.setShader(new RadialGradient(r, boy * 1.18f, boy * 0.66f,
            new int[] { 0xFF2A1A6E, 0xCC5B2FD6, 0x005B2FD6 }, new float[] { 0f, 0.52f, 1f }, Shader.TileMode.CLAMP));
        cv.drawCircle(r, r, r, alt);
        Paint goz = new Paint(Paint.ANTI_ALIAS_FLAG);
        goz.setColor(Color.WHITE);
        float gw = boy * 0.105f, gh = boy * 0.24f, ara = boy * 0.08f;
        cv.drawRoundRect(new RectF(r - ara - gw, r - gh / 2, r - ara, r + gh / 2), gw, gw, goz);
        cv.drawRoundRect(new RectF(r + ara, r - gh / 2, r + ara + gw, r + gh / 2), gw, gw, goz);
        return b;
    }
}
