"""Objetos del capitulo 3, modelados por codigo. Disenos propios. Las herramientas (Pieza, catmull, fotografiar...) son las de ../capitulo2/modelos.py.
Uso: blender -b --factory-startup -P modelos.py -- ../../public <nombre>... [--iconos] [--prueba carpeta]
Escribe objetos3/<nombre>.glb. Con --iconos hace public/inventario/<id>.webp de los que van al bolsillo. El frente mira a -Y (en el juego, +z). Metros."""
import random
from pathlib import Path
base = Path(__file__).resolve().parent.parent/'capitulo2/modelos.py'; fuente = base.read_text('utf8'); CORTE = "os.makedirs(f'{PUB}/objetos2'"; assert fuente.count(CORTE) == 1
arriba, abajo = fuente.split(CORTE); exec(compile(arriba, str(base), 'exec'))
MAT.update(taxi=('D9A21E',.22,.15,0), luto=('0E0D12',.14,.3,0), hueso=('E9DDBE',.5,0,0), plata=('B9BCC4',.25,.9,0), tallo=('3E6B34',.7,0,0), tierra=('2A1A10',.95,0,0), petalo_blanco=('EFE9DC',.6,0,0), petalo_amarillo=('E8B93A',.6,0,0), petalo_lila=('A98AD0',.55,0,0), petalo_rojo=('B52C3C',.55,0,0), petalo_rosa=('D9708C',.6,0,0),
    brote=('7CF26A',.4,0,.9), celofan_azul=('2C5FC4',.12,.1,.15), celofan_rojo=('C23030',.12,.1,.15), esmalte=('E6E2D4',.12,.05,0), lona_verde=('2F6B5C',.9,0,0), pintura_roja=('9C3226',.6,0,0), pintura_azul=('2F5C8C',.6,0,0), pintura_verde=('3F7A4A',.6,0,0), pintura_gris=('7C8086',.6,0,0), jabon=('E9C7D2',.3,0,0), seda=('3A5A6E',.45,0,0), toga=('17151C',.7,0,0), vidrio_azul=('6FA8C8',.1,.1,.35), casco=('1D2B38',.4,.3,0), linea=('7E2A22',.5,.1,0))
def flor(p, c, r, m, m2='bronce', n=6, cara=(0,-.6,.8), capas=1):
    """corola: petalos alrededor de un boton, mirando hacia `cara`"""
    R = Vector(cara).normalized().to_track_quat('Z', 'Y').to_matrix(); c = Vector(c)
    for q in range(capas):
        for k in range(n): a = 2*pi*(k+q*.5)/n; d = r*(.62-.2*q); v = c+R@Vector((d*cos(a), d*sin(a), .12*r+q*r*.2)); p.bola(v, r*(.40-.06*q), m, 7, 5)
    p.bola(c+R@Vector((0,0,r*(.25+.2*capas))), r*.26, m2, 7, 5)
def anillo(p, perfil, mat, c=(0,0,0), rot=(-pi/2,0,0), n=40):
    """como torno, pero con el perfil cerrado: deja el agujero del medio"""
    R = Euler(rot).to_matrix(); return p.aros([[Vector(c)+R@Vector((r*cos(2*pi*j/n), r*sin(2*pi*j/n), h)) for j in range(n)] for r, h in perfil], mat, vuelta=True)
def interp(keys, pasos):
    out = []; m = len(keys[0])
    for i in range(len(keys)-1):
        a, c, d, e = keys[max(0,i-1)], keys[i], keys[i+1], keys[min(len(keys)-1,i+2)]
        for q in range(pasos): t = q/pasos; out.append([.5*(2*c[j]+(d[j]-a[j])*t+(2*a[j]-5*c[j]+4*d[j]-e[j])*t*t+(3*c[j]-a[j]-3*d[j]+e[j])*t**3) for j in range(m)])
    return out+[list(keys[-1])]
def casco(p, keys, mat, pasos=5, n=36):
    """cuerpo a lo largo de x con secciones (x, medio ancho, z abajo, z arriba, exponente)"""
    pw = lambda q, e: (1 if q >= 0 else -1)*abs(q)**e
    return p.aros([[(x, w*pw(cos(2*pi*j/n), e), (z0+z1)/2+(z1-z0)/2*pw(sin(2*pi*j/n), e)) for j in range(n)] for x, w, z0, z1, e in interp(keys, pasos)], mat)

# ================= deposito de flores =================
def cajon(color):
    p = Pieza('cajon'); L = .62; m = 'pintura_'+color; [p.caja((0,0,z*L), (L-.05,L-.05,.02), 'madera_oscura', .003) for z in (.03,.97)]
    for lado in range(4):
        a = lado*pi/2; R = Euler((0,0,a)).to_matrix()
        for k in range(4): z = .085+k*.150; p.caja(R@Vector((0,-L/2+.014,z)), (L-.03,.024,.128), m if k in (1,2) else 'madera_clara', .005, (0,0,a))      # entre tabla y tabla quedan ranuras
        [p.caja(R@Vector((s*(L/2-.035),-L/2-.004,L/2)), (.075,.022,L), 'madera', .005, (0,0,a)) for s in (-1,1)]; p.caja(R@Vector((0,-L/2-.004,.035)), (L,.022,.07), 'madera', .005, (0,0,a)); p.caja(R@Vector((0,-L/2-.004,L-.035)), (L,.022,.07), 'madera', .005, (0,0,a))
    p.caja((0,0,L/2), (L-.09,L-.09,L-.06), 'negro', .004); [p.caja((0,y,L+.004), (L-.02,.130,.024), 'madera_clara', .005) for y in (-.235,-.08,.08,.235)]; p.caja((0,0,L+.022), (.09,L,.016), 'madera', .004)
    p.cil((.0,-L/2-.012,L-.10), .045, .012, 'rojo', 'y'); p.tubo([(-L/2,-L/2-.020,L*.52),(L/2,-L/2-.020,L*.52)], .008, 'cordon', 8); return p, L
def cajon_azul(): p, L = cajon('azul'); p.caja((.12,-L/2-.024,.20), (.16,.006,.11), 'papel', .001, (0,.08,0)); [p.bola((-.2+k*.05,-.05,L+.045), .022+.008*(k%2), 'vidrio_azul', 12, 8) for k in range(5)]
def cajon_verde(): p, L = cajon('verde'); [p.torno([(.001,.03),(.010,.012),(.012,0),(.001,-.012)], 'vidrio_azul', (x,-L/2-.020,z), n=10) for x, z in ((-.16,.12),(.05,.20),(.19,.09))]; p.cil((.04,-L/2-.10,.003), .13, .005, 'vidrio_azul')
def cajon_gris():
    p, L = cajon('gris'); c = Vector((L/2-.09,-L/2-.026,L-.12)); q = lambda r, a: c+Vector((r*cos(a)*1.0,0,r*sin(a)))
    for k in range(9): p.tubo([c, q(.17,2*pi*k/9)], .0014, 'blanco', 4)
    for r in (.05,.085,.12,.155): p.tubo([q(r*(1 if k%2 == 0 else .93),2*pi*k/18) for k in range(18)], .0012, 'blanco', 4, True)
    s = q(.06,-1.2)+Vector((0,-.012,0)); p.bola(s, (.014,.010,.017), 'negro', 12, 8); [p.tubo([s, s+Vector((d*.022,-.010,.012*k)), s+Vector((d*.034,.004,.020*k-.006))], .0016, 'negro', 5) for d in (-1,1) for k in (-1.2,-.4,.4,1.2)]
def cajon_roja():
    p, L = cajon('roja'); r = random.Random(8)
    for k in range(11):
        x = r.uniform(-.26,.26); z = r.choice((.16,.31,.46)); h = r.uniform(.05,.10); y = -L/2-.012; P = catmull([(x,y+.01,z),(x+.01,y-.02,z+h*.4),(x+r.uniform(-.03,.03),y-.035,z+h)], 4); p.tubo(P, .0035, 'brote', 6); [p.bola(P[-1]+Vector((s*.011,0,.004)), (.013,.005,.007), 'brote', 8, 5) for s in (-1,1)]
def raton():
    """un raton de hueso, quieto, cubierto de flores diminutas"""
    p = Pieza('raton'); p.bola((0,0,.028), (.050,.026,.026), 'hueso', 20, 12); p.bola((.056,0,.036), (.026,.018,.018), 'hueso', 16, 10); [p.bola((.046,s*.016,.056), (.010,.004,.011), 'hueso', 10, 6) for s in (-1,1)]; [p.bola((.068,s*.013,.040), .0045, 'negro', 8, 6) for s in (-1,1)]
    p.tubo(catmull([(-.045,0,.022),(-.085,.01,.010),(-.12,-.015,.008),(-.145,.01,.012)], 5), .0035, 'hueso', 8); [p.bola((x,s*.020,.006), (.012,.007,.006), 'hueso', 8, 5) for x in (-.02,.035) for s in (-1,1)]
    r = random.Random(4); [flor(p, (x, y, .030+.026*(1-min(1,(x/.052)**2+(y/.028)**2))**.5), r.uniform(.008,.013), r.choice(('petalo_blanco','petalo_lila','petalo_rosa')), 'petalo_amarillo', 5, (x*8,y*18,1)) for x, y in [(r.uniform(-.045,.045), r.uniform(-.024,.020)) for _ in range(17)]]
def balanza():
    """Bascula de almacen, con un dial grande. La aguja gira"""
    p = Pieza('base'); p.caja((0,0,.06), (.95,.80,.12), 'chapa_verde', .02); p.caja((0,0,.50), (.86,.72,.05), 'hierro', .012); p.torno([(.12,.12),(.09,.18),(.09,.42),(.16,.48)], 'hierro'); [p.caja((-.35+k*.10,0,.529), (.03,.66,.008), 'bronce', .002) for k in range(8)]
    p.caja((0,.40,.80), (.16,.10,1.36), 'chapa_verde', .02); p.torno([(.30,0),(.31,.02),(.31,.10),(.29,.12)], 'bronce', (0,.42,1.62), rot=(pi/2,0,0), n=44); p.torno([(.27,.10),(.27,.122),(.001,.123)], 'marfil', (0,.42,1.62), rot=(pi/2,0,0), n=44)
    for k in range(31): a = rad(225-k*9); L = .035 if k%5 == 0 else .018; p.caja((( .245-L/2)*cos(a),.295,1.62+(.245-L/2)*sin(a)), (.006,.004,L), 'negro', .001, (0,pi/2-a,0))
    p.torno([(.05,0),(.06,.02),(.03,.06),(.02,.08)], 'bronce', (0,.36,1.94)); q = Pieza('aguja', (0,.285,1.62)); q.caja((0,.285,1.70), (.014,.006,.20), 'rojo', .002); q.bola((0,.285,1.62), (.024,.010,.024), 'bronce', 14, 8)
def cinta():
    """Cinta transportadora de 3 m a lo largo de x, a 0,62 de alto"""
    p = Pieza('marco'); [p.caja((0,y,.55), (3.0,.05,.14), 'chapa_gris', .012) for y in (-.40,.40)]; [p.caja((x,y,.26), (.07,.07,.52), 'chapa_gris', .01) for x in (-1.35,0,1.35) for y in (-.38,.38)]; [p.caja((x,0,.16), (.05,.72,.05), 'hierro', .008) for x in (-1.35,0,1.35)]
    p.tubo([(-1.45,0,.655),(1.45,0,.655),(1.53,0,.60),(1.45,0,.545),(-1.45,0,.545),(-1.53,0,.60)], .012, 'goma', 6, True, (1,31)) if 0 else p.caja((0,0,.60), (2.96,.70,.09), 'goma', .040, seg=4); [p.cil((x,0,.60), .060, .78, 'acero', 'y', 20) for x in (-1.45,1.45)]; [p.caja((-1.3+k*.26,0,.647), (.03,.68,.006), 'negro', .001) for k in range(11)]; p.caja((1.2,-.46,.44), (.34,.16,.26), 'chapa_roja', .02)
def estanteria_flores():
    p = Pieza('estanteria'); W = 2.3; r = random.Random(12); [p.caja((x,0,1.2), (.06,.40,2.4), 'chapa_verde', .01) for x in (-W/2,0,W/2)]; [p.caja((0,0,z), (W,.44,.04), 'madera', .008) for z in (.16,.86,1.56,2.24)]
    for f, z in enumerate((.18,.88,1.58)):
        x = -W/2+.17
        while x < W/2-.12:
            if abs(x) > .10:
                m = r.choice(('petalo_blanco','petalo_amarillo','petalo_lila','petalo_rojo','petalo_rosa')); R = r.uniform(.058,.080); p.torno([(R*.8,0),(R,.10),(R*1.1,.105),(R*1.1,.125),(.001,.125)], r.choice(('oxido_claro','oxido','jade','esmalte')), (x,0,z), n=14)
                for k in range(r.randint(3,5)): a = r.uniform(0,6.28); d = r.uniform(.02,.09); h = r.uniform(.22,.40); q = Vector((x+d*cos(a),d*sin(a)*.8-.03,z+.12+h)); p.tubo([(x,0,z+.12), (x+d*.3*cos(a),-.01,z+.12+h*.6), q], .004, 'tallo', 5); flor(p, q, r.uniform(.034,.052), m, 'petalo_amarillo' if m != 'petalo_amarillo' else 'madera', r.choice((5,6,7)), (cos(a)*.5,-1,.7)); p.bola((x+d*.5*cos(a),-.02,z+.12+h*.45), (.030,.012,.010), 'tallo', 8, 5)
            x += r.uniform(.17,.24)
def repisa():
    """estante alto donde esperan las cajas, y el tobogan que las baja"""
    p = Pieza('repisa'); p.caja((0,0,0), (3.9,.80,.07), 'madera_oscura', .012); p.caja((0,-.41,.0), (3.94,.03,.10), 'bronce', .006); [p.tubo(catmull([(x,-.32,-.04),(x,.10,-.16),(x,.40,-.55)], 5), .030, 'hierro', 10) for x in (-1.7,-.55,.6,1.75)]; [p.cil((-1.8+k*.24,0,.045), .022, .72, 'acero', 'y', 12) for k in range(16)]
def monton_petalos():
    p = Pieza('petalos'); r = random.Random(3); p.bola((0,0,0), (.44,.32,.17), 'petalo_rosa', 20, 10)
    for k in range(230): a = r.uniform(0,6.28); d = r.random()**.5; x, y = .54*d*cos(a), .40*d*sin(a); p.bola((x,y,max(.008,.19*(1-d*d)**.5+r.uniform(-.01,.012))), (r.uniform(.020,.034),r.uniform(.014,.022),.006), r.choice(('petalo_blanco','petalo_amarillo','petalo_lila','petalo_rojo','petalo_rosa')), 7, 4)
def petalos(): monton_petalos()

# ================= calle =================
def farol_calle():
    """Farola de 3,3 m. La luz va aparte, para apagarla"""
    p = Pieza('poste'); p.torno([(.17,0),(.17,.06),(.12,.10),(.13,.16),(.09,.30),(.060,.36),(.052,1.5),(.066,1.53),(.066,1.60),(.046,1.63),(.040,2.62),(.075,2.66),(.03,2.70)], 'hierro', n=16); [p.torno([(r,z),(r+.010,z+.012),(r,z+.024)], 'bronce', n=16) for r, z in ((.125,.13),(.060,1.55),(.070,2.65))]
    p.tubo([(-.20,0,2.40),(.20,0,2.40)], .016, 'hierro', 8); [p.bola((s*.21,0,2.40), .026, 'bronce', 10, 6) for s in (-1,1)]
    for k in range(6): a = 2*pi*k/6; p.tubo([(.075*cos(a),.075*sin(a),2.70),(.155*cos(a),.155*sin(a),3.08)], .009, 'hierro', 6)
    p.torno([(.19,3.07),(.20,3.09),(.12,3.18),(.05,3.23),(.03,3.27),(.035,3.30),(.001,3.36)], 'hierro', n=6); q = Pieza('luz', (0,0,2.9)); q.torno([(.060,2.70),(.072,2.72),(.142,3.06),(.10,3.075)], 'vidrio_luz', n=6)
def farol(p=None, z0=0):
    p = p or Pieza('farol'); q = lambda pr: [(r, z+z0) for r, z in pr]; p.torno(q([(.075,0),(.080,.010),(.080,.040),(.055,.055)]), 'chapa_roja', n=28); p.torno(q([(.052,.055),(.066,.075),(.070,.12),(.058,.17),(.045,.185)]), 'vidrio_luz', n=28); p.torno(q([(.060,.182),(.064,.19),(.040,.215),(.044,.235),(.020,.25),(.001,.252)]), 'chapa_roja', n=28)
    for k in range(4): a = pi/4+k*pi/2; p.tubo([(.070*cos(a),.070*sin(a),z0+.04),(.080*cos(a),.080*sin(a),z0+.12),(.058*cos(a),.058*sin(a),z0+.195)], .0040, 'acero', 6)
    p.tubo(catmull([(-.078,0,z0+.10),(-.095,0,z0+.22),(0,0,z0+.335),(.095,0,z0+.22),(.078,0,z0+.10)], 6), .0045, 'acero', 6); p.caja((0,0,z0+.335), (.06,.018,.018), 'madera', .006)
def cartel_taxi():
    p = Pieza('poste'); p.torno([(.14,0),(.14,.03),(.035,.06),(.028,.09),(.028,2.35),(.045,2.37),(.001,2.42)], 'hierro', n=16); p.caja((0,-.05,1.98), (.86,.05,.56), 'taxi', .02); p.caja((0,-.078,1.98), (.80,.012,.50), 'negro', .006); p.tubo(catmull([(0,-.02,1.52),(.18,-.02,1.56),(.28,-.02,1.50)], 5), .012, 'hierro', 8); p.tubo(arco(.28,1.47,.022,-1.4,3.2,10,-.02), .007, 'hierro', 6)
def carrito():
    """Carrito de florista: toldo a rayas, baldes de flores, rollos de papel y una tabla suelta"""
    p = Pieza('carrito'); r = random.Random(21); p.caja((0,0,.78), (1.7,.74,.07), 'madera', .012); p.caja((0,-.36,.62), (1.7,.04,.26), 'pintura_verde', .010); [p.caja((-.70+k*.28,-.385,.62), (.20,.012,.17), 'lona_verde', .006) for k in range(6)]; [p.caja((s*.80,0,.55), (.05,.66,.42), 'madera_oscura', .010) for s in (-1,1)]
    for x in (-.52,.52): c = (x,-.44,.34); p.aro(c, .32, .026, 'goma', 'y'); p.aro(c, .285, .012, 'pintura_roja', 'y'); p.cil(c, .05, .12, 'bronce', 'y', 16); [p.tubo([c, (x+.29*cos(a),-.44,.34+.29*sin(a))], .012, 'pintura_roja', 6) for a in [2*pi*k/10 for k in range(10)]]
    p.tubo([(-.6,.44,.34),(.6,.44,.34)], .02, 'hierro', 8); [p.tubo([(s*.80,.30*q,.80),(s*.80,.30*q,1.98+(.12 if q > 0 else -.08))], .018, 'madera_clara', 8) for s in (-1,1) for q in (-1,1)]; [p.tubo([(.84,s*.22,.78),(1.22,s*.22,.88)], .020, 'madera_clara', 8) for s in (-1,1)]
    for k in range(10): x = -.90+k*.20; p.aros([[(x+a, y, z+b) for a, b in ((.0,0),(.196,0),(.196,.012),(.0,.012))] for y, z in ((.42,2.16),(.05,2.08),(-.40,1.90),(-.56,1.80))], 'pintura_roja' if k%2 else 'blanco'); p.bola((x+.098,-.562,1.775), (.098,.010,.050), 'pintura_roja' if k%2 else 'blanco', 12, 8)
    for x, y, m in ((-.62,-.16,'petalo_blanco'),(-.30,-.18,'petalo_amarillo'),(.02,-.16,'petalo_lila'),(-.46,.16,'petalo_rojo'),(-.12,.18,'petalo_rosa')):
        p.torno([(.085,0),(.115,.24),(.122,.245),(.122,.262),(.105,.262),(.10,.22),(.001,.22)], 'chapa_gris', (x,y,.815), n=18)
        for k in range(9): a = r.uniform(0,6.28); d = r.uniform(.02,.12); h = r.uniform(.40,.54); q = Vector((x+d*cos(a),y+d*sin(a),.815+h)); p.tubo([(x+d*.4*cos(a),y+d*.4*sin(a),1.02), q], .0045, 'tallo', 5); flor(p, q, r.uniform(.036,.050), m, 'petalo_amarillo' if m != 'petalo_amarillo' else 'madera', 6, (cos(a)*.6,sin(a)*.4-.5,.9))
    p.cil((.36,.20,1.02), .035, .40, 'celofan_azul', 'z'); p.cil((.48,.20,1.02), .035, .40, 'celofan_rojo', 'z'); p.caja((.42,.20,.835), (.26,.13,.05), 'madera_oscura', .008)
    q = Pieza('librito', (.60,-.20,.83)); q.caja((.60,-.20,.835), (.20,.26,.034), 'cuero_verde', .005, (0,0,.2)); q.caja((.60,-.20,.856), (.18,.24,.010), 'papel', .002, (0,0,.2)); q.caja((.60,-.20,.864), (.20,.26,.006), 'cuero_verde', .002, (0,0,.2)); flor(q, (.60,-.20,.868), .034, 'petalo_blanco', 'bronce', 6, (0,0,1))
    t = Pieza('tabla', (1.02,-.30,.0)); t.caja((1.02,-.34,.50), (.34,.035,1.02), 'madera_clara', .008, (.16,0,0)); [t.caja((1.02,-.352+dz*.16,.50+dz), (.32,.012,.05), 'madera', .003, (.16,0,0)) for dz in (-.34,.34)]
def cabina():
    """Cabina de telefono art deco, 2,45 m"""
    p = Pieza('cabina'); p.caja((0,0,.06), (1.0,1.0,.12), 'marmol_negro', .012); [p.caja((x,y,1.12), (.09,.09,2.1), 'pintura_roja', .012) for x in (-.44,.44) for y in (-.44,.44)]; p.caja((0,.46,1.12), (.86,.04,2.0), 'pintura_roja', .010); [p.caja((s*.45,0,.42), (.05,.82,.60), 'pintura_roja', .010) for s in (-1,1)]
    [p.caja((s*.45,0,1.40), (.012,.80,1.32), 'vidrio_azul', .002) for s in (-1,1)]; [p.caja((s*.45,0,z), (.03,.82,.03), 'pintura_roja', .006) for s in (-1,1) for z in (1.05,1.40,1.75)]
    for i, (w, h, m) in enumerate(((1.10,.16,'pintura_roja'),(.92,.10,'marmol_negro'),(.70,.08,'pintura_roja'),(.44,.07,'bronce'))): p.caja((0,0,2.20+[0,.13,.22,.295][i]), (w,w,h), m, .014)
    p.caja((0,-.555,2.20), (.80,.012,.11), 'vidrio_luz', .004); p.caja((0,.38,1.36), (.34,.14,.52), 'negro', .02); p.torno([(.075,0),(.075,.014),(.05,.022),(.001,.022)], 'bronce', (.02,.31,1.36), rot=(pi/2,0,0), n=24); [p.bola((.02+.052*cos(a),.288,1.36+.052*sin(a)), .010, 'negro', 8, 5) for a in [2*pi*k/10 for k in range(10)]]; [p.bola((-.06+s*.05,.31,1.56), (.030,.020,.030), 'bronce', 12, 8) for s in (-1,1)]; p.caja((0,.36,.98), (.60,.24,.035), 'madera', .008)
    t = Pieza('tubo', (-.20,.30,1.46)); t.tubo([(-.20,.28,1.32),(-.215,.28,1.42),(-.20,.28,1.54)], .016, 'negro', 10); [t.torno([(.030,-.012),(.036,.010),(.02,.026)], 'negro', (-.20,.27,z), n=16) for z in (1.30,1.54)]; t.tubo(catmull([(-.20,.28,1.28),(-.22,.24,1.04),(-.10,.26,.92),(-.02,.34,1.12)], 6), .006, 'negro', 6)
def puesto_juez():
    """Estrado con ruedas: la justicia va a donde haga falta"""
    p = Pieza('puesto'); p.caja((0,0,.60), (1.30,.62,1.04), 'madera_roja', .016); p.caja((0,0,1.14), (1.46,.76,.06), 'madera_oscura', .014); p.caja((0,-.335,.58), (1.12,.02,.82), 'madera_oscura', .010); [p.caja((x,-.35,.58), (.30,.016,.68), 'madera_roja', .010) for x in (-.36,0,.36)]; p.caja((0,.20,1.24), (1.34,.05,.16), 'madera_oscura', .010)
    [(p.aro((x,s*.30,.09), .075, .018, 'goma', 'y', 20, 8), p.cil((x,s*.30,.09), .05, .03, 'bronce', 'y', 16)) for x in (-.52,.52) for s in (-1,1)]; p.caja((0,-.362,.60), (.05,.008,.40), 'bronce', .002); p.caja((0,-.362,.76), (.34,.008,.022), 'bronce', .002); [p.torno([(.075,0),(.05,-.035),(.001,-.04)], 'bronce', (s*.16,-.372,.62), n=18) for s in (-1,1)]; [p.tubo([(s*.16-.06,-.370,.62),(s*.16,-.366,.75),(s*.16+.06,-.370,.62)], .003, 'bronce', 5) for s in (-1,1)]
    p.torno([(.055,0),(.055,.012),(.02,.02)], 'madera_oscura', (-.48,-.14,1.17)); p.torno([(.05,.02),(.046,.045),(.03,.065),(.007,.072),(.007,.085),(.001,.087)], 'bronce', (-.48,-.14,1.17)); p.caja((.10,-.12,1.20), (.30,.24,.05), 'papel', .005, (0,0,.1)); p.caja((.12,-.12,1.24), (.28,.22,.03), 'papel', .005, (0,0,-.15)); p.torno([(.030,0),(.030,.03),(.012,.045),(.012,.09),(.024,.11),(.001,.125)], 'madera', (.46,-.16,1.17)); p.caja((.46,.02,1.19), (.16,.10,.03), 'rojo', .006); p.torno([(.045,0),(.05,.10),(.045,.10),(.04,.01)], 'bronce', (-.28,-.18,1.17)); [p.cil((-.28+.014*k,-.18,1.255+.004*k), .018, .004, 'bronce') for k in (-1,0,1)]
def barrera():
    p = Pieza('poste'); p.caja((0,0,.50), (.24,.24,1.0), 'chapa_gris', .016); p.caja((0,0,1.03), (.30,.30,.07), 'chapa_roja', .012); p.caja((0,0,.04), (.44,.44,.08), 'hierro', .012); q = Pieza('brazo', (0,-.17,.92)); q.cil((0,-.17,.92), .06, .08, 'bronce', 'x')
    [q.caja((0,-.40-k*.40,.92), (.06,.40,.11), 'pintura_roja' if k%2 == 0 else 'blanco', .006) for k in range(8)]; q.caja((0,.10,.92), (.16,.24,.20), 'hierro', .012); q.cil((-.04,-1.6,.92), .07, .03, 'luz_roja', 'x', 20)
def taxi():
    """Nariz hacia +x. El baul se abre hacia arriba y esta atado con una cuerda"""
    b = Pieza('carroceria'); casco(b, [(-1.92,.34,.42,.62,.7),(-1.86,.56,.36,.80,.55),(-1.55,.70,.32,.92,.45),(-.9,.74,.30,1.02,.40),(.3,.74,.30,1.04,.40),(1.1,.66,.32,1.02,.45),(1.70,.50,.34,.94,.5),(1.90,.36,.40,.80,.6)], 'taxi')
    casco(b, [(-1.18,.40,.90,1.10,.7),(-1.02,.56,.88,1.36,.55),(-.62,.62,.86,1.58,.48),(-.1,.62,.86,1.60,.46),(.38,.58,.86,1.50,.5),(.78,.52,.86,1.06,.6)], 'taxi'); b.caja((-1.50,0,.86), (.62,1.02,.20), 'negro', .03)
    for s in (-1, 1):
        for x0, x1, z1 in ((-.92,-.30,1.42),(-.22,.36,1.42)): b.caja(((x0+x1)/2,s*.607,(1.10+z1)/2), (x1-x0+.04,.030,z1-1.10+.04), 'cromo', .012); b.caja(((x0+x1)/2,s*.617,(1.10+z1)/2), (x1-x0,.030,z1-1.10), 'vidrio', .012)
        for k in range(30): b.caja((-1.10+k*.075,s*.741,.86+(k%2)*.036), (.036,.012,.034), 'negro', .001); b.caja((-1.10+k*.075,s*.741,.86+((k+1)%2)*.036), (.036,.012,.034), 'blanco', .001)
        b.caja((.02,s*.745,.95), (.13,.02,.022), 'cromo', .008)
        for cx, R in ((-1.24,.42),(1.24,.42)): P = catmull([(cx-R*1.25,s*.70,.28),(cx-R*.95,s*.70,.56),(cx-R*.4,s*.70,.76),(cx+R*.2,s*.70,.78),(cx+R*.85,s*.70,.56),(cx+R*1.1,s*.70,.30)], 6); N = len(P); b.tubo(P, [.14*(.45+.55*sin(pi*(i+1.5)/(N+2))**.5) for i in range(N)], 'taxi', 16, esc=(1.15,.42))
        b.torno([(.02,-.18),(.075,-.12),(.098,0),(.102,.012),(.09,.016)], 'taxi', (1.72,s*.48,.80), rot=(0,pi/2,0), n=22); b.torno([(.088,0),(.06,.024),(.001,.036)], 'vidrio_luz', (1.735,s*.48,.80), rot=(0,pi/2,0), n=22); b.torno([(.04,0),(.044,.02),(.001,.045)], 'luz_roja', (-1.86,s*.50,.70), rot=(0,-pi/2,0), n=16)
    b.caja((.60,0,1.28), (.03,.92,.34), 'vidrio', .01, (0,-.75,0)); [b.caja((1.90+.01*abs(k),k*.055,.62), (.03,.020,.34-.03*abs(k)), 'cromo', .006) for k in range(-4,5)]
    for x, d in ((2.0,1),(-2.02,-1)): b.tubo(catmull([(x-d*.2,-.74,.40),(x-d*.03,-.55,.40),(x,0,.40),(x-d*.03,.55,.40),(x-d*.2,.74,.40)], 6), .040, 'cromo', 12, esc=(.6,1.1))
    b.caja((-.10,0,1.66), (.34,.14,.12), 'negro', .02); b.caja((-.10,-.076,1.66), (.28,.01,.08), 'vidrio_luz', .004); b.caja((-.10,.076,1.66), (.28,.01,.08), 'vidrio_luz', .004)
    for i, (x, y) in enumerate(((-1.24,-1),(1.24,-1),(-1.24,1),(1.24,1))): p = Pieza(f'rueda_{i}', (x,y*.66,.33)); c = (x,y*.66,.33); p.torno([(.21,-.08),(.29,-.085),(.325,-.06),(.332,0),(.325,.06),(.29,.085),(.21,.08)], 'goma', c, 'y'); p.cil((x,y*.66+y*.075,.33), .20, .03, 'blanco', 'y'); p.torno([(.12,0),(.10,.03),(.001,.045)], 'cromo', (x,y*.66+y*.085,.33), rot=(-y*pi/2,0,0) if y > 0 else (pi/2,0,0), n=20)
    t = Pieza('baul', (-1.16,0,1.00)); pts = [(-1.14,1.02),(-1.36,1.065),(-1.64,1.05),(-1.84,.94),(-1.93,.70)]; t.aros([[(x+a, y, z+c) for x, z in pts for a, c in ((0,0),)]+[(x+.02, y, z-.03) for x, z in reversed(pts)] for y in (-.53,-.51,.51,.53)], 'taxi'); [t.aros([[(x, s*y, z) for x, z in pts+[(-1.90,.68),(-1.14,.90)]] for y in (.514,.530)], 'taxi') for s in (-1,1)]; t.caja((-1.925,0,.75), (.03,.16,.04), 'cromo', .008); [t.cil((-1.17,s*.36,1.005), .022, .12, 'oxido', 'y', 14) for s in (-1,1)]
    c = Pieza('cuerda', (-1.9,0,.6)); c.tubo(catmull([(-1.90,-.05,.66),(-1.99,-.02,.56),(-2.03,.03,.42),(-1.99,-.04,.50),(-1.90,.04,.65)], 6), .013, 'cordon', 8); c.bola((-1.96,0,.60), .034, 'cordon', 12, 8); c.tubo(catmull([(-1.97,-.01,.60),(-2.03,-.06,.50),(-2.02,-.05,.34)], 5), .011, 'cordon', 8)
def tuerca_suerte(): p = Pieza('tuerca'); anillo(p, [(.030,-.022),(.052,-.022),(.058,-.016),(.058,.016),(.052,.022),(.030,.022),(.026,.016),(.026,-.016)], 'bronce', (0,0,.06), n=6); [p.aro((0,z,.06), .027, .0022, 'bronce', 'y', 24, 6) for z in (-.012,-.004,.004,.012)]; p.tubo(arco(0,.115,.026,-1.2,4.3,16), .0035, 'cordon', 6)

# ================= callejon de los chatarros =================
def grua():
    """Portico de 9,4 m sobre el que corre el carro. Origen en el piso, al medio"""
    p = Pieza('portico'); p.caja((0,0,4.35), (9.6,.12,.05), 'chapa_roja', .01); p.caja((0,0,4.65), (9.6,.12,.05), 'chapa_roja', .01); N = 24
    for k in range(N): x = -4.8+k*.4; p.tubo([(x,0,4.37),(x+.2,0,4.63),(x+.4,0,4.37)], .018, 'oxido', 6)
    for s in (-1, 1): [p.tubo([(s*4.7,y*.8,0),(s*4.7,y*.10,4.4)], .055, 'chapa_roja', 10) for y in (-1,1)]; [p.tubo([(s*4.7,-.8+.7*z/4.4,z),(s*4.7,.8-.7*z/4.4,z)], .028, 'oxido', 8) for z in (.9,2.1,3.2)]; p.caja((s*4.7,0,.05), (.5,1.9,.10), 'hierro', .015)
def carro_grua(): p = Pieza('carro'); p.caja((0,0,-.12), (.56,.34,.22), 'chapa_gris', .02); [p.cil((sx*.2,sy*.10,.04), .06, .05, 'acero', 'y', 18) for sx in (-1,1) for sy in (-1,1)]; p.cil((0,0,-.24), .08, .30, 'bronce', 'x', 20)
def iman():
    p = Pieza('iman'); p.torno([(.08,.34),(.10,.30),(.34,.22),(.36,.20),(.36,.05),(.33,0),(.22,0),(.22,.04),(.001,.04)], 'chapa_roja', n=32); p.torno([(.362,.09),(.37,.10),(.37,.15),(.362,.16)], 'bronce', n=32); p.torno([(.32,-.004),(.24,-.004)], 'acero', n=32); [p.tubo([(.24*cos(a),.24*sin(a),.24),(0,0,.52)], .009, 'hierro', 6) for a in (.5,2.6,4.7)]; p.aro((0,0,.55), .04, .012, 'hierro', 'x', 16, 8)
def mando():
    p = Pieza('mando'); p.caja((0,0,.42), (.34,.28,.84), 'chapa_verde', .02); p.caja((0,-.02,.88), (.46,.38,.10), 'chapa_gris', .02, (.35,0,0)); [p.torno([(.028,0),(.028,.012),(.001,.02)], m, (x,-.10,.905), rot=(.35,0,0), n=16) for x, m in ((-.13,'luz_roja'),(.13,'luz_verde'))]
    q = Pieza('palanca', (0,-.02,.92)); q.tubo([(0,-.02,.92),(0,-.03,1.16)], .012, 'acero', 10); q.bola((0,-.03,1.18), .034, 'rojo', 16, 10)
def banera():
    p = Pieza('banera'); N = 40
    def aro_(k, z, g=1): return [((.80 if cos(2*pi*j/N) > 0 else .74)*k*cos(2*pi*j/N), .40*k*sin(2*pi*j/N), z+.10*g*max(0,cos(2*pi*j/N))**2) for j in range(N)]
    p.aros([aro_(.62,.13,0),aro_(.86,.20,0),aro_(.98,.40,.3),aro_(1.0,.58),aro_(1.06,.60),aro_(1.06,.625),aro_(.99,.625),aro_(.93,.40,.3),aro_(.80,.22,0),aro_(.55,.17,0)], 'esmalte')
    for sx in (-1,1):
        for sy in (-1,1): p.tubo(catmull([(sx*.50,sy*.24,.17),(sx*.60,sy*.31,.12),(sx*.60,sy*.33,.05),(sx*.66,sy*.36,.02)], 4), [.035]*6+[.030]*6+[.035], 'bronce', 10); p.bola((sx*.66,sy*.37,.025), (.045,.035,.025), 'bronce', 12, 8)
    p.tubo(catmull([(-.80,0,.62),(-.84,0,.80),(-.76,0,.84),(-.68,0,.78)], 5), .020, 'bronce', 10); [p.torno([(.012,0),(.012,.04),(.03,.05),(.001,.065)], 'bronce', (-.80,s*.12,.62), n=12) for s in (-1,1)]
    a = Pieza('agua', (0,0,.2)); a.aros([aro_(.90,.50,.0), aro_(.90,.505,.0)], 'vidrio_azul')
def heladera():
    p = Pieza('heladera'); p.caja((0,0,.66), (.76,.66,1.10), 'esmalte', .07, seg=5); p.caja((0,-.33,.80), (.68,.06,.74), 'esmalte', .05, seg=4); p.caja((0,-.33,.30), (.68,.05,.20), 'esmalte', .04, seg=4); p.caja((.27,-.375,.86), (.035,.035,.24), 'cromo', .012); p.caja((-.14,-.366,1.04), (.24,.012,.07), 'pintura_roja', .004); [p.caja((sx*.28,sy*.24,.06), (.07,.07,.12), 'hierro', .01) for sx in (-1,1) for sy in (-1,1)]; p.torno([(.18,1.21),(.19,1.23),(.19,1.33),(.17,1.35)], 'chapa_gris', n=28); [p.torno([(.193,z),(.198,z+.008),(.193,z+.016)], 'hierro', n=28) for z in (1.25,1.29)]; [p.bola((.10-.3*k,-.365,.55+.1*k), (.05,.004,.08), 'oxido', 12, 8) for k in (0,1)]
def prototipo():
    """El primer auto de Glottis: chasis de carroza funebre con lo que haya. Nariz hacia +x; piso a 0,46. Las ruedas van aparte"""
    b = Pieza('chasis'); [b.caja((0,s*.42,.46), (3.0,.09,.10), 'hierro', .012) for s in (-1,1)]; [b.caja((x,0,.46), (.09,.90,.08), 'hierro', .010) for x in (-1.40,-.5,.35,1.42)]; [b.cil((x,0,.44), .030, 1.16, 'acero', 'y', 14) for x in (-1.05,1.10)]
    b.caja((-.62,0,.54), (1.90,.98,.06), 'luto', .014)                                                       # plataforma del feretro
    for s in (-1, 1):
        b.caja((-.85,s*.47,.66), (1.40,.05,.20), 'luto', .014); b.caja((-.85,s*.500,.77), (1.42,.018,.020), 'plata', .005); [b.torno([(.040,0),(.045,.03),(.026,.07),(.032,.30),(.024,.58),(.040,.63),(.044,.66)], 'luto', (x,s*.46,.76), n=14) for x in (-1.50,-.86,-.22)]; [b.torno([(.034,.05),(.040,.06),(.034,.07)], 'plata', (x,s*.46,.76), n=14) for x in (-1.50,-.86,-.22)]
        P = catmull([(-1.50,s*.46,1.32),(-1.18,s*.46,1.20),(-.86,s*.46,1.32),(-.54,s*.46,1.20),(-.22,s*.46,1.32)], 6); b.tubo(P, .016, 'plata', 8); [b.tubo(catmull([(x-.10,s*.505,.66),(x-.05,s*.51,.72),(x,s*.505,.66),(x+.05,s*.51,.60),(x+.10,s*.505,.66)], 5), .008, 'plata', 6) for x in (-1.25,-.85,-.45)]
    b.aros([[(x, y, 1.44+.16*(1-(y/.56)**2)**.5*(1 if abs(x+.86) < .7 else .55)+t) for y in [.55*(-1+2*k/12) for k in range(13)] for t in (0,)]+[(x, y, 1.42) for y in [.55*(1-2*k/12) for k in range(13)]] for x in (-1.60,-1.56,-1.2,-.5,-.16,-.12)], 'luto'); [b.torno([(.05,0),(.03,.03),(.045,.06),(.012,.13),(.001,.16)], 'plata', (x,s*.44,1.44), n=12) for x in (-1.5,-.22) for s in (-1,1)]
    # butaca de cine, volante de timon, motor a la vista, tanque y escapes
    b.caja((-.02,0,.66), (.50,.62,.14), 'cuero_rojo', .05, seg=4); b.caja((-.26,0,.94), (.14,.62,.56), 'cuero_rojo', .06, (0,-.16,0), 4); [b.caja((0,s*.34,.80), (.46,.06,.06), 'madera', .02) for s in (-1,1)]; b.tubo([(.52,0,.60),(.34,0,.98)], .020, 'bronce', 10); c = Vector((.33,0,1.0)); R = Euler((0,-.45,0)).to_matrix(); b.tubo([c+R@Vector((0,.17*cos(a),.17*sin(a))) for a in [2*pi*k/28 for k in range(28)]], .015, 'madera', 10, True); [b.tubo([c, c+R@Vector((0,.23*cos(a),.23*sin(a)))], .010, 'madera', 8) for a in [2*pi*k/6 for k in range(6)]]; b.bola(c, .035, 'bronce', 14, 8)
    b.caja((.98,0,.66), (.70,.40,.32), 'chapa_verde', .03); b.caja((.98,0,.85), (.64,.30,.08), 'acero', .02); [b.cil((.74+k*.16,0,.91), .036, .06, 'bronce') for k in range(4)]; [b.caja((.70+k*.11,-.212,.62), (.03,.02,.20), 'acero', .005) for k in range(6)]; b.caja((1.42,0,.78), (.08,.72,.62), 'plata', .03); [b.caja((1.465,-.28+k*.08,.78), (.02,.020,.52), 'luto', .004) for k in range(8)]; b.torno([(.045,0),(.05,.03),(.03,.05),(.001,.06)], 'bronce', (1.42,0,1.09), n=16)
    b.cil((.44,-.27,.72), .13, .34, 'chapa_roja', 'x', 24); b.cil((.44,-.27,.865), .035, .05, 'bronce'); b.torno([(.028,0),(.075,.07),(.080,.07),(.034,0)], 'bronce', (.44,-.27,.885), n=20)
    for k in range(3): y = .23; b.tubo(catmull([(.80+k*.18,.18,.72),(.80+k*.16,.34,.70),(.40,.56,.52),(-.6,.60,.50),(-1.45,.60,.56),(-1.66,.60,.74+k*.10)], 6), .030, 'oxido', 10) if k == 1 else b.tubo(catmull([(.80+k*.18,.18,.72),(.80+k*.17,.34,.70),(.62,.52,.56)], 5), .028, 'oxido', 10)
    b.torno([(.034,0),(.075,.16),(.080,.16),(.04,0)], 'bronce', (-1.66,.60,.80), n=20)
    for s, r, y in ((-1,.13,-.40),(1,.095,.42)): b.torno([(.02,-r*1.6),(r*.8,-r*.7),(r,0),(r*1.05,.012),(r*.92,.02)], 'bronce' if s < 0 else 'chapa_gris', (1.58,y,.98), rot=(0,pi/2,0), n=24); b.torno([(r*.92,0),(r*.6,.03),(.001,.045)], 'vidrio_luz', (1.595,y,.98), rot=(0,pi/2,0), n=24); b.tubo([(1.50,y,.90),(1.44,y*.8,.70)], .018, 'hierro', 8)
    b.tubo(catmull([(1.52,-.62,.40),(1.66,-.40,.40),(1.70,0,.40),(1.66,.40,.40),(1.52,.62,.40)], 6), .040, 'cromo', 12); b.tubo(catmull([(1.72,-.30,.42),(1.90,-.30,.38),(1.99,-.30,.46),(1.93,-.30,.56)], 6), .022, 'hierro', 10)       # gancho
    c = Pieza('carburador', (.98,-.02,.95)); c.cil((.98,0,.90), .07, .03, 'bronce'); c.torno([(.060,.0),(.064,.03),(.048,.05),(.048,.10),(.068,.12),(.05,.15),(.03,.155)], 'cobre', (.98,0,.92), n=24); c.cil((1.07,0,1.0), .028, .10, 'bronce'); c.torno([(.03,0),(.042,.02),(.001,.045)], 'bronce', (1.07,0,1.05), n=16)
    q = Pieza('cable', (.98,-.2,.8)); q.tubo(catmull([(.70,-.17,.90),(.66,-.34,.96),(.90,-.38,.70),(1.16,-.34,.92),(1.30,-.24,.74),(1.24,-.16,.90)], 7), .014, 'negro', 8); [q.torno([(.02,0),(.024,.03),(.014,.05)], 'blanco', v, n=12) for v in ((.70,-.17,.88),(1.24,-.16,.88))]
    f = Pieza('freno', (.26,-.40,.60)); f.tubo([(.26,-.40,.54),(.20,-.42,1.02)], .018, 'acero', 10); f.bola((.20,-.42,1.04), (.026,.026,.045), 'rojo', 14, 8); f.cil((-1.05,-.40,.44), .15, .05, 'hierro', 'y', 24); f.tubo([(.26,-.40,.52),(-.95,-.40,.50)], .008, 'acero', 6)
def rueda(p, r, w, llanta, rayos, m='goma', disco=None):
    anillo(p, [(r*.74,-w*.42),(r*.90,-w*.5),(r*.985,-w*.34),(r,0),(r*.985,w*.34),(r*.90,w*.5),(r*.74,w*.42)], m); p.aro((0,0,0), r*.72, r*.045, llanta, 'y'); p.cil((0,0,0), r*.17, w*1.1, 'bronce', 'y', 18)
    if disco: [p.torno([(r*.70,0),(r*.40,w*.16),(r*.18,w*.30),(.001,w*.32)], disco, (0,s*w*.18,0), rot=(-s*pi/2,0,0), n=32) for s in (-1,1)]
    [p.tubo([(r*.15*cos(a),0,r*.15*sin(a)),(r*.72*cos(a),0,r*.72*sin(a))], r*.035, llanta, 6) for a in [2*pi*k/max(1,rayos) for k in range(rayos)]]
def rueda_avion(): p = Pieza('rueda'); rueda(p, .44, .24, 'cromo', 0, 'goma', 'acero'); [p.cil((.20*cos(a),s*.066,.20*sin(a)), .020, .03, 'pintura_roja', 'y', 12) for a in [2*pi*k/6 for k in range(6)] for s in (-1,1)]
def rueda_carretilla(): p = Pieza('rueda'); rueda(p, .36, .10, 'pintura_verde', 8)
def rueda_cochecito(): p = Pieza('rueda'); rueda(p, .24, .045, 'cromo', 14, 'blanco')
def rueda_piano(): p = Pieza('rueda'); rueda(p, .12, .07, 'bronce', 0, 'laca', 'bronce'); p.caja((0,0,.10), (.05,.11,.12), 'bronce', .010); p.torno([(.05,0),(.035,.05),(.045,.10)], 'laca', (0,0,.15), n=18)
def calza(): p = Pieza('calza'); p.plancha([(-.14,0),(.14,0),(.14,.02),(-.08,.15),(-.14,.15)], .16, 'madera_clara', c=(0,-.08,0)); p.tubo(catmull([(-.14,0,.08),(-.22,-.02,.09),(-.26,.02,.02)], 5), .008, 'cordon', 6)
def poste():
    p = Pieza('poste'); p.torno([(.13,0),(.12,.4),(.10,5.4),(.001,5.45)], 'madera', n=14); [(p.caja((0,-.10,z), (1.7,.09,.11), 'madera_oscura', .012), [p.torno([(.030,0),(.042,.03),(.030,.06),(.040,.08),(.020,.12),(.001,.125)], 'vidrio_azul', (x,-.10,z+.055), n=14) for x in (-.75,-.45,.45,.75)]) for z in (4.95,4.45)]; [p.tubo([(s*.12,-.06,.9+k*.36),(s*.24,-.06,.9+k*.36)], .012, 'hierro', 6) for k in range(9) for s in ((-1,1)[k%2],)]; p.caja((0,-.16,1.55), (.30,.14,.42), 'chapa_gris', .014); p.caja((0,-.236,1.62), (.18,.008,.10), 'taxi', .002)
    q = Pieza('cable', (0,-.2,1.4)); q.tubo(catmull([(.06,-.20,1.36),(.08,-.26,1.10),(-.06,-.30,.72),(.10,-.32,.42),(.34,-.30,.36),(.20,-.34,.30),(-.10,-.30,.42),(-.12,-.24,.9),(-.10,-.14,2.4),(-.45,-.10,4.55)], 8), .016, 'negro', 8)
def casilla():
    """Puesto de dona Tuerca: chapas, mostrador y precios colgados"""
    p = Pieza('casilla'); r = random.Random(6); [p.caja((x,.70,1.15), (.24,.05,2.3+r.uniform(-.12,.12)), r.choice(('chapa_gris','oxido','chapa_verde','chapa_roja')), .010, (0,r.uniform(-.02,.02),0)) for x in [-1.1+k*.245 for k in range(10)]]; [p.caja((s*1.18,.15,1.05), (.06,1.1,2.1), 'oxido' if s < 0 else 'chapa_verde', .010) for s in (-1,1)]
    for k in range(13): x = -1.44+k*.24; p.tubo([(x,-.95,2.10),(x,.80,2.55)], .075, ('chapa_gris','oxido_claro','oxido')[k%3], 10, esc=(1,.35))
    p.caja((0,-.42,.92), (2.3,.50,.07), 'madera', .012); p.caja((0,-.30,.46), (2.2,.05,.86), 'chapa_roja', .012); [p.caja((x,-.335,.46), (.42,.02,.66), 'oxido_claro', .010) for x in (-.80,-.27,.27,.80)]; [p.tubo([(s*1.25,-.90,0),(s*1.25,-.90,2.12)], .035, 'madera_clara', 10) for s in (-1,1)]
    for k, x in enumerate((-.95,-.62,-.30,.02,.36,.70,1.0)): h = r.uniform(.20,.42); p.tubo([(x,-.88,2.08),(x,-.88,2.08-h)], .004, 'cordon', 5); [lambda: p.torno([(.02,-.015),(.045,-.015),(.045,.015),(.02,.015)], 'bronce', (x,-.88,2.04-h), rot=(pi/2,0,0), n=6), lambda: p.caja((x,-.88,1.98-h), (.028,.012,.20), 'acero', .004), lambda: p.aro((x,-.88,2.02-h), .06, .010, 'cromo', 'y', 20, 6), lambda: p.caja((x,-.88,2.01-h), (.13,.008,.09), 'papel', .002)][k%4]()
    p.caja((.70,-.42,1.04), (.42,.34,.17), 'bronce', .03); p.caja((.70,-.34,1.18), (.36,.16,.14), 'bronce', .03); [p.cil((.56+(k%4)*.09,-.52-.05*(k//4),1.135-.012*(k//4)), .016, .02, 'laca_crema', n=10) for k in range(8)]
def termo(p=None): p = p or Pieza('termo'); p.torno([(.050,0),(.054,.006),(.054,.20),(.040,.235),(.036,.24)], 'pintura_verde', n=28); [p.torno([(.0545,z),(.057,z+.006),(.0545,z+.012)], 'cromo', n=28) for z in (.02,.19)]; p.torno([(.040,.24),(.044,.245),(.040,.31),(.034,.315),(.001,.316)], 'cromo', n=28); p.tubo(catmull([(.052,0,.18),(.095,0,.17),(.095,0,.07),(.052,0,.055)], 5), .008, 'negro', 8)
def cafe(): termo()
def monton(semilla, W=2.2, D=1.2, H=1.5, n=46):
    p = Pieza('monton'); r = random.Random(semilla); ch = ('chapa_gris','oxido','oxido_claro','chapa_verde','chapa_roja','hierro','acero')
    for k in range(n):
        a = r.uniform(0,6.28); d = r.random()**.6; x, y = W/2*d*cos(a), D/2*d*sin(a); z = max(.12, H*(1-d)**.8*r.uniform(.55,1)); g = tuple(r.uniform(-.6,.6) for _ in range(3)); t = r.random(); m = r.choice(ch)
        if t < .34: p.caja((x,y,z*.6), (r.uniform(.25,.7),r.uniform(.2,.5),r.uniform(.10,.45)), m, .02, g)
        elif t < .52: p.torno([(.12,-.06),(.24,-.08),(.30,0),(.24,.08),(.12,.06)], 'goma', (x,y,z*.7), rot=g, n=22)
        elif t < .72: v = Vector((r.uniform(-1,1),r.uniform(-.6,.6),r.uniform(-.2,1))).normalized()*r.uniform(.3,.7); c = Vector((x,y,z*.7)); p.tubo([c-v,c+v], r.uniform(.02,.05), m, 10)
        elif t < .86: p.torno([(.16,0),(.18,.02),(.18,.40),(.16,.42)], m, (x,y,z*.5), rot=g, n=20)
        else: p.aro((x,y,z*.75), r.uniform(.14,.26), .018, 'cromo' if r.random() < .5 else 'bronce', r.choice('xyz'), 24, 8)
def monton_a(): monton(5)
def monton_b(): monton(17, 2.8, 1.0, 1.9, 60)
def monton_c(): monton(31, 1.5, .9, .9, 26)
def bajante():
    """Cano de lluvia con su canaleta, 3 m; el agua cae en (0,-1.1)"""
    p = Pieza('bajante'); p.tubo([(0,.05,4.2),(0,.05,2.35),(0,-.10,2.15),(0,-.75,2.0),(0,-1.0,1.95),(0,-1.1,1.85)], .085, 'cobre', 14); [p.torno([(.10,z),(.115,z+.02),(.10,z+.05)], 'bronce', (0,.05,0), n=18) for z in (2.5,3.3,4.0)]; [p.tubo([(s*.05,-.70,2.0),(s*.30,.05,1.5)], .012, 'hierro', 6) for s in (-1,1)]
def freno(): p = Pieza('freno'); p.cil((0,0,.12), .11, .035, 'hierro', 'y', 36); p.torno([(.075,0),(.075,.02),(.03,.04),(.001,.042)], 'acero', (0,-.014,.12), rot=(pi/2,0,0), n=28); [p.cil((.085*cos(a),-.020,.12+.085*sin(a)), .010, .02, 'bronce', 'y', 10) for a in [2*pi*k/6 for k in range(6)]]; p.tubo(catmull([(.08,0,.19),(.13,-.01,.28),(.12,-.01,.42)], 5), .013, 'acero', 10); p.bola((.12,-.01,.44), (.022,.022,.036), 'rojo', 14, 10)

# ================= muelle =================
def barco():
    p = Pieza('barco'); casco(p, [(-3.6,.7,.3,1.5,.6),(-3.2,1.0,-.3,1.55,.55),(-1.5,1.25,-.6,1.4,.5),(1.0,1.2,-.6,1.45,.5),(2.6,.75,-.4,1.8,.6),(3.7,.10,.6,2.2,.8)], 'casco', 6, 40); casco(p, [(-3.58,.72,1.38,1.52,.6),(-1.5,1.27,1.28,1.42,.5),(1.0,1.22,1.32,1.47,.5),(2.6,.77,1.68,1.82,.6),(3.68,.13,2.08,2.22,.8)], 'linea', 6, 40)
    p.caja((-1.1,0,2.05), (2.6,1.5,1.2), 'blanco', .04); p.caja((-1.1,0,2.70), (2.9,1.8,.08), 'linea', .02); p.caja((-.5,0,3.20), (1.2,1.2,.95), 'blanco', .04); p.caja((-.5,0,3.72), (1.4,1.4,.07), 'linea', .02); [p.cil((-2.1+k*.55,-.76,2.10), .13, .03, 'vidrio_luz', 'y', 20) for k in range(5)]; [p.aro((-2.1+k*.55,-.775,2.10), .14, .02, 'bronce', 'y', 20, 6) for k in range(5)]; [p.caja((-.85+k*.35,-.61,3.28), (.26,.02,.36), 'vidrio_luz', .008) for k in range(3)]
    p.torno([(.32,0),(.32,1.5),(.35,1.52),(.35,1.62),(.28,1.62)], 'casco', (-1.9,0,2.7), n=28); p.torno([(.325,1.0),(.33,1.02),(.33,1.28),(.325,1.30)], 'linea', (-1.9,0,2.7), n=28); p.tubo([(2.0,0,1.6),(2.0,0,4.4)], .045, 'madera_clara', 10); p.tubo([(2.0,0,4.3),(3.6,0,2.2)], .008, 'cordon', 5); p.tubo([(2.0,0,4.3),(-.1,0,3.75)], .008, 'cordon', 5); p.bola((2.0,0,4.45), .06, 'luz_roja', 14, 8); [p.tubo([(x,-1.18+.02*abs(x),1.42),(x,-1.18+.02*abs(x),1.85)], .014, 'acero', 6) for x in (.4,.8,1.2,1.6)]; p.tubo([(.4,-1.17,1.85),(1.6,-1.15,1.85)], .014, 'acero', 6)
def torre_reloj():
    """Torre del puerto, 7 m, con cuatro escalones y un cuadrante encendido"""
    p = Pieza('torre'); p.caja((0,0,1.6), (1.9,1.9,3.2), 'hormigon', .03); p.caja((0,0,3.5), (1.7,1.7,.9), 'hormigon', .03); [p.caja((x,-.965,1.7), (.10,.05,3.0), 'jade', .012) for x in (-.7,-.35,0,.35,.7)]
    for i, (w, z, h) in enumerate(((2.1,3.98,.14),(2.0,5.20,2.3),(2.2,6.42,.16),(1.6,6.66,.34),(1.1,6.95,.28),(.6,7.2,.26))): p.caja((0,0,z), (w,w,h), 'marmol_negro' if i%2 == 0 else 'hormigon', .02); p.caja((0,0,z+h/2), (w+.03,w+.03,.03), 'bronce', .006)
    p.torno([(.86,0),(.90,.04),(.90,.08),(.80,.10)], 'bronce', (0,-1.0,5.2), rot=(pi/2,0,0), n=48); p.torno([(.80,.095),(.80,.11),(.001,.111)], 'esfera', (0,-1.0,5.2), rot=(pi/2,0,0), n=48); [p.caja((.68*cos(a),-1.116,5.2+.68*sin(a)), (.05,.02,.17 if k%3 == 0 else .09), 'negro', .004, (0,pi/2-a,0)) for k, a in enumerate([2*pi*k/12 for k in range(12)])]
    h = Pieza('horario', (0,-1.10,5.2)); h.caja((0,-1.13,5.40), (.075,.02,.46), 'negro', .008); m = Pieza('minutero', (0,-1.12,5.2)); m.caja((0,-1.15,5.50), (.045,.02,.68), 'negro', .006); m.bola((0,-1.155,5.2), (.06,.02,.06), 'bronce', 16, 8)
MAT['esfera'] = ('FFE9B8',.4,0,1.5)
def bolardo(): p = Pieza('bolardo'); p.torno([(.20,0),(.20,.04),(.13,.08),(.12,.34),(.19,.40),(.19,.48),(.12,.53),(.001,.54)], 'hierro', n=24); [p.aro((0,0,.13+k*.045), .145, .024, 'cordon', 'z', 24, 8) for k in range(4)]
def mano():
    """una mano de hueso con su manga, que vuelve a buscar algo. Apunta a -x"""
    p = Pieza('mano'); p.torno([(.052,0),(.056,.02),(.062,.42),(.05,.44)], 'pintura_gris', (.12,0,0), 'x', 24); p.torno([(.046,-.02),(.058,-.015),(.058,.03),(.05,.035)], 'blanco', (.12,0,0), 'x', 24); p.tubo([(.12,0,0),(.04,0,0)], .017, 'hueso', 10); p.bola((.0,0,0), (.045,.018,.036), 'hueso', 16, 10)
    for k in range(4): y = -.030+k*.020; [p.tubo([a, b], .0085, 'hueso', 8) for a, b in (((-.03,0,y),(-.085,-.008,y*1.15)),((-.090,-.008,y*1.15),(-.125,-.030,y*1.1)),((-.128,-.034,y*1.1),(-.135,-.062,y)))]
    p.tubo([(.0,-.01,.032),(-.045,-.04,.050),(-.075,-.055,.040)], .009, 'hueso', 8)

# ================= lo que va al bolsillo =================
def ramo():
    p = Pieza('ramo'); T = ((-.055,.0,.36,'petalo_blanco',.052,9,3),(.055,-.01,.33,'petalo_amarillo',.046,8,3),(.0,-.03,.42,'petalo_lila',.056,6,1))
    for x, y, z, m, r, n, c in T: p.tubo(catmull([(x*.15,0,.02),(x*.4,y*.4,.18),(x,y,z)], 5), .0050, 'tallo', 7); flor(p, (x,y,z), r, m, 'petalo_amarillo' if m != 'petalo_amarillo' else 'madera_clara', n, (x*4,-1,.8), c)
    for a in (.4,1.7,2.9,4.1,5.3): p.bola((.04*cos(a),.03*sin(a),.24), (.030,.010,.055), 'tallo', 8, 6)
    p.aros([[(r*cos(2*pi*j/24)*(1+.10*sin(6*pi*j/12)),r*.8*sin(2*pi*j/24),z+.02*cos(6*2*pi*j/24)*k) for j in range(24)] for r, z, k in ((.020,.03,0),(.030,.12,0),(.062,.22,.4),(.095,.29,1),(.093,.29,1),(.055,.21,.4))], 'papel'); p.torno([(.033,.12),(.038,.125),(.038,.15),(.034,.155)], 'rojo', n=20); [p.tubo(catmull([(s*.02,-.034,.14),(s*.06,-.045,.12),(s*.075,-.04,.05)], 4), .006, 'rojo', 6, esc=(1.8,.4)) for s in (-1,1)]
def cinta_ramo(): p = Pieza('cinta'); p.tubo([((.07+.012*sin(3*a+k))*cos(a), -.012*k+.006*sin(2*a), .09+(.06+.008*sin(2*a+k))*sin(a)) for k in range(2) for a in [2*pi*i/30 for i in range(30)]], .0085, 'rojo', 6, True, (1.9,.25)); p.tubo(catmull([(.06,-.02,.06),(.10,-.02,.02),(.13,-.01,.06),(.17,-.02,.02)], 5), .0085, 'rojo', 6, esc=(1.9,.25))
def rollo(m): p = Pieza('rollo'); p.torno([(.018,0),(.034,.001),(.034,.30),(.018,.301)], m, n=28); p.torno([(.017,-.01),(.019,-.01),(.019,.31),(.017,.31)], 'papel', n=20); p.aros([[(x, -.030-.004*sin(9*x*10), z) for z in (.004,.297)]+[(x, -.0285-.004*sin(9*x*10), z) for z in (.297,.004)] for x in [-.0+.16*k/14 for k in range(15)]], m)
def papel_azul(): rollo('celofan_azul')
def papel_rojo(): rollo('celofan_rojo')
def tabla(): p = Pieza('tabla'); p.caja((0,0,.50), (.62,.035,.72), 'madera_clara', .008); [p.caja((x,-.0185,.50), (.006,.002,.70), 'madera', 0) for x in (-.15,.02,.17)]; [p.caja((0,-.024,z), (.60,.014,.06), 'madera', .004) for z in (.24,.76)]; [p.cil((s*.24,-.033,z), .008, .006, 'hierro', 'y', 10) for s in (-1,1) for z in (.24,.76)]
def tabla_piso(): p = Pieza('tabla'); p.caja((0,0,.03), (.86,.62,.035), 'madera_clara', .008); [p.caja((x,0,.008), (.06,.60,.016), 'madera', .003) for x in (-.3,.3)]; p.aro((.44,0,.05), .035, .008, 'hierro', 'y', 16, 6)
def jabon(): p = Pieza('jabon'); p.caja((0,0,.05), (.16,.10,.055), 'jabon', .022, seg=4); p.caja((0,0,.077), (.10,.05,.004), 'petalo_rosa', .002); [p.bola((.05-.03*k,-.045,.085+.018*(k%2)), .012+.005*(k%3), 'vidrio_azul', 12, 8) for k in range(4)]
def corbata():
    p = Pieza('corbata'); q = lambda w, z, y: [(-w,y,z),(0,y-.010,z),(w,y,z),(0,y+.006,z)]; p.aros([q(.024,.50,0), q(.036,.465,-.012), q(.026,.435,-.008)], 'seda'); p.aros([q(.022,.435,-.004), q(.036,.30,-.010), q(.056,.12,-.006), q(.052,.09,-.004), q(.004,.03,-.004)], 'seda'); p.tubo(catmull([(-.02,.01,.48),(-.075,.05,.55),(0,.09,.60),(.075,.05,.55),(.02,.01,.48)], 6), .012, 'seda', 8, esc=(1.6,.4)); [p.caja((0,-.018,.36-k*.085), (.05+k*.013,.004,.014), 'petalo_amarillo', .001, (0,.6,0)) for k in range(3)]
def media_corbata(): p = Pieza('corbata'); q = lambda w, z, y: [(-w,y,z),(0,y-.010,z),(w,y,z),(0,y+.006,z)]; p.aros([q(.034,.31,-.008), q(.036,.28,-.010), q(.056,.12,-.006), q(.052,.09,-.004), q(.004,.03,-.004)], 'seda'); [p.tubo([(x,-.008,.30),(x+.006*(-1)**k,-.010,.34+.012*(k%3))], .002, 'seda', 5) for k, x in enumerate((-.028,-.016,-.004,.008,.020,.030))]; [p.caja((0,-.018,.24-k*.085), (.07+k*.013,.004,.014), 'petalo_amarillo', .001, (0,.6,0)) for k in range(2)]
def cable(): p = Pieza('cable'); p.tubo([((.12+.014*sin(3*a+k))*cos(a), -.018*k+.008*sin(2*a), .14+(.11+.010*sin(2*a+k))*sin(a)) for k in range(4) for a in [2*pi*i/36 for i in range(36)]], .0085, 'negro', 8, True); [p.torno([(.012,0),(.014,.02),(.006,.05),(.001,.07)], 'cobre', c, n=12, rot=(1.2,0,s*.6)) for c, s in (((.10,-.07,.05),1),((-.09,-.07,.06),-1))]
def agua(): lata(); p = PIEZAS[-1]; p.torno([(.050,.214),(.050,.217),(.001,.217)], 'vidrio_azul', n=28)
ICONO.clear(); ICONO.update({'ramo':(12,0), 'farol':(12,0), 'papel_azul':(14,0), 'papel_rojo':(14,0), 'tabla':(12,0), 'jabon':(28,0), 'corbata':(6,0), 'media_corbata':(6,0), 'cinta_ramo':(20,0), 'cable':(16,0), 'petalos':(34,0), 'agua':(34,0), 'cafe':(14,0), 'freno':(12,0), 'tuerca_suerte':(12,0), 'rueda_avion':(10,0), 'rueda_carretilla':(10,0), 'rueda_cochecito':(10,0), 'rueda_piano':(12,0)})
exec(compile((CORTE+abajo).replace('objetos2', 'objetos3'), str(base), 'exec'))
