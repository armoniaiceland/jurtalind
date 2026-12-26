# Býr til data/baekur/<slug>.json: texti hverrar síðu, málsgreinar aðskildar með auðri línu.
import json, os, re, subprocess, sys
B=os.environ['BAEKUR_VINNA']
# frak2021 (þýskt gotneskt letur) táknar íslenska broddstafi sem tvípunkt eða e ofan við staf.
FRAK = [('aͤ','á'),('oͤ','ó'),('uͤ','ú'),('eͤ','é'),('iͤ','í'),('Aͤ','Á'),('Oͤ','Ó'),('Uͤ','Ú'),
        ('ä','á'),('ö','ó'),('ü','ú'),('Ä','Á'),('Ö','Ó'),('Ü','Ú'),('à','á'),('ß','ss'),('ͤ',''),('ᷣ','r'),('⁴','')]
def frak(t):
    for a,b in FRAK: t=t.replace(a,b)
    t=re.sub(r'(\w)/(?=\s|$)', r'\1,', t)   # skástrik gotneska letursins er komma
    return t.replace('⸗','-')

def hreinsa(t):
    # Málsgreinar (auð lína á milli) haldast; línur innan málsgreinar sameinast.
    t=t.replace('ſ','s').replace('\f','\n\n').replace('\r','')
    t=re.sub(r'(\w)[-¬]\s*\n[ \t]*(\w)', r'\1\2', t)   # orð skipt milli lína
    mg=[re.sub(r'\s+',' ',m).strip() for m in re.split(r'\n[ \t]*\n', t)]
    return '\n\n'.join(m for m in mg if m)
ut=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','data','baekur')
if 'i' in sys.argv[1:]:
    n=391; s=[]
    for p in range(1,n+1):
        f=f'{B}/texti/i-{p:03d}.txt'
        s.append(hreinsa(open(f).read()) if os.path.exists(f) else hreinsa(subprocess.run(['pdftotext','-f',str(p),'-l',str(p),B+'/pdf/Islensk.pdf','-'],capture_output=True,text=True).stdout))
    s[0]=''  # forsíða Bækur.is
    json.dump(s,open(ut+'/islenzk-grasafraedi.json','w'),ensure_ascii=False,indent=0)
    print('islenzk', sum(len(x) for x in s))
if 'g' in sys.argv[1:]:
    # Lesið með frak2021 (texti2/); eldri lestur (texti/, Fraktur+isl) til vara.
    s=[]
    for p in range(1,306):
        f2=f'{B}/texti2/g-{p:03d}.txt'; f=f'{B}/texti/g-{p:03d}.txt'
        s.append(hreinsa(frak(open(f2).read())) if os.path.exists(f2) else hreinsa(open(f).read()) if os.path.exists(f) else '')
    s[0]=''
    json.dump(s,open(ut+'/grasnytjar.json','w'),ensure_ascii=False,indent=0)
    print('grasnytjar', sum(len(x) for x in s), sum(1 for x in s if not x))
