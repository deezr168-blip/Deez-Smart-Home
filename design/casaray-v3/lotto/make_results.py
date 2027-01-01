"""Writes results.json. Every figure below was read from the page named in SOURCES on 2027-01-01.
A value nobody published is left out (None), never estimated."""
import json
def T(*r): return [dict(zip(("match","each","winners"),x)) for x in r]
pb=T(("7 + Powerball",22029233.47,2),("7",440415.50,2),("6 + Powerball",12522.40,87),("6",631.05,1506),("5 + Powerball",226.70,3170),("4 + Powerball",93.90,47646),("5",58.40,59548),("3 + Powerball",24.20,306431),("2 + Powerball",14.10,904960))
oz=T(("7",30000000,1),("6 + supp",66052.45,5),("6",4435.35,88),("5 + supp",411.30,730),("5",58.90,4077),("4",28.10,105869),("3 + supp",16.85,283700))
sat=T(("6",2124197.30,3),("5 + supp",13593.45,45),("5",980.90,944),("4",27.55,49885),("3 + supp",16.15,133071),("3",10.15,716541))
ww=T(("6",0,0),("5 + supp",10204.75,5),("5",607.45,130),("4",32.20,6981),("3 + supp",19.25,16581),("1 or 2 + both supps",14.55,37167))
sl=T(("7",0,0),("6 + supp",0,0),("6",5033.90,2),("5 + supp",140.80,65),("5",46.55,452),("4 + supp",30.15,1608),("4",14.85,8690),("3 + supp",12.25,19537))
D=[]
def d(g,n,date,m,s=(),pool=None,winners=None,each=None,table=None,note=None):
    r=dict(game=g,draw=n,date=date,main=list(m),extra=list(s),pool=pool,winners=winners,each=each)
    if table:r["table"]=table
    if note:r["note"]=note
    D.append(r)
d("powerball",1598,"2026-12-31",(26,32,2,14,31,21,10),(11,),44058466.94,2,22029233.47,pb)
d("powerball",1597,"2026-12-24",(9,8,12,4,18,7,28),(12,),30e6,0)
d("powerball",1596,"2026-12-17",(14,19,26,28,9,20,13),(6,),20e6)
d("powerball",1595,"2026-12-10",(35,23,32,31,12,4,8),(8,),10e6)
d("powerball",1594,"2026-12-03",(8,1,2,21,5,33,10),(15,),150e6)
d("ozlotto",1715,"2026-12-29",(42,43,45,24,23,6,31),(33,38,27),30e6,1,30e6,oz)
d("ozlotto",1714,"2026-12-22",(30,22,14,13,47,21,23),(1,46,36),20e6)
d("ozlotto",1713,"2026-12-15",(7,26,40,1,16,18,11),(25,2,8),15e6)
d("ozlotto",1712,"2026-12-08",(7,41,21,2,3,16,42),(23,38,6),8e6)
d("ozlotto",1711,"2026-12-01",(39,16,26,7,32,30,27),(22,15,24),4e6)
d("saturday",4741,"2026-12-26",(18,22,14,41,31,2),(27,1),6372591.90,3,2124197.30,sat)
d("saturday",4739,"2026-12-19",(45,40,17,18,28,15),(8,7),None,5,1242442.31)
d("saturday",4737,"2026-12-12",(41,18,19,43,10,24),(22,28),None,3,2099100.64)
d("saturday",4735,"2026-12-05",(15,27,36,10,31,8),(7,25),None,6,1112142.41)
d("saturday",4733,"2026-11-28",(42,14,24,28,33,8),(39,7))
d("windfall",4801,"2026-12-30",(15,3,28,40,24,34),(33,35),1e6,0,None,ww)
d("windfall",4800,"2026-12-28",(19,34,17,31,29,5),(35,45),1e6,1,1e6)
d("windfall",4799,"2026-12-25",(41,3,27,14,7,18),(6,32),1e6,1,1e6)
d("windfall",4798,"2026-12-23",(13,20,29,33,39,7),(45,21))
d("windfall",4797,"2026-12-21",(18,32,20,23,14,38),(21,7))
for n,dt,m,s in((4165,31,(6,40,38,9,28,36,42),(11,29)),(4164,30,(7,32,19,6,5,12,21),(3,31)),(4163,29,(24,14,1,44,26,8,31),(28,9)),(4162,28,(20,16,9,10,40,25,15),(22,18)),(4161,27,(17,25,6,28,43,35,44),(2,19))):
    d("setforlife",n,f"2026-12-{dt}",m,s,None,0 if n==4165 else None,None,sl if n==4165 else None)
for n,dt,m,p in((5985,30,(15,3,28,40),3e5),(5984,28,(19,34,17,31),1e5),(5983,26,(18,22,14,41),2e6),(5982,25,(41,3,27,14),2e6),(5981,23,(13,20,29,33),2e6)):
    d("strike",n,f"2026-12-{dt}",m,(),p)
d("super66",4741,"2026-12-26",(4,3,9,9,1,2),(),8e4)
for n,dt,m in((10280,31,(3,4,8)),(10279,30,(3,3,4)),(10278,29,(0,0,7)),(10277,28,(0,1,3)),(10276,27,(8,2,3))): d("cash3",n,f"2026-12-{dt}",m)
for n,dt,m,p in((11136,30,("160446","110945","114129"),10770079),(11135,30,("092503","007511","224917"),10640078),(11134,23,("075567","001021","033909"),10510077)): d("superjackpot",n,f"2026-12-{dt}",m,(),p)
d("megajackpot",1791,"2026-11-20",("056026","193093","127473"),(),1960004)
N=[("setforlife","2027-01-01",None),("windfall","2027-01-01",1e6),("saturday","2027-01-02",40e6),("super66","2027-01-02",120000),("ozlotto","2027-01-05",4e6),("powerball","2027-01-07",10e6)]
out=dict(checked="2027-01-01T13:12:00+11:00",sources=["ozlotteries.com","au.lottonumbers.com","gnetwork.com.au","lottonumbers.com.au","lotterywest.wa.gov.au","australia.national-lottery.com"],next=[dict(game=a,date=b,prize=c) for a,b,c in N],draws=D)
s=json.dumps(out,ensure_ascii=False).replace('{"game"','\n{"game"')
open("results.json","w").write(s+"\n")
size={"powerball":(7,35,1),"ozlotto":(7,47,3),"saturday":(6,45,2),"windfall":(6,45,2),"setforlife":(7,44,2)}
for r in D:
    if r["game"] in size:
        k,mx,e=size[r["game"]]; assert len(set(r["main"]))==k and len(r["extra"])==e and all(1<=x<=mx for x in r["main"]),r
        if r["game"]!="powerball": assert not set(r["main"])&set(r["extra"]),r
    if r["pool"] and r["each"]: assert abs(r["pool"]-r["each"]*r["winners"])<.05,r
print(len(D),"draws ok")
