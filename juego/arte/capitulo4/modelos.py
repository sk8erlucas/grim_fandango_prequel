"""Objetos del capitulo 4, modelados por codigo. Disenos propios. Las herramientas son las de ../capitulo2/modelos.py y ../capitulo3/modelos.py.
Uso: blender -b --factory-startup -P modelos.py -- ../../public <nombre>... [--iconos] [--prueba carpeta]
Escribe objetos4/<nombre>.glb. Con --iconos hace public/inventario/<id>.webp de los que van al bolsillo. Ojo: pisa las imágenes dibujadas que hoy usa el juego (arte/imagenes/iconos.py). El frente mira a -Y (en el juego, +z). Metros."""
from pathlib import Path
tres = Path(__file__).resolve().parent.parent/'capitulo3/modelos.py'; TITULO = '# ================= deposito de flores'; f3 = tres.read_text('utf8'); assert f3.count(TITULO) == 1
exec(compile(f3.split(TITULO)[0], str(tres), 'exec'))     # Pieza, catmull, flor, anillo, casco, y `base`, `CORTE`, `abajo`
MAT.update(noche=('16323A',.2,.25,0), noche_osc=('0C1D22',.25,.25,0), carpeta=('8E9296',.8,0,0), cinta=('C22032',.45,0,0), regalo=('5B3A86',.5,0,0), estrella=('F2B53A',.25,.75,0), esmalte_rojo=('8E1B2A',.2,.15,0), fieltro=('3A5A3E',.95,0,0), luz_dial=('FFC064',.3,0,2.0), seda_oro=('C9922E',.38,0,0), seda_sucia=('4A3A20',.7,0,0), cera_clara=('E8D9A0',.35,0,0),
    betun=('0B0A0C',.12,.1,0), hollin=('070708',.98,0,0), vidrio_claro=('A9CBD0',.05,.05,.12), aceite=('B98A1E',.08,0,.15), amarillo=('F0BE1E',.25,0,0), porcelana=('F1ECDF',.15,0,0), hoja_acero=('CBD2D8',.12,.95,0), llama=('FFB347',.3,0,6), vela=('EFE3C8',.45,0,.25), cempasuchil=('F08A1E',.7,0,.12), cempasuchil_osc=('C8540E',.7,0,.08), paja=('C9A65A',.95,0,0), libro=('5A1F1F',.7,0,0), libro_azul=('274A78',.7,0,0))
P2 = pi/2
def bujia_en(p, c, k=1, rot=None):
    p.torno([(q*k, h*k) for q, h in ((.004,0),(.012,.0),(.012,.030),(.022,.032),(.022,.046))], 'acero', c, n=14, rot=rot); p.torno([(q*k, h*k) for q, h in ((.014,.046),(.016,.060),(.013,.066),(.016,.074),(.013,.080),(.014,.100),(.006,.104))], 'porcelana', c, n=16, rot=rot); p.torno([(q*k, h*k) for q, h in ((.006,.100),(.009,.104),(.009,.118),(.004,.122))], 'bronce', c, n=12, rot=rot)

# ================= correo por aire =================
def tubo_neumatico():
    """Contra la pared (y=+.16). La boca mira al frente a 1,25 m; debajo, la bandeja donde caen las capsulas"""
    b = Pieza('tubo'); b.tubo(catmull([(0,-.10,1.25),(0,.02,1.26),(0,.05,1.36),(0,.05,1.60),(0,.05,4.6)], 6), .085, 'bronce', 22); anillo(b, [(.085,0),(.125,-.012),(.135,-.030),(.125,-.040),(.080,-.030)], 'bronce', (0,-.085,1.25), rot=(P2,0,0)); b.cil((0,-.075,1.25), .080, .01, 'negro', 'y')
    for z in (1.62,2.05,2.6,3.2): b.torno([(.088,-.03),(.104,-.026),(.104,.026),(.088,.03)], 'cobre', (0,.05,z)); b.caja((0,.12,z), (.26,.08,.05), 'hierro', .008)
    b.caja((0,.13,1.28), (.46,.05,.86), 'madera_oscura', .015); b.caja((0,.10,1.66), (.36,.02,.09), 'bronce', .006); [b.cil((s*.19,.10,z), .010, .012, 'bronce', 'y', 12) for s in (-1,1) for z in (.90,1.66)]
    b.caja((0,-.04,.80), (.44,.30,.025), 'madera', .006); b.caja((0,-.04,.815), (.40,.26,.010), 'fieltro', .002); [b.caja(c, t, 'bronce', .005) for c, t in (((0,-.19,.845),(.46,.018,.07)),((-.225,-.04,.845),(.018,.30,.07)),((.225,-.04,.845),(.018,.30,.07)))]; [b.tubo(catmull([(s*.17,.10,.62),(s*.17,.0,.66),(s*.17,-.12,.78)], 5), .012, 'bronce', 8) for s in (-1,1)]
    t = Pieza('tapa', (0,-.118,1.385)); t.cil((0,-.122,1.25), .118, .014, 'cobre', 'y', 32); t.torno([(.022,0),(.022,.012),(.008,.02),(.012,.034),(.001,.04)], 'bronce', (0,-.13,1.25), rot=(P2,0,0), n=16)
    l = Pieza('luz', (.16,.08,1.50)); l.bola((.16,.09,1.50), .020, 'luz_verde', 14, 10)
def capsula():
    p = Pieza('capsula'); R = (0,P2,0); p.torno([(.052,-.09),(.052,.09)], 'vidrio_claro', (0,0,.062), 'x', 28); p.cil((0,0,.062), .034, .15, 'papel', 'x', 20)
    for s in (-1, 1): p.torno([(.050,0),(.058,.006),(.058,.036),(.046,.050),(.022,.056),(.001,.057)], 'bronce', (s*.085,0,.062), rot=(0,s*P2,0), n=28); p.torno([(.052,-.008),(.062,-.004),(.062,.010),(.052,.014)], 'rojo', (s*.076,0,.062), 'x', 28)

# ================= oficinas =================
def marco():
    """Marco con fondo de terciopelo; la media corbata y el cartelito se ponen en el juego"""
    p = Pieza('marco'); w, h = .46, .66; p.caja((0,.012,0), (w,.012,h), 'cuero_verde', .002)
    for s in (-1, 1): p.caja((s*w/2,-.004,0), (.055,.045,h+.055), 'madera_oscura', .010); p.caja((0,-.004,s*h/2), (w+.055,.045,.055), 'madera_oscura', .010); p.caja((s*(w/2-.032),-.012,0), (.012,.03,h-.05), 'bronce', .003); p.caja((0,-.012,s*(h/2-.032)), (w-.05,.03,.012), 'bronce', .003)
    p.caja((0,-.006,-h/2+.075), (.26,.012,.062), 'bronce', .004)
def bandeja(): p = Pieza('bandeja'); p.caja((0,0,.012), (.40,.32,.018), 'madera', .005); [p.caja(c, t, 'bronce', .004) for c, t in (((-.195,0,.035),(.012,.32,.05)),((.195,0,.035),(.012,.32,.05)),((0,.155,.035),(.40,.012,.05)))]; [p.bola((sx*.17,sy*.13,-.004), .014, 'bronce', 12, 8) for sx in (-1,1) for sy in (-1,1)]
def carpeta(): p = Pieza('carpeta'); p.caja((0,0,.004), (.34,.26,.004), 'carpeta', .001); p.caja((.004,-.004,.011), (.32,.245,.010), 'papel', .001); p.caja((0,0,.018), (.34,.26,.004), 'carpeta', .001); p.caja((-.10,-.137,.018), (.09,.022,.004), 'carpeta', .001)
def cinta_carpeta(): p = Pieza('cinta'); p.caja((0,0,.0215), (.030,.268,.003), 'cinta', .001); p.caja((0,0,.0215), (.348,.030,.003), 'cinta', .001); mono(p, (0,0,.026), .055)
def mono(p, c, r, m='cinta'):
    c = Vector(c)
    for s in (-1, 1): p.tubo([c+Vector(q)*r for q in ((0,0,.1),(s*.7,.35,.55),(s*1.35,.25,.5),(s*1.45,-.1,.3),(s*.8,-.3,.15),(0,0,.1))], r*.26, m, 8, esc=(.35,1.0)); p.tubo([c+Vector(q)*r for q in ((0,0,.1),(s*.45,-.75,.12),(s*.75,-1.55,.02))], r*.22, m, 8, esc=(1.0,.25))
    p.bola(c+Vector((0,0,r*.2)), r*.27, m, 12, 8)
def intercomunicador():
    p = Pieza('caja'); p.caja((0,0,.085), (.26,.13,.17), 'madera', .020); p.caja((0,-.064,.102), (.17,.008,.09), 'negro', .003); [p.caja((0,-.070,.070+k*.013), (.17,.006,.005), 'bronce', .001) for k in range(6)]; [p.cil((-.06+k*.06,-.068,.032), .014, .014, ('rojo','laca_crema','laca_crema')[k], 'y', 18) for k in range(3)]
    l = Pieza('luz', (.10,-.066,.135)); l.bola((.105,-.066,.140), .011, 'luz_roja', 12, 8)
def reglamento(): p = Pieza('libro'); p.caja((0,0,.006), (.24,.32,.010), 'libro', .003); p.caja((.006,0,.055), (.225,.300,.090), 'papel', .003); p.caja((0,0,.104), (.24,.32,.010), 'libro', .003); p.caja((-.118,0,.055), (.012,.32,.108), 'libro', .005); [p.caja((-.125,y,.055), (.004,.012,.108), 'bronce', .001) for y in (-.11,.0,.11)]; p.caja((.005,0,.110), (.15,.10,.002), 'bronce', .001)
def novela():
    p = Pieza('novela'); W = .115
    for s in (-1, 1): p.caja((s*W*.50,0,.030), (W,.17,.005), 'libro_azul', .002, (0,-s*.42,0)); p.caja((s*W*.50,-.0,.036), (W*.94,.16,.010), 'papel', .003, (0,-s*.36,0))
def bujia(): p = Pieza('bujia'); bujia_en(p, (0,0,.0), 1.6)
def gramofono():
    """Sobre una mesita. La corneta se desenrosca: va aparte, con el origen en la rosca"""
    m = Pieza('mesa'); m.torno([(.26,.66),(.27,.67),(.27,.69),(.26,.70)], 'madera_roja'); [m.tubo(catmull([(0,0,.40),(.08*cos(a),.08*sin(a),.30),(.20*cos(a),.20*sin(a),.10),(.25*cos(a),.25*sin(a),.0)], 5), .020, 'madera_roja', 10) for a in (.5,2.6,4.7)]; m.cil((0,0,.52), .035, .30, 'madera_roja')
    b = Pieza('caja'); b.caja((0,0,.79), (.40,.38,.15), 'madera', .014); b.caja((0,0,.735), (.44,.42,.03), 'madera_oscura', .010); b.caja((0,0,.87), (.42,.40,.02), 'madera_oscura', .008); [b.caja((0,-.193,.79), (.22-.06*k,.008,.09-.024*k), ('bronce','madera_oscura','estrella')[k], .004) for k in range(3)]
    b.tubo([(.20,0,.78),(.27,0,.78),(.27,-.07,.72)], .008, 'acero', 8); b.bola((.27,-.09,.715), .017, 'negro', 12, 8); b.tubo(catmull([(.0,.17,.88),(.0,.18,.98),(.0,.16,1.04),(.0,.10,1.06)], 5), .017, 'bronce', 12); b.tubo(catmull([(0,.17,.95),(-.05,.10,.96),(-.07,.0,.945),(-.06,-.05,.905)], 5), .008, 'bronce', 8); b.cil((-.06,-.055,.900), .018, .016, 'bronce', 'y', 14)
    d = Pieza('disco', (0,0,.885)); d.cil((0,0,.888), .150, .006, 'negro', n=40); d.cil((0,0,.892), .045, .003, 'esmalte_rojo', n=24); d.cil((0,0,.895), .006, .012, 'bronce', n=10); [d.aro((0,0,.8915), r, .0008, 'hierro', 'z', 40, 4) for r in (.07,.09,.11,.13)]
    trompa(Pieza('corneta', (0,.10,1.06)), (0,.10,1.06), Euler((rad(62),0,0)).to_matrix())
def trompa(p, c, R, k=1):
    """corneta de ocho gajos que se abre a lo largo de +z local"""
    c = Vector(c); filas = []
    for r, h in [(q[0], q[1]) for q in interp([(.020,0),(.026,.08),(.042,.20),(.072,.32),(.125,.42),(.205,.48),(.235,.485)], 4)]: filas.append([c+R@(Vector((r*(1+.05*cos(8*a)*min(1,h/.3))*cos(a), r*(1+.05*cos(8*a)*min(1,h/.3))*sin(a), h))*k) for a in [2*pi*j/64 for j in range(64)]])
    dentro = [[c+R@(R.inverted()@(v-c)*.965+Vector((0,0,.004*k))) for v in f] for f in reversed(filas)]; p.aros(filas+dentro, 'bronce', cerrar=False); p.torno([(q*k, h*k) for q, h in ((.021,-.015),(.030,-.012),(.030,.018),(.024,.022))], 'cobre', c, rot=R.to_euler(), n=20)
def corneta(): trompa(Pieza('corneta'), (0,0,.02), Euler((rad(24),rad(16),0)).to_matrix())
def lustradora():
    """Maquina de lustrar para vendedores estrella: 1,85 de alto. Los cepillos giran"""
    b = Pieza('mueble'); b.caja((0,.05,.95), (.74,.42,1.50), 'esmalte_rojo', .035); b.caja((0,.02,.11), (.84,.58,.22), 'negro', .03); [b.caja((s*.375,.05,.95), (.03,.44,1.50), 'bronce', .010) for s in (-1,1)]; [b.caja((0,.05,z), (.80-.10*k,.46,.05), 'bronce', .012) for k, z in enumerate((1.70,1.75,1.80))]
    b.caja((0,-.10,.36), (.60,.18,.26), 'negro', .012); b.caja((0,-.26,.25), (.52,.20,.03), 'acero', .008); [b.caja((-.20+k*.08,-.26,.268), (.03,.17,.008), 'goma', .002) for k in range(6)]
    b.caja((0,-.165,.80), (.40,.012,.26), 'negro', .004); [b.caja((0,-.172,.70+k*.026), (.38,.010,.010), 'bronce', .002) for k in range(9)]                               # parlante
    b.caja((.22,-.168,1.06), (.12,.012,.16), 'bronce', .006); b.caja((.22,-.176,1.09), (.008,.006,.05), 'negro', .001); b.torno([(.03,0),(.028,.02),(.001,.03)], 'rojo', (.22,-.172,1.01), rot=(P2,0,0), n=16)
    estrella(b, (0,-.168,1.40), .20, 'estrella', .02); b.aro((0,-.166,1.40), .235, .014, 'bronce', 'y', 40, 10)
    l = Pieza('luces'); [l.bola((.235*cos(a),-.180,1.40+.235*sin(a)), .015, 'vidrio_luz', 10, 8) for a in [2*pi*k/14 for k in range(14)]]
    for i, z in enumerate((.42,.30)): c = Pieza(f'cepillo_{i}', (0,-.13,z)); c.cil((0,-.13,z), .02, .56, 'acero', 'x', 12); c.aros([[(x,-.13+(.055+.010*(j%2))*cos(2*pi*j/36),z+(.055+.010*(j%2))*sin(2*pi*j/36)) for j in range(36)] for x in (-.25,.25)], ('cuero','laca_crema')[i])
def estrella(p, c, r, m, g):
    c = Vector(c); q = [c+Vector(((r if k%2 == 0 else r*.42)*sin(k*pi/5), 0, (r if k%2 == 0 else r*.42)*cos(k*pi/5))) for k in range(10)]; ad, at = c+Vector((0,-g,0)), c+Vector((0,g*.2,0)); p.aros([[ad]*10, q, [at]*10], m, cerrar=False)
def banquito(): p = Pieza('banco'); p.caja((0,0,.46), (.42,.36,.05), 'cuero_rojo', .022); p.caja((0,0,.425), (.40,.34,.03), 'madera_oscura', .008); [p.tubo([(sx*.17,sy*.14,.42),(sx*.20,sy*.17,0)], .018, 'madera_oscura', 10) for sx in (-1,1) for sy in (-1,1)]; p.caja((.36,-.05,.20), (.16,.30,.04), 'bronce', .012, (.25,0,0)); p.caja((.36,-.0,.10), (.06,.06,.18), 'hierro', .008)
def regalo():
    p = Pieza('caja'); p.caja((0,0,.15), (.36,.36,.30), 'regalo', .010); p.caja((0,0,.32), (.39,.39,.06), 'regalo', .010); [flor(p, (-.10+.20*(k%2),-.182,.09+.12*(k//2)), .035, 'estrella', 'estrella', 5, (0,-1,0)) for k in range(4)]
    c = Pieza('cinta_regalo'); c.caja((0,0,.16), (.05,.368,.306), 'cinta', .004); c.caja((0,0,.16), (.368,.05,.306), 'cinta', .004); c.caja((0,0,.32), (.05,.398,.066), 'cinta', .004); c.caja((0,0,.32), (.398,.05,.066), 'cinta', .004); mono(c, (0,0,.35), .105)
def cinta_roja(): p = Pieza('cinta'); mono(p, (0,0,.22), .12); p.tubo(catmull([(.05,-.10,.12),(.12,-.12,.02),(.0,-.14,-.02),(-.12,-.12,.03),(-.08,-.10,.10)], 6), .022, 'cinta', 8, esc=(1,.18))
def bufanda(m='seda_oro'):
    """doblada y colgando"""
    p = Pieza('bufanda'); n = 14
    for s, l in ((-1,.62),(1,.50)):
        p.aros([[(s*.075+(q-.5)*.13+.012*sin(z*9+s), -.05+.012*sin(q*pi*4+z*7)+.03*s*(1-z), .66-l*z) for q in [j/9 for j in range(10)]]+[(s*.075+(q-.5)*.13+.012*sin(z*9+s), -.038+.012*sin(q*pi*4+z*7)+.03*s*(1-z), .66-l*z) for q in [j/9 for j in range(9,-1,-1)]] for z in [k/n for k in range(n+1)]], m)
        [p.tubo([(s*.075+(q-.5)*.12,-.044+.03*s*0,.66-l),(s*.075+(q-.5)*.13,-.05,.60-l)], .0035, m, 5) for q in [j/8 for j in range(9)]]; [p.caja((s*.075,-.060,.66-l*z), (.12,.004,.012), 'esmalte_rojo', .001) for z in (.70,.78,.86)]
    p.tubo(catmull([(-.10,-.05,.64),(-.07,.0,.71),(0,.02,.735),(.07,.0,.71),(.10,-.05,.64)], 6), .040, m, 12, esc=(1,.6)); return p
def bufanda_manchada(): p = bufanda(); [p.bola((x,-.070,z), (r,.006,r*1.2), 'betun', 14, 8) for x, z, r in ((-.09,.42,.040),(-.05,.28,.030),(.07,.45,.034),(.10,.36,.026),(-.08,.15,.024),(.06,.27,.020))]
def betun(): p = Pieza('lata'); p.torno([(.085,0),(.088,.004),(.088,.036),(.084,.040),(.080,.036)], 'noche'); p.cil((0,0,.034), .079, .008, 'betun'); p.torno([(.088,-.004),(.092,0),(.092,.022),(.086,.026),(.001,.027)], 'bronce', (.105,.02,.070), rot=(.25,-1.05,0)); estrella(p, (0,-.090,.020), .014, 'estrella', .002)
def ofrenda():
    """Altar de tres escalones con velas y cempasuchiles; 1,1 de ancho"""
    p = Pieza('altar'); r = random.Random(4)
    for k, (w, d, z) in enumerate(((1.10,.52,.0),(.86,.36,.26),(.62,.20,.52))): p.caja((0,.05*k*1.7,z+.13), (w,d,.26), 'madera_oscura', .008); p.caja((0,.05*k*1.7,z+.262), (w+.02,d+.02,.010), ('petalo_lila','rojo','petalo_blanco')[k], .003); [p.caja((-w/2+w*(j+.5)/9,.05*k*1.7-d/2-.012,z+.215), (w/9*.86,.004,.09), ('petalo_lila','rojo','petalo_blanco')[k], .001) for j in range(9)]
    p.caja((0,.20,.99), (.30,.03,.38), 'bronce', .010); p.caja((0,.182,.99), (.24,.008,.32), 'negro', .003); p.bola((0,.178,1.02), (.060,.006,.075), 'hueso', 18, 12); [p.bola((s*.024,.172,1.03), (.016,.006,.018), 'negro', 10, 8) for s in (-1,1)]
    for x, y, z, k in ((-.44,-.12,.27,.05),(.42,-.14,.27,.05),(-.30,-.06,.53,.045),(.33,-.05,.53,.045),(-.18,-.15,.27,.04),(.14,-.16,.27,.045),(.24,.10,.79,.05),(-.24,.10,.79,.05),(.0,-.04,.53,.038)): flor(p, (x,y,z+k*.5), k*1.5, 'cempasuchil', 'cempasuchil_osc', 9, (.1*r.uniform(-1,1),-.5,.9), 3)
    for x, y, z, h in ((-.33,-.14,.27,.16),(.30,-.10,.27,.12),(-.12,.0,.53,.14),(.17,.0,.53,.18),(.0,.06,.79,.0001)): 
        if h > .01: p.cil((x,y,z+h/2), .024, h, 'vela', n=18); llama(p, (x,y,z+h))
    [p.bola((r.uniform(-.7,.7),r.uniform(-.55,-.28),.004), (.018,.013,.004), ('cempasuchil','cempasuchil_osc')[k%2], 7, 5) for k in range(46)]
def llama(p, c, k=1): c = Vector(c); p.tubo([c, c+Vector((0,0,.012*k))], .0015*k, 'negro', 5); p.torno([(q*k, h*k) for q, h in ((.001,.006),(.008,.014),(.010,.022),(.006,.036),(.001,.052))], 'llama', c, n=12)
def velas(): p = Pieza('velas'); [(p.cil((x,y,h/2), q, h, 'vela', n=18), llama(p, (x,y,h)), p.torno([(q+.022,0),(q+.026,.006),(q+.010,.010)], 'bronce', (x,y,0), n=20)) for x, y, h, q in ((-.16,0,.15,.024),(-.04,.03,.22,.022),(.07,-.02,.10,.027),(.18,.02,.18,.022))]
def ascensor():
    """Frente de ascensor, 1,5 x 2,8, con media esfera de pisos. Las hojas corren hacia los lados"""
    b = Pieza('marco'); b.caja((0,.12,1.16), (1.12,.02,2.32), 'negro', .002)
    for s in (-1, 1): b.caja((s*.66,.0,1.25), (.20,.20,2.50), 'marmol_negro', .012); b.caja((s*.56,-.03,1.18), (.03,.20,2.36), 'bronce', .006); [b.caja((s*(.60+.05*k),-.106,1.25), (.012,.012,2.3), 'bronce', .003) for k in range(3)]
    b.caja((0,.0,2.58), (1.52,.22,.42), 'marmol_negro', .012); b.caja((0,-.02,2.365), (1.14,.20,.03), 'bronce', .006); b.torno([(.17,0),(.17,.012),(.001,.014)], 'laca_crema', (0,-.112,2.46), rot=(P2,0,0), n=40); b.aro((0,-.118,2.46), .172, .010, 'bronce', 'y', 40, 8); b.caja((0,-.125,2.375), (.38,.030,.16), 'marmol_negro', .004)
    [b.cil((.140*cos(a),-.128,2.46+.140*sin(a)), .009, .006, 'negro', 'y', 10) for a in [pi*(.08+.84*k/6) for k in range(7)]]; b.caja((.66,-.112,1.15), (.09,.02,.20), 'bronce', .008); [b.cil((.66,-.126,1.19-.08*k), .018, .012, ('luz_dial','blanco')[k], 'y', 16) for k in range(2)]
    f = Pieza('flecha', (0,-.130,2.46)); f.tubo([(0,-.132,2.46),(0,-.132,2.58)], [.008,.002], 'esmalte_rojo', 8); f.cil((0,-.134,2.46), .016, .012, 'bronce', 'y', 14)
    for s, n in ((-1,'hoja_i'),(1,'hoja_d')):
        h = Pieza(n); h.caja((s*.272,.06,1.17), (.542,.035,2.32), 'jade', .006); [h.caja((s*(.272),.040,1.17), (.44-.13*k,.012,2.14-.30*k), ('bronce','jade','bronce')[k], .004) for k in range(3)]; [h.tubo([(s*.50,.030,1.17),(s*(.05+.09*k),.030,2.20-.12*k)], .006, 'bronce', 6) for k in range(4)]; [h.tubo([(s*.50,.030,1.17),(s*(.05+.09*k),.030,.14+.12*k)], .006, 'bronce', 6) for k in range(4)]
def mesa_fiesta():
    p = Pieza('mesa'); p.torno([(.40,.74),(.41,.745),(.41,.765),(.40,.77)], 'marmol'); p.cil((0,0,.38), .030, .72, 'bronce'); p.torno([(.24,0),(.24,.02),(.05,.05)], 'bronce')
    p.torno([(.040,0),(.045,.01),(.045,.17),(.016,.24),(.014,.31),(.018,.315),(.016,.33)], 'verde', (-.12,.05,.77), n=22); p.torno([(.019,.24),(.017,.33),(.020,.335),(.001,.34)], 'estrella', (-.12,.05,.77), n=18)
    [p.torno([(.030,0),(.030,.004),(.004,.010),(.004,.09),(.022,.12),(.026,.17),(.024,.17),(.018,.12)], 'vidrio_claro', c, n=18) for c in ((.10,-.10,.77),(.20,.08,.77),(-.02,-.18,.77))]; estrella(p, (.02,.16,.90), .11, 'estrella', .02); p.caja((.02,.16,.80), (.12,.08,.05), 'marmol_negro', .008)

# ================= garaje =================
def auto_empresa():
    """Sedan chico de la agencia, nariz hacia +x, 4 m. El costado que se ve es -y. Motor a la vista, con el capo levantado"""
    b = Pieza('carroceria'); casco(b, [(-1.95,.34,.42,.62,.7),(-1.88,.56,.36,.80,.55),(-1.55,.70,.32,.96,.45),(-.9,.74,.30,1.04,.40),(.2,.74,.30,1.04,.40),(.60,.70,.31,1.04,.42),(.66,.62,.33,1.00,.42)], 'noche'); b.caja((1.22,.0,.40), (1.30,1.04,.10), 'negro', .02); b.caja((.70,0,.80), (.05,1.16,.52), 'hierro', .015)
    casco(b, [(-1.42,.38,.90,1.10,.7),(-1.25,.56,.88,1.40,.55),(-.80,.62,.86,1.62,.48),(-.2,.62,.86,1.62,.46),(.28,.58,.86,1.50,.5),(.66,.52,.86,1.06,.6)], 'noche'); b.caja((1.24,.50,.74), (1.16,.04,.56), 'noche', .015); casco(b, [(1.76,.30,.36,1.04,.6),(1.84,.40,.34,1.08,.55),(1.93,.38,.36,1.06,.55),(1.97,.28,.42,.98,.6)], 'noche', 3)
    for s in (-1, 1):
        for x0, x1, z1 in ((-1.12,-.46,1.44),(-.38,.24,1.44)): b.caja(((x0+x1)/2,s*.607,(1.12+z1)/2), (x1-x0+.04,.030,z1-1.12+.04), 'cromo', .012); b.caja(((x0+x1)/2,s*.617,(1.12+z1)/2), (x1-x0,.030,z1-1.12), 'vidrio', .012)
        b.caja((-.62,s*.742,.97), (2.3,.016,.020), 'cromo', .005); [b.caja((x,s*.746,.90), (.13,.02,.022), 'cromo', .008) for x in (-.52,.10)]; [b.caja((x,s*.742,.66), (.010,.010,.58), 'negro', .002) for x in (-.42,.26)]; b.caja((-.10,s*.80,.29), (1.5,.20,.04), 'hierro', .012)
        for cx, R in ((-1.28,.42),(1.24,.42)): P = catmull([(cx-R*1.25,s*.70,.28),(cx-R*.95,s*.70,.54),(cx-R*.4,s*.70,.70 if cx > 0 else .76),(cx+R*.2,s*.70,.70 if cx > 0 else .78),(cx+R*.85,s*.70,.54),(cx+R*1.1,s*.70,.30)], 6); N = len(P); b.tubo(P, [.13*(.45+.55*sin(pi*(i+1.5)/(N+2))**.5) for i in range(N)], 'noche_osc', 16, esc=(1.15,.42))
        b.torno([(.02,-.16),(.070,-.11),(.092,0),(.096,.012),(.085,.016)], 'cromo', (1.90,s*.46,.84), rot=(0,P2,0), n=22); b.torno([(.082,0),(.055,.022),(.001,.034)], 'vidrio_luz', (1.915,s*.46,.84), rot=(0,P2,0), n=22); b.torno([(.04,0),(.044,.02),(.001,.045)], 'luz_roja', (-1.89,s*.50,.70), rot=(0,-P2,0), n=16)
    b.caja((.50,0,1.28), (.03,.92,.34), 'vidrio', .01, (0,-.70,0)); [b.caja((1.985-.01*abs(k),k*.055,.72), (.03,.018,.56-.04*abs(k)), 'cromo', .005) for k in range(-4,5)]
    for x, d in ((2.12,1),(-2.06,-1)): b.tubo(catmull([(x-d*.2,-.74,.40),(x-d*.03,-.55,.40),(x,0,.40),(x-d*.03,.55,.40),(x-d*.2,.74,.40)], 6), .038, 'cromo', 12, esc=(.6,1.1))
    # motor: bloque, tapa, cuatro bujias con su cable, carburador con filtro
    b.caja((1.18,.02,.66), (.66,.40,.36), 'hierro', .02); b.caja((1.18,.02,.87), (.60,.30,.08), 'esmalte_rojo', .02); [b.cil((.95+k*.155,-.02,.915), .018, .02, 'bronce', n=12) for k in range(4)]
    for k in range(3): bujia_en(b, (.95+k*.155+(.155 if k > 1 else 0),-.20,.80), 1.1, (.75,0,0)); b.tubo(catmull([(.95+k*.155+(.155 if k > 1 else 0),-.285,.892),(.97+k*.15,-.24,1.0),(1.10,-.05,1.05),(1.18,.10,.98)], 5), .009, 'negro', 7)
    b.caja((1.26,-.188,.80), (.05,.012,.05), 'bronce', .004); b.cil((1.26,-.196,.80), .014, .008, 'negro', 'y', 14); b.torno([(.05,0),(.055,.02),(.055,.07),(.04,.08)], 'bronce', (1.02,.10,.91), n=20); b.torno([(.10,.08),(.11,.09),(.11,.14),(.09,.155),(.001,.16)], 'cromo', (1.02,.10,.91), n=28)
    n = Pieza('bujia_nueva', (1.26,-.20,.80)); bujia_en(n, (1.26,-.20,.80), 1.1, (.75,0,0)); n.tubo(catmull([(1.26,-.285,.892),(1.27,-.24,1.0),(1.24,-.05,1.05),(1.18,.10,.98)], 5), .009, 'negro', 7)
    for nom, x, z, r in (('polea_a',1.40,.80,.075),('polea_b',1.62,.62,.105)): q = Pieza(nom, (x,-.27,z)); q.torno([(r,-.02),(r*.86,-.006),(r*.86,.006),(r,.02)], 'acero', (x,-.27,z), 'y', 30); [q.cil((x+r*.5*cos(a),-.292,z+r*.5*sin(a)), r*.16, .004, 'negro', 'y', 10) for a in [2*pi*k/4 for k in range(4)]]; q.cil((x,-.294,z), r*.22, .012, 'bronce', 'y', 14); b.cil((x,-.20,z), .02, .14, 'hierro', 'y', 12)
    c = Pieza('correa', (1.51,-.27,.71)); a0 = atan(-.18/.22); A, B, ra, rb = (1.40,.80), (1.62,.62), .080, .110; P = [(A[0]+ra*cos(a0+P2+pi*k/12), -.27, A[1]+ra*sin(a0+P2+pi*k/12)) for k in range(13)]+[(B[0]+rb*cos(a0-P2+pi*k/12), -.27, B[1]+rb*sin(a0-P2+pi*k/12)) for k in range(13)]; c.tubo(P, .011, 'goma', 8, True, esc=(1,1.6))
    e = Pieza('escape', (.98,-.25,.60)); [e.tubo(catmull([(.95+k*.155,-.17,.70),(.95+k*.155,-.24,.68),(.92+k*.12,-.27,.60),(.86,-.28,.52)], 5), .028, 'oxido', 12) for k in range(4)]; e.tubo(catmull([(1.30,-.27,.60),(1.05,-.29,.535),(.86,-.29,.51),(.70,-.29,.50),(.52,-.30,.40)], 5), .042, 'oxido', 14); e.bola((.98,-.332,.54), (.014,.004,.011), 'negro', 10, 8)
    r = Pieza('remiendo'); r.torno([(.047,-.065),(.051,-.05),(.050,.05),(.046,.065)], 'papel', (.97,-.288,.526), rot=(0,P2+.14,0), n=20); [r.torno([(.052,-.006),(.054,0),(.052,.006)], 'cera_clara', (.97+d,-.288,.526-d*.14), rot=(0,P2+.14,0), n=20) for d in (-.045,.045)]
    v = Pieza('aspas', (1.70,.02,.74)); [v.caja((1.70,.02+.10*cos(a),.74+.10*sin(a)), (.012,.17,.05), 'bronce', .004, (a,.0,0)) for a in [P2*k for k in range(4)]]; v.cil((1.70,.02,.74), .035, .05, 'hierro', 'x', 16)
    k = Pieza('capo', (.72,.50,1.04)); k.aros([[(x,.50+y,1.04+z) for y, z in ((0,0),(-.02,.30),(-.10,.56),(-.115,.55),(-.045,.29),(-.025,0))] for x in (.70,.72,1.80,1.82)], 'noche'); k.tubo([(1.25,.50,1.0),(1.25,.44,1.30)], .008, 'acero', 6)
    for i, (x, y) in enumerate(((-1.28,-1),(1.24,-1),(-1.28,1),(1.24,1))): p = Pieza(f'rueda_{i}', (x,y*.68,.33)); c = (x,y*.68,.33); p.torno([(.21,-.08),(.29,-.085),(.325,-.06),(.332,0),(.325,.06),(.29,.085),(.21,.08)], 'goma', c, 'y'); p.cil((x,y*.68+y*.075,.33), .20, .03, 'laca_crema', 'y'); p.torno([(.12,0),(.10,.03),(.001,.045)], 'cromo', (x,y*.68+y*.085,.33), rot=(-y*P2,0,0) if y > 0 else (P2,0,0), n=20)
from math import atan
def compresor():
    b = Pieza('tanque'); b.torno([(.02,-.52),(.14,-.50),(.21,-.44),(.225,-.36),(.225,.36),(.21,.44),(.14,.50),(.02,.52)], 'chapa_roja', (0,0,.46), 'x', 32); [b.torno([(.226,-.015),(.232,-.012),(.232,.012),(.226,.015)], 'bronce', (x,0,.46), 'x', 32) for x in (-.34,.34)]; [b.caja((x,0,.14), (.06,.36,.26), 'hierro', .01) for x in (-.34,.34)]
    b.caja((-.14,0,.78), (.40,.28,.20), 'hierro', .02); [b.caja((-.14,0,.72+k*.035), (.44,.31,.010), 'acero', .002) for k in range(5)]; b.caja((-.14,-.0,.93), (.26,.20,.10), 'chapa_gris', .015); b.tubo(catmull([(.08,-.05,.88),(.20,-.05,.90),(.26,-.05,.80),(.26,-.05,.68)], 5), .018, 'cobre', 10)
    b.torno([(.085,0),(.085,.02),(.075,.026)], 'bronce', (.20,-.225,.56), rot=(P2,0,0), n=30); b.torno([(.072,.024),(.001,.026)], 'laca_crema', (.20,-.225,.56), rot=(P2,0,0), n=30); [b.caja((.20+.055*sin(a),-.2525,.56+.055*cos(a)), (.004,.002,.014), 'negro', 0, (0,a,0)) for a in [-2.2+4.4*k/8 for k in range(9)]]
    v = Pieza('volante', (.42,0,.80)); [b.tubo([(.42,0,.60),(.42,0,.78)], .02, 'bronce', 10)]; v.aro((.42,0,.80), .075, .011, 'rojo', 'z', 28, 8); [v.tubo([(.42,0,.80),(.42+.075*cos(a),.075*sin(a),.80)], .007, 'rojo', 6) for a in (.5,2.6,4.7)]; v.cil((.42,0,.80), .018, .03, 'bronce', n=12)
    a = Pieza('aguja', (.20,-.254,.56)); a.tubo([(.20,-.255,.545),(.20,-.255,.615)], [.004,.0015], 'esmalte_rojo', 6); a.cil((.20,-.256,.56), .008, .006, 'negro', 'y', 10)
    c = Pieza('polea', (-.38,0,.80)); c.torno([(.13,-.02),(.12,-.005),(.12,.005),(.13,.02)], 'acero', (-.38,0,.80), 'x', 28); [c.caja((-.38,.06*cos(q),.80+.06*sin(q)), (.014,.12,.018), 'acero', .003, (q,0,0)) for q in (0,P2,pi,3*P2)]
def radio():
    """Capilla de madera, sin perillas"""
    b = Pieza('caja'); P = [(.17*cos(a)*1.0, .24+.19*sin(a)) for a in [pi*k/16 for k in range(17)]]; f = [(-.17,0),(.17,0)]+P; b.aros([[(x*q,y,z*q+.0) for x, z in f] for y, q in ((-.10,.97),(-.09,1),(.10,1),(.11,.97))], 'madera_roja'); b.caja((0,0,.010), (.38,.24,.02), 'madera_oscura', .006); b.caja((0,-.10,.27), (.21,.012,.20), 'tela', .03); [b.caja((x,-.108,.27), (.012,.012,.20-abs(x)*.5), 'madera_oscura', .003) for x in (-.07,0,.07)]
    [b.cil((s*.09,-.104,.085), .014, .006, 'negro', 'y', 14) for s in (-1,1)]; l = Pieza('dial', (0,-.105,.115)); l.caja((0,-.104,.115), (.17,.008,.045), 'luz_dial', .004)
def trapo_radio():
    p = Pieza('trapo'); r = random.Random(3); N = 40; fila = lambda k, z, a=0: [(k*(.215+.014*sin(j*1.3+z*20)*(1 if z < .3 else .4))*cos(2*pi*j/N), k*(.150+.014*sin(j*1.7+z*13)*(1 if z < .3 else .4))*sin(2*pi*j/N), z+a*sin(j*.9)) for j in range(N)]; p.aros([fila(1.06,.12,.03), fila(1.03,.20,.01), fila(1.0,.30), fila(.92,.39), fila(.66,.445), fila(.25,.46), fila(.02,.462)], 'tela_sucia', cerrar=False); [p.caja((-.09+k*.06,-.158,.28), (.02,.004,.16), 'rojo', .001, (.05,0,0)) for k in range(4)]
def pila_trapos(): p = Pieza('trapos'); r = random.Random(8); p.caja((0,0,.16), (.52,.40,.03), 'madera_clara', .005); [p.caja((s*.25,0,.10), (.03,.40,.20), 'madera_clara', .005) for s in (-1,1)]; p.caja((0,-.19,.12), (.52,.02,.14), 'madera_clara', .005); [p.caja((r.uniform(-.05,.05),r.uniform(-.03,.03),.20+k*.032), (.36+r.uniform(-.05,.05),.27+r.uniform(-.04,.04),.034), ('tela_sucia','tela','lona_verde','tela_sucia','rojo','tela')[k%6], .014, (r.uniform(-.06,.06),r.uniform(-.06,.06),r.uniform(-.35,.35))) for k in range(8)]
def armario():
    """Tres taquillas de chapa. Las puertas abren sobre la izquierda; la del medio es la de Manny"""
    b = Pieza('cuerpo'); W = .52; b.caja((0,.22,1.02), (3*W+.04,.02,2.0), 'negro', .002); [b.caja((x,0,1.02), (.03,.46,2.0), 'chapa_verde', .005) for x in (-1.5*W,-.5*W,.5*W,1.5*W)]; b.caja((0,0,2.04), (3*W+.08,.50,.05), 'chapa_verde', .01); b.caja((0,0,.05), (3*W+.06,.48,.10), 'hierro', .008); [b.caja((x,0,1.74), (W-.02,.42,.02), 'chapa_verde', .003) for x in (-W,W)]
    for i in range(3):
        x = (i-1)*W; p = Pieza(f'puerta_{i}', (x-W/2+.02,-.23,0)); p.caja((x,-.235,1.06), (W-.03,.022,1.90), 'chapa_verde', .006); [p.caja((x,-.250,1.72+k*.05), (.26,.010,.014), 'negro', .002) for k in range(4)]; p.caja((x+.17,-.256,1.05), (.03,.02,.13), 'bronce', .005); p.caja((x,-.250,1.50), (.17,.008,.08), 'laca_crema', .003)
def guadana():
    """Plegable no: entera, 1,75 de alto. Origen en la mitad del mango"""
    p = Pieza('mango'); p.tubo(catmull([(.03,0,-.86),(-.01,0,-.45),(.02,0,.0),(-.01,0,.45),(.0,0,.86)], 8), .017, 'madera_oscura', 12); [p.torno([(.019,-.03),(.022,-.026),(.022,.026),(.019,.03)], 'bronce', (x,0,z), n=16) for x, z in ((.028,-.82),(0,.80))]; p.tubo([(.005,0,.10),(.10,-.02,.12)], .012, 'madera_oscura', 10)
    h = Pieza('hoja'); N = 18; rows = []
    for i in range(N+1): t = i/N; x = .02+.80*t; z = .84+.05*sin(pi*t*.9)-.30*t**2.2; w = .085*(1-t)**.55+.002; rows.append([(x,0,z+w*.35),(x,-.006*(1-t)-.001,z-w*.1),(x-.05*t,0,z-w),(x,.006*(1-t)+.001,z-w*.1)])
    h.aros(rows, 'hoja_acero'); h.caja((.03,0,.85), (.10,.04,.05), 'bronce', .008)
def marco_espejo():
    """Espejo redondo de pared: solo el marco; lo que refleja lo pone el juego"""
    p = Pieza('marco'); anillo(p, [(.300,-.02),(.305,.02),(.345,.035),(.375,.02),(.380,-.02)], 'bronce', rot=(P2,0,0), n=56); [p.bola((.345*cos(a),-.036,.345*sin(a)), .013, 'cromo', 10, 8) for a in [2*pi*k/16 for k in range(16)]]; p.tubo([(0,.0,-.38),(0,-.0,-.46)], .02, 'bronce', 10)
def cera(): p = Pieza('lata'); p.torno([(.105,0),(.110,.004),(.110,.100),(.106,.104),(.100,.100)], 'mostaza'); p.cil((0,0,.096), .099, .008, 'cera_clara'); p.torno([(.1112,.028),(.1118,.030),(.1118,.078),(.1112,.080)], 'laca_crema'); p.caja((0,-.112,.054), (.10,.004,.034), 'rojo', .001); p.bola((.02,-.02,.100), (.045,.03,.008), 'cera_clara', 14, 8)
def aceite_tibio(): p = Pieza('botella'); p.torno([(.058,0),(.062,.006),(.062,.14),(.050,.18),(.020,.215),(.018,.255)], 'aceite', n=30); p.torno([(.021,.25),(.023,.252),(.023,.262),(.016,.272),(.008,.31),(.004,.315)], 'bronce', n=20); p.torno([(.0632,.04),(.0636,.042),(.0636,.115),(.0632,.117)], 'laca_crema', n=30); p.caja((0,-.064,.078), (.06,.003,.03), 'rojo', .001)
def hollin(): p = Pieza('hollin'); r = random.Random(5); p.caja((0,0,.006), (.26,.22,.004), 'papel', .001, (0,.03,.2)); [p.bola((r.gauss(0,.034),r.gauss(0,.030),.020+r.random()*.030), r.uniform(.016,.032), 'hollin', 8, 6) for k in range(34)]; p.bola((0,0,.020), (.075,.065,.030), 'hollin', 16, 8)
def destornillador(): p = Pieza('d'); T = (0,.0,0); p.torno([(.018,0),(.026,.010),(.024,.05),(.028,.09),(.022,.13),(.012,.14)], 'madera_roja', n=12); p.cil((0,0,.150), .013, .03, 'bronce'); p.tubo([(0,0,.16),(0,0,.36)], .0065, 'acero', 10); p.caja((0,0,.372), (.017,.004,.03), 'acero', .001)
def pera_goma(): p = Pieza('pera'); perita(p, (0,0,.0), Matrix.Identity(3))
def perita(p, c, R, k=1): p.torno([(q*k, h*k) for q, h in interp([(.004,0),(.050,.012),(.082,.060),(.078,.110),(.046,.155),(.026,.180),(.026,.200)], 4)], 'rojo', c, rot=R.to_euler(), n=30); p.torno([(q*k, h*k) for q, h in ((.024,.195),(.032,.197),(.032,.222),(.022,.226))], 'bronce', c, rot=R.to_euler(), n=22)
def bocina(soporte=True):
    """Pera, capsula y corneta sobre un pie. Cada parte es una pieza; apunta hacia +x"""
    if soporte: s = Pieza('pie'); s.caja((0,0,.012), (.34,.16,.024), 'madera_oscura', .006); s.caja((0,0,.09), (.05,.05,.14), 'hierro', .008); s.aro((0,0,.20), .062, .010, 'hierro', 'x', 26, 8)
    R = Euler((0,P2,0)).to_matrix(); p = Pieza('pera'); perita(p, (-.31,0,.20), R); u = Pieza('union'); u.torno([(.050,-.09),(.050,.09)], 'vidrio_claro', (0,0,.20), 'x', 28); [u.torno([(.022,-.030),(.046,-.018),(.058,0),(.058,.030),(.050,.036)], 'bronce', (q*.085,0,.20), rot=(0,-q*P2,0), n=28) for q in (-1,1)]
    trompa(Pieza('corneta'), (.11,0,.20), R)
def bocina_armada(): bocina(False)
def llave_armario(): p = Pieza('llave'); p.aro((0,0,.24), .045, .009, 'bronce', 'y', 28, 10); p.tubo([(0,0,.195),(0,0,.03)], .008, 'bronce', 10); [p.caja((.022,0,z), (.04,.008,.014), 'bronce', .002) for z in (.045,.075)]; p.cil((0,0,.185), .014, .016, 'bronce', n=14); p.caja((.0,-.014,.345), (.09,.006,.06), 'laca_crema', .004); p.tubo([(0,0,.285),(0,-.012,.32)], .003, 'cordon', 6)
def pintura_amarilla(): p = Pieza('frasco'); p.torno([(.06,0),(.064,.005),(.064,.11),(.050,.13),(.050,.145)], 'vidrio_claro', n=28); p.cil((0,0,.058), .058, .10, 'amarillo'); p.torno([(.054,.140),(.056,.143),(.056,.168),(.001,.170)], 'hierro', n=26); p.torno([(.046,.12),(.066,.06),(.068,.02)], 'amarillo', (.012,-.004,.0), n=8)
def carbon(): p = Pieza('carbon'); r = random.Random(2); [p.caja((r.gauss(0,.04),r.gauss(0,.035),.03+r.random()*.05), [r.uniform(.035,.065) for _ in range(3)], 'hollin', .008, [r.uniform(0,3) for _ in range(3)]) for k in range(13)]
def aceite_ensalada(): p = Pieza('botella'); p.torno([(.040,0),(.044,.006),(.044,.13),(.018,.19),(.015,.25)], 'verde', n=26); p.torno([(.017,.245),(.018,.27),(.001,.272)], 'cordon', n=16); p.caja((0,-.045,.08), (.05,.003,.06), 'papel', .001); [p.bola((x,-.048,z), (.010,.003,.014), 'hoja', 8, 6) for x, z in ((-.010,.085),(.010,.078))]
def canasto(): p = Pieza('canasto'); r = random.Random(6); p.caja((0,0,.03), (.80,.60,.05), 'madera', .008); [p.caja((s*.40,0,.20), (.03,.62,.36), 'madera_clara', .006) for s in (-1,1)]; [p.caja((0,s*.30,z), (.80,.025,.10), 'madera_clara', .005) for s in (-1,1) for z in (.09,.21,.33)]; p.bola((0,0,.24), (.38,.28,.11), 'paja', 20, 10); [p.tubo([(x,y,.30),(x+r.uniform(-.09,.09),y+r.uniform(-.09,.09),.33+r.random()*.07),(x+r.uniform(-.16,.16),y+r.uniform(-.13,.13),.30)], .004, 'paja', 4) for k in range(70) for x, y in ((r.uniform(-.28,.28),r.uniform(-.18,.18)),)]
def boca_tolva():
    """Salida de la tolva en la pared del garaje, a 1,9 m. La tapa cuelga de la bisagra aceitada"""
    b = Pieza('ducto'); b.caja((0,.06,1.95), (.70,.10,.60), 'hierro', .015); b.aros([[(s*w,y,z) for s, z in ((-1,z0),(1,z0),(1,z1),(-1,z1))] for w, y, z0, z1 in ((.27,.05,1.74,2.18),(.27,-.12,1.62,2.12),(.27,-.30,1.42,1.90))], 'chapa_gris', cerrar=False); b.aros([[(s*w,y,z) for s, z in ((-1,z0),(1,z0),(1,z1),(-1,z1))] for w, y, z0, z1 in ((.255,-.299,1.435,1.885),(.255,.0,1.70,2.12))], 'negro'); [b.cil((s*.31,.0,z), .016, .02, 'bronce', 'y', 10) for s in (-1,1) for z in (1.70,2.20)]
    t = Pieza('tapa', (0,-.31,1.90)); t.caja((0,-.315,1.665), (.56,.018,.47), 'chapa_roja', .006); t.cil((0,-.315,1.90), .018, .56, 'bronce', 'x', 14); t.caja((0,-.330,1.50), (.16,.02,.03), 'bronce', .005)
def cigarro(): p = Pieza('cigarro'); p.tubo([(0,0,0),(0,0,.10)], .011, 'cuero', 12); p.cil((0,0,.106), .0105, .014, 'luz_roja', n=12)
ICONO.clear(); ICONO.update({'capsula':(20,0), 'betun':(34,0), 'bufanda':(8,0), 'bufanda_manchada':(8,0), 'reglamento':(34,0), 'bujia':(12,0), 'cinta_roja':(16,0), 'corneta':(10,0), 'llave_armario':(8,0), 'cera':(26,0), 'aceite_tibio':(12,0), 'hollin':(36,0), 'destornillador':(8,0), 'pera_goma':(12,0), 'bocina_armada':(16,0)})
exec(compile((CORTE+abajo).replace('objetos2', 'objetos4'), str(base), 'exec'))
