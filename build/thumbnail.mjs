// Local visual inspection only. Node stdlib area sampling, no image dependency.
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
const b=readFileSync(process.argv[2]),idat=[];
for(let p=8;p<b.length;){const n=b.readUInt32BE(p);if(b.toString('ascii',p+4,p+8)==='IDAT')idat.push(b.subarray(p+8,p+8+n));p+=n+12;}
const src=inflateSync(Buffer.concat(idat)),n=300,raw=Buffer.alloc(n*(1+n*3));
for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let c=0;c<3;c++){
 let sum=0,area=0;
 const x0=x*1024/n,x1=(x+1)*1024/n,y0=y*1024/n,y1=(y+1)*1024/n;
 for(let yy=Math.floor(y0);yy<Math.ceil(y1);yy++)for(let xx=Math.floor(x0);xx<Math.ceil(x1);xx++){
  const w=(Math.min(xx+1,x1)-Math.max(xx,x0))*(Math.min(yy+1,y1)-Math.max(yy,y0));sum+=w*src[yy*3073+1+xx*3+c];area+=w;
 }
 raw[y*(1+n*3)+1+x*3+c]=Math.round(sum/area);
}
function crc(b){let c=0xffffffff;for(const v of b){c^=v;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function chunk(t,d){const z=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(z));return Buffer.concat([l,z,c]);}
const h=Buffer.alloc(13);h.writeUInt32BE(n);h.writeUInt32BE(n,4);h[8]=8;h[9]=2;
writeFileSync(process.argv[3],Buffer.concat([b.subarray(0,8),chunk('IHDR',h),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]));
