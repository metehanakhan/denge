package io.github.denge.saglik;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/**
 * Görsel paylaşma ve galeriye kaydetme (24 Aralık 2026). Android WebView'da Web Share ve blob indirme yoktur; bu eklenti
 * telefonun kendi paylaşma penceresini açar. Yalnız kullanıcı düğmeye basınca çalışır, izin istemez, ağa çıkmaz.
 * Her hata "reject" olur; web tarafı (js/paylas.js) kullanıcıya söyler.
 */
@CapacitorPlugin(name = "Paylas")
public class PaylasPlugin extends Plugin {

    private byte[] veri(PluginCall call) {
        String v = call.getString("veri", "");
        return v == null || v.isEmpty() ? new byte[0] : Base64.decode(v, Base64.DEFAULT);
    }

    private String ad(PluginCall call) {
        String a = call.getString("ad", "kiloa.png");
        return (a == null ? "kiloa.png" : a).replaceAll("[^A-Za-z0-9._-]", "-");
    }

    private String tur(PluginCall call) {
        return ad(call).endsWith(".jpg") ? "image/jpeg" : "image/png";
    }

    /** hedef: "instagram" ise ve kuruluysa resim doğrudan ona verilir; değilse telefonun paylaşma penceresi açılır */
    @PluginMethod
    public void paylas(PluginCall call) {
        try {
            byte[] b = veri(call);
            if (b.length == 0) { call.reject("veri yok"); return; }
            Context c = getContext();
            File klasor = new File(c.getCacheDir(), "paylas");
            if (!klasor.exists() && !klasor.mkdirs()) { call.reject("klasor acilamadi"); return; }
            File f = new File(klasor, ad(call));
            try (OutputStream o = new FileOutputStream(f)) { o.write(b); }
            Uri u = FileProvider.getUriForFile(c, c.getPackageName() + ".fileprovider", f);
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType(tur(call));
            i.putExtra(Intent.EXTRA_STREAM, u);
            i.setClipData(ClipData.newRawUri("", u));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            if ("instagram".equals(call.getString("hedef", ""))) {
                try {
                    i.setPackage("com.instagram.android");
                    getActivity().startActivity(i);
                    call.resolve();
                    return;
                } catch (ActivityNotFoundException e) {
                    i.setPackage(null);
                }
            }
            Intent secici = Intent.createChooser(i, call.getString("baslik", "Kiloa"));
            secici.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(secici);
            call.resolve();
        } catch (IOException | RuntimeException e) {
            call.reject("paylasilamadi", e);
        }
    }

    /** Galeri: Resimler/Kiloa. Android 9 ve altında depolama izni gerekirdi; orada reddeder, web tarafı paylaşmaya yönlendirir */
    @PluginMethod
    public void kaydet(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) { call.reject("desteklenmiyor"); return; }
        ContentResolver cr = getContext().getContentResolver();
        Uri u = null;
        try {
            byte[] b = veri(call);
            if (b.length == 0) { call.reject("veri yok"); return; }
            ContentValues d = new ContentValues();
            d.put(MediaStore.Images.Media.DISPLAY_NAME, ad(call));
            d.put(MediaStore.Images.Media.MIME_TYPE, tur(call));
            d.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Kiloa");
            u = cr.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, d);
            if (u == null) { call.reject("kaydedilemedi"); return; }
            try (OutputStream o = cr.openOutputStream(u)) {
                if (o == null) throw new IOException("akis yok");
                o.write(b);
            }
            call.resolve(new JSObject());
        } catch (IOException | RuntimeException e) {
            if (u != null) { try { cr.delete(u, null, null); } catch (RuntimeException x) { /* yarım kayıt silinemedi */ } }
            call.reject("kaydedilemedi", e);
        }
    }
}
