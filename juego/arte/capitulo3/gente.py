"""Los secundarios del capitulo 3. El cuerpo, el esqueleto, la mandibula y las animaciones son los de ../capitulo2/gente.py:
este archivo solo agrega las fichas nuevas y lo propio de cada uno, y corre aquel. Disenos propios.
Uso: blender -b --factory-startup -P gente.py -- ../../public <florian|tuerca|taxista|olmedo|marinero> [carpeta de prueba]
Escribe personajes/<quien>/<quien>.glb y .json, y retratos/<quien>.webp"""
from pathlib import Path
FICHAS3 = {
  'florian':  dict(pierna=.78, tronco=.60, an=.172, pz=.0,  brazo=.62, lx=.085, craneo=(.122,.134,.168), quijada=(.074,.084,.058), saco='3E5A4A', solapa='22352C', pant='2A3530', pelo='4A2F22', acento='A77FC4', ojo='E6B8FF', falda=.20),
  'tuerca':   dict(pierna=.56, tronco=.58, an=.262, pz=.06, brazo=.58, lx=.12,  craneo=(.160,.150,.142), quijada=(.112,.108,.062), saco='A4532A', solapa='6E3418', pant='3C4A57', pelo='8C8C90', acento='D9A62E', ojo='FFD36A', falda=.10),
  'taxista':  dict(pierna=.64, tronco=.58, an=.205, pz=.05, brazo=.58, lx=.10,  craneo=(.142,.140,.150), quijada=(.086,.092,.060), saco='7A6A3C', solapa='4A3F24', pant='33302E', pelo='1C1A18', acento='E2B023', ojo='9FD8FF', falda=.14),
  'olmedo':   dict(pierna=.66, tronco=.62, an=.262, pz=.08, brazo=.60, lx=.11,  craneo=(.150,.150,.146), quijada=(.120,.112,.074), saco='17151C', solapa='4C1220', pant='14121A', pelo='D9D4C6', acento='C79A3E', ojo='FF8A5A', falda=.50),
  'marinero': dict(pierna=.64, tronco=.62, an=.240, pz=.02, brazo=.64, lx=.11,  craneo=(.138,.138,.146), quijada=(.104,.104,.070), saco='26405C', solapa='16263A', pant='1D2A3A', pelo='15161A', acento='B5862F', ojo='8FE6E0', falda=.10),
}
OJOS3 = {'florian':(.040,.046), 'tuerca':(.040,.038), 'taxista':(.046,.050), 'olmedo':(.034,.028), 'marinero':(.036,.036)}
PROPIO = '''
def gafas(r, mat, lift=.024, puente=True):
    for s in (-1, 1): c = face(s*EX, EZ, lift); path([c+Vector((r*cos(2*pi*k/26), .012*abs(cos(2*pi*k/26)), r*.92*sin(2*pi*k/26))) for k in range(26)], .0050, mat, H, closed=True)
    if puente: path([face(-EX+r, EZ, lift), face(0, EZ+.008, lift-.002), face(EX-r, EZ, lift)], .0045, mat, H)
def flor(c, r, m1, m2, wf, n=7):
    for k in range(n): a = 2*pi*k/n; blob(Vector(c)+Vector((r*cos(a),-.010,r*sin(a))), (r*.62,.010,r*.62), m1, wf, n=10, m=6)
    blob(Vector(c)+Vector((0,-.020,0)), (r*.5,.010,r*.5), m2, wf, n=10, m=6)
if QUIEN == 'florian':
    # gorra de guardia con visera y una flor, bigote de puntas finas, melena, chalina de poeta y manojo de llaves
    c0 = HC.z+CR[2]*.46; blob(HC+Vector((0,.034,-.010)), (CR[0]*1.10,CR[1]*.96,CR[2]*.92), 'pelo', H, (-.30,0,0), n=36, m=20)
    tube([(0,0,c0-.004,.10,.10),(0,0,c0-.008,.134,.142),(0,0,c0+.040,.134,.142),(0,0,c0+.044,.12,.13)], 'solapa', H, 40); tube(smooth_rings([(0,.004,c0+.040,.134,.142),(0,.004,c0+.085,.172,.178),(0,.006,c0+.105,.160,.166),(0,.006,c0+.118,.05,.05)]), 'saco', H, 40)
    tube([(0,0,c0+.002,.137,.145),(0,0,c0+.004,.140,.148),(0,0,c0+.014,.140,.148),(0,0,c0+.016,.137,.145)], 'laton', H, 40); blob((0,-.128,c0-.006), (.105,.066,.010), 'cuero', H, (.28,0,0), .85); flor((.050,-.150,c0+.052), .020, 'acento', 'laton', H)
    for s in (-1, 1): path([face(s*.006, POM.z+.028, .004), face(s*.040, POM.z+.024, .006), Vector((s*.074, face(s*.05, POM.z+.03).y+.006, POM.z+.036)), Vector((s*.092, face(s*.05, POM.z+.03).y+.014, POM.z+.064)), Vector((s*.086, face(s*.05, POM.z+.03).y+.012, POM.z+.080))], .0060, 'pelo', H)
    blob((0,-.012,ZN+.008), (.092,.084,.034), 'acento', rigid('chest')); blob(piel(-.026,zz(.76),.024), (.034,.014,.078), 'acento', torso, (.08,-.16,0), .7); blob(piel(.036,zz(.70),.020), (.030,.012,.100), 'acento', torso, (.08,.12,0), .7)
    for f in (.34,.46): boton(-AN*.36, f, 'laton', .012), boton(AN*.36, f, 'laton', .012)
    m = piel(-AN*.80, zz(-.02), .02); path([m+Vector((.034*cos(2*pi*k/18),0,.034*sin(2*pi*k/18))) for k in range(18)], .004, 'laton', torso, closed=True)
    for k in (-1,0,1): blob(m+Vector((k*.018,-.006,-.066)), (.006,.004,.032), 'laton', torso, (0,k*.25,0), .5, n=8, m=6)
    for s in (-1, 1): blob((s*AH*.86,.0,SH+.052), (.052,.050,.012), 'laton', rigid('chest'), (0,s*.25,0), .6)
if QUIEN == 'tuerca':
    # panuelo a lunares, antiparras de soldar en la frente, aros de tuerca, mameluco y cinturon con herramientas
    blob(HC+Vector((0,.022,.026)), (CR[0]*1.07,CR[1]*1.03,CR[2]*.96), 'acento', H, (-.42,0,0), n=40, m=22); blob(HC+Vector((0,.135,.03)), (.050,.035,.040), 'acento', H, (.4,0,0)); [blob(HC+Vector((s*.035,.165,-.03)), (.022,.012,.052), 'acento', H, (.3,s*.35,0), .8) for s in (-1,1)]
    for s in (-1, 1): blob(HC+Vector((s*CR[0]*.86,.035,-.045)), (.030,.050,.060), 'pelo', H)
    for k in range(11): a = -1.2+k*.24; blob(HC+Vector((CR[0]*1.03*sin(a),-CR[1]*.90*cos(a)*.86,CR[2]*(.60+.18*cos(a)))), (.010,.010,.010), 'camisa', H, n=8, m=6)
    for s in (-1, 1):
        c = face(s*.060, HC.z+CR[2]*.46, .022); tube_y = [c+Vector((.046*cos(2*pi*k/24),0,.040*sin(2*pi*k/24))) for k in range(24)]; path(tube_y, .012, 'cuero', H, closed=True); blob(c+Vector((0,-.004,0)), (.040,.010,.034), 'negro', H); blob(c+Vector((-.012,-.014,.012)), (.010,.003,.006), 'camisa', H, n=8, m=6)
    path([HC+Vector((CR[0]*1.08*sin(a),-CR[1]*1.10*cos(a),CR[2]*.46)) for a in [-pi+2*pi*k/30 for k in range(30)]], .010, 'cuero', H, closed=True)
    for s in (-1, 1): path([Vector((s*CR[0]*1.02,-.012,HC.z-.072))+Vector((0,.026*cos(2*pi*k/6),.026*sin(2*pi*k/6))) for k in range(6)], .0085, 'laton', H, 8, closed=True)
    lamina([(zz(.02),-AN*.62,AN*.62),(zz(.30),-AN*.60,AN*.60),(zz(.52),-AN*.52,AN*.52),(zz(.68),-AN*.46,AN*.46)], 'pantalon', .020)
    for s in (-1, 1): path([piel(s*AN*.40,zz(.66),.022), piel(s*AN*.40,zz(.78),.018), piel(s*AN*.34,zz(.89),.014)], .016, 'pantalon', torso); blob(piel(s*AN*.40,zz(.64),.032), (.018,.008,.018), 'laton', torso, n=12, m=6)
    blob(piel(0,zz(.46),.026), (.070,.008,.046), 'pantalon', torso, e=.4); path([piel(-.02,zz(.52),.040), piel(-.02,zz(.62),.040)], .008, 'laton', torso)
    tube([(0,-PZ*.55,zz(.02),AN*1.02,AN*.86+PZ*.8),(0,-PZ*.55,zz(.025),AN*1.09,(AN*.86+PZ*.8)*1.06),(0,-PZ*.55,zz(.10),AN*1.09,(AN*.86+PZ*.8)*1.06),(0,-PZ*.55,zz(.105),AN*1.0,AN*.86+PZ*.8)], 'cuero', torso, 40); blob(piel(0,zz(.06),.036), (.030,.010,.024), 'laton', torso, e=.4)
    for s in (-1, 1): blob(piel(s*AN*.66,zz(-.04),.030), (.036,.018,.060), 'cuero', torso, (0,0,s*.6), .6)
    path([piel(AN*.66,zz(-.06),.046), piel(AN*.70,zz(.20),.052)], .011, 'laton', torso); blob(piel(AN*.70,zz(.22),.052), (.026,.010,.020), 'laton', torso, e=.6)
if QUIEN == 'taxista':
    # gorra a cuadros, ojeras, chaleco de lana, bufanda y amuletos colgados
    c0 = HC.z+CR[2]*.44; blob(HC+Vector((0,.030,-.012)), (CR[0]*1.05,CR[1]*.96,CR[2]*.88), 'pelo', H, (-.25,0,0), n=36, m=18); tube(smooth_rings([(0,0,c0-.006,.138,.138),(0,0,c0+.030,.150,.150),(0,.006,c0+.075,.158,.160),(0,.010,c0+.105,.120,.122),(0,.010,c0+.114,.02,.02)]), 'negro', H, 40)
    for f in range(2):
        for k in range(20):
            a = 2*pi*(k+(f%2)*.5)/20; blob((.1475*cos(a),.1475*sin(a),c0+.010+f*.016), (.0125,.0125,.0080), 'acento', H, (0,0,a), .3, n=8, m=6)
    blob((0,-.150,c0-.002), (.098,.062,.010), 'negro', H, (.26,0,0), .85); blob((0,-.166,c0+.046), (.026,.008,.018), 'laton', H, e=.6)
    for s in (-1, 1): path([face(s*EX+s*(-.036+.012*k), EZ-.056-.008*sin(pi*k/6), .001) for k in range(7)], .0040, 'solapa', H)
    for k in range(-3, 4): path([face(k*.014, POM.z+.034, .002), face(k*.017, POM.z+.012, .004)], .0052, 'pelo', H, 8)
    blob((0,-.010,ZN+.006), (.104,.094,.036), 'acento', rigid('chest')); blob(piel(.055,zz(.74),.022), (.034,.013,.092), 'acento', torso, (.1,.12,0), .6)
    P = [piel(-AN*.52+AN*1.04*k/12, zz(.86-.34*sin(pi*k/12)), .024) for k in range(13)]; path(P, .0035, 'cuero', torso)
    for k, m in ((3,'adorno'),(5,'laton'),(6,'camisa'),(8,'laton'),(10,'adorno')): blob(P[k]+Vector((0,-.008,-.018)), (.013,.008,.017), m, torso, e=.7, n=12, m=8)
if QUIEN == 'olmedo':
    # peluca de tres pisos de rulos, golilla, quevedos, toga con vivos y bolsillos llenos
    blob(HC+Vector((0,.022,.034)), (CR[0]*1.09,CR[1]*1.02,CR[2]*.96), 'pelo', H, (-.40,0,0), n=40, m=22)
    for s in (-1, 1):
        for k in range(4): z = HC.z+.055-k*.058; path([(s*(CR[0]*1.02+.012*k)+.030*cos(2*pi*j/16),-.030+.0*k,z+.030*sin(2*pi*j/16)) for j in range(16)], .016, 'pelo', H, closed=True); blob((s*(CR[0]*1.02+.012*k),.0,z), (.040,.055,.034), 'pelo', H)
    for k in range(5): a = -.9+k*.45; blob(HC+Vector((CR[0]*.95*sin(a),-CR[1]*.55*cos(a),CR[2]*.96)), (.036,.050,.030), 'pelo', H)
    gafas(.040, 'laton', .030); path([face(EX+.04, EZ, .030), Vector((CR[0]*1.08,-.06,EZ-.05)), Vector((CR[0]*1.0,-.08,ZN+.06)), piel(AN*.40,zz(.82),.02)], .0025, 'laton', H)
    for k, (z, r) in enumerate(((.93,.115),(.86,.082),(.78,.070),(.70,.058))): blob(piel(0,zz(z),.012+.004*k), (r,.024,.040), 'camisa', torso, (0,0,.05*(-1)**k), .75, n=26, m=10)
    for s in (-1, 1): lamina([(z0+.03,s*AN*.10,s*AN*.34),(HIP-.10,s*AN*.12,s*AN*.34),(zz(.10),s*AN*.13,s*AN*.33),(zz(.40),s*AN*.14,s*AN*.34)], 'solapa', .018); blob(piel(s*AN*.62,zz(-.08),.012), (.070,.034,.066), 'saco', torso, (0,0,s*.5), .8); blob(piel(s*AN*.62,zz(.02),.030), (.076,.020,.012), 'acento', torso, (0,0,s*.5), .5)
    for k in range(3): blob(piel(AN*(.50+.10*k),zz(.05),.040), (.020,.006,.020), 'laton', torso, (0,.4*k,0), n=14, m=6)
    path([piel(-AN*.42+AN*.84*k/12, zz(.72-.22*sin(pi*k/12)), .030) for k in range(13)], .0060, 'laton', torso); blob(piel(0,zz(.50),.036), (.028,.008,.028), 'laton', torso, n=16, m=6)
if QUIEN == 'marinero':
    # gorro de lana, pipa, remera a rayas y ancla
    c0 = HC.z+CR[2]*.30; tube(smooth_rings([(0,0,c0-.012,.142,.142),(0,0,c0+.030,.152,.152),(0,.004,c0+.095,.136,.138),(0,.008,c0+.140,.080,.082),(0,.008,c0+.152,.01,.01)]), 'acento', H, 40); tube([(0,0,c0-.018,.140,.140),(0,0,c0-.016,.158,.158),(0,0,c0+.030,.158,.158),(0,0,c0+.032,.145,.145)], 'acento', H, 40)
    for f in (.50,.58,.66,.74,.82): lamina([(zz(f),-AN*.30,AN*.30),(zz(f+.028),-AN*.30,AN*.30)], 'pantalon', .012)
    path([face(.040, POM.z-.012, .004), face(.055, POM.z-.018, .040), face(.060, POM.z-.020, .075)], .007, 'cuero', H); blob(face(.061, POM.z-.004, .085), (.018,.018,.026), 'cuero', H)
    for k in range(-5, 6): blob(PQ+Vector((k*.017,-QU[1]*.72+.002*k*k*.5,-QU[2]*.62)), (.016,.022,.034), 'pelo', H, n=10, m=6)
'''
base = Path(__file__).resolve().parent.parent/'capitulo2/gente.py'; fuente = base.read_text('utf8')
def cambiar(a, b):
    global fuente
    assert fuente.count(a) == 1, a; fuente = fuente.replace(a, b)
cambiar('K = FICHAS[QUIEN]\n', 'FICHAS.update(FICHAS3); K = FICHAS[QUIEN]\n'); cambiar("'callado':(.040,.034)}[QUIEN]", "'callado':(.040,.034), **OJOS3}[QUIEN]")
cambiar('# ---------- brazos ----------\n', PROPIO+'# ---------- brazos ----------\n')
exec(compile(fuente, str(base), 'exec'))
