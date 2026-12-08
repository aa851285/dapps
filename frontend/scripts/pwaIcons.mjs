import {deflateSync} from "node:zlib";
function chunk(type,data){
 const name=Buffer.from(type);let crc=0xffffffff;
 for(const byte of Buffer.concat([name,data])){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
 const size=Buffer.alloc(4),sum=Buffer.alloc(4);size.writeUInt32BE(data.length);sum.writeUInt32BE((crc^0xffffffff)>>>0);
 return Buffer.concat([size,name,data,sum]);
}
export function appIcon(size){
 const header=Buffer.alloc(13);header.writeUInt32BE(size);header.writeUInt32BE(size,4);header[8]=8;header[9]=2;
 const pixels=Buffer.alloc(size*(size*3+1));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const u=(x+.5)/size,v=(y+.5)/size,dx=Math.max(Math.abs(u-.5)-.19,0),dy=Math.max(Math.abs(v-.5)-.19,0);
 const tile=dx*dx+dy*dy<.12*.12;
 const hx=(u-.5)*7.8,hy=(.51-v)*7.8;
 const heart=(hx*hx+hy*hy-1)**3-hx*hx*hy**3<0;
 const rgb=heart?[255,255,255]:tile?[Math.round(236-45*v),Math.round(71-28*v),Math.round(123-26*v)]:[23,17,31];
 const i=y*(size*3+1)+1+x*3;pixels[i]=rgb[0];pixels[i+1]=rgb[1];pixels[i+2]=rgb[2];
 }
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",header),chunk("IDAT",deflateSync(pixels)),chunk("IEND",Buffer.alloc(0))]);
}
export function lastlinkIcons(){
 return {name:"lastlink-app-icons",configureServer(server){server.middlewares.use((req,res,next)=>{const match=req.url?.split("?")[0].match(/^\/lastlink-icon-(192|512)\.png$/);if(!match)return next();res.setHeader("Content-Type","image/png");res.end(appIcon(Number(match[1])));});},generateBundle(){for(const size of [192,512])this.emitFile({type:"asset",fileName:"lastlink-icon-"+size+".png",source:appIcon(size)});}};
}
