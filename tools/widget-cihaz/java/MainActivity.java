package io.github.denge.saglik;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.util.Log;

/** Deneme uygulaması: widget'ın açtığı eylemi günlüğe yazar. */
public class MainActivity extends Activity {
    @Override protected void onCreate(Bundle b) { super.onCreate(b); yaz(getIntent()); }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); yaz(i); }
    private void yaz(Intent i) {
        Log.i("KILOAWG", "EYLEM " + i.getStringExtra("kiloa_widget") + "|" + i.getStringExtra("kiloa_widget_deger"));
        finish();
    }
}
