#!/usr/bin/env python3
"""Ana ekran widget'larının kaynaklarını üretir: renkler, metinler, çizimler, yerleşimler, sağlayıcı bilgileri.
Kullanım: python3 tools/widget-kaynak.py native/android/widget/res
Üretilen XML'ler depoda durur; elle değiştirme, burayı değiştir. Yazı tipi (res/font) ve önizleme PNG'leri ayrıdır:
önizlemeler öykünücüdeki gerçek widget'tan kesilir (tools/widget-cihaz/kes.py)."""
import glob, os, sys
os.chdir(sys.argv[1])
for f in [x for d in ('drawable', 'layout', 'xml', 'values', 'values-night', 'values-v31', 'values-night-v31') for x in glob.glob(d + '/wg_*.xml')]:
    os.remove(f)
def yaz(p, s):
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    open(p, 'w', encoding='utf-8', newline='\n').write('<?xml version="1.0" encoding="utf-8"?>\n' + s.strip() + '\n')
A = 'xmlns:android="http://schemas.android.com/apk/res/android"'
APOS = "\\'"

# ---------- Renkler (css/app.css Gün ve Gece belirteçleri) ----------
RENK = {  # ad: (gün, gece)
 'wg_zemin': ('#FFFFFF', '#121829'), 'wg_kenar': ('#1414201B', '#1FFFFFFF'),
 'wg_yazi': ('#14201B', '#F2F4F8'), 'wg_yazi_2': ('#5E6B66', '#A9B2C6'),
 'wg_kutu': ('#EFF3F1', '#17FFFFFF'), 'wg_iz': ('#1F14201B', '#24FFFFFF'),
 'wg_iyi': ('#14804F', '#5BE49B'), 'wg_iyi_zemin': ('#1F1A9E62', '#295BE49B'), 'wg_dalga': ('#1F000000', '#33FFFFFF'),
 'wg_murekkep': ('#14201B', '#0E1322'),
 'wg_mercan_1': ('#FF9A6B', '#FF9A6B'), 'wg_mercan_2': ('#FF6B4A', '#FF6460'),
 'wg_su_1': ('#5AA7FF', '#7CC4FF'), 'wg_su_2': ('#2F74E0', '#3D8BFD'),
 'wg_kalori': ('#B8391C', '#FF8D6A'), 'wg_protein': ('#7C4CE8', '#B48CFF'), 'wg_su_renk': ('#2A6DD8', '#7CC4FF'),
 'wg_adim': ('#14804F', '#5BE49B'),
 'wg_c_protein': ('#8B5CF6', '#B48CFF'), 'wg_c_adim': ('#22B573', '#5BE49B'), 'wg_c_kilo': ('#F2A900', '#FFC857'),
 'wg_isik_kalori': ('#38FF8A5C', '#99A8433E'), 'wg_isik_kalori_son': ('#00FF8A5C', '#00A8433E'),
 'wg_isik_su': ('#333D8BFD', '#803069C0'), 'wg_isik_su_son': ('#003D8BFD', '#003069C0'),
 'wg_isik_kilo': ('#38FFC857', '#668F6A20'), 'wg_isik_kilo_son': ('#00FFC857', '#008F6A20'),
 'wg_isik_mebran': ('#338B5CF6', '#8A5B2FD6'), 'wg_isik_mebran_son': ('#008B5CF6', '#005B2FD6'),
}
for i, d in enumerate(['values', 'values-night']):
    yaz(f'{d}/wg_renkler.xml', '<resources>\n' + '\n'.join(f'    <color name="{k}">{v[i]}</color>' for k, v in RENK.items()) + '\n</resources>')
yaz('values/wg_boyutlar.xml', '<resources>\n    <dimen name="wg_yaricap">24dp</dimen>\n    <dimen name="wg_ic_yaricap">16dp</dimen>\n</resources>')
yaz('values-v31/wg_boyutlar.xml', '''<!-- Android 12+: köşe yarıçapı sistemden (başlatıcıyla aynı). -->
<resources>
    <dimen name="wg_yaricap">@android:dimen/system_app_widget_background_radius</dimen>
    <dimen name="wg_ic_yaricap">@android:dimen/system_app_widget_inner_radius</dimen>
</resources>''')

M = {
 'wg_ozet_ad': 'Bugün', 'wg_ozet_aciklama': 'Daha ne kadar yiyebilirsin; öğün ve su eklemek tek dokunuş',
 'wg_hizli_ad': 'Öğünler', 'wg_hizli_aciklama': 'Neyi yazdın, sırada ne var; dokun ve ekle',
 'wg_su_ad': 'Su', 'wg_su_aciklama_secici': 'Kaç bardak içtin; uygulamayı açmadan ekle ya da geri al',
 'wg_kilo_ad': 'Hedefe yol', 'wg_kilo_aciklama': 'Yolun ne kadarı bitti, bu hafta ne değişti',
 'wg_mebran_ad': 'Sıradaki adım', 'wg_mebran_aciklama': 'Şimdi yapılacak tek şey ve düğmesi',
 'wg_bos_ac': f'Kiloa{APOS}yı bir kez aç, burası dolsun', 'wg_bos_kurulum': 'Kurulumu bitir, burası dolsun', 'wg_ac': f'Kiloa{APOS}yı aç',
 'wg_kcal_kaldi': 'kcal kaldı', 'wg_kcal_fazla': 'kcal fazla', 'wg_kcal_yedin': 'kcal yedin',
 'wg_yedin_hedef': '%1$s / %2$s', 'wg_bu_hafta_baslik': 'Son 7 gün', 'wg_ort': 'Ortalama %1$s kcal',
 'wg_protein': 'Protein', 'wg_su': 'Su', 'wg_adim': 'Adım', 'wg_gram': '%1$s / %2$s g', 'wg_bolu': '%1$s / %2$s',
 'wg_kahvalti': 'Kahvaltı', 'wg_ogle': 'Öğle', 'wg_aksam': 'Akşam', 'wg_ara': 'Ara öğün',
 'wg_ekle': 'Ekle', 'wg_ad_ekle': '%1$s ekle', 'wg_yemegi': '%1$s yemeği', 'wg_kcal': '%1$s kcal', 'wg_yemek_ekle': 'Yemek ekle',
 'wg_ne_yedin': 'Ne yedin?', 'wg_barkod': 'Barkod tara', 'wg_yazildi': '%1$s yazıldı, %2$s kcal',
 'wg_su_aciklama': '%2$d bardaktan %1$d tanesi içildi', 'wg_su_ekle_aciklama': 'Bir bardak su ekle', 'wg_su_azalt_aciklama': 'Son bardağı geri al',
 'wg_su_toplam': '/ %1$d bardak', 'wg_su_toplam_kisa': '/ %1$d', 'wg_su_kaldi': '%1$d bardak kaldı', 'wg_su_kaldi_kisa': '%1$d kaldı', 'wg_su_tamam': 'Hedef tamam',
 'wg_kilo_yok': 'İlk tartını ekle, yolun burada çizilsin', 'wg_kilo_eski': 'Son 14 günde tartı yok', 'wg_tarti_ekle': 'Tartı ekle',
 'wg_hedefte': 'Hedeftesin', 'wg_hedefe_kalan': 'Hedefe kalan', 'wg_kg': '%1$s kg', 'wg_kaldi_kucuk': 'hedefe kaldı', 'wg_bitti_kucuk': 'yol bitti', 'wg_hafta_kg': 'Bu hafta %1$s kg',
 'wg_hafta_yok': 'Haftalık değişim birikiyor', 'wg_hafta_az': 'Bu hafta azaldı', 'wg_hafta_art': 'Bu hafta arttı', 'wg_hafta_ayni': 'Bu hafta aynı',
 'wg_yuzde': '%%%1$d', 'wg_yuzde_tamam': 'Yolun %%%1$d kadarı bitti', 'wg_yol': 'Hedefe yol', 'wg_simdi_kg': 'Şimdi %1$s kg', 'wg_son_14': 'Son 14 gün',
 'wg_tarti_bugun': 'Bugün tartıldın', 'wg_tarti_dun': 'Son tartı dün', 'wg_tarti_once': 'Son tartı %1$d gün önce', 'wg_kilo_baslik': 'Kilo eğilimi',
 'wg_s_tarti': 'Tartılma zamanı', 'wg_s_tarti_alt': 'Son tartın %1$d gün önceydi',
 'wg_s_kahvalti': 'Sıra kahvaltıda', 'wg_s_ogle': 'Sıra öğle yemeğinde', 'wg_s_aksam': 'Sıra akşam yemeğinde', 'wg_s_ara': 'Sıra ara öğünde', 'wg_s_sahur': 'Sıra sahurda', 'wg_s_iftar': 'Sıra iftarda', 'wg_s_ogun_alt': '%1$s kcal yerin var', 'wg_s_ogun_yaz': 'Yediğini yaz, gerisi kolay',
 'wg_s_su': 'Bir bardak su iyi gider', 'wg_s_su_alt': 'Bugün %1$d / %2$d bardak',
 'wg_s_doldu': 'Bugünün hedefi doldu', 'wg_s_doldu_alt': 'Yarın yeni bir gün',
 'wg_s_iyi': 'Her şey yolunda', 'wg_s_gece': 'Günü kapatabilirsin', 'wg_s_gece_alt': 'Bugün %1$d öğün yazdın', 'wg_s_gece_yok': 'Yarın görüşürüz',
 'wg_s_su_dugme': '1 bardak içtim', 'wg_sor': '%1$s sor',
}
yaz('values/wg_metinler.xml', '<resources>\n' + '\n'.join(f'    <string name="{k}">{v}</string>' for k, v in M.items()) + '\n</resources>')

# ---------- Çizimler ----------
R_DIS, R_IC = '@dimen/wg_yaricap', '@dimen/wg_ic_yaricap'
def kose(r): return f'<corners android:radius="{r}" />'
# Zemin: düz renk + konu ışıltısı + ince kenar (uygulamadaki Bugün ekranı ve kartlarla aynı dil)
for ad, konu, cx, cy, r in [('kalori', 'kalori', '20%', '45%', '85%p'), ('su', 'su', '50%', '100%', '85%p'), ('su_genis', 'su', '100%', '50%', '190%p'), ('kilo', 'kilo', '100%', '0%', '85%p'), ('mebran', 'mebran', '0%', '0%', '85%p')]:
    yaz(f'drawable/wg_zemin_{ad}.xml', f'''<layer-list {A}>
    <item><shape android:shape="rectangle"><solid android:color="@color/wg_zemin" />{kose(R_DIS)}</shape></item>
    <item><shape android:shape="rectangle"><gradient android:type="radial" android:centerX="{cx}" android:centerY="{cy}" android:gradientRadius="{r}"
        android:startColor="@color/wg_isik_{konu}" android:endColor="@color/wg_isik_{konu}_son" />{kose(R_DIS)}</shape></item>
    <item><shape android:shape="rectangle"><stroke android:width="1dp" android:color="@color/wg_kenar" />{kose(R_DIS)}</shape></item>
</layer-list>''')
def dugme(ad, dolgu, r, kenar=''):
    yaz(f'drawable/{ad}.xml', f'''<ripple {A} android:color="@color/wg_dalga">
    <item><shape android:shape="rectangle">{dolgu}{kenar}{kose(r)}</shape></item>
</ripple>''')
def duz(r): return f'<solid android:color="@color/{r}" />'
def degrade(a, b): return f'<gradient android:angle="0" android:startColor="@color/{a}" android:endColor="@color/{b}" />'
dugme('wg_dugme_ana', degrade('wg_mercan_1', 'wg_mercan_2'), '999dp')
dugme('wg_kutu_ana', degrade('wg_mercan_1', 'wg_mercan_2'), R_IC)
dugme('wg_dugme_su', degrade('wg_su_1', 'wg_su_2'), '999dp')
dugme('wg_dugme_yan', duz('wg_kutu'), '999dp', '<stroke android:width="1dp" android:color="@color/wg_kenar" />')
dugme('wg_kutu_yan', duz('wg_kutu'), R_IC)
dugme('wg_kutu_secili', duz('wg_kutu'), R_IC, '<stroke android:width="1.5dp" android:color="@color/wg_mercan_2" />')
yaz('drawable/wg_cip.xml', f'<shape {A} android:shape="rectangle">{duz("wg_kutu")}{kose("999dp")}</shape>')
yaz('drawable/wg_cip_iyi.xml', f'<shape {A} android:shape="rectangle">{duz("wg_iyi_zemin")}{kose("999dp")}</shape>')
for konu, a, b in [('protein', 'wg_c_protein', 'wg_c_protein'), ('su', 'wg_su_1', 'wg_su_2'), ('adim', 'wg_c_adim', 'wg_c_adim'), ('kilo', 'wg_c_kilo', 'wg_c_kilo')]:
    yaz(f'drawable/wg_cubuk_{konu}.xml', f'''<layer-list {A}>
    <item android:id="@android:id/background"><shape android:shape="rectangle">{duz("wg_iz")}{kose("999dp")}</shape></item>
    <item android:id="@android:id/progress"><scale android:scaleWidth="100%" android:scaleGravity="start"><shape android:shape="rectangle">{degrade(a, b)}{kose("999dp")}</shape></scale></item>
</layer-list>''')

# Simgeler: uygulamanın küçük ikon ailesi (js/ui.js): 24 birim, yuvarlak uçlu çizgi, yumuşak dolgulu gövde. (yol, dolgu)
def daire(cx, cy, r): return f'M{cx - r},{cy}a{r},{r} 0,1 0,{2 * r} 0a{r},{r} 0,1 0,{-2 * r} 0z'
IK = {
 'kahvalti': [('M7.2,15.5a4.8,4.8 0,0 1,9.6 0z', 1), ('M3.5,19h17M12,4.5v2.6M5.2,8.6l1.8,1.8M18.8,8.6l-1.8,1.8M2.8,15.5h1.6M19.6,15.5h1.6', 0)],
 'ogle': [(daire(12, 12, 4.4), 1), ('M12,2.8v2.2M12,19v2.2M2.8,12h2.2M19,12h2.2M5.5,5.5l1.6,1.6M16.9,16.9l1.6,1.6M18.5,5.5l-1.6,1.6M7.1,16.9l-1.6,1.6', 0)],
 'aksam': [('M19.9,14.5A8.3,8.3 0,1 1,9.5 4.1a6.7,6.7 0,0 0,10.4 10.4z', 1)],
 'ara': [('M12,8c-1.8,-1.3 -6.6,-1 -7,3.6c-0.4,4.4 2.6,8.9 4.9,8.9c0.9,0 1.2,-0.5 2.1,-0.5s1.2,0.5 2.1,0.5c2.3,0 5.3,-4.5 4.9,-8.9c-0.4,-4.6 -5.2,-4.9 -7,-3.6z', 1), ('M12,8c0,-2.4 1,-4 3,-4.6', 0)],
 'bul': [(daire(10.7, 10.7, 6.7), 1), ('M15.6,15.6L20.5,20.5', 0)],
 'barkod': [('M3.5,8V6.5a3,3 0,0 1,3 -3H8M16,3.5h1.5a3,3 0,0 1,3 3V8M20.5,16v1.5a3,3 0,0 1,-3 3H16M8,20.5H6.5a3,3 0,0 1,-3 -3V16M8,8.5v7M12,8.5v7M16,8.5v7', 0)],
 'damla': [('M12,3.3c3.7,4.3 6.3,7.5 6.3,10.9a6.3,6.3 0,0 1,-12.6 0c0,-3.4 2.6,-6.6 6.3,-10.9z', 1), ('M9,14.6a3,3 0,0 0,2.7 2.7', 0)],
 'adim': [('M7.3,3.6c1.9,0 2.8,2 2.6,4.5c-0.1,1.8 -0.7,3.1 -1,4.2H5.5C5.1,11 4.7,9.7 4.8,7.9C5,5.4 5.9,3.6 7.3,3.6z', 1),
          ('M16.7,7.3c-1.9,0 -2.8,2 -2.6,4.5c0.1,1.8 0.7,3.1 1,4.2h3.4c0.4,-1.3 0.8,-2.6 0.7,-4.4c-0.2,-2.5 -1.1,-4.3 -2.5,-4.3z', 1), ('M6,15.6h2.6M15.4,19.3H18', 0)],
 'protein': [('M12,3.4c3.6,0 6.4,5 6.4,9.6a6.4,6.4 0,0 1,-12.8 0c0,-4.6 2.8,-9.6 6.4,-9.6z', 1), (daire(12, 13.4, 2.4), 0)],
 'kilo': [('M7.5,3.8h9a3.7,3.7 0,0 1,3.7 3.7v9a3.7,3.7 0,0 1,-3.7 3.7h-9a3.7,3.7 0,0 1,-3.7 -3.7v-9a3.7,3.7 0,0 1,3.7 -3.7z', 1), ('M8.2,10.4a4.6,4.6 0,0 1,7.6 0zM12,10.4l1.2,-2', 0)],
 'arti': [('M12,5.5v13M5.5,12h13', 0)], 'eksi': [('M5.5,12h13', 0)], 'onay': [('M5,12.6l4.6,4.6L19.2,7.4', 0)],
 'sohbet': [('M12,4a8,7.4 0,0 0,-6.6 11.6l-0.9,3.9l4.1,-1.2a8.6,8.6 0,0 0,3.4 0.7a8,7.5 0,0 0,0 -15z', 1)],
}
def simge(ad, kaynak, renk_ad, kalin=1.9):
    yol = ''.join(f'\n    <path android:pathData="{y}" android:strokeColor="@color/{renk_ad}" android:strokeWidth="{kalin}" android:strokeLineCap="round" android:strokeLineJoin="round"'
                  + (f' android:fillColor="@color/{renk_ad}" android:fillAlpha="0.2"' if d else '') + ' />' for y, d in IK[kaynak])
    yaz(f'drawable/wg_ik_{ad}.xml', f'<vector {A} android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">{yol}\n</vector>')
for o in ['kahvalti', 'ogle', 'aksam', 'ara']:
    simge(o, o, 'wg_kalori'); simge(o + '_koyu', o, 'wg_murekkep')
for ad, kaynak, r in [('bul', 'bul', 'wg_yazi_2'), ('damla', 'damla', 'wg_su_renk'), ('damla_koyu', 'damla', 'wg_murekkep'), ('adim', 'adim', 'wg_adim'),
                      ('protein', 'protein', 'wg_protein'), ('kilo_koyu', 'kilo', 'wg_murekkep'), ('sohbet_koyu', 'sohbet', 'wg_murekkep')]:
    simge(ad, kaynak, r)
simge('arti_koyu', 'arti', 'wg_murekkep', 2.4); simge('arti', 'arti', 'wg_yazi', 2.2); simge('arti_su', 'arti', 'wg_su_renk', 2.4); simge('eksi', 'eksi', 'wg_yazi', 2.2); simge('onay', 'onay', 'wg_iyi', 2.6)

# ---------- Yerleşim parçaları ----------
MP, WC = 'match_parent', 'wrap_content'
def b(w, h, ek=''): return f'android:layout_width="{w}" android:layout_height="{h}" {ek}'
def kok(tur, konu, ek): return f'<{tur} {A} android:id="@android:id/background" {b(MP, MP)} android:background="@drawable/wg_zemin_{konu}" android:clipToOutline="true" {ek}>'
def tv(id_, metin, boy, renk='wg_yazi', kalin=False, ek='', w=WC, h=WC, satir=1):
    i = f'android:id="@+id/{id_}" ' if id_ else ''
    aile = 'sans-serif-medium' if kalin else 'sans-serif'
    return (f'<TextView {i}{b(w, h)} android:text="{metin}" android:textSize="{boy}sp" android:textColor="@color/{renk}" android:fontFamily="{aile}" '
            f'android:maxLines="{satir}" android:ellipsize="end" android:includeFontPadding="false" {ek}/>')
def img(id_, w, h, ek='', src=''):
    i = f'android:id="@+id/{id_}" ' if id_ else ''
    s = f'android:src="@drawable/{src}" ' if src else ''
    return f'<ImageView {i}{b(w, h)} {s}android:importantForAccessibility="no" {ek}/>'
def dugme_v(id_, zemin, ikon, metin_id, metin, renk, w, h, ek='', ikon_id=None, boy=14):
    yazi = tv(metin_id, metin, boy, renk, True, 'android:layout_marginStart="7dp"') if metin else ''
    return f'''<LinearLayout android:id="@+id/{id_}" {b(w, h)} android:orientation="horizontal" android:gravity="center" android:background="@drawable/{zemin}" android:paddingStart="10dp" android:paddingEnd="10dp" {ek}>
        {img(ikon_id, '19dp', '19dp', '', ikon)}{yazi}
    </LinearLayout>'''

# ---------- 1. Bugün ----------
def satirlar(ara='0dp'):
    s = ''
    for ad, metin, deger, ik in [('protein', '@string/wg_protein', '45 / 142 g', 'protein'), ('su', '@string/wg_su', '6 / 13', 'damla'), ('adim', '@string/wg_adim', '7.440 / 9.000', 'adim')]:
        s += f'''
    <LinearLayout android:id="@+id/satir_{ad}" {b(MP, '0dp')} android:layout_weight="1" android:orientation="vertical" android:gravity="center_vertical">
        <LinearLayout {b(MP, WC)} android:orientation="horizontal" android:gravity="center_vertical">
            {img(None, '16dp', '16dp', '', 'wg_ik_' + ik)}
            {tv('ad_' + ad, metin, 12, 'wg_yazi_2', False, 'android:layout_weight="1" android:layout_marginStart="6dp"', '0dp')}
            {tv('deger_' + ad, deger, 13, 'wg_yazi', True)}
        </LinearLayout>
        <ProgressBar android:id="@+id/cubuk_{ad}" style="?android:attr/progressBarStyleHorizontal" {b(MP, '5dp')} android:layout_marginTop="6dp" android:max="1000" android:progress="500"
            android:progressDrawable="@drawable/wg_cubuk_{ad}" android:importantForAccessibility="no" />
    </LinearLayout>'''
    return s
ust = lambda boy: f'''<LinearLayout {b(MP, '0dp')} android:layout_weight="1" android:orientation="horizontal" android:gravity="center_vertical">
        {img('ozet_gosterge', boy, MP, 'android:scaleType="fitCenter"')}
        <LinearLayout {b('0dp', MP)} android:layout_weight="1" android:layout_marginStart="16dp" android:orientation="vertical">{satirlar()}
        </LinearLayout>
    </LinearLayout>'''
eylem = f'''<LinearLayout {b(MP, '44dp')} android:layout_marginTop="10dp" android:orientation="horizontal">
        {dugme_v('ozet_ogun', 'wg_dugme_ana', 'wg_ik_arti_koyu', 'ozet_ogun_yazi', '@string/wg_yemek_ekle', 'wg_murekkep', '0dp', MP, 'android:layout_weight="1"')}
        {dugme_v('ozet_su', 'wg_dugme_yan', 'wg_ik_damla', 'ozet_su_yazi', '+1', 'wg_yazi', '76dp', MP, 'android:layout_marginStart="8dp"')}
    </LinearLayout>'''
yaz('layout/wg_ozet_genis.xml', kok('LinearLayout', 'kalori', 'android:orientation="vertical" android:padding="14dp"') + ust('122dp') + '</LinearLayout>')
yaz('layout/wg_ozet_buyuk.xml', kok('LinearLayout', 'kalori', 'android:orientation="vertical" android:padding="14dp"') + ust('140dp') + eylem + '</LinearLayout>')
yaz('layout/wg_ozet_dev.xml', kok('LinearLayout', 'kalori', 'android:orientation="vertical" android:padding="16dp"') + ust('150dp') + f'''
    <LinearLayout {b(MP, WC)} android:layout_marginTop="8dp" android:orientation="horizontal" android:gravity="center_vertical">
        {tv(None, '@string/wg_bu_hafta_baslik', 12, 'wg_yazi', True, 'android:layout_weight="1"', '0dp')}
        {tv('hafta_ort', '', 12, 'wg_yazi_2')}
    </LinearLayout>
    {img('ozet_hafta', MP, '84dp', 'android:scaleType="fitCenter" android:layout_marginTop="6dp"')}
    ''' + eylem + '</LinearLayout>')
yaz('layout/wg_ozet_kucuk.xml', kok('FrameLayout', 'kalori', 'android:padding="8dp"') + img('ozet_gosterge', MP, MP, 'android:scaleType="fitCenter"') + '</FrameLayout>')
yaz('layout/wg_ozet_dik.xml', kok('LinearLayout', 'kalori', 'android:orientation="vertical" android:padding="12dp"')
    + img('ozet_gosterge', MP, '0dp', 'android:layout_weight="1" android:scaleType="fitCenter"')
    + dugme_v('ozet_ogun', 'wg_dugme_ana', 'wg_ik_arti_koyu', 'ozet_ogun_yazi', '@string/wg_yemek_ekle', 'wg_murekkep', MP, '42dp', 'android:layout_marginTop="8dp"', boy=13) + '</LinearLayout>')

# ---------- 2. Öğünler ----------
OG = ['kahvalti', 'ogle', 'aksam', 'ara']
def ogun_kutu(o, bos='3dp'):
    return f'''
    <LinearLayout android:id="@+id/hizli_{o}" {b('0dp', MP)} android:layout_weight="1" android:layout_marginStart="{bos}" android:layout_marginEnd="{bos}" android:background="@drawable/wg_kutu_yan"
        android:orientation="vertical" android:gravity="center">
        {img('hizli_ikon_' + o, '22dp', '22dp', '', 'wg_ik_' + o)}
        {tv('hizli_ad_' + o, '@string/wg_' + o, 12, 'wg_yazi', True, 'android:layout_marginTop="5dp"')}
        <LinearLayout android:id="@+id/hizli_durum_{o}" {b(WC, WC)} android:layout_marginTop="3dp" android:orientation="horizontal" android:gravity="center_vertical">
            {img('hizli_onay_' + o, '12dp', '12dp', 'android:layout_marginEnd="3dp"', 'wg_ik_onay')}
            {tv('hizli_alt_' + o, '@string/wg_ekle', 11, 'wg_yazi_2')}
        </LinearLayout>
    </LinearLayout>'''
def ogun_genis(o):
    return f'''
    <LinearLayout android:id="@+id/hizli_genis_{o}" {b('0dp', MP)} android:layout_weight="2.5" android:layout_marginStart="3dp" android:layout_marginEnd="3dp" android:background="@drawable/wg_kutu_ana"
        android:orientation="horizontal" android:gravity="center" android:paddingStart="8dp" android:paddingEnd="8dp" android:visibility="gone">
        {img('hizli_genis_ikon_' + o, '26dp', '26dp', 'android:layout_marginEnd="9dp"', f'wg_ik_{o}_koyu')}
        <LinearLayout {b(WC, WC)} android:orientation="vertical">
            {tv('hizli_genis_ad_' + o, '@string/wg_' + o, 15, 'wg_murekkep', True)}
            {tv('hizli_genis_alt_' + o, '@string/wg_yemek_ekle', 12, 'wg_murekkep', False, 'android:layout_marginTop="2dp"')}
        </LinearLayout>
    </LinearLayout>'''
yaz('layout/wg_hizli.xml', kok('LinearLayout', 'kalori', 'android:orientation="horizontal" android:padding="7dp"') + ''.join(ogun_kutu(o) + ogun_genis(o) for o in OG) + '\n</LinearLayout>')
yaz('layout/wg_hizli_buyuk.xml', kok('LinearLayout', 'kalori', 'android:orientation="vertical" android:padding="12dp"') + f'''
    <LinearLayout {b(MP, '52dp')} android:orientation="horizontal">
        <LinearLayout android:id="@+id/hizli_ara_kutu" {b('0dp', MP)} android:layout_weight="1" android:background="@drawable/wg_dugme_yan" android:orientation="horizontal" android:gravity="center_vertical" android:paddingStart="16dp" android:paddingEnd="12dp">
            {img('hizli_bul_ikon', '20dp', '20dp', 'android:layout_marginEnd="10dp"', 'wg_ik_bul')}
            {tv('hizli_ara_yazi', '@string/wg_ne_yedin', 15, 'wg_yazi_2')}
        </LinearLayout>
        <FrameLayout android:id="@+id/hizli_barkod" {b('52dp', MP)} android:layout_marginStart="8dp" android:background="@drawable/wg_dugme_ana">
            {img(None, '24dp', '24dp', 'android:layout_gravity="center"', 'wg_ik_barkod_koyu')}
        </FrameLayout>
    </LinearLayout>
    <LinearLayout {b(MP, '0dp')} android:layout_weight="1" android:layout_marginTop="10dp" android:orientation="horizontal">''' + ''.join(ogun_kutu(o) for o in OG) + '\n    </LinearLayout>\n</LinearLayout>')
simge('barkod_koyu', 'barkod', 'wg_murekkep', 2)

# ---------- 3. Su ----------
yaz('layout/wg_su_kucuk.xml', kok('FrameLayout', 'su', '') + f'''
    {img('su_zemin', MP, MP, 'android:scaleType="fitXY"')}
    <LinearLayout {b(MP, MP)} android:orientation="vertical" android:gravity="center">
        {img('su_sayi', WC, WC, 'android:adjustViewBounds="true"')}
        {tv('su_toplam', '/ 13', 12, 'wg_yazi', True, 'android:layout_marginTop="1dp"')}
    </LinearLayout>
    {img('su_arti_ikon', '18dp', '18dp', 'android:layout_gravity="top|end" android:layout_margin="9dp"', 'wg_ik_arti')}
</FrameLayout>''')
yaz('layout/wg_su_genis.xml', kok('LinearLayout', 'su_genis', 'android:orientation="horizontal" android:gravity="center_vertical" android:paddingStart="14dp" android:paddingEnd="10dp"') + f'''
    <LinearLayout android:id="@+id/su_yazi_alan" {b('0dp', MP)} android:layout_weight="1" android:orientation="vertical" android:gravity="center_vertical">
        <LinearLayout {b(MP, WC)} android:orientation="horizontal" android:gravity="center_vertical">
            {img('su_sayi', WC, WC, 'android:adjustViewBounds="true"')}
            <LinearLayout {b('0dp', WC)} android:layout_weight="1" android:layout_marginStart="7dp" android:orientation="vertical">
                {tv('su_toplam', '/ 13 bardak', 12, 'wg_yazi', True)}
                {tv('su_kalan', '7 bardak kaldı', 11, 'wg_yazi_2', False, 'android:layout_marginTop="2dp"')}
            </LinearLayout>
        </LinearLayout>
        {img('su_haplar', MP, WC, 'android:adjustViewBounds="true" android:scaleType="fitStart" android:layout_marginTop="8dp"')}
    </LinearLayout>
    <FrameLayout android:id="@+id/su_eksi" {b('40dp', '44dp')} android:layout_marginStart="10dp" android:background="@drawable/wg_dugme_yan">{img(None, '18dp', '18dp', 'android:layout_gravity="center"', 'wg_ik_eksi')}</FrameLayout>
    <FrameLayout android:id="@+id/su_arti" {b('52dp', '44dp')} android:layout_marginStart="8dp" android:background="@drawable/wg_dugme_su">{img(None, '22dp', '22dp', 'android:layout_gravity="center"', 'wg_ik_arti_koyu')}</FrameLayout>
</LinearLayout>''')
yaz('layout/wg_su_buyuk.xml', kok('FrameLayout', 'su', '') + f'''
    {img('su_zemin', MP, MP, 'android:scaleType="fitXY"')}
    <LinearLayout {b(MP, MP)} android:orientation="vertical" android:padding="12dp">
        <LinearLayout android:id="@+id/su_yazi_alan" {b(MP, '0dp')} android:layout_weight="1" android:orientation="vertical" android:gravity="center">
            {img('su_sayi', WC, WC, 'android:adjustViewBounds="true"')}
            {tv('su_toplam', '/ 13 bardak', 14, 'wg_yazi', True, 'android:layout_marginTop="4dp"')}
            {tv('su_kalan', '7 bardak kaldı', 12, 'wg_yazi', False, 'android:layout_marginTop="4dp"')}
        </LinearLayout>
        <LinearLayout {b(MP, '44dp')} android:orientation="horizontal">
            <FrameLayout android:id="@+id/su_eksi" {b('0dp', MP)} android:layout_weight="2" android:layout_marginEnd="8dp" android:background="@drawable/wg_dugme_su_yan">{img(None, '18dp', '18dp', 'android:layout_gravity="center"', 'wg_ik_eksi')}</FrameLayout>
            <FrameLayout android:id="@+id/su_arti" {b('0dp', MP)} android:layout_weight="3" android:background="@drawable/wg_dugme_su_ana">{img(None, '22dp', '22dp', 'android:layout_gravity="center"', 'wg_ik_arti_su')}</FrameLayout>
        </LinearLayout>
    </LinearLayout>
</FrameLayout>''')
# Suyun üstündeki düğmeler: her doluluk düzeyinde okunur (dolu zemin)
dugme('wg_dugme_su_ana', duz('wg_zemin'), '999dp')
dugme('wg_dugme_su_yan', duz('wg_zemin'), '999dp')

# ---------- 4. Hedefe yol ----------
cip = lambda: f'<TextView android:id="@+id/kilo_hafta" {b(WC, WC)} android:text="" android:textSize="12sp" android:textColor="@color/wg_iyi" android:fontFamily="sans-serif-medium" android:maxLines="1" android:includeFontPadding="false" android:background="@drawable/wg_cip_iyi" android:paddingStart="10dp" android:paddingEnd="10dp" android:paddingTop="6dp" android:paddingBottom="6dp" />'
tarti = lambda ek='': f'<FrameLayout android:id="@+id/kilo_tarti" {b(WC, "32dp")} android:background="@drawable/wg_dugme_ana" android:paddingStart="13dp" android:paddingEnd="13dp" android:visibility="gone" {ek}>{tv(None, "@string/wg_tarti_ekle", 12, "wg_murekkep", True, "android:layout_gravity=" + chr(34) + "center" + chr(34))}</FrameLayout>'
cubuk = f'<ProgressBar android:id="@+id/kilo_cubuk" style="?android:attr/progressBarStyleHorizontal" {b(MP, "6dp")} android:max="1000" android:progress="240" android:progressDrawable="@drawable/wg_cubuk_kilo" android:importantForAccessibility="no" '
yaz('layout/wg_kilo.xml', kok('LinearLayout', 'kilo', 'android:orientation="horizontal" android:gravity="center_vertical" android:padding="14dp"') + f'''
    <LinearLayout {b(WC, WC)} android:orientation="vertical">
        {tv('kilo_baslik', '@string/wg_hedefe_kalan', 12, 'wg_yazi_2')}
        {img('kilo_sayi', WC, WC, 'android:adjustViewBounds="true" android:layout_marginTop="4dp" android:layout_marginBottom="7dp"')}
        {cip()}{tarti()}
    </LinearLayout>
    <LinearLayout {b('0dp', MP)} android:layout_weight="1" android:layout_marginStart="14dp" android:orientation="vertical">
        {img('kilo_grafik', MP, '0dp', 'android:layout_weight="1" android:scaleType="fitXY"')}
        {cubuk}android:layout_marginTop="8dp" />
    </LinearLayout>
</LinearLayout>''')
yaz('layout/wg_kilo_buyuk.xml', kok('LinearLayout', 'kilo', 'android:orientation="vertical" android:padding="16dp"') + f'''
    <LinearLayout {b(MP, WC)} android:orientation="horizontal" android:gravity="top">
        <LinearLayout {b('0dp', WC)} android:layout_weight="1" android:orientation="vertical">
            {tv('kilo_baslik', '@string/wg_hedefe_kalan', 12, 'wg_yazi_2')}
            {img('kilo_sayi', WC, WC, 'android:adjustViewBounds="true" android:layout_marginTop="4dp"')}
        </LinearLayout>
        {cip()}{tarti()}
    </LinearLayout>
    {img('kilo_grafik', MP, '0dp', 'android:layout_weight="1" android:scaleType="fitXY" android:layout_marginTop="6dp" android:layout_marginBottom="8dp"')}
    {cubuk}/>
    <LinearLayout {b(MP, WC)} android:layout_marginTop="7dp" android:orientation="horizontal">
        {tv('kilo_yol', '', 12, 'wg_yazi', True, 'android:layout_weight="1"', '0dp')}
        {tv('kilo_son', '', 12, 'wg_yazi_2')}
    </LinearLayout>
</LinearLayout>''')
yaz('layout/wg_kilo_kucuk.xml', kok('LinearLayout', 'kilo', 'android:orientation="vertical" android:gravity="center_horizontal" android:padding="12dp"') + f'''
    {img('kilo_halka', MP, '0dp', 'android:layout_weight="1" android:scaleType="fitCenter"')}
    <LinearLayout android:id="@+id/kilo_alt" {b(WC, WC)} android:layout_marginTop="8dp" android:orientation="vertical" android:gravity="center_horizontal">{cip()}{tarti()}</LinearLayout>
</LinearLayout>''')

# ---------- 5. Sıradaki adım ----------
sor = lambda w, h, ek='', boy=14: dugme_v('mebran_dugme', 'wg_dugme_ana', 'wg_ik_arti_koyu', 'mebran_dugme_yazi', '@string/wg_yemek_ekle', 'wg_murekkep', w, h, ek, 'mebran_dugme_ikon', boy)
yaz('layout/wg_mebran.xml', kok('LinearLayout', 'mebran', 'android:orientation="vertical" android:padding="14dp"') + f'''
    <LinearLayout {b(MP, '0dp')} android:layout_weight="1" android:orientation="vertical">
        <LinearLayout android:id="@+id/mebran_bas" {b(WC, WC)} android:orientation="horizontal" android:gravity="center_vertical">
            {img('mebran_kure', '40dp', '40dp')}
            {tv('mebran_ad', '@string/wg_mebran_ad', 12, 'wg_yazi_2', False, 'android:layout_marginStart="9dp"')}
        </LinearLayout>
        <TextView android:id="@+id/mebran_cumle" {b(MP, '0dp')} android:layout_weight="1" android:layout_marginTop="8dp" android:gravity="bottom|start" android:text="" android:textColor="@color/wg_yazi" android:fontFamily="sans-serif-medium"
            android:textSize="20sp" android:maxLines="3" android:ellipsize="end" android:autoSizeTextType="uniform" android:autoSizeMinTextSize="13sp" android:autoSizeMaxTextSize="20sp" />
        {tv('mebran_alt', '', 13, 'wg_yazi_2', False, 'android:layout_marginTop="4dp" android:layout_marginBottom="12dp"', satir=2)}
    </LinearLayout>
    {sor(MP, '44dp', '', 13)}
</LinearLayout>''')
yaz('layout/wg_mebran_kisa.xml', kok('LinearLayout', 'mebran', 'android:orientation="vertical" android:padding="10dp"') + f'''
    <LinearLayout {b(MP, '0dp')} android:layout_weight="1" android:orientation="horizontal" android:gravity="center_vertical">
        <FrameLayout android:id="@+id/mebran_bas" {b(WC, WC)}>{img('mebran_kure', '26dp', '26dp')}</FrameLayout>
        {tv('mebran_cumle', '', 13, 'wg_yazi', True, 'android:layout_marginStart="7dp"', satir=3)}
    </LinearLayout>
    {sor(MP, '38dp', '', 12)}
</LinearLayout>''')
yaz('layout/wg_mebran_serit.xml', kok('LinearLayout', 'mebran', 'android:orientation="horizontal" android:gravity="center_vertical" android:paddingStart="12dp" android:paddingEnd="10dp"') + f'''
    <FrameLayout android:id="@+id/mebran_bas" {b(WC, WC)}>{img('mebran_kure', '40dp', '40dp')}</FrameLayout>
    <LinearLayout {b('0dp', WC)} android:layout_weight="1" android:layout_marginStart="11dp" android:layout_marginEnd="8dp" android:orientation="vertical">
        {tv('mebran_cumle', '', 15, 'wg_yazi', True, satir=2)}
        {tv('mebran_alt', '', 12, 'wg_yazi_2', False, 'android:layout_marginTop="3dp"')}
    </LinearLayout>
    {sor(WC, '44dp', '', 13)}
</LinearLayout>''')

# ---------- Boş durum (kurulum bitmedi, tartı yok) ve ilk yerleşim ----------
def bos(ad, konu, dugme_metin):
    yaz(f'layout/{ad}.xml', kok('LinearLayout', konu, 'android:orientation="vertical" android:gravity="center" android:padding="12dp"') + f'''
    {tv('wg_bos_yazi', '@string/wg_bos_ac', 14, 'wg_yazi', True, 'android:gravity="center"', satir=3)}
    <FrameLayout android:id="@+id/wg_bos_dugme" {b(WC, '38dp')} android:layout_marginTop="10dp" android:background="@drawable/wg_dugme_ana" android:paddingStart="16dp" android:paddingEnd="16dp">
        {tv(None, dugme_metin, 13, 'wg_murekkep', True, 'android:layout_gravity="center"')}
    </FrameLayout>
</LinearLayout>''')
bos('wg_bos', 'kalori', '@string/wg_ac'); bos('wg_kilo_bos', 'kilo', '@string/wg_tarti_ekle')
yaz('layout/wg_ilk.xml', kok('FrameLayout', 'kalori', '') + '</FrameLayout>')

# Seçicide görünen örnek: öykünücüdeki gerçek widget'ın görüntüsü (tema başına bir PNG). previewLayout yok: göstergeler
# bitmap olduğu için boş yerleşim yarım görünürdü.
def bilgi(tur, minW, minH, rW, rH, tW, tH):
    yaz(f'xml/wg_{tur}_bilgi.xml', f'''<appwidget-provider {A}
    android:minWidth="{minW}dp" android:minHeight="{minH}dp"
    android:minResizeWidth="{rW}dp" android:minResizeHeight="{rH}dp"
    android:targetCellWidth="{tW}" android:targetCellHeight="{tH}"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/wg_ilk"
    android:previewImage="@drawable/wg_onizleme_{tur}"
    android:description="@string/wg_{tur}_aciklama{'_secici' if tur == 'su' else ''}"
    android:widgetCategory="home_screen" />''')
bilgi('ozet', 250, 110, 110, 110, 4, 2)
bilgi('hizli', 250, 40, 180, 40, 4, 1)
bilgi('su', 40, 40, 40, 40, 1, 1)
bilgi('kilo', 250, 110, 110, 110, 4, 2)
bilgi('mebran', 110, 110, 110, 40, 2, 2)
