package io.github.denge.saglik;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Uygulamayı açmadan çalışan widget eylemleri (dışa kapalı alıcı; yalnız Kiloa'nın kendi PendingIntent'leri ulaşır).
 * SU_EKLE ve SU_AZALT: bir bardağı kuyruğa ekler ya da geri alır, widget'ları günceller, uygulama açıksa web tarafına haber verir.
 */
public class WidgetEylemAlici extends BroadcastReceiver {
    static final String SU_EKLE = ".widget.SU_EKLE";
    static final String SU_AZALT = ".widget.SU_AZALT";

    @Override
    public void onReceive(Context c, Intent i) {
        String eylem = i == null ? null : i.getAction();
        if (eylem == null) return;
        boolean ekle = eylem.equals(c.getPackageName() + SU_EKLE);
        if (!ekle && !eylem.equals(c.getPackageName() + SU_AZALT)) return;
        if (ekle ? WidgetVeri.suEkle(c) : WidgetVeri.suAzalt(c)) {
            WidgetTaban.hepsiniGuncelle(c);
            KiloaWidgetPlugin.kuyrukDegisti();
        }
    }
}
