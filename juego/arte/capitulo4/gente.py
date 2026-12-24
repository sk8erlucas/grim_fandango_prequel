"""Los secundarios del capitulo 4. El cuerpo, el esqueleto, la mandibula y las animaciones son los de ../capitulo2/gente.py:
este archivo solo agrega las fichas nuevas y lo propio de cada uno, y corre aquel. Disenos propios. Domino es el del capitulo 2.
Uso: blender -b --factory-startup -P gente.py -- ../../public <eva|alma> [carpeta de prueba]
Escribe personajes/<quien>/<quien>.glb y .json, y retratos/<quien>.webp"""
from pathlib import Path
FICHAS4 = {
  'eva':  dict(pierna=.80, tronco=.58, an=.168, pz=.0,  brazo=.60, lx=.080, craneo=(.130,.138,.150), quijada=(.074,.082,.056), saco='1F4F4A', solapa='E3D3AE', pant='1A1D22', pelo='17121C', acento='C23B4E', ojo='9FF0D8', falda=.36),
  'alma': dict(pierna=.62, tronco=.54, an=.186, pz=.02, brazo=.55, lx=.090, craneo=(.136,.138,.140), quijada=(.084,.088,.054), saco='6A4468', solapa='D8CBB2', pant='3A3440', pelo='77757F', acento='7A9A5C', ojo='FFE0A0', falda=.42),
}
OJOS4 = {'eva':(.042,.040), 'alma':(.040,.042)}
PROPIO = '''
def lentes(rx, rz, mat, lift=.024, gato=0, grosor=.0052):
    for s in (-1, 1): c = face(s*EX, EZ, lift); path([c+Vector((rx*cos(2*pi*k/26), .012*abs(cos(2*pi*k/26)), rz*sin(2*pi*k/26)+gato*max(0, s*cos(2*pi*k/26))**2)) for k in range(26)], grosor, mat, H, closed=True); path([c+Vector((s*rx,.012,gato)), (s*CR[0]*.99,-.02,EZ+.010), (s*CR[0]*1.0,.05,EZ+.004)], .0036, mat, H)
    path([face(-EX+rx, EZ, lift), face(0, EZ+.008, lift-.002), face(EX-rx, EZ, lift)], .0042, mat, H)
if QUIEN == 'eva':
    # melena corta en dos ondas, lentes de gato, lapiz detras de la oreja, collar de cuentas, camelia y punos blancos
    blob(HC+Vector((0,.026,.020)), (CR[0]*1.09,CR[1]*1.03,CR[2]*1.00), 'pelo', H, (-.36,0,0), n=44, m=26)
    for s in (-1, 1):
        for k, (dz, r, y) in enumerate(((.02,.046,.0),(-.045,.050,.004),(-.105,.044,-.004))): blob(HC+Vector((s*(CR[0]*.94+.008*(k==1)),y+.012,dz)), (r*.72,r*1.55,r*.95), 'pelo', H, (.2,0,s*.12), n=22, m=14)
    for k, (x, z, r) in enumerate(((-.070,.100,.050),(-.018,.122,.056),(.042,.112,.052))): blob(HC+Vector((x,-CR[1]*.66,z)), (r*1.10,.040,r*.62), 'pelo', H, (-.45,.35-.25*k,0), n=22, m=12)
    lentes(.050, .040, 'acento', .024, .016, .0062)
    path([HC+Vector((CR[0]*.98,-.115,.050)), HC+Vector((CR[0]*1.06,.095,.085))], .0062, 'adorno', H, 6); blob(HC+Vector((CR[0]*.975,-.122,.049)), (.005,.010,.005), 'negro', H, n=8, m=6)
    for s in (-1, 1): blob(Vector((s*CR[0]*1.0,-.008,HC.z-.118)), (.012,.012,.016), 'laton', H, n=12, m=8)
    for k in range(15): a = -1.25+k*2.5/14; blob(piel(AN*.50*sin(a), zz(.95-.13*cos(a)), .020), (.0125,.0125,.0125), 'camisa', torso, n=12, m=8)
    f0 = piel(AN*.56, zz(.70), .024)
    for q, (r, m) in enumerate(((.030,'adorno'),(.018,'acento'))):
        for k in range(7): a = 2*pi*k/7+q*.4; blob(f0+Vector((r*cos(a),-.008*q,r*sin(a))), (r*.62,.010,r*.62), m, torso, n=10, m=6)
    tube([(0,0,zz(.27),AN*cin*1.0,AN*.70*cin+.02),(0,0,zz(.275),AN*cin*1.05,(AN*.70*cin+.02)*1.08),(0,0,zz(.33),AN*cin*1.06,(AN*.70*cin+.02)*1.09),(0,0,zz(.335),AN*cin*1.0,AN*.70*cin+.02)], 'cuero', torso, 40); blob(piel(0,zz(.30),.016), (.026,.008,.022), 'laton', torso, e=.4)
if QUIEN == 'alma':
    # rodete canoso con una tiza, lentes redondos, panoleta tejida, prendedor de manzana y bolsillo con lapices
    blob(HC+Vector((0,.028,.026)), (CR[0]*1.06,CR[1]*1.00,CR[2]*.98), 'pelo', H, (-.42,0,0), n=40, m=24); blob(HC+Vector((0,.080,CR[2]*.98)), (.066,.064,.056), 'pelo', H)
    for k in range(3): path([HC+Vector((.066*cos(a),.080+.064*sin(a),CR[2]*.98-.030+k*.026)) for a in [2*pi*j/18 for j in range(18)]], .005, 'pelo', H, closed=True)
    path([HC+Vector((-.095,.06,CR[2]*.96)), HC+Vector((.105,.10,CR[2]*1.16))], .0085, 'camisa', H, 8)
    lentes(.047, .047, 'laton', .022, 0, .0042)
    for s in (-1, 1): path([face(s*EX+s*(-.030+.010*k), EZ+.066+.007*sin(pi*k/6), .001) for k in range(7)], .0038, 'pelo', H)
    blob((0,.0,ZN-.012), (AN*1.02,.128,.056), 'solapa', rigid('chest'), n=40, m=16)
    for s in (-1, 1): lamina([(zz(.50),s*AN*.02,s*AN*.14),(zz(.62),s*AN*.03,s*AN*.42),(zz(.76),s*AN*.06,s*AN*.70),(zz(.90),s*AN*.04,s*AN*.62)], 'solapa', .026)
    for k in range(9): x = -AN*.62+AN*1.24*k/8; path([piel(x, zz(.62+.10*abs(k-4)/4), .030), piel(x*1.02, zz(.54+.10*abs(k-4)/4), .024)], .0036, 'solapa', torso, 6)
    f0 = piel(0, zz(.76), .040); blob(f0, (.021,.013,.020), 'adorno', torso, n=16, m=10); blob(f0+Vector((.009,-.004,.024)), (.011,.004,.006), 'acento', torso, (0,-.5,0), n=10, m=6)
    blob(piel(-AN*.52,zz(.10),.010), (.044,.010,.042), 'solapa', torso, e=.4)
    for k, m in enumerate(('acento','adorno','laton')): path([piel(-AN*.52+(k-1)*.018, zz(.12), .018), piel(-AN*.52+(k-1)*.022, zz(.27), .016)], .0055, m, torso, 6)
'''
base = Path(__file__).resolve().parent.parent/'capitulo2/gente.py'; fuente = base.read_text('utf8')
def cambiar(a, b):
    global fuente
    assert fuente.count(a) == 1, a; fuente = fuente.replace(a, b)
cambiar('K = FICHAS[QUIEN]\n', 'FICHAS.update(FICHAS4); K = FICHAS[QUIEN]\n'); cambiar("'callado':(.040,.034)}[QUIEN]", "'callado':(.040,.034), **OJOS4}[QUIEN]")
cambiar("{'domino':.74,'remedios':.80}", "{'domino':.74,'remedios':.80,'eva':.72,'alma':.90}"); cambiar("    if QUIEN == 'remedios':\n        path([(x,0,HIP-.12)", "    if QUIEN in ('remedios','eva','alma'):\n        path([(x,0,HIP-.12)")
cambiar('# ---------- brazos ----------\n', PROPIO+'# ---------- brazos ----------\n')
exec(compile(fuente, str(base), 'exec'))
