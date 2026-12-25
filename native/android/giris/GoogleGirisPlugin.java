package io.github.denge.saglik;

import android.os.CancellationSignal;
import androidx.core.content.ContextCompat;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

/**
 * Google ile giriş (25 Aralık 2026). Google, WebView içinden girişe izin vermez; bu eklenti telefonun kendi hesap seçicisini
 * açar (Credential Manager) ve Google'ın imzaladığı kimliği web tarafına verir (js/uyelik.js googleIleGir). Yalnız kullanıcı
 * düğmeye basınca çalışır. Kimlik günlüğe yazılmaz, telefonda saklanmaz; imzayı ve nonce'u sunucu denetler.
 * Reddetme kodları: "vazgecti" (kullanıcı kapattı), "google" (hesap seçici açılamadı ya da kimlik gelmedi).
 */
@CapacitorPlugin(name = "GoogleGiris")
public class GoogleGirisPlugin extends Plugin {

    /** istemci: web istemcisinin kimliği (herkese açık), nonce: rastgele sayının SHA-256 özeti */
    @PluginMethod
    public void gir(PluginCall call) {
        String istemci = call.getString("istemci", ""), nonce = call.getString("nonce", "");
        if (istemci == null || istemci.isEmpty() || nonce == null || nonce.isEmpty()) { call.reject("eksik bilgi", "google"); return; }
        try {
            GetCredentialRequest istek = new GetCredentialRequest.Builder()
                .addCredentialOption(new GetSignInWithGoogleOption.Builder(istemci).setNonce(nonce).build())
                .build();
            CredentialManager.create(getContext()).getCredentialAsync(getActivity(), istek, new CancellationSignal(),
                ContextCompat.getMainExecutor(getContext()),
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    @Override
                    public void onResult(GetCredentialResponse sonuc) { bitir(call, sonuc.getCredential()); }

                    @Override
                    public void onError(GetCredentialException e) {
                        boolean kapatti = e instanceof GetCredentialCancellationException;
                        call.reject(kapatti ? "vazgecildi" : "giris acilamadi", kapatti ? "vazgecti" : "google");
                    }
                });
        } catch (RuntimeException e) {
            call.reject("giris acilamadi", "google");
        }
    }

    private void bitir(PluginCall call, Credential c) {
        try {
            if (c instanceof CustomCredential && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) {
                JSObject r = new JSObject();
                r.put("kimlik", GoogleIdTokenCredential.createFrom(c.getData()).getIdToken());
                call.resolve(r);
                return;
            }
        } catch (RuntimeException e) { /* kimlik okunamadı: aşağıda reddedilir */ }
        call.reject("kimlik gelmedi", "google");
    }
}
