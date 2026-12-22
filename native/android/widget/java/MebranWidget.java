package io.github.denge.saglik;

import android.content.Context;
import android.util.SizeF;
import android.widget.RemoteViews;
import java.time.LocalTime;
import org.json.JSONObject;

/**
 * Sıradaki adım: "Şimdi ne yapsam?" Günün kaydına ve saate göre tek iş ve onu yapan düğme (kurallar: Siradaki).
 * Metin telefonda hesaplanır, uygulama açılmasa da saatle değişir. Su düğmesi uygulamayı açmaz.
 * Küreye ve yazıya dokununca asistan sohbeti, hazır soruyla.
 */
public class MebranWidget extends WidgetTaban {
    private static int siraMetni(String ogun, String ad) {
        switch (ogun) {
            case "kahvalti": return "Sahur".equals(ad) ? R.string.wg_s_sahur : R.string.wg_s_kahvalti;
            case "ogle": return R.string.wg_s_ogle;
            case "aksam": return "İftar".equals(ad) ? R.string.wg_s_iftar : R.string.wg_s_aksam;
            default: return R.string.wg_s_ara;
        }
    }

    @Override
    SizeF[] boyutlar() {
        return new SizeF[] { new SizeF(100f, 40f), new SizeF(140f, 40f), new SizeF(100f, 160f), new SizeF(240f, 40f), new SizeF(240f, 140f) };
    }

    @Override
    RemoteViews gorunum(Context c, JSONObject oz, float w, float h) {
        if (!hazir(oz)) return bos(c, oz);
        boolean genis = w >= 240f;
        boolean serit = genis && h < 140f, kisa = !genis && h > 0 && h < 160f;
        RemoteViews rv = new RemoteViews(c.getPackageName(), serit ? R.layout.wg_mebran_serit : kisa ? R.layout.wg_mebran_kisa : R.layout.wg_mebran);

        boolean bugun = WidgetVeri.bugunMu(oz), ogrenme = oz.optBoolean("ogrenme", false);
        int saat = LocalTime.now().getHour();
        String ogun = simdikiOgun(oz), ogunAd = ogunAdi(c, oz, ogun);
        JSONObject kc = alt(oz, "kcal"), ogunler = alt(oz, "ogunler"), kilo = alt(oz, "kilo"), ramazan = oz.optJSONObject("ramazan");
        double hedef = bugun ? kc.optDouble("hedef", 0) : kc.optDouble("hedefTaban", kc.optDouble("hedef", 0));
        double kalan = hedef - (bugun ? kc.optDouble("yenen", 0) : 0);
        int ogunSay = bugun ? oz.optInt("ogunSay", 0) : 0;
        int suMl = WidgetVeri.suMl(c, oz), suH = WidgetVeri.suHedef(oz), bardak = WidgetVeri.bardak(oz);
        int toplam = SuWidget.toplam(suH, bardak), eksik = Math.max(0, (int) Math.ceil((suH - suMl) / (double) bardak));
        double an = saat + LocalTime.now().getMinute() / 60.0;
        boolean oructa = ramazan != null && an >= ramazan.optDouble("sahur", 5) + 1 && an < ramazan.optDouble("iftar", 19) - 1;
        Siradaki s = Siradaki.sec(saat, ogun, bugun && ogunler.optDouble(ogun, 0) > 0, ogunSay == 0, kilo.optInt("sonGun", -1), eksik, toplam, !ogrenme && kalan < 0, oructa);

        String cumle, altYazi = "", dugme, soru;
        int ikon = R.drawable.wg_ik_arti_koyu;
        android.app.PendingIntent is;
        String sor = c.getString(R.string.wg_sor, oz.optString("asistanYonelme", oz.optString("asistan", "Mebran") + "'a"));
        boolean yerVar = !ogrenme && kalan > 0;
        switch (s.is) {
            case TARTI:
                cumle = c.getString(R.string.wg_s_tarti);
                altYazi = c.getString(R.string.wg_s_tarti_alt, kilo.optInt("sonGun", 7));
                dugme = c.getString(R.string.wg_tarti_ekle);
                ikon = R.drawable.wg_ik_kilo_koyu;
                is = ac(c, "tarti", null);
                soru = "Kilom nasıl gidiyor?";
                break;
            case OGUN:
                cumle = c.getString(siraMetni(ogun, ogunAd));
                altYazi = yerVar ? c.getString(R.string.wg_s_ogun_alt, sayi(kalan)) : c.getString(R.string.wg_s_ogun_yaz);
                dugme = kisa || serit ? c.getString(R.string.wg_yemek_ekle) : ogunEkleYazisi(c, oz, ogun, genis);
                is = ac(c, "ogun", ogun);
                soru = "kahvalti".equals(ogun) ? "Kahvaltıya ne yesem?" : "ogle".equals(ogun) ? "Öğleye ne yesem?" : "Akşama ne yesem?";
                break;
            case SU:
                cumle = c.getString(R.string.wg_s_su);
                altYazi = c.getString(R.string.wg_s_su_alt, suMl / bardak, toplam);
                dugme = c.getString(R.string.wg_s_su_dugme);
                ikon = R.drawable.wg_ik_damla_koyu;
                is = suPI(c, true);
                soru = "Suyum ne durumda?";
                break;
            case DOLDU:
                cumle = c.getString(R.string.wg_s_doldu);
                altYazi = c.getString(R.string.wg_s_doldu_alt);
                dugme = sor;
                ikon = R.drawable.wg_ik_sohbet_koyu;
                soru = "Bugün çok yedim";
                is = ac(c, "mebran", soru);
                break;
            case GECE:
                cumle = c.getString(R.string.wg_s_gece);
                altYazi = ogunSay > 0 ? c.getString(R.string.wg_s_gece_alt, ogunSay) : c.getString(R.string.wg_s_gece_yok);
                dugme = sor;
                ikon = R.drawable.wg_ik_sohbet_koyu;
                is = ac(c, "mebran", "");
                soru = "";
                break;
            default:
                cumle = c.getString(R.string.wg_s_iyi);
                if (yerVar) altYazi = c.getString(R.string.wg_s_ogun_alt, sayi(kalan));
                dugme = sor;
                ikon = R.drawable.wg_ik_sohbet_koyu;
                soru = "Bugün ne yapayım?";
                is = ac(c, "mebran", soru);
        }
        rv.setTextViewText(R.id.mebran_cumle, cumle);
        if (!kisa) {
            rv.setTextViewText(R.id.mebran_alt, altYazi);
            goster(rv, R.id.mebran_alt, !altYazi.isEmpty());
        }
        rv.setTextViewText(R.id.mebran_dugme_yazi, dugme);
        boolean darDugme = kisa && w < 130f;
        yaziBoyu(c, rv, R.id.mebran_dugme_yazi, kisa ? 12f : 13f, darDugme ? 1f : genis ? 1.25f : 1.05f);
        goster(rv, R.id.mebran_bas, !darDugme); // en dar boyda yazı kelime ortasından bölünmesin
        if (kisa) yaziBoyu(c, rv, R.id.mebran_cumle, 13f, darDugme ? 1f : 1.15f);
        if (serit) {
            yaziBoyu(c, rv, R.id.mebran_cumle, 15f, 1.1f);
            yaziBoyu(c, rv, R.id.mebran_alt, 12f, 1.1f);
        }
        rv.setImageViewResource(R.id.mebran_dugme_ikon, ikon);
        goster(rv, R.id.mebran_dugme_ikon, !(kisa && w < 130f));
        gorsel(c, rv, R.id.mebran_kure, (gece) -> WidgetCizim.kure(c, 44f));
        rv.setOnClickPendingIntent(R.id.mebran_dugme, is);
        rv.setOnClickPendingIntent(KOK, ac(c, "mebran", soru));
        rv.setContentDescription(KOK, cumle + ". " + altYazi);
        return rv;
    }
}
