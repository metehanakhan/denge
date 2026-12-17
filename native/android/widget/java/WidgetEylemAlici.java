package io.github.denge.saglik;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Uygulamayı açmadan çalışan widget eylemleri (dışa kapalı alıcı; yalnız Kiloa'nın kendi PendingIntent'leri ulaşır).
 * SU_EKLE: bir bardak suyu kuyruğa ekler, widget'ları günceller, uygulama açıksa web tarafına haber verir.
 */
public class WidgetEylemAlici extends BroadcastReceiver {
    static final String SU_EKLE = ".widget.SU_EKLE";

    @Override
    public void onReceive(Context c, Intent i) {
        if (i == null || i.getAction() == null || !i.getAction().equals(c.getPackageName() + SU_EKLE)) return;
        if (WidgetVeri.suEkle(c)) {
            WidgetTaban.hepsiniGuncelle(c);
            KiloaWidgetPlugin.kuyrukDegisti();
        }
    }
}
