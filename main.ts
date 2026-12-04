// Authored editorial raster, 3 December 2026. Node 22 standard library only.
// Every mark is generated here; no photographs, font files or runtime assets.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const SIZE = 1024, AA = 2, R = SIZE * AA;
const pixels = new Uint8Array(R * R * 3);
let clip:number[]|null=null;
const C = { paper:'#f6f2e7', white:'#fffdf6', ink:'#142d40', muted:'#506370', red:'#ae382d', gold:'#e9bd63', line:'#c8ccbe', blue:'#7ba4b7', green:'#377161', sea:'#a7c7cc' };
function rgb(c:string):number[] { return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)); }
function dot(x:number,y:number,c:number[]) { x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=R||y>=R)return;if(clip&&(x<clip[0]||y<clip[1]||x>=clip[2]||y>=clip[3]))return;const p=(y*R+x)*3;pixels[p]=c[0];pixels[p+1]=c[1];pixels[p+2]=c[2]; }
function scene(fn:()=>void,x:number,y:number,w:number,h:number){clip=[x*AA,y*AA,(x+w)*AA,(y+h)*AA];fn();clip=null;}
function rect(x:number,y:number,w:number,h:number,c:string) {const a=rgb(c);for(let yy=Math.max(0,Math.round(y*AA));yy<Math.min(R,Math.round((y+h)*AA));yy++)for(let xx=Math.max(0,Math.round(x*AA));xx<Math.min(R,Math.round((x+w)*AA));xx++)dot(xx,yy,a);}
function poly(points:number[][],c:string) {const p=points.map(v=>v.map(n=>n*AA));const a=rgb(c);const lo=Math.max(0,Math.floor(Math.min(...p.map(v=>v[1])))),hi=Math.min(R,Math.ceil(Math.max(...p.map(v=>v[1]))));for(let y=lo;y<hi;y++){const xs:number[]=[];for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length];if((u[1]<=y+.5&&v[1]>y+.5)||(v[1]<=y+.5&&u[1]>y+.5))xs.push(u[0]+(y+.5-u[1])*(v[0]-u[0])/(v[1]-u[1]));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.max(0,Math.ceil(xs[i]));x<Math.min(R,xs[i+1]);x++)dot(x,y,a);}}
function ellipse(x:number,y:number,rx:number,ry:number,c:string){const a=rgb(c);for(let yy=Math.floor((y-ry)*AA);yy<Math.ceil((y+ry)*AA);yy++)for(let xx=Math.floor((x-rx)*AA);xx<Math.ceil((x+rx)*AA);xx++)if(((xx+.5)/AA-x)**2/rx**2+((yy+.5)/AA-y)**2/ry**2<=1)dot(xx,yy,a);}
function line(x:number,y:number,u:number,v:number,c:string,w=1){const d=Math.hypot(u-x,v-y);for(let i=0;i<=Math.ceil(d*AA);i++){const t=i/Math.max(1,Math.ceil(d*AA));rect(x+(u-x)*t-w/2,y+(v-y)*t-w/2,w,w,c);}}
function sky(x:number,y:number,w:number,h:number,top:string,bottom:string){const a=rgb(top),b=rgb(bottom);for(let j=0;j<h*AA;j++){const t=j/(h*AA);const c=a.map((n,i)=>Math.round(n+(b[i]-n)*t));for(let i=0;i<w*AA;i++)dot(x*AA+i,y*AA+j,c);}}

// Original inline 5 by 7 alphabet. Rows read left to right; lowercase is
// deliberately styled as small capitals to keep the small newspaper type crisp.
const glyphs:Record<string,string>={
 A:'01110/10001/10001/11111/10001/10001/10001',B:'11110/10001/10001/11110/10001/10001/11110',
 C:'01111/10000/10000/10000/10000/10000/01111',D:'11110/10001/10001/10001/10001/10001/11110',
 E:'11111/10000/10000/11110/10000/10000/11111',F:'11111/10000/10000/11110/10000/10000/10000',
 G:'01111/10000/10000/10111/10001/10001/01111',H:'10001/10001/10001/11111/10001/10001/10001',
 I:'111/010/010/010/010/010/111',J:'00111/00010/00010/00010/10010/10010/01100',
 K:'10001/10010/10100/11000/10100/10010/10001',L:'10000/10000/10000/10000/10000/10000/11111',
 M:'10001/11011/10101/10101/10001/10001/10001',N:'10001/11001/11001/10101/10011/10011/10001',
 O:'01110/10001/10001/10001/10001/10001/01110',P:'11110/10001/10001/11110/10000/10000/10000',
 Q:'01110/10001/10001/10001/10101/10010/01101',R:'11110/10001/10001/11110/10100/10010/10001',
 S:'01111/10000/10000/01110/00001/00001/11110',T:'11111/00100/00100/00100/00100/00100/00100',
 U:'10001/10001/10001/10001/10001/10001/10001/01110',V:'10001/10001/10001/10001/10001/01010/00100',
 W:'10001/10001/10001/10101/10101/11011/10001',X:'10001/10001/01010/00100/01010/10001/10001',
 Y:'10001/10001/01010/00100/00100/00100/00100',Z:'11111/00001/00010/00100/01000/10000/11111',
 '0':'01110/10001/10011/10101/11001/10001/01110','1':'010/110/010/010/010/010/111',
 '2':'01110/10001/00001/00010/00100/01000/11111','3':'11110/00001/00001/01110/00001/00001/11110',
 '4':'00010/00110/01010/10010/11111/00010/00010','5':'11111/10000/10000/11110/00001/00001/11110',
 '6':'01110/10000/10000/11110/10001/10001/01110','7':'11111/00001/00010/00100/01000/01000/01000',
 '8':'01110/10001/10001/01110/10001/10001/01110','9':'01110/10001/10001/01111/00001/00001/01110',
 '.':'0/0/0/0/0/1/1',',':'00/00/00/00/01/01/10',':':'0/1/1/0/1/1/0',
 '-':'000/000/000/111/000/000/000','+':'00000/00100/00100/11111/00100/00100/00000',
 '/':'00001/00001/00010/00100/01000/10000/10000',"'":'1/1/0/0/0/0/0',
 '(':'001/010/100/100/100/010/001',')':'100/010/001/001/001/010/100',
 '$':'00100/01111/10100/01110/00101/11110/00100','%':'11001/11010/00010/00100/01000/01011/10011',
 '=':'000/111/000/111/000/000/000','>':'100/010/001/010/100/000/000',
 '°':'110/110/000/000/000/000/000','·':'0/0/0/1/0/0/0',
 '&':'01100/10010/10100/01000/10101/10010/01101',';':'00/01/01/00/01/01/10',
};
// A seven-row U (the small-cap alphabet must have a common baseline).
glyphs.U='10001/10001/10001/10001/10001/10001/01110';
function chars(t:string){return [...t.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[–—]/g,'-').replace(/’/g,"'")];}
function width(t:string,s:number){let w=0;for(const c of chars(t)){if(c===' '){w+=3*s;continue;}const g=glyphs[c];if(!g)throw Error('Unsupported glyph '+c);w+=(g.indexOf('/')+1)*s;}return Math.max(0,w-s);}
const textBoxes:{t:string,x:number,y:number,w:number,h:number}[]=[];
function text(t:string,x:number,y:number,s:number,c=C.ink,max=SIZE-x){const w=width(t,s);if(w>max+.05||x<0||y<0||x+w>SIZE||y+7*s>SIZE)throw Error('Text overflow: '+t+' width '+w+' limit '+max);textBoxes.push({t,x,y,w,h:7*s});for(const ch of chars(t)){if(ch===' '){x+=3*s;continue;}const rows=glyphs[ch].split('/');for(let j=0;j<7;j++)for(let i=0;i<rows[j].length;i++)if(rows[j][i]==='1')rect(x+i*s,y+j*s,s,s,c);x+=(rows[0].length+1)*s;}}
function lines(ts:string[],x:number,y:number,s:number,c:string,max:number,step=10*s){ts.forEach((t,i)=>text(t,x,y+i*step,s,c,max));}
function badge(t:string,x:number,y:number,c:string,s=.85){const w=width(t,s)+8;rect(x,y,w,7*s+6,c);text(t,x+4,y+3,s,C.white,w-8);return w;}
function house(x:number,y:number,w:number,h:number,roof=C.red){rect(x,y,w,h,'#e3d6b4');poly([[x-5,y],[x+w/2,y-h*.45],[x+w+5,y]],roof);rect(x+w*.42,y+h*.35,w*.18,h*.65,'#273e49');}
function flag(x:number,y:number,kind:string){line(x,y,x,y+32,C.ink,1);if(kind==='ua'){rect(x,y,25,8,'#3f8cbb');rect(x,y+8,25,8,'#f1cf55');}else if(kind==='cn'){rect(x,y,25,16,C.red);text('·',x+4,y+1,1.6,C.gold);}else{rect(x,y,25,16,'#f4efe2');rect(x,y+4,25,8,C.red);}}
function city(x:number,y:number,w:number,h:number){
 sky(x,y,w,h,'#163448','#a6b8b5');ellipse(x+w*.85,y+24,13,13,C.gold);
 for(let i=0;i<8;i++){const bx=x+i*w/8,bh=h*(.25+(i*7%5)*.07);rect(bx,y+h-bh,w/8-4,bh,i%2?'#40576a':'#2a4353');for(let a=0;a<3;a++)for(let b=0;b<4;b++)rect(bx+4+a*8,y+h-bh+7+b*12,3,5,'#cfbd80');}
 // A modern shopping frontage, rather than the opera-house motif used by rivals.
 const bx=x+w*.14,by=y+h*.48,bw=w*.64;
 rect(bx,by,bw,h*.44,'#d4ccad');rect(bx-5,by-5,bw+10,8,'#ece5cf');
 rect(bx+10,by+14,bw-20,h*.28,'#64919e');
 for(let i=0;i<7;i++){rect(bx+12+i*26,by+15,2,h*.26,'#cbd4c9');line(bx+15+i*26,by+18,bx+26+i*26,by+28,'#acc5c4',1);}
 rect(bx+bw*.42,by+17,28,h*.3,'#243d4c');line(bx+bw*.49,by+18,bx+bw*.49,by+51,'#ced3c0',1);
 poly([[bx+bw-50,by+15],[bx+bw-37,by+22],[bx+bw-47,by+30],[bx+bw-28,by+45],[bx+bw-54,by+45]],'#293f4c');
 text('MALL',bx+16,by+3,1.1,C.ink,bw-32);flag(x+35,y+31,'ua');
 ellipse(x+w*.68,y+h*.27,17,10,'#657575');ellipse(x+w*.72,y+h*.4,12,15,'#556671');ellipse(x+w*.7,y+h*.57,9,17,'#475965');
 rect(x,y+h-8,w,8,'#617079');
}
function train(x:number,y:number,w:number,h:number){sky(x,y,w,h,'#9fbdc4','#ece6cb');ellipse(x+w*.83,y+25,15,15,'#f2ce7a');poly([[x,y+h*.72],[x+w*.23,y+h*.25],[x+w*.43,y+h*.72],[x+w*.62,y+h*.36],[x+w,y+h*.72]],'#9eae91');house(x+20,y+h*.48,55,25);rect(x,y+h-23,w,23,'#899085');for(let i=0;i<3;i++){const bx=x+13+i*w*.29;rect(bx,y+h-59,w*.28,38,'#315b47');rect(bx,y+h-42,w*.28,4,C.gold);for(let j=0;j<4;j++)rect(bx+5+j*w*.06,y+h-53,w*.044,10,'#eee6bc');for(let j=0;j<2;j++)ellipse(bx+15+j*w*.17,y+h-18,6,6,C.ink);}line(x,y+h-10,x+w,y+h-10,C.ink,2);flag(x+12,y+10,'cn');flag(x+w-35,y+10,'kp');}
function climate(x:number,y:number,w:number,h:number){sky(x,y,w,h,'#112a3f','#35566b');for(let i=0;i<19;i++)ellipse(x+8+(i*43)%(w-16),y+7+(i*17)%(h-14),.8,.8,'#c0d2d5');const cx=x+w*.31,cy=y+h*.53;ellipse(cx,cy,44,44,'#81b5c7');ellipse(cx,cy,40,40,'#3d8ba5');poly([[cx-30,cy-20],[cx-8,cy-34],[cx+13,cy-23],[cx+4,cy-7],[cx-11,cy-3],[cx-19,cy+12],[cx-31,cy+4]],'#8cae78');poly([[cx+6,cy+6],[cx+28,cy+10],[cx+19,cy+31],[cx+7,cy+35],[cx-4,cy+18]],'#aab983');const tx=x+w*.79;rect(tx-6,y+18,12,h-39,'#ecdfbd');ellipse(tx,y+h-25,13,13,'#ecdfbd');rect(tx-3,y+32,6,h-55,C.red);ellipse(tx,y+h-25,10,10,C.red);line(tx+9,y+39,tx+28,y+39,C.gold,1);text('2°C',tx+15,y+24,1.2,C.gold,45);text('NOVEMBER',x+13,y+h-16,1,C.white,w-26);}
function court(x:number,y:number,w:number,h:number){sky(x,y,w,h,'#a8c0c3','#eadfc7');rect(x+w*.15,y+h*.42,w*.7,h*.5,'#e3d8bd');poly([[x+w*.1,y+h*.42],[x+w*.5,y+5],[x+w*.9,y+h*.42]],'#b9ab8d');for(let i=0;i<6;i++)rect(x+w*.2+i*w*.11,y+h*.47,w*.05,h*.38,'#fff2cf');rect(x+w*.08,y+h*.91,w*.84,4,'#b1a485');}
function smallScene(kind:string,x:number,y:number,w:number,h:number){
 if(kind==='india'){court(x,y,w,h);for(let i=0;i<3;i++)rect(x+4,y+4+i*3,31,3,['#da8b45','#f8f4da','#4e8660'][i]);}
 if(kind==='justice'){court(x,y,w,h);line(x+w*.74,y+15,x+w*.86,y+40,'#654a39',6);poly([[x+w*.68,y+8],[x+w*.75,y+3],[x+w*.84,y+15],[x+w*.77,y+21]],'#876141');}
 if(kind==='riyadh'){sky(x,y,w,h,'#142b42','#5e7781');for(let i=0;i<5;i++){rect(x+13+i*34,y+18+i%2*9,23,h, '#314e64');for(let k=0;k<3;k++)rect(x+18+i*34,y+23+k*9,4,4,C.gold);}line(x+20,y+7,x+w-20,y+20,'#e8c16c',1);ellipse(x+w-25,y+20,5,5,'#f6d593');for(let i=0;i<4;i++)line(x+w-25,y+20,x+w-37+i*7,y+36,'#ec9a56',1);}
 if(kind==='gaza'){sky(x,y,w,h,'#7f9da7','#b6c4c1');rect(x,y+h-12,w,12,'#527d8a');for(let i=0;i<4;i++){const a=x+6+i*w/4;poly([[a,y+h-12],[a+20,y+14],[a+40,y+h-12]],'#efe4c8');poly([[a+20,y+14],[a+24,y+h-12],[a+40,y+h-12]],'#c0bba7');}for(let i=0;i<15;i++)line(x+8+i*13,y+3,x+2+i*13,y+16,'#e5eded',1);}
 if(kind==='boat'){sky(x,y,w,h,'#b8c7bf','#e0d4b2');rect(x,y+h*.55,w,h*.45,'#367383');for(let i=0;i<4;i++)line(x,y+h*.66+i*7,x+w,y+h*.66+i*7,'#87acb1',1);poly([[x+18,y+h*.45],[x+w-14,y+h*.35],[x+w-32,y+h*.71],[x+38,y+h*.71]],'#a56337');line(x+20,y+h*.46,x+w-15,y+h*.36,C.gold,3);for(let i=0;i<8;i++){ellipse(x+41+i*14,y+h*.37,2,3,C.ink);}}
 if(kind==='famine'){sky(x,y,w,h,'#e9c994','#f4deb1');ellipse(x+w-27,y+16,11,11,'#db8b4a');for(let i=0;i<5;i++){line(x+i*43,y+h,x+15+i*43,y+h-10,'#b8996e');line(x+15+i*43,y+h-10,x+27+i*43,y+h,'#b8996e');}ellipse(x+60,y+42,30,7,'#af784d');ellipse(x+60,y+40,23,4,'#714c36');rect(x+w*.67,y+24,25,30,'#4c93b2');text('UN',x+w*.67+5,y+33,1.3,C.white,20);}
 if(kind==='haiti'){sky(x,y,w,h,'#a6c7c4','#e5e4c6');poly([[x,y+40],[x+40,y+10],[x+95,y+42],[x+143,y+17],[x+w,y+44]],'#849b76');rect(x,y+h-14,w,14,'#b8ae83');house(x+4,y+36,23,16);rect(x+63,y+31,77,21,'#426343');rect(x+126,y+23,28,29,'#65825a');rect(x+133,y+27,16,10,'#c4d4c1');ellipse(x+79,y+54,7,7,C.ink);ellipse(x+139,y+54,7,7,C.ink);}
 if(kind==='clipper'){sky(x,y,w,h,'#10263e','#244d69');ellipse(x+25,y+h+10,51,45,'#42849a');poly([[x,y+h-6],[x+14,y+h-21],[x+42,y+h-15],[x+49,y+h],[x,y+h]],'#7a9b6e');for(let i=0;i<12;i++)ellipse(x+9+i*17,y+5+(i*13)%36,.6,.6,C.white);line(x+28,y+21,x+w-14,y+37,C.gold,1);rect(x+78,y+22,44,14,'#42618c');rect(x+136,y+22,44,14,'#42618c');for(let k=0;k<8;k++)line(x+80+k*5,y+23,x+80+k*5,y+35,'#8babc2',.5);rect(x+123,y+18,11,22,'#e8e8d7');ellipse(x+128,y+16,8,3,C.white);}
 if(kind==='nepal'){sky(x,y,w,h,'#95b9c6','#c7d7d1');for(let i=0;i<3;i++){const a=x-10+i*64;poly([[a,y+h],[a+43,y+5],[a+92,y+h]],i%2?'#7a8e95':'#5b7886');poly([[a+28,y+25],[a+43,y+5],[a+60,y+26],[a+45,y+19],[a+39,y+29]],'#f4f3e8');}rect(x,y+h-9,w,9,'#668d9b');house(x+21,y+h-24,23,16);house(x+133,y+h-21,22,13);}
 if(kind==='huang'){sky(x,y,w,h,'#183e48','#366e65');rect(x+16,y+29,69,25,'#dfd8bc');poly([[x+11,y+29],[x+50,y+10],[x+89,y+29]],'#b5bdac');for(let i=0;i<5;i++)rect(x+23+i*12,y+32,5,22,'#f5efd5');rect(x+116,y+12,47,36,'#172e32');rect(x+122,y+17,35,26,'#51966d');text('GPU',x+127,y+26,1.1,C.white,30);for(let i=0;i<5;i++){line(x+111,y+16+i*7,x+117,y+16+i*7,C.gold);line(x+163,y+16+i*7,x+171,y+16+i*7,C.gold);}}
}

function page(){
 rect(0,0,SIZE,SIZE,C.paper);
 rect(0,0,1024,118,C.ink);
 text('THE WORLD IN ONE DAY',18,15,1.45,C.gold,400);
 const topline='34 STORIES · WORLD BRIEFING · ALL DATED · UTC';text(topline,1024-18-width(topline,1.1),17,1.1,C.gold);
 text('Thursday 3 December 2026',18,36,7.1,C.white,988);
 text('Kyiv mall hit again · Kim ends Beijing visit · November warming tops 2°C',20,94,1.3,C.white,984);
 rect(0,118,1024,3,C.red);
 const nums=[['24','KILLED WED, UKRAINE','AP · 2 DEC'],['2.05°C','NOVEMBER WARMING','COPERNICUS · 2 DEC'],['177-65','INDIA UPPER HOUSE','LIVE MINT · THU'],['$95.53','BRENT / BARREL','REUTERS · THU'],['10.3 IN','CALIFORNIA RAIN','NWS · 1-2 DEC'],['5 DEC','FORT HOOD RESET','COURT · STAY 2 DEC']];
 text('IN NUMBERS',18,132,1.15,C.red,155);
 nums.forEach((n,i)=>{const x=18+i*166;if(i)line(x-8,149,x-8,198,C.line);text(n[0],x,151,3.05,C.ink,155);text(n[1],x,179,.95,C.ink,155);text(n[2],x,192,.85,C.muted,155);});
 const leadData=[{label:'01  EUROPE / WAR',title:['Kyiv mall strike','kills four'],body:['Thursday brings a third day of strikes.','Wed: 24 killed across Ukraine, 10 in Kyiv.'],why:'WHY: CIVILIAN LOSSES KEEP MOUNTING.',src:'AP · 3 DEC',tag:'REPORTED',draw:city},{label:'02  EAST ASIA / DIPLOMACY',title:['Kim ends his','Beijing visit'],body:['Yonhap reports Thu: train home from','Tianjin on Wed night, after Xi talks.'],why:'WHY: BEIJING-PYONGYANG TIES IN FOCUS.',src:'YONHAP · 3 DEC',tag:'REPORTED',draw:train},{label:'03  WORLD / CLIMATE',title:['November above','2°C for a month'],body:['WMO Thu: El Niño risk through March.','+2.05°C vs preindustrial; data out Wed.'],why:'WHY: ONE MONTH IS NOT THE PARIS TEST.',src:'WMO / COPERNICUS · 3 DEC',tag:'OFFICIAL',draw:climate}];
 leadData.forEach((d,i)=>{const x=18+i*332,w=324;rect(x,211,w,263,C.white);text(d.label,x+7,218,1,C.red,w-14);scene(()=>d.draw(x+1,233,w-2,126),x+1,233,w-2,126);lines(d.title,x+8,369,2.45,C.ink,w-16,21);lines(d.body,x+8,416,1.12,C.ink,w-16,12);text(d.why,x+8,446,.94,C.red,w-16);text(d.src,x+8,463,.85,C.muted,w-96);const bw=width(d.tag,.8)+8;badge(d.tag,x+w-bw-7,458,d.tag==='OFFICIAL'?C.green:C.blue,.8);});
 const cards=[
 {id:'04',region:'INDIA / PARLIAMENT',kind:'india',title:['850-seat bill','clears upper house'],body:['815 seats from states + 35 UTs.','State ratification still needed.'],why:'WHY: LARGER HOUSE NEEDS STATE ASSENT.',src:'B&B / MINT · THU',tag:'OFFICIAL'},
 {id:'05',region:'S. KOREA / JUSTICE',kind:'justice',title:['Kim Keon Hee:','five years upheld'],body:['Nine years total with the','earlier four-year sentence.'],why:'WHY: TOTAL PRISON TERM IS NINE YEARS.',src:'AP · THU 3 DEC',tag:'OFFICIAL'},
 {id:'06',region:'SAUDI ARABIA / SECURITY',kind:'riyadh',title:['Riyadh debris','injures four'],body:['Intercepted missile; Saudi','officials blame the Houthis.'],why:'WHY: INTERCEPTION STILL LEAVES INJURIES.',src:'AP / QNA · THU',tag:'REPORTED'},
 {id:'07',region:'GAZA / DISPLACEMENT',kind:'gaza',title:['Rain swamps','families\' tents'],body:['Thursday storm worsens','conditions for the displaced.'],why:'WHY: RAIN DEEPENS DISPLACED FAMILIES\' HARDSHIP.',src:'EL PAIS · THU',tag:'REPORTED'},
 {id:'08',region:'W. AFRICA / MIGRATION',kind:'boat',title:['224 presumed dead','off Mauritania'],body:['Bargny officials: 171 survive.','Thursday report of earlier wreck.'],why:'WHY: LOSSES OUTNUMBER SURVIVORS.',src:'LE MONDE · THU',tag:'REPORTED'},
 {id:'09',region:'WORLD / HUNGER',kind:'famine',title:['UN famine warning','is flashing red'],body:['UN warned 2 Dec; aid funding','gap stands at $2.8 billion.'],why:'WHY: FAMINE WARNING MEETS FUNDING GAP.',src:'UN 2 DEC / AP THU',tag:'OFFICIAL'},
 {id:'10',region:'HAITI / SECURITY',kind:'haiti',title:['Operations to','retake territory'],body:['Thursday push; Salvadoran troop','transport was on Wednesday.'],why:'WHY: TERRITORIAL CONTROL IS AT STAKE.',src:'AP · THU 3 DEC',tag:'REPORTED'},
 {id:'11',region:'SPACE / EXPLORATION',kind:'clipper',title:['Clipper sweeps','past Earth'],body:['20:14 UTC closest approach;','about 3,200 km above Earth.'],why:'WHY: A FLYBY ON THE WAY TO EUROPA.',src:'NASA JPL · THU',tag:'OFFICIAL'},
 {id:'12',region:'NEPAL / DISASTER',kind:'nepal',title:['Flood toll revised','to 5,366'],body:['3,915 missing from August','floods formally declared dead.'],why:'WHY: MISSING NOW COUNTED AMONG THE DEAD.',src:'TOI · THU 3 DEC',tag:'OFFICIAL'},
 {id:'13',region:'USA / TECHNOLOGY',kind:'huang',title:['Huang faces','the US Senate'],body:['Banking hearing Thursday after','Wednesday\'s House questioning.'],why:'WHY: CONGRESSIONAL QUESTIONING CONTINUES.',src:'AP / SENATE · THU',tag:'REPORTED'},
 ];
 cards.forEach((d,i)=>{const x=18+(i%5)*199,y=484+Math.floor(i/5)*151,w=191;rect(x,y,w,144,C.white);scene(()=>smallScene(d.kind,x+1,y+1,w-2,55),x+1,y+1,w-2,55);rect(x+5,y+5,19,13,C.red);text(d.id,x+8,y+8,.95,C.white,14);text(d.region,x+5,y+62,.81,C.red,w-10);lines(d.title,x+5,y+75,1.46,C.ink,w-10,13);lines(d.body,x+5,y+105,.94,C.ink,w-10,10);text(d.why,x+5,y+124,.7,C.red,w-10);text(d.src,x+5,y+133,.73,C.muted,113);badge(d.tag,x+w-width(d.tag,.66)-12,y+130,d.tag==='OFFICIAL'?C.green:C.blue,.66);});
 drawBottom();
}
function drawBottom(){
 const y=791;
 text('ALSO IN THE THURSDAY BRIEFING / 18 MORE STORIES',18,y+5,1.1,C.red,988);
 const briefs=[
 ['14 MALAYSIA','Muhyiddin fully acquitted of sedition.','High Court · 3 Dec'],
 ['15 SRI LANKA','2 Dec: 355 dead / 366 missing; toll rising.','DMC snapshot · 2 Dec'],
 ['16 CHESS','Game 8 drawn; Sindarov leads 5-3.','FIDE · Thu 14:00 UTC start'],
 ['17 LEBANON','Beirut roads blocked as case reaches court.','UN report Tue; update Thu'],
 ['18 ESTONIA','Russia border stays shut after Tue closure.','4 crossings · from 1 Dec'],
 ['19 REMEMBRANCE','Buffett, 96 / Caine, 93: mourning continues.','Deaths Tue 1 Dec'],
 ['20 EPSTEIN BILL','After Senate passage, awaits signature.','Congress · passed Wed 2 Dec'],
 ['21 US GUN LAW','AR-15 bans: court split; ruling due June.','Supreme Court · Wed 2 Dec'],
 ['22 S. KOREA','Exports passed $1T on Tuesday.','Earlier milestone · 1 Dec'],
 ['23 AUSTRALIA / MACKAY M5.3 QUAKE','3 Dec: offshore; no tsunami, no injuries.','Geoscience Australia / ABC · 3 Dec'],
 ['24 PAPUA / 17 KILLED IN UNREST','2 Dec: 6 killed in Jayapura; 11 bodies in Paniai.','AP · reported 3 Dec'],
 ['25 S. KOREA / RETIREMENT BILL','3 Dec bill: age 60 to 65 by 2037.','Aju Press / SEDaily · 3 Dec'],
 ['26 PHILIPPINES / SARA DUTERTE','SC orders Senate reply: 16-to-14 vote threshold.','BusinessWorld / PNA · 3 Dec'],
 ['27 JAPAN / TYPE-25 TO HOKKAIDO','Moved 3 Dec; formal deployment 11 Dec.','Kyodo · 3 Dec'],
 ['28 DR CONGO / FRN-M23 ADVANCE','Luvungi fell 30 Nov, Lemera 1 Dec; thousands fled.','CPJ / AP · reported 3 Dec'],
 ['29 BANGLADESH / HASINA RETURN','3 Dec: delays return from 16 Dec to 31 Dec.','PTI / AFP · 3 Dec'],
 ['30 ARGENTINA / $8.7BN VICUNA MINE','3 Dec: BHP + Lundin approve Stage 1 copper mine.','BHP / Morningstar · 3 Dec'],
 ['31 MALAWI / FUEL DONATION','3 Dec: Zimbabwe donates 200,000 litres of fuel.','Zambian Observer / NewsDay · 3 Dec'],
 ];
 briefs.forEach((b,i)=>{const col=Math.floor(i/6),row=i%6,x=18+col*332,yy=y+22+row*18;text(b[0],x,yy,.93,C.red,324);text(b[1],x,yy+9,.96,C.ink,324);});
 rect(18,928,988,67,'#f0e3d7');rect(18,928,4,67,C.red);text('DATE CHECK / EARLIER EVENTS, WITH THEIR THURSDAY CONNECTION',29,934,1.05,C.red,965);
 const dates=[
 'TUE 1 DEC: Kim-Xi talks > Thu: visit ends, departure reported.',
 'TUE 1 DEC: UN Lebanon report > Thu: Beirut streets blocked.',
 'TUE 1 DEC: Estonia closes Russia crossings > Thu: still shut.',
 'TUE 1 DEC: Buffett and Caine died > Thu: mourning continues.',
 'TUE 1 DEC: Korea exports pass $1T > earlier context, not new Thu.',
 'WED 2 DEC: Senate passes Epstein bill > Thu: signature pending.',
 'WED 2 DEC: Fort Hood stay lifted > reset to SAT 5 DEC.',
 'WED 2 DEC: Huang questioned by House > Thu: Senate hearing.',
 'WED 2 DEC: AR-15 bans at SCOTUS > ruling expected by June.',
 'TUE-WED 1-2 DEC: SoCal storm > Thu reports of rain / emergency.',
 'SUN 29 NOV: Ditwah landfall > Thu coverage: toll still rising.',
 ];
 dates.forEach((t,i)=>text(t,29+Math.floor(i/6)*491,950+(i%6)*7.3,.76,C.ink,477));
 let fx=18;fx+=badge('OFFICIAL',fx,1000,C.green,.73)+5;text('AUTHORITY',fx,1003,.7,C.muted,60);fx+=58;fx+=badge('REPORTED',fx,1000,C.blue,.73)+5;text('ATTRIBUTED',fx,1003,.7,C.muted,70);
 text('Scenes are drawings, not photographs · times UTC',1024-18-width('Scenes are drawings, not photographs · times UTC',.9),1002,.9,C.muted);
}

function crc(data:Buffer){let c=0xffffffff;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(name:string,data:Buffer){const body=Buffer.concat([Buffer.from(name),data]),len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(data.length);sum.writeUInt32BE(crc(body));return Buffer.concat([len,body,sum]);}
function encode(size:number,source:Uint8Array,factor:number){const raw=Buffer.alloc(size*(size*3+1));for(let y=0;y<size;y++)for(let x=0;x<size;x++)for(let c=0;c<3;c++){let v=0;for(let dy=0;dy<factor;dy++)for(let dx=0;dx<factor;dx++)v+=source[((y*factor+dy)*(size*factor)+x*factor+dx)*3+c];raw[y*(size*3+1)+1+x*3+c]=Math.round(v/(factor*factor));}const h=Buffer.alloc(13);h.writeUInt32BE(size);h.writeUInt32BE(size,4);h[8]=8;h[9]=2;return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',h),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);}
function main(){
 page();
 const png=encode(SIZE,pixels,AA);
 if(png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||png.readUInt32BE(16)!==1024||png.readUInt32BE(20)!==1024||png.length>1048576)throw Error('Output contract failed');
 const out=process.env.MAKEFUN_OUTPUT_DIR || '/output';
 mkdirSync(out,{recursive:true});
 writeFileSync(join(out,'entry.png'),png);
 writeFileSync(join(out,'layout-audit.json'),JSON.stringify({stories:34,storyBreakdown:{leads:3,cards:10,briefs:18,exclusiveNumbers:3},textBoxes},null,2));
 console.log('entry.png '+png.length+' bytes; 34 stories; '+textBoxes.length+' text boxes');
}
// This entrypoint is kept explicit for the transcript provenance audit.
try { main(); } catch (error) { console.error(error); process.exit(1); }
