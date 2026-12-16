#!/usr/bin/env python3
"""Gera print.png/demo.gif (PIL) refletindo a UI: teal escuro, lima,
cartões de causas com escala de turnos. Números da demo real."""
import os
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..")
W, H = 1200, 750
TXT, MUT, LIMA, TEAL = (236,253,245), (153,213,203), (163,230,53), (45,212,191)

def fonte(tam, bold=False):
    p = "/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf" % ("-Bold" if bold else "")
    return ImageFont.truetype(p, tam) if os.path.exists(p) else ImageFont.load_default()

# (titulo, area, pct, critica, [(turno, escalados, vagas)])
CAUSAS = [
 ("Cozinha comunitária","alimentacao",29,True,[("seg 09:00",2,4),("qua 09:00",1,4),("sab 08:00",1,6)]),
 ("Reforço escolar","educacao",50,False,[("ter 14:00",1,3),("qui 14:00",2,3)]),
 ("Horta e compostagem","meio-ambiente",30,True,[("sab 07:30",2,5),("dom 07:30",1,5)]),
 ("Acompanhamento de idosos","saude",50,False,[("sex 15:00",2,4)]),
]

def quadro(destaque=0):
    img = Image.new("RGB", (W, H), (3,26,23)); d = ImageDraw.Draw(img, "RGBA")
    for cx, cy, cor in [(1080,0,(19,78,74)), (0,180,(54,83,20))]:
        for i in range(240):
            d.ellipse([cx-330+i, cy-290+i, cx+330-i, cy+290-i], fill=cor+(2,))
    d.text((44,32), "ARA 215 · Voluntariado Conectado", font=fonte(36,True), fill=TXT)
    d.text((44,82), "Rede Solidária Girassol (fictícia) · escala local e determinística", font=fonte(18), fill=MUT)
    for i,a in enumerate(["todas","alimentacao","educacao","saude"]):
        x = 760+i*104
        d.rounded_rectangle([x,34,x+96,72],19, fill=LIMA if i==0 else (255,255,255,20),
                            outline=(255,255,255,45))
        d.text((x+48,53), a, font=fonte(13,True), fill=(26,46,5) if i==0 else TXT, anchor="mm")
    d.rounded_rectangle([44,118,1156,238],24, fill=(255,255,255,16), outline=(255,255,255,40))
    d.text((72,136), "vagas preenchidas", font=fonte(17), fill=MUT)
    d.text((70,162), "12/34", font=fonte(64,True), fill=LIMA)
    d.text((330,150), "35% das vagas com gente escalada.", font=fonte(20,True), fill=TXT)
    d.text((330,184), "Sem alocação: Heitor (nenhuma causa em esporte)", font=fonte(16), fill=MUT)
    for i,(titulo,area,pct,crit,turnos) in enumerate(CAUSAS):
        x = 44+i*280; y = 262
        sel = i == destaque
        d.rounded_rectangle([x,y,x+264,706],24, fill=(255,255,255,24 if sel else 14),
                            outline=LIMA if sel else (255,255,255,40), width=3 if sel else 1)
        d.rounded_rectangle([x,y,x+264,y+8],4, fill=(251,113,133) if crit else TEAL)
        d.text((x+236,y+22), f"{pct}%", font=fonte(28,True), fill=TEAL, anchor="ra")
        palavras, linhas, atual = titulo.split(), [], ""
        for p in palavras:
            if len(atual+" "+p) > 18: linhas.append(atual); atual = p
            else: atual = (atual+" "+p).strip()
        linhas.append(atual)
        for j,l in enumerate(linhas[:2]):
            d.text((x+20,y+20+j*26), l, font=fonte(19,True), fill=TXT)
        d.rounded_rectangle([x+20,y+78,x+20+len(area)*8+22,y+104],13, fill=LIMA+(40,))
        d.text((x+31,y+91), area, font=fonte(13,True), fill=(190,242,100), anchor="lm")
        if crit:
            d.text((x+20,y+116), "crítica · divulgar", font=fonte(14,True), fill=(253,164,175))
        ty = y+148
        for turno, esc_, vagas in turnos:
            d.line([x+20,ty,x+244,ty], fill=(255,255,255,36), width=1)
            d.text((x+20,ty+10), turno, font=fonte(16,True), fill=(190,242,100))
            d.text((x+244,ty+10), f"{esc_}/{vagas}", font=fonte(15), fill=MUT, anchor="ra")
            for v in range(vagas):
                vx = x+20+(v%5)*44; vy = ty+40+(v//5)*30
                livre = v >= esc_
                d.rounded_rectangle([vx,vy,vx+38,vy+22],11,
                                    fill=(255,255,255,10) if livre else LIMA+(60,),
                                    outline=(255,255,255,60) if livre else LIMA)
                d.text((vx+19,vy+11), "livre" if livre else "✓", font=fonte(11,True),
                       fill=MUT if livre else TXT, anchor="mm")
            ty += 108
    return img

os.makedirs(os.path.join(RAIZ,"assets"), exist_ok=True)
quadro().save(os.path.join(RAIZ,"assets","print.png"))
qs = [quadro(i) for i in range(4)]
qs[0].save(os.path.join(RAIZ,"assets","demo.gif"), save_all=True,
           append_images=qs[1:]+[qs[0]], duration=900, loop=0)
print("print.png e demo.gif gerados")
