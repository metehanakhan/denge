import re,sys,glob,os
os.makedirs('h',exist_ok=True)
SH=('path','circle','rect','ellipse','use','polygon')
for f in glob.glob('s/*.svg'):
    k=os.path.basename(f)[:-4]; s=open(f).read().replace('viewBox="undefined"','viewBox="10 210 360 330"')
    open(f'h/{k}.renk.svg','w').write(s)
    # defs ve clipPath dışındaki biçimler sıra renkleriyle boyanır
    dis=[]; 
    for m in re.finditer(r'<defs>.*?</defs>|<clipPath.*?</clipPath>',s,re.S): dis.append(m.span())
    n=[0]
    def opa(t):
        m=re.search(r'[ "](?:fill-)?opacity="([\d.]+)"',t); return float(m[1]) if m else 1
    say=len([1 for m in re.finditer(r'<(path|circle|rect|ellipse|use|polygon)\b[^>]*>',s) if not any(a<=m.start()<b for a,b in dis)])
    def d(m):
        if any(a<=m.start()<b for a,b in dis): return m[0]
        t=m[0]; n[0]+=1
        cizgi=re.search(r'stroke="(?!none)',t) and re.search(r'fill="none"',t)
        if (m[1]=='ellipse' and 'fill=' not in t and n[0]<140) or opa(t)<.55 or 'url(#ttr' in t or (m[1] in('circle','ellipse') and n[0]<110 and (opa(t)<.95 or re.search(r'fill="#(FFF|fff|FFE|FEF|FFD|F[4-9])',t)) and re.search(r'cy="(\d\d|[123]\d\d)[".]',t)): return t.replace('<'+m[1],'<'+m[1]+' display="none"',1)
        if n[0]<=3 and m[1]=='rect' and re.search(r'width="(3[89]\d|[4-9]\d\d)',t) and 'y="-' in t: r=0
        else: r=n[0]
        c='#%02x%02x40'%(r>>8,r&255)
        t=re.sub(r' (?:fill-|stroke-)?opacity="[^"]*"','',t)
        if cizgi: t=re.sub(r'stroke="[^"]*"',f'stroke="{c}"',t)
        else:
            t=re.sub(r' stroke="[^"]*"','',t); t=re.sub(r'fill="[^"]*"',f'fill="{c}"',t) if 'fill="' in t else t.replace('<'+m[1],f'<{m[1]} fill="{c}"',1)
        return t
    q=re.sub(r'<(path|circle|rect|ellipse|use|polygon)\b[^>]*>',d,s)
    q=re.sub(r'(<g[^>]*?) opacity="[^"]*"',r'\1',q).replace('<svg ','<svg shape-rendering="crispEdges" ',1); q=re.sub(r'(<g[^>]*?) fill="[^"]*"',r'\1',q)
    open(f'h/{k}.sira.svg','w').write(q)
