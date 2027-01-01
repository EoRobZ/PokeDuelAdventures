/* Private DEV304 experiment. Pure, synchronous, lossless UTF-16 codec; no storage writes.
   Do not wire into runtime until old/raw import, rollback, quota and actual browsers pass. */
(function(global){
 "use strict";
 const PREFIX="PLZ304:", LIMIT=8*1024*1024, ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
 const encodeBase64=(arr)=>{
  let out="",chunk="";
  for(let i=0;i<arr.length;i+=3){
   const a=arr[i],b=arr[i+1]||0,c=arr[i+2]||0,n=(a<<16)|(b<<8)|c;
   chunk+=ALPHABET[n>>>18]+ALPHABET[(n>>>12)&63]+(i+1<arr.length?ALPHABET[(n>>>6)&63]:"=")+(i+2<arr.length?ALPHABET[n&63]:"=");
   if(chunk.length>=16384){out+=chunk;chunk="";}
  }
  return out+chunk;
 };
 const decodeBase64=s=>{
  if(typeof s!=="string"||s.length%4||s.length>LIMIT*4||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s))throw Error("bad base64");
  const a=new Uint8Array(s.length/4*3-(s.endsWith("==")?2:s.endsWith("=")?1:0));let o=0;
  for(let i=0;i<s.length;i+=4){const n=(ALPHABET.indexOf(s[i])<<18)|(ALPHABET.indexOf(s[i+1])<<12)|((ALPHABET.indexOf(s[i+2])&63)<<6)|(ALPHABET.indexOf(s[i+3])&63);a[o++]=n>>>16;if(o<a.length)a[o++]=n>>>8;if(o<a.length)a[o++]=n;}
  if(encodeBase64(a)!==s)throw Error("noncanonical base64");return a;
 };
 function utf16(s){const a=new Uint8Array(s.length*2);for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a[2*i]=c&255;a[2*i+1]=c>>>8;}return a;}
 function fromUtf16(a){if(a.length%2)throw Error("odd length");let out="";const ch=[];for(let i=0;i<a.length;i+=2){ch.push(a[i]|a[i+1]<<8);if(ch.length===8192){out+=String.fromCharCode(...ch);ch.length=0;}}return out+String.fromCharCode(...ch);}
 // Experimental byte-identical CRC lookup. Same polynomial, initial and final XOR.
 const CRC_TABLE321=(()=>{const table=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let j=0;j<8;j++)c=(c>>>1)^(0xedb88320&-(c&1));table[i]=c>>>0;}return table;})();
 function crc(a){let c=0xffffffff;for(let i=0;i<a.length;i++)c=(c>>>8)^CRC_TABLE321[(c^a[i])&255];return (c^0xffffffff)>>>0;}
 // LZSS blocks: literal run (1..128) or match length (3..130), backward offset 16 bits.
 function compress(a){
  const last=new Int32Array(65536);last.fill(-1);const out=[];let start=0,i=0;
  const h=p=>((a[p]*251+a[p+1])*251+a[p+2])&65535;
  const flush=end=>{while(start<end){const len=Math.min(128,end-start);out.push(len-1);for(let j=0;j<len;j++)out.push(a[start+j]);start+=len;}};
  while(i+2<a.length){
   const k=h(i),p=last[k];last[k]=i;let len=0;
   if(p>=0&&i-p<=65535){while(len<130&&i+len<a.length&&a[p+len]===a[i+len])len++;}
   if(len>=4){flush(i);const d=i-p;out.push(128+len-3,d&255,d>>>8);for(let j=1;j<len&&i+j+2<a.length;j++)last[h(i+j)]=i+j;i+=len;start=i;}
   else{i++;if(i-start>=128)flush(i);}
  }
  flush(a.length);return Uint8Array.from(out);
 }
 function decompress(a,n){
  if(!Number.isSafeInteger(n)||n<0||n>LIMIT||n%2)throw Error("invalid length");
  const out=new Uint8Array(n);let i=0,o=0;
  while(i<a.length){const t=a[i++];if(t<128){const l=t+1;if(i+l>a.length||o+l>n)throw Error("literal bounds");out.set(a.subarray(i,i+l),o);o+=l;i+=l;}
   else{const l=(t&127)+3;if(i+2>a.length||o+l>n)throw Error("match bounds");const d=a[i]|a[i+1]<<8;i+=2;if(!d||d>o)throw Error("invalid distance");for(let j=0;j<l;j++){out[o]=out[o-d];o++;}}}
  if(o!==n)throw Error("truncated");return out;
 }
 function encode(raw){if(typeof raw!=="string"||raw.length*2>LIMIT)throw Error("raw bounds");const a=utf16(raw),c=compress(a),s=PREFIX+a.length+":"+crc(a).toString(16).padStart(8,"0")+":"+encodeBase64(c);return s.length<raw.length?s:raw;}
 function decode(raw){if(typeof raw!=="string")throw Error("raw type");if(!raw.startsWith(PREFIX))return raw;if(raw.length>LIMIT*4)throw Error("envelope bounds");
  const m=/^PLZ304:(0|[1-9][0-9]*):([0-9a-f]{8}):([A-Za-z0-9+/=]*)$/.exec(raw);if(!m||m[0]!==raw)throw Error("envelope");const n=Number(m[1]);
  if(!Number.isSafeInteger(n)||n>LIMIT||n%2)throw Error("decoded bounds");const a=decompress(decodeBase64(m[3]),n);
  if(crc(a)!==parseInt(m[2],16))throw Error("checksum");return fromUtf16(a);
 }
 global.PokeLacosSaveCodec304=Object.freeze({encode,decode,PREFIX,LIMIT});
 if(typeof module!=="undefined")module.exports=global.PokeLacosSaveCodec304;
})(typeof window!=="undefined"?window:globalThis);
