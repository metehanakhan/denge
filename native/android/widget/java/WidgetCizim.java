package io.github.denge.saglik;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BlurMaskFilter;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.DashPathEffect;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;

/**
 * Widget görselleri (bitmap): kalori göstergesi, büyük rakamlar, su seviyesi, su hapları, son 7 gün, kilo eğilimi,
 * yol halkası, asistan küresi. Her görsel gündüz ve gece için ayrı çizilir (Android 12+'da ikisi birden verilir).
 * Renkler ve rakam yazısı uygulamayla aynı (css/app.css; Onest). Widget yerleşimleri özel yazı tipi alamadığı için
 * büyük rakamlar burada çizilir; ekran okuyucu metni kök görünümde.
 */
final class WidgetCizim {
    private WidgetCizim() {}

    // Konu renkleri: [gündüz, gece]
    static final int[] KALORI_1 = { 0xFFFF9A6B, 0xFFFF9A6B };
    static final int[] KALORI_2 = { 0xFFFF6B4A, 0xFFFF5E62 };
    static final int[] ASIM = { 0xFFE0A100, 0xFFFBBF24 };
    static final int[] SU_1 = { 0xFF5AA7FF, 0xFF7CC4FF };
    static final int[] SU_2 = { 0xFF3D8BFD, 0xFF3D8BFD };
    static final int[] SU_UST = { 0xFFBFE0FF, 0xFF2F6FD0 };
    static final int[] SU_ALT = { 0xFF8CC4FF, 0xFF1E4C9C };
    static final int[] KILO = { 0xFFF2A900, 0xFFFFC857 };
    static final int[] NANE = { 0xFF1A9E62, 0xFF5BE49B };
    static final int[] IZ = { 0x1F14201B, 0x24FFFFFF };
    static final int[] YAZI = { 0xFF14201B, 0xFFF2F4F8 };
    static final int[] YAZI_2 = { 0xFF5E6B66, 0xFFA9B2C6 };
    static final int[] ZEMIN = { 0xFFFFFFFF, 0xFF121829 };

    static int renk(int[] r, boolean gece) {
        return r[gece ? 1 : 0];
    }

    static float dp(Context c, float d) {
        return d * c.getResources().getDisplayMetrics().density;
    }

    private static int saydam(int renk, int alfa) {
        return Color.argb(alfa, Color.red(renk), Color.green(renk), Color.blue(renk));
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

    private static Paint dolgu(int renk) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(renk);
        return p;
    }

    /** Onest: ince (gece büyük rakam) ya da kalın (gündüz büyük rakam, küçük yazı); uygulamadaki rakam ağırlığıyla aynı. */
    private static Paint yazi(Context c, float px, int renk, boolean kalin) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        try {
            p.setTypeface(c.getResources().getFont(kalin ? R.font.wg_onest_kalin : R.font.wg_onest_ince));
        } catch (RuntimeException e) {
            p.setTypeface(Typeface.create(kalin ? "sans-serif-medium" : "sans-serif-light", Typeface.NORMAL));
        }
        p.setFontFeatureSettings("tnum");
        p.setTextSize(px);
        p.setColor(renk);
        return p;
    }

    private static void ortala(Canvas cv, String s, float x, float taban, Paint p, float enCok) {
        float w = p.measureText(s);
        if (w > enCok) p.setTextSize(p.getTextSize() * enCok / w);
        p.setTextAlign(Paint.Align.CENTER);
        cv.drawText(s, x, taban, p);
    }

    /** Telefonun yazı büyüklüğü ayarı; görselde taşmasın diye üst sınırlı. */
    private static float yaziOlcek(Context c) {
        return Math.max(0.9f, Math.min(1.2f, c.getResources().getConfiguration().fontScale));
    }

    /** Büyük rakam (Onest), içeriği kadar geniş; yazı ayarıyla en çok enCok kat büyür. */
    static Bitmap rakam(Context c, String s, float boyDp, float enCok, boolean gece) {
        Paint p = yazi(c, dp(c, boyDp) * Math.min(enCok, yaziOlcek(c)), renk(YAZI, gece), !gece);
        float ust = p.getTextSize() * 0.80f, alt = p.getTextSize() * (s.contains(",") || s.contains("g") ? 0.27f : 0.06f);
        Bitmap b = tuval((int) Math.ceil(p.measureText(s)) + 2, (int) Math.ceil(ust + alt));
        new Canvas(b).drawText(s, 1, ust, p);
        return b;
    }

    /**
     * Kalori göstergesi (Bugün ekranıyla aynı): 240° yay, ucunda beyaz nokta, ortada kalan kcal, altta yenen / hedef.
     * Aşımda dolu yay sarıya döner (kırmızı yok). Öğrenmede yay yalnız iz olarak durur, sayı yenendir.
     */
    static Bitmap gosterge(Context c, float oran, boolean asim, boolean ogrenme, String sayi, String etiket, String alt, boolean gece, float boyDp) {
        float boy = dp(c, boyDp);
        float k = boy * 0.075f, pay = k * 0.95f;
        Bitmap b = tuval(Math.round(boy), Math.round(boy * 0.88f));
        Canvas cv = new Canvas(b);
        RectF r = new RectF(pay, pay, boy - pay, boy - pay);
        cv.drawArc(r, 150, 240, false, cizgi(k, renk(IZ, gece)));
        float o = Math.max(0f, Math.min(1f, oran));
        if (o > 0.003f && !ogrenme) {
            float aci = 240 * o;
            int r1 = asim ? renk(ASIM, gece) : renk(KALORI_1, gece), r2 = asim ? renk(ASIM, gece) : renk(KALORI_2, gece);
            if (gece) {
                Paint isik = cizgi(k * 1.05f, saydam(r2, 120));
                isik.setMaskFilter(new BlurMaskFilter(k * 0.65f, BlurMaskFilter.Blur.NORMAL));
                cv.drawArc(r, 150, aci, false, isik);
            }
            Paint p = cizgi(k, r1);
            p.setShader(new LinearGradient(pay, 0, boy - pay, 0, r1, r2, Shader.TileMode.CLAMP));
            cv.drawArc(r, 150, aci, false, p);
            double uc = Math.toRadians(150 + aci);
            float ux = r.centerX() + (float) Math.cos(uc) * r.width() / 2, uy = r.centerY() + (float) Math.sin(uc) * r.height() / 2;
            if (!gece) cv.drawCircle(ux, uy, k * 0.62f, dolgu(r2));
            cv.drawCircle(ux, uy, k * (gece ? 0.55f : 0.36f), dolgu(Color.WHITE));
        }
        float olc = yaziOlcek(c), orta = boy / 2;
        ortala(cv, sayi, orta, boy * 0.565f, yazi(c, boy * 0.255f * Math.min(olc, 1.1f), renk(YAZI, gece), !gece), boy * 0.66f);
        ortala(cv, etiket, orta, boy * 0.685f, yazi(c, boy * 0.092f * olc, renk(YAZI_2, gece), false), boy * 0.6f);
        if (!alt.isEmpty()) ortala(cv, alt, orta, boy * 0.85f, yazi(c, boy * 0.084f * olc, renk(YAZI, gece), true), boy * 0.6f);
        return b;
    }

    /** Hedefe yol halkası: ortada değer, altında etiket. */
    static Bitmap yolHalka(Context c, float oran, String deger, String etiket, boolean gece, float boyDp) {
        float boy = dp(c, boyDp), k = boy * 0.075f, pay = k * 0.9f;
        Bitmap b = tuval(Math.round(boy), Math.round(boy));
        Canvas cv = new Canvas(b);
        RectF r = new RectF(pay, pay, boy - pay, boy - pay);
        cv.drawArc(r, 0, 360, false, cizgi(k, renk(IZ, gece)));
        if (oran > 0.003f) {
            Paint p = cizgi(k, renk(KILO, gece));
            if (oran >= 0.995f) cv.drawArc(r, 0, 360, false, p);
            else cv.drawArc(r, -90, Math.max(3f, 360 * oran), false, p);
        }
        boolean tek = etiket.isEmpty();
        ortala(cv, deger, boy / 2, boy * (tek ? 0.55f : 0.53f), yazi(c, boy * 0.2f * Math.min(1.1f, yaziOlcek(c)), renk(YAZI, gece), !gece), boy * 0.68f);
        if (!tek) ortala(cv, etiket, boy / 2, boy * 0.655f, yazi(c, boy * 0.09f * yaziOlcek(c), renk(YAZI_2, gece), false), boy * 0.6f);
        return b;
    }

    /** Suyla dolan zemin, üstü hafif dalgalı. koseDp: köşe yarıçapı (0 = Android 12+, köşeyi sistem kırpar). */
    static Bitmap suZemin(Context c, float oran, boolean gece, float wDp, float hDp, float koseDp) {
        int w = Math.round(dp(c, wDp)), h = Math.round(dp(c, hDp));
        Bitmap b = tuval(w, h);
        float o = Math.max(0f, Math.min(1f, oran));
        if (o <= 0.003f) return b;
        Canvas cv = new Canvas(b);
        if (koseDp > 0) { // Android 11 ve altı: başlatıcı kırpmaz, köşe burada yuvarlanır
            Path kose = new Path();
            kose.addRoundRect(new RectF(0, 0, w, h), dp(c, koseDp), dp(c, koseDp), Path.Direction.CW);
            cv.clipPath(kose);
        }
        float sev = o >= 0.995f ? -h * 0.05f : h * (1 - (0.05f + 0.87f * o)), dalga = h * 0.022f;
        for (int i = 0; i < 2; i++) { // arkada açık, önde asıl dalga
            Path su = new Path();
            float y = sev - (i == 0 ? dalga * 1.3f : 0), yon = i == 0 ? -1 : 1;
            su.moveTo(0, y);
            su.cubicTo(w * 0.18f, y - dalga * 1.6f * yon, w * 0.32f, y - dalga * 1.6f * yon, w * 0.5f, y);
            su.cubicTo(w * 0.68f, y + dalga * 1.6f * yon, w * 0.82f, y + dalga * 1.6f * yon, w, y);
            su.lineTo(w, h);
            su.lineTo(0, h);
            su.close();
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            p.setShader(new LinearGradient(0, sev, 0, h, renk(SU_UST, gece), renk(SU_ALT, gece), Shader.TileMode.CLAMP));
            if (i == 0) p.setAlpha(110);
            cv.drawPath(su, p);
        }
        return b;
    }

    /** Su hapları (Bugün ekranındaki su kutusu gibi): bardak başına bir hap; çoksa tek çubuk. */
    static Bitmap haplar(Context c, int dolu, int toplam, boolean gece, float wDp, float hDp) {
        float w = dp(c, wDp), h = dp(c, hDp), ara = dp(c, 3);
        Bitmap b = tuval(Math.round(w), Math.round(h));
        Canvas cv = new Canvas(b);
        int n = Math.max(1, toplam);
        if (n > 20) { dolu = Math.round(20f * dolu / n); n = 20; }
        float hap = Math.min((w - ara * (n - 1)) / n, h * 1.6f);
        Paint su = new Paint(Paint.ANTI_ALIAS_FLAG);
        su.setShader(new LinearGradient(0, 0, 0, h, renk(SU_1, gece), renk(SU_2, gece), Shader.TileMode.CLAMP));
        Paint iz = dolgu(renk(IZ, gece));
        for (int i = 0; i < n; i++) {
            float x = i * (hap + ara), r = Math.min(hap, h) / 2.4f;
            cv.drawRoundRect(new RectF(x, 0, x + hap, h), r, r, i < dolu ? su : iz);
        }
        return b;
    }

    /** Son 7 gün: günlük kcal çubuğu, hedef çizgisi, altında gün adı. Bugün belirgin, boş gün küçük nokta. */
    static Bitmap hafta(Context c, float[] kcal, float[] hedef, String[] gun, boolean bugun, boolean gece, float wDp, float hDp) {
        float w = dp(c, wDp), h = dp(c, hDp);
        Bitmap b = tuval(Math.round(w), Math.round(h));
        Canvas cv = new Canvas(b);
        int n = kcal.length;
        if (n == 0) return b;
        float mx = 1;
        for (int i = 0; i < n; i++) mx = Math.max(mx, Math.max(kcal[i], hedef[i] * 1.08f));
        float altPay = dp(c, 18), ust = dp(c, 3), alan = h - altPay - ust, adim = w / n, cw = Math.min(dp(c, 26), adim * 0.6f);
        for (int i = 0; i < n; i++) {
            float x = adim * (i + 0.5f), taban = ust + alan;
            boolean son = i == n - 1 && bugun;
            if (kcal[i] <= 0) cv.drawCircle(x, taban - dp(c, 3), dp(c, 2.5f), dolgu(renk(IZ, gece)));
            else {
                float y = taban - alan * kcal[i] / mx, r = cw * 0.32f;
                boolean asti = hedef[i] > 0 && kcal[i] > hedef[i] * 1.05f;
                Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
                p.setShader(new LinearGradient(0, taban, 0, y, renk(asti ? ASIM : KALORI_1, gece), renk(asti ? ASIM : KALORI_2, gece), Shader.TileMode.CLAMP));
                if (!son) p.setAlpha(gece ? 150 : 140);
                cv.drawRoundRect(new RectF(x - cw / 2, Math.min(y, taban - r), x + cw / 2, taban), r, r, p);
            }
            if (hedef[i] > 0) {
                float hy = taban - alan * hedef[i] / mx;
                cv.drawLine(x - cw * 0.72f, hy, x + cw * 0.72f, hy, cizgi(dp(c, 1.6f), renk(YAZI_2, gece)));
            }
            Paint p = yazi(c, dp(c, 11), renk(son ? YAZI : YAZI_2, gece), son);
            p.setTextAlign(Paint.Align.CENTER);
            cv.drawText(gun[i], x, h - dp(c, 3), p);
        }
        return b;
    }

    /**
     * Kilo eğilimi. xler: 0..1 (gün konumu), egilim: eğilim kg, tarti: o günün tartısı (NaN = yok).
     * hedef: aralıktaysa kesikli yeşil çizgi. Eksende sayı yok; ölçek yalnız biçim içindir (en az 1,5 kg, uygulamayla aynı).
     */
    static Bitmap egilim(Context c, float[] xler, float[] egilim, float[] tarti, float hedef, boolean gece, float wDp, float hDp) {
        int w = Math.round(dp(c, wDp)), h = Math.round(dp(c, hDp));
        Bitmap b = tuval(w, h);
        if (egilim.length == 0) return b;
        Canvas cv = new Canvas(b);
        float pay = dp(c, 7), mn = Float.MAX_VALUE, mx = -Float.MAX_VALUE;
        for (int i = 0; i < egilim.length; i++) {
            mn = Math.min(mn, egilim[i]); mx = Math.max(mx, egilim[i]);
            if (!Float.isNaN(tarti[i])) { mn = Math.min(mn, tarti[i]); mx = Math.max(mx, tarti[i]); }
        }
        float yari = Math.max(1.5f, (mx - mn) * 1.1f) / 2f, orta = (mx + mn) / 2f;
        mn = orta - yari;
        mx = orta + yari;
        if (!Float.isNaN(hedef) && hedef > mn && hedef < mx) {
            Paint hp = cizgi(dp(c, 1.5f), renk(NANE, gece));
            hp.setPathEffect(new DashPathEffect(new float[] { dp(c, 5), dp(c, 5) }, 0));
            float y = yHesap(hedef, mn, mx, h, pay);
            cv.drawLine(pay, y, w - pay, y, hp);
        }
        int n = egilim.length;
        float[] px = new float[n], py = new float[n];
        for (int i = 0; i < n; i++) {
            px[i] = pay + (w - 2 * pay) * xler[i];
            py[i] = yHesap(egilim[i], mn, mx, h, pay);
        }
        int ana = renk(KILO, gece);
        if (n > 1) {
            Path yol = new Path();
            yol.moveTo(px[0], py[0]);
            for (int i = 1; i < n; i++) {
                float o = (px[i - 1] + px[i]) / 2f;
                yol.cubicTo(o, py[i - 1], o, py[i], px[i], py[i]);
            }
            Path alan = new Path(yol);
            alan.lineTo(px[n - 1], h);
            alan.lineTo(px[0], h);
            alan.close();
            Paint ap = new Paint(Paint.ANTI_ALIAS_FLAG);
            ap.setShader(new LinearGradient(0, 0, 0, h, saydam(ana, gece ? 80 : 70), saydam(ana, 0), Shader.TileMode.CLAMP));
            cv.drawPath(alan, ap);
            cv.drawPath(yol, cizgi(dp(c, 3f), ana));
        }
        Paint nokta = dolgu(saydam(renk(YAZI, gece), gece ? 120 : 90));
        for (int i = 0; i < n; i++) if (!Float.isNaN(tarti[i])) cv.drawCircle(px[i], yHesap(tarti[i], mn, mx, h, pay), dp(c, 2.4f), nokta);
        cv.drawCircle(px[n - 1], py[n - 1], dp(c, 6.5f), dolgu(renk(ZEMIN, gece)));
        cv.drawCircle(px[n - 1], py[n - 1], dp(c, 4.8f), dolgu(ana));
        return b;
    }

    private static float yHesap(float v, float mn, float mx, int h, float pay) {
        return pay + (h - 2 * pay) * (1f - (v - mn) / (mx - mn));
    }

    /** Asistan küresi (css .mbr-kure ile aynı ışık): turuncudan mora küre, iki beyaz göz. */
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
        Paint goz = dolgu(Color.WHITE);
        float gw = boy * 0.105f, gh = boy * 0.24f, ara = boy * 0.08f;
        cv.drawRoundRect(new RectF(r - ara - gw, r - gh / 2, r - ara, r + gh / 2), gw, gw, goz);
        cv.drawRoundRect(new RectF(r + ara, r - gh / 2, r + ara + gw, r + gh / 2), gw, gw, goz);
        return b;
    }
}
