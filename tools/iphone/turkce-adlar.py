"""Simülatörün içindeki Kestirmeler çevirilerinden Türkçe adları çıkarır (anlatım metni gerçek ekranla aynı olsun)."""
import os, plistlib, sys
ARA = ['Find Health Samples', 'Find ${health samples}', 'health samples', 'Group by', 'Group By', 'Fill Missing', 'Repeat with Each', 'Copy to Clipboard', 'Combine Text', 'Text', 'Show Notification',
  'Steps', 'Sleep', 'Weight', 'Core', 'Deep', 'REM', 'Asleep', 'In Bed', 'Awake', 'Start Date', 'End Date', 'Type', 'Value', 'Source', 'is in the last', 'Day', 'Get Details of Health Sample',
  'Add Shortcut', 'Always Allow', 'Allow Once', "Don't Allow", 'Don’t Allow', 'Allow Untrusted Shortcuts', 'Add to Home Screen', 'Open as Web App', 'Add', 'Add All', 'Add to Calendar', 'Share', 'Paste', 'Edit Actions…', 'Turn On All', 'Allow']
out = {}
def ekle(k, v, yer):
    if isinstance(v, str): out.setdefault(k, {}).setdefault(v, os.path.basename(os.path.dirname(yer)) + '/' + os.path.basename(yer))
for kok in sys.argv[1:]:
    for d, _, fs in os.walk(kok):
        for f in fs:
            y = os.path.join(d, f)
            try:
                if f.endswith('.loctable'):
                    p = plistlib.load(open(y, 'rb')); tr, en = p.get('tr'), p.get('en') or p.get('en_US') or {}
                elif f.endswith('.strings') and '/tr.lproj/' in y:
                    tr = plistlib.load(open(y, 'rb'))
                    ey = next((e for e in (y.replace('/tr.lproj/', '/%s.lproj/' % l) for l in ('en', 'English', 'Base')) if os.path.exists(e)), None)
                    en = plistlib.load(open(ey, 'rb')) if ey else {}
                else: continue
                for k, v in (tr or {}).items():
                    for a in ARA:
                        if k == a or en.get(k) == a: ekle(a, v, y)
            except Exception: pass
for a in ARA: print(a, '=>', out.get(a))
