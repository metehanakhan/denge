"""Kas hatları: ince yüzeyde (iki kez bölünmüş ağ) yumuşak kabartma. guc 0..1"""
import numpy as np, bpy
def yum(t,a,b):
    x=np.clip((t-a)/(b-a),0,1); return x*x*(3-2*x)
def kabart(b,gv,guc,zg,zgb):
    if guc<=0: return
    H=b['H']/100; bpy.context.view_layer.objects.active=gv; m=gv.modifiers['alt']; m.levels=2; bpy.ops.object.select_all(action='DESELECT'); gv.select_set(True); bpy.ops.object.modifier_apply(modifier='alt')
    me=gv.data; n=len(me.vertices); P=np.empty(n*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); N=np.empty(n*3); me.vertex_normals.foreach_get('vector',N); N=N.reshape(-1,3); kol=np.empty(n,np.float32); me.attributes['kol'].data.foreach_get('value',kol)
    e=b['cins']=='e'; u=np.abs(P[:,0])/H; z=P[:,2]/H; g=zg/H; gb=zgb/H; go=np.clip(1-kol*2.2,0,1); on=yum(-N[:,1],.05,.55)*go; ar=yum(N[:,1],.05,.55)*go; h=np.zeros(n); k=guc; k2=guc**1.6
    gs=lambda d,s:np.exp(-(d/s)**2)
    if e:
        # göğüs kası: yayvan levha, alt kenarı belirgin, köprücüğe doğru erir
        alt=g-.020+.030*np.clip((u-.020)/.075,0,1.3)**2; h+=on*k*.0062*yum(z-alt,-.002,.012)*(1-yum(z,g+.035,g+.075))*yum(u,.003,.014)*(1-yum(u,.090,.112))
        h-=on*k*.0022*gs(z-alt+.004,.006)*yum(u,.012,.03)*(1-yum(u,.085,.10))
        ks=g+.098+.10*np.clip(u-.02,0,.1); h+=on*k**.7*.0030*gs(z-ks,.0055)*yum(u,.008,.02)*(1-yum(u,.085,.11))
        a=k2
        for i,q in enumerate((.012,.045,.076)): h-=on*a*.0021*gs(z-(gb+q+.10*u),.0042)*(1-yum(u,.030,.043))*yum(u,.002,.008)
        h-=on*k*.0030*gs(u,.0045)*yum(z,gb-.03,gb+.01)*(1-yum(z,g-.03,g+.05)*.55)
        ls=.044+.004*np.sin((z-gb)*30); h-=on*k*.0030*gs(u-ls,.0060)*yum(z,gb-.045,gb-.005)*(1-yum(z,g-.045,g-.022))
        v=gb-.012-(.088-u)*1.05; h-=on*k*.0026*gs((z-v)*.7,.0050)*yum(u,.045,.058)*(1-yum(u,.082,.095))
        for i in range(3): h-=yum(-N[:,1],-.35,.25)*go*k2*.0018*gs(z-(g-.045-.022*i+.55*(u-.085)),.0045)*yum(u,.066,.076)*(1-yum(u,.090,.102))
        h-=ar*k*.0040*gs(u,.0075)*yum(z,gb-.02,gb+.03)*(1-yum(z,g+.07,g+.12)); h+=ar*k*.0030*gs(z-(g+.020-.25*u),.028)*yum(u,.025,.045)*(1-yum(u,.08,.10))
    else:
        h-=on*k*.0016*gs(u,.0050)*yum(z,gb-.02,gb+.01)*(1-yum(z,g-.06,g-.03)); ls=.042; h-=on*k*.0018*gs(u-ls,.0075)*yum(z,gb-.04,gb)*(1-yum(z,g-.06,g-.03))
    for t in 'LR':  # kol ve bacak: kemik eksenine göre
        y=1 if t=='L' else -1; q=lambda ad:np.array([b['kemik'][f'{ad}.{t}'][0][0],-b['kemik'][f'{ad}.{t}'][0][2],b['kemik'][f'{ad}.{t}'][0][1]])/100
        A,B=q('upperarm01'),q('lowerarm01'); d=B-A; L2=d@d; s=(P-A)@d/L2; r=P-A-s[:,None]*d; rn=r/np.maximum(np.linalg.norm(r,axis=1),1e-6)[:,None]; m=(kol>.3)*(P[:,0]*y>0); f=-rn[:,1]; di=rn[:,0]*y; o=.55 if not e else 1
        h+=m*o*k*(.0045*gs(s-.62,.17)*yum(f,.1,.8)-.0032*gs(s-(.44-.10*f),.045)*yum(di,-.1,.7)+.0030*gs(s-.20,.15)*yum(di,.2,.9)+.0034*gs(s-.50,.18)*yum(-f,.2,.9))
        A,B,C=q('upperleg01'),q('lowerleg01'),q('foot'); w=np.zeros(n,np.float32); me.attributes['bacak'].data.foreach_get('value',w); m=(w>.4)*(P[:,0]*y>0); d=B-A; s=(P-A)@d/(d@d); r=P-A-s[:,None]*d; rn=r/np.maximum(np.linalg.norm(r,axis=1),1e-6)[:,None]; f=-rn[:,1]; ici=-rn[:,0]*y
        h+=m*o*k*(.0045*gs(s-.80,.085)*gs(ici-.55,.40)*yum(f,.2,.7)+.0032*gs(s-.70,.12)*gs(ici+.60,.40)*yum(f,.2,.7)-.0024*gs(ici-.12,.14)*yum(f,.5,.9)*gs(s-.80,.10)+.0022*gs(s-1.0,.035)*yum(f,.75,.98))
        d=C-B; s=(P-B)@d/(d@d); r=P-B-s[:,None]*d; rn=r/np.maximum(np.linalg.norm(r,axis=1),1e-6)[:,None]; ici=-rn[:,0]*y; ark=rn[:,1]; h+=m*o*k*(.0030*gs(s-.28,.12)*yum(ark,.2,.8)*(1+.3*ici)-.0020*gs(s-.50,.07)*yum(ark,.4,.9))
    P+=N*h[:,None]; me.vertices.foreach_set('co',P.ravel()); me.update(); me.shade_smooth()
