#!/usr/bin/env python3
"""Kiloa kestirmesi: iPhone'un Sağlık verisini metin olarak panoya koyar; Kiloa "Yapıştır" ile alır.
Biçim (js/iphoneSaglik.js coz() okur): ilk satır KILOA1, sonra her satır HARF|başlangıç|bitiş|değer|kaynak. Harfler: TURLER.
T (tansiyon) ve E (egzersiz) satırını Kiloa okur ama kestirme üretmez: Sağlık Örneklerini Bul'un tansiyonu tek satırda verdiği,
egzersiz için ayrı bir bul eylemi olduğu doğrulanmadı. Onlar dışa aktarma dosyasından (js/appleDosya.js) gelir.
Kullanım: python3 tools/iphone/kestirme-uret.py [--temel] Kiloa.shortcut  (imzasız çıkar; imza yalnız macOS: shortcuts sign --mode anyone)
--temel: yalnız adı iOS'tan doğrulanmış türler (adım, uyku, kilo). Bir tür adı yanlışsa kestirme orada durabilir; o zaman bununla üret."""
import plistlib, sys, uuid

def kimlik(ad): return str(uuid.uuid5(uuid.NAMESPACE_URL, 'kiloa-kestirme/' + ad)).upper()
EYLEM = 'is.workflow.actions.'
YER = '\ufffc'

def eylem(ad, **p): return {'WFWorkflowActionIdentifier': EYLEM + ad, 'WFWorkflowActionParameters': p}
def cikti(ad, kim): return {'Type': 'ActionOutput', 'OutputName': ad, 'OutputUUID': kim}
def ek(v): return {'Value': v, 'WFSerializationType': 'WFTextTokenAttachment'}

def metin(parcalar):
    """Düz yazı ve değişkenlerden belirteçli metin; konumlar UTF-16 birimiyle sayılır."""
    s, yer = '', {}
    for p in parcalar:
        if isinstance(p, str): s += p
        else:
            yer['{%d, 1}' % (len(s.encode('utf-16-le')) // 2)] = p
            s += YER
    return {'Value': {'string': s, 'attachmentsByRange': yer}, 'WFSerializationType': 'WFTextTokenString'}

def oge(ozellik, tarih=False):
    a = [{'Type': 'WFPropertyVariableAggrandizement', 'PropertyName': ozellik}]
    if tarih: a.append({'Type': 'WFDateFormatVariableAggrandizement', 'WFDateFormatStyle': 'ISO 8601', 'WFISO8601IncludeTime': True})
    return {'Type': 'Variable', 'VariableName': 'Repeat Item', 'Aggrandizements': a}

def bul(kod, tur, gun, grup=None):
    satir = lambda op, ozellik, deger: {'Bounded': True, 'Operator': op, 'Property': ozellik, 'Removable': False, 'Values': deger}
    p = {
        'UUID': kimlik('bul-' + kod),
        'WFContentItemFilter': {'WFSerializationType': 'WFContentPredicateTableTemplate', 'Value': {
            'WFActionParameterFilterPrefix': 1, 'WFContentPredicateBoundedDate': False,
            'WFActionParameterFilterTemplates': [
                satir(4, 'Type', {'Enumeration': {'Value': tur, 'WFSerializationType': 'WFStringSubstitutableState'}}),
                satir(1001, 'Start Date', {'Number': str(gun), 'Unit': 16}),
            ]}},
    }
    if grup: p['WFHKSampleFilteringGroupBy'] = grup
    return eylem('filter.health.quantity', **p)

def topla(kod, tur, gun, grup=None):
    dongu, satirlar = kimlik('dongu-' + kod), kimlik('satirlar-' + kod)
    return [
        bul(kod, tur, gun, grup),
        eylem('repeat.each', GroupingIdentifier=dongu, WFControlFlowMode=0, WFInput=ek(cikti('Health Samples', kimlik('bul-' + kod)))),
        eylem('gettext', UUID=kimlik('satir-' + kod), WFTextActionText=metin([f'{kod}|', oge('Start Date', True), '|', oge('End Date', True), '|', oge('Value'), '|', oge('Source')])),
        eylem('repeat.each', GroupingIdentifier=dongu, WFControlFlowMode=2, UUID=kimlik('sonuc-' + kod)),
        eylem('text.combine', UUID=satirlar, WFTextSeparator='New Lines', text=ek(cikti('Repeat Results', kimlik('sonuc-' + kod)))),
    ], cikti('Combined Text', satirlar)

# (harf, tür adı, gün, gruplama). İlk üçü iOS 26.5'in kendi çevirilerinde görüldü (turkce-adlar.py).
TEMEL = [('A', 'Steps', 30, 'Day'), ('U', 'Sleep', 14, None), ('K', 'Weight', 30, None)]
# Aşağıdakilerin adı Kestirmeler'de doğrulanmadı; Sağlık uygulamasının İngilizce adlarıdır.
EK = [
    ('H', 'Heart Rate', 14, 'Day'),                    # doğrulanmadı; güne gruplanınca günün ortalamasını verdiği varsayıldı
    ('N', 'Resting Heart Rate', 30, None),             # doğrulanmadı
    ('V', 'Heart Rate Variability', 30, None),         # doğrulanmadı
    ('O', 'Blood Oxygen', 14, 'Day'),                  # doğrulanmadı; "Oxygen Saturation" da olabilir
    ('Y', 'Body Fat Percentage', 30, None),            # doğrulanmadı
    ('M', 'Walking + Running Distance', 30, 'Day'),    # doğrulanmadı
    ('C', 'Active Energy', 30, 'Day'),                 # doğrulanmadı; "Active Calories" da olabilir
    ('R', 'Flights Climbed', 30, 'Day'),               # doğrulanmadı
    ('S', 'Respiratory Rate', 14, 'Day'),              # doğrulanmadı
    ('X', 'Cardio Fitness', 90, None),                 # doğrulanmadı; "VO2 Max" da olabilir. Seyrek ölçülür, süresi uzun
]
TURLER = TEMEL + EK

def kestirme(turler=TURLER):
    eylemler, parcalar = [], ['KILOA1']
    for t in turler:
        e, sonuc = topla(*t)
        eylemler += e
        parcalar += ['\n', sonuc]
    son = kimlik('son')
    return {
        'WFWorkflowActions': [
            eylem('comment', WFCommentActionText='Kiloa: son günlerin sağlık verisini panoya kopyalar. Hiçbir yere göndermez. Sonra Kiloa’yı aç ve Yapıştır’a dokun.'),
            *eylemler,
            eylem('gettext', UUID=son, WFTextActionText=metin(parcalar)),
            eylem('setclipboard', WFInput=ek(cikti('Text', son)), WFLocalOnly=True),
            eylem('notification', WFNotificationActionTitle='Kiloa', WFNotificationActionBody='Verin hazır. Kiloa’yı aç ve Yapıştır’a dokun.', WFNotificationActionSound=False),
        ],
        'WFWorkflowClientVersion': '2302.0.4', 'WFWorkflowMinimumClientVersion': 900, 'WFWorkflowMinimumClientVersionString': '900',
        'WFWorkflowIcon': {'WFWorkflowIconGlyphNumber': 59511, 'WFWorkflowIconStartColor': 4282601983},
        'WFWorkflowHasOutputFallback': False, 'WFWorkflowHasShortcutInputVariables': False,
        'WFWorkflowImportQuestions': [], 'WFWorkflowInputContentItemClasses': [], 'WFWorkflowOutputContentItemClasses': [],
        'WFWorkflowTypes': [], 'WFQuickActionSurfaces': [],
    }

if __name__ == '__main__':
    yer = [a for a in sys.argv[1:] if a != '--temel']
    with open(yer[0], 'wb') as f: plistlib.dump(kestirme(TEMEL if '--temel' in sys.argv else TURLER), f, fmt=plistlib.FMT_BINARY)
