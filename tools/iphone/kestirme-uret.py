#!/usr/bin/env python3
"""Kiloa kestirmesi: iPhone'un Sağlık verisini (adım, uyku, kilo) metin olarak panoya koyar; Kiloa "Yapıştır" ile alır.
Biçim (js/iphoneSaglik.js okur): ilk satır KILOA1, sonra her satır TÜR|başlangıç|bitiş|değer|kaynak
  A = adım (güne gruplu toplam), U = uyku parçası (evre adıyla), K = kilo.
Kullanım: python3 tools/iphone/kestirme-uret.py Kiloa.shortcut  (imzasız çıkar; imza yalnız macOS: shortcuts sign --mode anyone)"""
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

def kestirme(gun=30):
    ad, adim = topla('A', 'Steps', gun, 'Day')
    uy, uyku = topla('U', 'Sleep', 14)
    ki, kilo = topla('K', 'Weight', gun)
    son = kimlik('son')
    return {
        'WFWorkflowActions': [
            eylem('comment', WFCommentActionText='Kiloa: son günlerin adım, uyku ve kilosunu panoya kopyalar. Hiçbir yere göndermez. Sonra Kiloa’yı aç ve Yapıştır’a dokun.'),
            *ad, *uy, *ki,
            eylem('gettext', UUID=son, WFTextActionText=metin(['KILOA1\n', adim, '\n', uyku, '\n', kilo])),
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
    with open(sys.argv[1], 'wb') as f: plistlib.dump(kestirme(), f, fmt=plistlib.FMT_BINARY)
