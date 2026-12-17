#!/usr/bin/env python3
"""120/widget: native/android/widget/res altındaki widget kaynaklarını üretir (renkler, boyutlar, metinler, çizimler,
yerleşimler, appwidget-provider bilgileri). Kaynaklar depoda; bu betik onları tek yerden yeniden yazmak içindir.
Kullanım: python tools/widget-kaynak.py native/android/widget/res
Önizleme PNG'leri ayrı: node tools/widget-onizleme.mjs --onizleme (maket: tools/widget-maket.html)."""
import os, sys
os.chdir(sys.argv[1])
def yaz(p, s):
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    open(p, 'w', encoding='utf-8', newline='\n').write('<?xml version="1.0" encoding="utf-8"?>\n' + s.strip() + '\n')
A = 'xmlns:android="http://schemas.android.com/apk/res/android"'
APOS = "\\'"

# ---------- Renkler ----------
renk = {
 # ad: (gündüz yedek, gece yedek, v31 gündüz, v31 gece)
 'wg_zemin': ('#F7FAF8', '#161C2D', 'system_neutral1_50', 'system_neutral1_900'),
 'wg_yazi': ('#14201B', '#F2F4F8', 'system_neutral1_900', 'system_neutral1_50'),
 'wg_yazi_2': ('#5E6B66', '#9AA3B8', 'system_neutral2_700', 'system_neutral2_200'),
 'wg_dugme': ('#E8EEEB', '#222A3E', 'system_accent2_100', 'system_accent2_800'),
 'wg_dugme_yazi': ('#14201B', '#F2F4F8', 'system_accent2_900', 'system_accent2_100'),
 # Vurgu (şimdiki öğün, "Tartı ekle"): dolu birincil renk; ikincil kaptan açıkça ayrılsın (öykünücüde ton farkı zayıftı)
 'wg_vurgu_zemin': ('#FF6B4A', '#FF7A5C', 'system_accent1_600', 'system_accent1_200'),
 'wg_vurgu_yazi': ('#FFFFFF', '#0E1322', 'system_accent1_0', 'system_accent1_800'),
 'wg_birincil': ('#FF6B4A', '#FF7A5C', 'system_accent1_600', 'system_accent1_200'),
 'wg_birincil_yazi': ('#FFFFFF', '#0E1322', 'system_accent1_0', 'system_accent1_800'),
}
sabit = {'wg_iyi': ('#14804F', '#5BE49B'), 'wg_dalga': ('#1F000000', '#33FFFFFF')}
def renkler(i, v31):
    sat = []
    for ad, r in renk.items():
        sat.append(f'    <color name="{ad}">{"@android:color/" + r[2 + i] if v31 else r[i]}</color>')
    if not v31:
        for ad, r in sabit.items(): sat.append(f'    <color name="{ad}">{r[i]}</color>')
    return '<resources>\n' + '\n'.join(sat) + '\n</resources>'
yaz('values/wg_renkler.xml', '<!-- Kiloa widget renkleri: yedek (Android 11 ve altı) gündüz. 12+ dinamik renk values-v31. -->\n' + renkler(0, False))
yaz('values-night/wg_renkler.xml', renkler(1, False))
yaz('values-v31/wg_renkler.xml', '<!-- Android 12+ Material You: sistemin dinamik paleti (duvar kâğıdından). -->\n' + renkler(0, True))
yaz('values-night-v31/wg_renkler.xml', renkler(1, True))

yaz('values/wg_boyutlar.xml', '''<resources>
    <dimen name="wg_yaricap">24dp</dimen>
    <dimen name="wg_ic_yaricap">16dp</dimen>
    <dimen name="wg_bosluk">14dp</dimen>
</resources>''')
yaz('values-v31/wg_boyutlar.xml', '''<!-- Android 12+: köşe yarıçapı sistemden (başlatıcıyla aynı). -->
<resources>
    <dimen name="wg_yaricap">@android:dimen/system_app_widget_background_radius</dimen>
    <dimen name="wg_ic_yaricap">@android:dimen/system_app_widget_inner_radius</dimen>
    <dimen name="wg_bosluk">14dp</dimen>
</resources>''')

M = {
 'wg_ozet_ad': 'Günün özeti', 'wg_ozet_aciklama': 'Kalan kalori, protein, su ve adım tek bakışta',
 'wg_hizli_ad': 'Hızlı ekle', 'wg_hizli_aciklama': 'Öğününe tek dokunuşla yemek ekle',
 'wg_su_ad': 'Su', 'wg_su_aciklama_secici': 'Dokun, uygulamayı açmadan bir bardak su ekle',
 'wg_kilo_ad': 'Kilo eğilimi', 'wg_kilo_aciklama': 'Son 14 günün eğilimi ve hedefe kalan',
 'wg_mebran_ad': 'Mebran', 'wg_mebran_aciklama': 'Günün koç notu ve tek dokunuşla soru',
 'wg_bos_ac': f'Kiloa{APOS}yı bir kez aç, widget dolsun', 'wg_bos_kurulum': 'Kurulumu bitir, widget dolsun',
 'wg_kcal_kaldi': 'kcal kaldı', 'wg_kcal_fazla': 'kcal fazla', 'wg_kcal_yedin': 'kcal yedin',
 'wg_hedef_kcal': 'Hedef %1$s', 'wg_ogun_sayisi': '%1$d öğün', 'wg_henuz_ogun_yok': 'Henüz öğün yok',
 'wg_bardak': 'bardak', 'wg_adim_yok': 'Bağlı değil', 'wg_protein': 'Protein', 'wg_su': 'Su', 'wg_adim': 'Adım',
 'wg_kahvalti': 'Kahvaltı', 'wg_ogle': 'Öğle', 'wg_aksam': 'Akşam', 'wg_ara': 'Ara öğün', 'wg_ekle': 'Ekle',
 'wg_ogun_ekle_aciklama': '%1$s: yemek ekle',
 'wg_su_aciklama': '%1$d / %2$d bardak su', 'wg_su_ekle_aciklama': 'Bir bardak su ekle',
 'wg_su_tamam': 'Hedef tamam', 'wg_bardak_su': 'bardak su',
 'wg_kilo_baslik': 'Kilo eğilimi', 'wg_son_14': 'Son 14 gün', 'wg_kilo_yok': 'Henüz tartı yok',
 'wg_kilo_eski': 'Son 14 günde tartı yok', 'wg_tarti_ekle': 'Tartı ekle', 'wg_hedef': 'Hedef', 'wg_hedefte': 'Hedeftesin',
 'wg_hedefe_kalan': 'Hedefe kalan', 'wg_bu_hafta': 'Bu hafta %1$s kg', 'wg_hafta_yok': 'Haftalık eğilim birikiyor',
 'wg_simdi_kg': 'Şimdi %1$s kg',
 'wg_koc_sabah': 'Günaydın. Kahvaltını yazalım mı?', 'wg_koc_yeni_gun': 'Yeni gün, temiz sayfa.',
 'wg_sor': '%1$s sor',
}
yaz('values/wg_metinler.xml', '<resources>\n' + '\n'.join(f'    <string name="{k}">{v}</string>' for k, v in M.items()) + '\n</resources>')

# ---------- Çizimler ----------
def dalga(ad, renk_ad, yaricap):
    yaz(f'drawable/{ad}.xml', f'''<ripple {A} android:color="@color/wg_dalga">
    <item>
        <shape android:shape="rectangle">
            <solid android:color="@color/{renk_ad}" />
            <corners android:radius="{yaricap}" />
        </shape>
    </item>
</ripple>''')
yaz('drawable/wg_zemin.xml', f'''<shape {A} android:shape="rectangle">
    <solid android:color="@color/wg_zemin" />
    <corners android:radius="@dimen/wg_yaricap" />
</shape>''')
dalga('wg_dugme', 'wg_dugme', '@dimen/wg_ic_yaricap')
dalga('wg_dugme_vurgu', 'wg_vurgu_zemin', '@dimen/wg_ic_yaricap')
dalga('wg_dugme_birincil', 'wg_birincil', '999dp')
def vektor(ad, yol, renk_ad='wg_dugme_yazi'):
    yaz(f'drawable/{ad}.xml', f'''<vector {A} android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
''' + '\n'.join(f'    <path android:fillColor="@color/{renk_ad}" android:pathData="{y}" />' for y in yol) + '\n</vector>')
vektor('wg_ikon_kahvalti', ['M4,8h12v4.5a5.5,5.5 0,0 1,-5.5,5.5h-1a5.5,5.5 0,0 1,-5.5,-5.5z',
    'M16,9h1.2a2.8,2.8 0,0 1,0,5.6H16v-1.7h1.2a1.1,1.1 0,0 0,0,-2.2H16z', 'M3,19.4h15v1.6H3z',
    'M8,2.6c0.9,1 0.9,2 0,3l1.2,0.9c1.3,-1.5 1.3,-3.3 0,-4.8z', 'M11.6,2.6c0.9,1 0.9,2 0,3l1.2,0.9c1.3,-1.5 1.3,-3.3 0,-4.8z'])
vektor('wg_ikon_ogle', ['M2.5,10.5h19a0.8,0.8 0,0 1,0.8,0.9a10.3,10.3 0,0 1,-20.6,0a0.8,0.8 0,0 1,0.8,-0.9z',
    'M8.2,3.2c-0.9,1.2 1.1,2 0,3.6l1.3,0.8c1.6,-2.3 -0.4,-3.1 0,-3.6z', 'M13.2,3.2c-0.9,1.2 1.1,2 0,3.6l1.3,0.8c1.6,-2.3 -0.4,-3.1 0,-3.6z'])
vektor('wg_ikon_aksam', ['M14.2,2.5a9.5,9.5 0,1 0,7.3 15.6a7.8,7.8 0,0 1,-7.3 -15.6z', 'M18.5,3.5l0.6,1.6 1.6,0.6 -1.6,0.6 -0.6,1.6 -0.6,-1.6 -1.6,-0.6 1.6,-0.6z'])
vektor('wg_ikon_ara', ['M12,7.4c-1.6,-1 -6.2,-1.4 -7.2,3.1c-1,4.6 2.1,10.5 5,10.5c1,0 1.3,-0.6 2.2,-0.6s1.2,0.6 2.2,0.6c2.9,0 6,-5.9 5,-10.5c-1,-4.5 -5.6,-4.1 -7.2,-3.1z',
    'M11.3,7.3c0.1,-2.3 1.3,-4 3.6,-4.6l0.4,1.4c-1.7,0.5 -2.5,1.6 -2.5,3.3z'])
# Vurgulu düğmenin (şimdiki öğün) simgesi: aynı şekil, vurgu yazı renginde (tint gerekmez, tema kendiliğinden döner)
import re as _re
for _o in ['kahvalti', 'ogle', 'aksam', 'ara']:
    _s = open(f'drawable/wg_ikon_{_o}.xml', encoding='utf-8').read().replace('@color/wg_dugme_yazi', '@color/wg_vurgu_yazi')
    open(f'drawable/wg_ikon_{_o}_vurgu.xml', 'w', encoding='utf-8', newline='\n').write(_s)
vektor('wg_ikon_arti', ['M11,5h2v6h6v2h-6v6h-2v-6H5v-2h6z'], 'wg_birincil_yazi')

# ---------- Yerleşimler ----------
KOK = 'android:id="@android:id/background" android:layout_width="match_parent" android:layout_height="match_parent" android:background="@drawable/wg_zemin" android:clipToOutline="true"'
def tv(id_, metin, boy, renk_ad='wg_yazi', yazi='sans-serif', ek=''):
    i = f'android:id="@+id/{id_}" ' if id_ else ''
    return (f'<TextView {i}android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="{metin}" '
            f'android:textSize="{boy}sp" android:textColor="@color/{renk_ad}" android:fontFamily="{yazi}" android:maxLines="1" '
            f'android:ellipsize="end" android:includeFontPadding="false" {ek}/>')
def img(id_, w, h, ek=''):
    return f'<ImageView android:id="@+id/{id_}" android:layout_width="{w}" android:layout_height="{h}" android:scaleType="fitCenter" android:importantForAccessibility="no" {ek}/>'

satirlar = ''
for ad, metin, deger in [('protein', '@string/wg_protein', '62 / 110 g'), ('su', '@string/wg_su', '5 / 8 bardak'), ('adim', '@string/wg_adim', '6.240 / 8.000')]:
    satirlar += f'''
        <LinearLayout android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1" android:orientation="horizontal" android:gravity="center_vertical">
            {img('halka_' + ad, '28dp', '28dp')}
            <LinearLayout android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:layout_marginStart="10dp" android:orientation="vertical">
                {tv(None, metin, 11, 'wg_yazi_2')}
                {tv('deger_' + ad, deger, 14, 'wg_yazi', 'sans-serif-medium', 'android:layout_marginTop="1dp"')}
            </LinearLayout>
        </LinearLayout>'''
yaz('layout/wg_ozet_genis.xml', f'''<LinearLayout {A} {KOK}
    android:orientation="horizontal" android:gravity="center_vertical" android:padding="@dimen/wg_bosluk">
    <FrameLayout android:layout_width="104dp" android:layout_height="104dp">
        {img('ozet_yay', 'match_parent', 'match_parent')}
        <LinearLayout android:layout_width="match_parent" android:layout_height="match_parent" android:orientation="vertical" android:gravity="center">
            {tv('ozet_sayi', '1.240', 26, 'wg_yazi', 'sans-serif-light')}
            {tv('ozet_etiket', '@string/wg_kcal_kaldi', 11, 'wg_yazi_2', 'sans-serif', 'android:layout_marginTop="2dp"')}
        </LinearLayout>
        {tv('ozet_alt', 'Hedef 2.100', 10, 'wg_yazi_2', 'sans-serif', 'android:layout_gravity="bottom|center_horizontal" android:layout_marginBottom="2dp"')}
    </FrameLayout>
    <LinearLayout android:layout_width="0dp" android:layout_height="match_parent" android:layout_weight="1" android:layout_marginStart="16dp"
        android:orientation="vertical" android:paddingTop="2dp" android:paddingBottom="2dp">{satirlar}
    </LinearLayout>
</LinearLayout>''')

kucuk = ''
for ad, deger in [('protein', '62 g'), ('su', '5/8'), ('adim', '6.240')]:
    kucuk += f'''
        <LinearLayout android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:orientation="vertical" android:gravity="center_horizontal">
            {img('halka_' + ad, '24dp', '24dp')}
            {tv('deger_' + ad, deger, 10, 'wg_yazi_2', 'sans-serif-medium', 'android:layout_marginTop="3dp"')}
        </LinearLayout>'''
yaz('layout/wg_ozet_kucuk.xml', f'''<LinearLayout {A} {KOK}
    android:orientation="vertical" android:gravity="center" android:padding="12dp">
    <FrameLayout android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1">
        {img('ozet_yay', 'match_parent', 'match_parent')}
        <LinearLayout android:layout_width="match_parent" android:layout_height="match_parent" android:orientation="vertical" android:gravity="center">
            {tv('ozet_sayi', '1.240', 22, 'wg_yazi', 'sans-serif-light', 'android:autoSizeTextType="uniform" android:autoSizeMinTextSize="14sp" android:autoSizeMaxTextSize="22sp"')}
            {tv('ozet_etiket', '@string/wg_kcal_kaldi', 10, 'wg_yazi_2')}
        </LinearLayout>
    </FrameLayout>
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="6dp" android:orientation="horizontal">{kucuk}
    </LinearLayout>
</LinearLayout>''')

dugmeler = ''
for o, ad in [('kahvalti', 'wg_kahvalti'), ('ogle', 'wg_ogle'), ('aksam', 'wg_aksam'), ('ara', 'wg_ara')]:
    dugmeler += f'''
    <LinearLayout android:id="@+id/hizli_{o}" android:layout_width="0dp" android:layout_height="match_parent" android:layout_weight="1"
        android:layout_marginStart="3dp" android:layout_marginEnd="3dp" android:background="@drawable/wg_dugme"
        android:orientation="vertical" android:gravity="center" android:paddingTop="4dp" android:paddingBottom="4dp">
        <ImageView android:id="@+id/hizli_ikon_{o}" android:layout_width="20dp" android:layout_height="20dp" android:src="@drawable/wg_ikon_{o}" android:importantForAccessibility="no" />
        {tv('hizli_ad_' + o, '@string/' + ad, 12, 'wg_dugme_yazi', 'sans-serif-medium', 'android:layout_marginTop="3dp"')}
        {tv('hizli_alt_' + o, '@string/wg_ekle', 10, 'wg_yazi_2', 'sans-serif', 'android:layout_marginTop="1dp"')}
    </LinearLayout>'''
yaz('layout/wg_hizli.xml', f'''<LinearLayout {A} {KOK}
    android:orientation="horizontal" android:padding="6dp">{dugmeler}
</LinearLayout>''')

yaz('layout/wg_su_kucuk.xml', f'''<FrameLayout {A} {KOK}>
    <LinearLayout android:layout_width="match_parent" android:layout_height="match_parent" android:orientation="vertical" android:gravity="center" android:padding="6dp">
        {img('su_bardak', '26dp', '32dp')}
        <LinearLayout android:layout_width="wrap_content" android:layout_height="wrap_content" android:orientation="horizontal" android:layout_marginTop="3dp" android:gravity="bottom">
            {tv('su_sayi', '5', 15, 'wg_yazi', 'sans-serif-medium')}
            {tv('su_toplam', '/8', 11, 'wg_yazi_2')}
        </LinearLayout>
    </LinearLayout>
    <FrameLayout android:layout_width="16dp" android:layout_height="16dp" android:layout_gravity="top|end" android:layout_margin="5dp" android:background="@drawable/wg_dugme_birincil">
        <ImageView android:layout_width="12dp" android:layout_height="12dp" android:layout_gravity="center" android:src="@drawable/wg_ikon_arti" android:importantForAccessibility="no" />
    </FrameLayout>
</FrameLayout>''')

yaz('layout/wg_su_genis.xml', f'''<LinearLayout {A} {KOK}
    android:orientation="horizontal" android:gravity="center_vertical" android:paddingStart="8dp" android:paddingEnd="8dp">
    <FrameLayout android:id="@+id/su_bardak_alan" android:layout_width="44dp" android:layout_height="match_parent" android:background="@drawable/wg_dugme">
        {img('su_bardak', '30dp', '38dp', 'android:layout_gravity="center"')}
    </FrameLayout>
    <LinearLayout android:id="@+id/su_yazi_alan" android:layout_width="0dp" android:layout_height="match_parent" android:layout_weight="1"
        android:orientation="vertical" android:gravity="center_vertical" android:paddingStart="10dp" android:paddingEnd="6dp">
        <LinearLayout android:layout_width="wrap_content" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="bottom">
            {tv('su_sayi', '5', 20, 'wg_yazi', 'sans-serif-medium')}
            {tv('su_toplam', '/8', 13, 'wg_yazi_2')}
            {tv('su_durum', '@string/wg_bardak_su', 11, 'wg_yazi_2', 'sans-serif', 'android:layout_marginStart="5dp"')}
        </LinearLayout>
        {tv('su_litre', '1,25 / 2,5 L', 11, 'wg_yazi_2', 'sans-serif', 'android:layout_marginTop="2dp"')}
    </LinearLayout>
    <FrameLayout android:id="@+id/su_arti" android:layout_width="40dp" android:layout_height="40dp" android:background="@drawable/wg_dugme_birincil">
        <ImageView android:layout_width="22dp" android:layout_height="22dp" android:layout_gravity="center" android:src="@drawable/wg_ikon_arti" android:importantForAccessibility="no" />
    </FrameLayout>
</LinearLayout>''')

yaz('layout/wg_kilo.xml', f'''<LinearLayout {A} {KOK}
    android:orientation="vertical" android:padding="@dimen/wg_bosluk">
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical">
        {tv(None, '@string/wg_kilo_baslik', 13, 'wg_yazi', 'sans-serif-medium', 'android:layout_weight="1"')}
        {tv(None, '@string/wg_son_14', 11, 'wg_yazi_2')}
    </LinearLayout>
    <LinearLayout android:id="@+id/kilo_dolu" android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1"
        android:layout_marginTop="6dp" android:orientation="horizontal" android:gravity="center_vertical">
        {img('kilo_grafik', '0dp', 'match_parent', 'android:layout_weight="1"')}
        <LinearLayout android:layout_width="108dp" android:layout_height="wrap_content" android:layout_marginStart="12dp" android:orientation="vertical">
            {tv('kilo_kalan_bas', '@string/wg_hedefe_kalan', 11, 'wg_yazi_2')}
            {tv('kilo_kalan', '12,4 kg', 24, 'wg_yazi', 'sans-serif-light', 'android:layout_marginTop="2dp"')}
            {tv('kilo_hafta', 'Bu hafta −0,4 kg', 11, 'wg_iyi', 'sans-serif-medium', 'android:layout_marginTop="4dp"')}
            {tv('kilo_simdi', 'Şimdi 98,2 kg', 11, 'wg_yazi_2', 'sans-serif', 'android:layout_marginTop="2dp" android:visibility="gone"')}
        </LinearLayout>
    </LinearLayout>
    <LinearLayout android:id="@+id/kilo_bos" android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1"
        android:orientation="vertical" android:gravity="center" android:visibility="gone">
        {tv('kilo_bos_yazi', '@string/wg_kilo_yok', 13, 'wg_yazi_2')}
        <FrameLayout android:id="@+id/kilo_tarti" android:layout_width="wrap_content" android:layout_height="36dp" android:layout_marginTop="8dp"
            android:background="@drawable/wg_dugme_vurgu" android:paddingStart="16dp" android:paddingEnd="16dp">
            {tv(None, '@string/wg_tarti_ekle', 13, 'wg_vurgu_yazi', 'sans-serif-medium', 'android:layout_gravity="center"')}
        </FrameLayout>
    </LinearLayout>
</LinearLayout>''')

MEBRAN_SOR = f'Mebran{APOS}a sor'
yaz('layout/wg_mebran.xml', f'''<LinearLayout {A} {KOK}
    android:orientation="vertical" android:padding="@dimen/wg_bosluk">
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical">
        {img('mebran_kure', '28dp', '28dp')}
        {tv('mebran_ad', 'Mebran', 12, 'wg_yazi_2', 'sans-serif-medium', 'android:layout_marginStart="8dp"')}
    </LinearLayout>
    <TextView android:id="@+id/mebran_cumle" android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1"
        android:layout_marginTop="6dp" android:gravity="center_vertical|start" android:text="1.240 kcal{APOS}in var." android:textColor="@color/wg_yazi"
        android:fontFamily="sans-serif-medium" android:textSize="17sp" android:maxLines="3" android:ellipsize="end"
        android:autoSizeTextType="uniform" android:autoSizeMinTextSize="12sp" android:autoSizeMaxTextSize="17sp" />
    {tv('mebran_soru', '“Akşama ne yesem?”', 12, 'wg_yazi_2', 'sans-serif', 'android:layout_marginBottom="6dp"')}
    <FrameLayout android:id="@+id/mebran_sor" android:layout_width="match_parent" android:layout_height="38dp" android:background="@drawable/wg_dugme_birincil">
        {tv('mebran_sor_yazi', MEBRAN_SOR, 13, 'wg_birincil_yazi', 'sans-serif-medium', 'android:layout_gravity="center"')}
    </FrameLayout>
</LinearLayout>''')

yaz('layout/wg_bos.xml', f'''<FrameLayout {A} {KOK} android:padding="@dimen/wg_bosluk">
    <TextView android:id="@+id/wg_bos_yazi" android:layout_width="match_parent" android:layout_height="match_parent" android:gravity="center"
        android:text="@string/wg_bos_ac" android:textColor="@color/wg_yazi_2" android:textSize="13sp" android:fontFamily="sans-serif-medium" android:maxLines="3" />
</FrameLayout>''')

# Önizleme: Android 12+ previewLayout gerçek yerleşimdir (örnek değerlerle); previewImage temaya göre PNG
# (drawable-nodpi gündüz, drawable-night-nodpi gece; HTML maketinden üretilir, tools/widget-onizleme.mjs).
def bilgi(tur, ilk, minW, minH, rW, rH, tW, tH, boyut='horizontal|vertical'):
    yaz(f'xml/wg_{tur}_bilgi.xml', f'''<appwidget-provider {A}
    android:minWidth="{minW}dp" android:minHeight="{minH}dp"
    android:minResizeWidth="{rW}dp" android:minResizeHeight="{rH}dp"
    android:targetCellWidth="{tW}" android:targetCellHeight="{tH}"
    android:resizeMode="{boyut}"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/{ilk}"
    android:previewLayout="@layout/{ilk}"
    android:previewImage="@drawable/wg_onizleme_{tur}"
    android:description="@string/wg_{tur}_aciklama{'_secici' if tur == 'su' else ''}"
    android:widgetCategory="home_screen" />''')
bilgi('ozet', 'wg_ozet_genis', 250, 110, 110, 110, 4, 2)
bilgi('hizli', 'wg_hizli', 250, 40, 180, 40, 4, 1, 'horizontal')
bilgi('su', 'wg_su_kucuk', 40, 40, 40, 40, 1, 1)
bilgi('kilo', 'wg_kilo', 250, 110, 180, 110, 4, 2)
bilgi('mebran', 'wg_mebran', 110, 110, 110, 110, 2, 2)

# PNG önizleme henüz yoksa geçici vektör (derleme kırılmasın)
for tur in ['ozet', 'hizli', 'su', 'kilo', 'mebran']:
    if not os.path.exists(f'drawable-nodpi/wg_onizleme_{tur}.png'):
        yaz(f'drawable/wg_onizleme_{tur}.xml', f'''<shape {A} android:shape="rectangle">
    <solid android:color="@color/wg_zemin" />
    <corners android:radius="24dp" />
    <size android:width="240dp" android:height="110dp" />
</shape>''')
    elif os.path.exists(f'drawable/wg_onizleme_{tur}.xml'):
        os.remove(f'drawable/wg_onizleme_{tur}.xml')
