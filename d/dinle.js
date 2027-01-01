/* Okuyuş dinleme: ses telefonda işlenir, hiçbir yere gönderilmez.
   Model: HisnLabs Tajweed v2 (Apache-2.0). Beklenen okunuş: quran-transcript (MIT) ile önceden üretildi (f/). */
(function(){
"use strict";
/* ---- log-mel (Whisper, 80 bant, 16 kHz) ---- */
const N=400,H=160,NB=N/2+1;let W=null,FB=null,ST=null;
function hazir(){if(W)return;W=new Float64Array(N);for(let i=0;i<N;i++)W[i]=.5-.5*Math.cos(2*Math.PI*i/N);ST=[new Float64Array(N),new Float64Array(N)];for(let i=0;i<N;i++){ST[0][i]=Math.cos(2*Math.PI*i/N);ST[1][i]=-Math.sin(2*Math.PI*i/N)}
  const h2m=f=>f<1000?f*3/200:15+Math.log(f/1000)/(Math.log(6.4)/27),m2h=m=>m<15?m*200/3:1000*Math.exp((m-15)*Math.log(6.4)/27);
  const P=[],mx=h2m(8000);for(let i=0;i<82;i++)P.push(m2h(mx*i/81));FB=[];for(let m=0;m<80;m++){const a=P[m],b=P[m+1],c=P[m+2],e=2/(c-a),r=[];let s=-1;for(let k=0;k<NB;k++){const f=k*16000/N,v=Math.max(0,Math.min((f-a)/(b-a),(c-f)/(c-b)));if(v>0){if(s<0)s=k;r.push(v*e)}}FB.push([Math.max(0,s),r])}}
/* 400 noktalı FFT: 2'ye böl, 25'te doğrudan */
function fft(re,im,n,st){if(n===25){const R=new Float64Array(25),I=new Float64Array(25);for(let k=0;k<25;k++){let a=0,b=0;for(let j=0;j<25;j++){const t=(k*j%25)*16,c=ST[0][t],s=ST[1][t];a+=re[j]*c-im[j]*s;b+=re[j]*s+im[j]*c}R[k]=a;I[k]=b}return[R,I]}
  const h=n/2,er=new Float64Array(h),ei=new Float64Array(h),or=new Float64Array(h),oi=new Float64Array(h);for(let i=0;i<h;i++){er[i]=re[2*i];ei[i]=im[2*i];or[i]=re[2*i+1];oi[i]=im[2*i+1]}
  const[a,b]=fft(er,ei,h),[c,d]=fft(or,oi,h),R=new Float64Array(n),I=new Float64Array(n),q=N/n;for(let k=0;k<h;k++){const w=ST[0][k*q],v=ST[1][k*q],x=c[k]*w-d[k]*v,y=c[k]*v+d[k]*w;R[k]=a[k]+x;I[k]=b[k]+y;R[k+h]=a[k]-x;I[k+h]=b[k]-y}return[R,I]}
function mel(pcm){hazir();const L=pcm.length+H,T0=Math.floor(L/H),T=T0-T0%2,out=new Float32Array(80*T),at=i=>{if(i<0)i=-i;if(i>=L)i=2*(L-1)-i;return i<pcm.length?pcm[i]:0},pw=new Float64Array(NB);let mx=-1e9;
  /* iki çerçeve bir FFT'de: gerçek ve sanal kısım */
  for(let t=0;t<T;t+=2){const a=new Float64Array(N),b=new Float64Array(N);for(let i=0;i<N;i++){a[i]=at(t*H+i-N/2)*W[i];b[i]=at((t+1)*H+i-N/2)*W[i]}const[R,I]=fft(a,b,N);
    for(let z=0;z<2;z++){for(let k=0;k<NB;k++){const j=(N-k)%N,xr=z?(I[k]+I[j])/2:(R[k]+R[j])/2,xi=z?(R[j]-R[k])/2:(I[k]-I[j])/2;pw[k]=xr*xr+xi*xi}
      for(let m=0;m<80;m++){const[s,r]=FB[m];let v=0;for(let k=0;k<r.length;k++)v+=r[k]*pw[s+k];v=Math.log10(Math.max(v,1e-10));out[m*T+t+z]=v;if(v>mx)mx=v}}}
  for(let i=0;i<out.length;i++)out[i]=(Math.max(out[i],mx-8)+4)/4;return{d:out,T}}
/* ---- CTC çözümü: en iyi yol ---- */
function coz(lp,T,V,sem){const O=[];let p=-1;for(let t=0;t<T;t++){let b=0,v=-1e9;for(let k=0;k<V;k++){const x=lp[t*V+k];if(x>v){v=x;b=k}}if(b!==p&&b>0)O.push({c:sem[b],p:Math.exp(v),t:t*.02});else if(b>0&&O.length){const o=O[O.length-1];o.p=Math.max(o.p,Math.exp(v));o.s=(t+1)*.02}p=b}return O}
/* ---- karşılaştırma ---- */
const DUR=.3,ATL=8,HRK="َُِ",MED="اۥۦ",GUN="ںن۾م";
const AD={"َ":"üstün","ُ":"ötre","ِ":"esre","ء":"hemze","ب":"be","ت":"te","ث":"peltek se","ج":"cim","ح":"ha","خ":"hı","د":"dal","ذ":"zel","ر":"ra","ز":"ze","س":"sin","ش":"şın","ص":"sad","ض":"dad","ط":"tı","ظ":"zı","ع":"ayın","غ":"gayın","ف":"fe","ق":"kaf","ك":"kef","ل":"lam","م":"mim","ن":"nun","ه":"he","و":"vav","ي":"ye"};
const YAK=["سصث","زذظ","تط","دضظ","هحخ","ءع","قك","كخ","غخ"];
const tur=c=>HRK.includes(c)?"h":MED.includes(c)?"m":c==="ڇ"?"k":"s";
function kos(L){const R=[];for(const x of L){const s=R[R.length-1];if(s&&s.c===x.c&&(s.w===x.w||tur(x.c)!=="h")){s.n++;s.p=Math.max(s.p,x.p||0);s.s=x.s||x.t}else R.push({c:x.c,n:1,w:x.w,p:x.p==null?1:x.p,t:x.t,s:x.s||x.t})}return R}
function fark(a,b){if(a.c===b.c)return Math.min(.4,.1*Math.abs(a.n-b.n));const x=tur(a.c),y=tur(b.c);if(x!==y)return(x==="m"&&y==="h"||x==="h"&&y==="m")?1.3:1.9;if(x==="s"&&(YAK.some(g=>g.includes(a.c)&&g.includes(b.c))||GUN.includes(a.c)&&GUN.includes(b.c)))return .7;return 1}
/* bek: [seslerin dizisi, kelime başına ses sayısı]; duy: çözülen sesler */
function kiyas(bek,duy,esik){const PM=duy.pm,PM0=duy.a,SN=esik==null?.05:esik;const E0=[];let k=0;bek[1].forEach((n,w)=>{for(let i=0;i<n;i++)E0.push({c:bek[0][k++],w})});const E=kos(E0),D=kos(duy.map(x=>({c:x.c,p:x.p,t:x.t,s:x.s}))),n=E.length,m=D.length,G=[],Y=[];
  const sil=x=>tur(x.c)==="m"?.8:tur(x.c)==="k"?.5:1;
  for(let i=0;i<=n;i++){G.push(new Float64Array(m+1));Y.push(new Uint8Array(m+1))}for(let i=1;i<=n;i++){G[i][0]=G[i-1][0]+sil(E[i-1]);Y[i][0]=1}for(let j=1;j<=m;j++){G[0][j]=0;Y[0][j]=2}
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){const a=G[i-1][j-1]+fark(E[i-1],D[j-1]),b=G[i-1][j]+sil(E[i-1]),c=G[i][j-1]+(i===n?.5:sil(D[j-1]));if(a<=b&&a<=c){G[i][j]=a;Y[i][j]=0}else if(b<=c){G[i][j]=b;Y[i][j]=1}else{G[i][j]=c;Y[i][j]=2}}
  let i=n,j=m;const A=[];while(i>0||j>0){const y=Y[i][j];if(i>0&&j>0&&y===0){A.push([E[--i],D[--j]])}else if(i>0&&(y===1||j===0))A.push([E[--i],null]);else A.push([null,D[--j]])}A.reverse();
  const K=bek[1].length,S=Array.from({length:K},()=>({t:0,y:0}));for(const[e,d]of A)if(e){S[e.w].t++;if(d&&e.c===d.c)S[e.w].y++}
  /* durak: kelimenin sonu ile sonraki kelimenin başı arasında ses kesildiyse orada durulmuştur.
     Durunca son hareke düşer, yuvarlak te he olur, geriden alınan kelimeler tekrar edilir; bunlar hata değildir. */
  const DR=new Map(),AI=A.map(x=>x[1]?x[1]:null);{let so=null,sq=-1,sw_=-1;A.forEach(([e,d],q)=>{if(e&&d&&e.c===d.c){if(so&&e.w>=sw_){let g=0,z=so,yz=sq;for(let i=sq+1;i<=q;i++)if(AI[i]){const v=AI[i].t-(z.s||z.t);if(v>g){g=v;yz=i}z=AI[i]}if(g>=DUR){for(let w=sw_;w<Math.max(sw_+1,e.w);w++)DR.set(w,Math.max(DR.get(w)||0,g));if(e.w===sw_)DR.delete(sw_),DR.set(sw_+.5,g)}}so=d;sq=q;sw_=e.w}})}
  const KU={};E.forEach((x,i)=>{if("sk".includes(tur(x.c))&&!"ں۾ڇ".includes(x.c))KU[x.w]=i});
  const kuy=x=>{if(!DR.has(x.w))return false;const i=E.indexOf(x),k=KU[x.w];return i>k||i===k&&(x.c==="ت"||"نموليرى".includes(x.c)&&E[i-1]&&E[i-1].w===x.w&&tur(E[i-1].c)==="h")||i===k-1&&tur(x.c)==="h"&&"نم".includes(E[k].c)},bsl=x=>DR.has(x.w-1)&&E.indexOf(x)<=E.findIndex(y=>y.w===x.w)+1;
  const ort=S.reduce((a,x)=>a+x.y,0)/Math.max(1,S.reduce((a,x)=>a+x.t,0)),R=[];if(ort<.4)return{ort,R:[],bos:true};
  const atla=S.map(x=>x.t>1&&x.y/x.t<.34);atla.forEach((x,w)=>{if(x)R.push({w,a:2,m:"Bu kelime okunmadı ya da çok farklı duyuldu."})});
  const son=E.length-1;let sw=0,basladi=false;const ek=(w,a,m)=>{if(!atla[w]&&!R.some(r=>r.w===w&&r.m===m))R.push({w,a,m})};
  const ariz=x=>{const i=E.indexOf(x);return x.w===K-1&&E.slice(i+1).every(y=>tur(y.c)!=="h"&&tur(y.c)!=="m")};
  /* model beklenen sesi de olası görüyorsa uyarma */
  let OV=0;const B_=c=>AD[c][0].toUpperCase()+AD[c].slice(1),yum=p=>OV>=.001||p<.75;/* azıcık da olsa beklenen ses varsa kesin hata deme: 222 hafız okuyuşunda yanlış uyarıyı üçte bire indirdi */
  const olas=(q,c)=>{OV=0;if(!PM)return false;let a=duy.a||0,b=duy.b||1e9;for(let i=q-1;i>=0;i--)if(A[i][1]){a=A[i][1].t;break}for(let i=q+1;i<A.length;i++)if(A[i][1]){b=A[i][1].t+.04;break}if(A[q][1]&&b<A[q][1].t+.1)b=A[q][1].t+.1;OV=PM(c,a,b);return OV>=SN};
  /* art arda dört ve üstü fazla ses: geri dönüp tekrar okumuş, hata değil */
  const tek=new Set();for(let q=0;q<A.length;){if(A[q][0]){q++;continue}let z=q;while(z<A.length&&!A[z][0])z++;if(z-q>=4)for(let x=q;x<z;x++)tek.add(x);q=z}
  A.forEach(([e,d],q)=>{if(e){sw=e.w;basladi=true;if((!d||d.c!==e.c)&&((!d||tur(d.c)!=="h"||tur(e.c)!=="h")&&(kuy(e)||bsl(e))||olas(q,e.c)))return;const son_=DR.has(e.w)&&E.indexOf(e)>=KU[e.w]-1;
      if(!d){const t=tur(e.c);if(e===E[0]&&!PM0)return;if(t==="m")ek(e.w,e.n>=2?2:1,"Uzatma yapılmadı, sesi "+(e.n>=4?"4":"2")+" ölçü uzat.");else if(t==="k")ek(e.w,1,"Kalkale eksik: durunca harfi hafifçe sıçrat.");else if(t==="h"){if(e.w<K){if(yum(1)||e===E[0]||e===E[1])ek(e.w,1,B_(e.c)+" harekesini tam duyamadım.");else ek(e.w,2,B_(e.c)+" duyulmadı.")}}else if(AD[e.c]&&(yum(1)||e===E[0]))ek(e.w,1,B_(e.c)+" harfini tam duyamadım. Doğrusunu dinleyip karşılaştır.");else ek(e.w,2,(AD[e.c]||e.c)+" harfi duyulmadı.");return}
      if(e.c===d.c){const t=tur(e.c);if(t==="m"){if(son_)return;if(ariz(e)){if(d.n<2)ek(e.w,1,"Sondaki uzatma kısa kaldı.")}else if(e.n<=3&&d.n<2)ek(e.w,1,"Uzatma kısa kaldı, 2 ölçü uzat.");else if(e.n>=4&&d.n<3&&E[E.indexOf(e)+1]&&E[E.indexOf(e)+1].w===e.w)ek(e.w,1,"Bu med daha uzun okunur, yaklaşık 4 ölçü.");else if(e.n<=2&&d.n>=4)ek(e.w,1,"Uzatma fazla oldu, 2 ölçü yeter.")}
        else if(t==="s"){if(e.n>=3&&GUN.includes(e.c)&&d.n<2)ek(e.w,1,"Gunne kısa: sesi genizden tut.");else if(e.n===2&&d.n===1&&d.p>.6)ek(e.w,1,"Şedde: "+(AD[e.c]||"harf")+" harfini iki kere okur gibi bastır.")}return}
      if(d.p<.5)return;const a=tur(e.c),b=tur(d.c);
      if(e.c==="ں"&&(d.c==="ن"||d.c==="م"))ek(e.w,1,"İhfâ: nunu açık okuma, genizden gizleyerek oku.");else if(e.c==="۾"&&"نمں".includes(d.c))ek(e.w,1,"Nun burada mime döner ya da mim gizlenir, dudakları hafif kapatıp genizden tut.");
      else if(GUN.includes(e.c)&&GUN.includes(d.c)&&"ں۾".includes(d.c))ek(e.w,1,(AD[e.c]||"")+" açık okunur.");
      else if(AD[e.c]&&AD[d.c]&&a===b&&yum(d.p)&&!(e.c==="و"&&"بف".includes(d.c))){if(d.p>=.6)ek(e.w,1,B_(e.c)+" ile "+AD[d.c]+" arasında kaldım. Doğrusunu dinleyip karşılaştır.")}
      else if(a==="h"&&b==="h")ek(e.w,2,B_(e.c)+" yerine "+AD[d.c]+" duyuldu.");else if(e.c==="و"&&"بف".includes(d.c)){if(d.p>=.6)ek(e.w,1,"Vavdan emin olamadım. Doğrusunu dinleyip karşılaştır.")}else if(d.p>=.6&&AD[e.c]&&AD[d.c])ek(e.w,2,AD[e.c]+" yerine "+AD[d.c]+" duyuldu.");else if(a==="m")ek(e.w,2,"Uzatma farklı duyuldu.")}
    else if(basladi&&!tek.has(q)&&!DR.has(sw)&&!DR.has(sw+.5)&&d.p>=.7&&A.slice(q+1).some(x=>x[0])){const t=tur(d.c);const o=A.slice(q+1).find(x=>x[0])[0],w=t==="m"||t==="h"?sw:o.w;if(t==="m"&&d.n>=2)ek(w,1,"Burada ses uzadı gibi geldi. Doğrusunu dinleyip karşılaştır.");else if(t==="s")ek(w,d.p>=.98?2:1,"Fazladan "+(AD[d.c]||"bir")+(d.p>=.98?" sesi duyuldu.":" sesi duyar gibi oldum."))}});
  R.sort((x,y)=>x.w-y.w||y.a-x.a);return{ort,R,bos:false,dur:Math.max(0,...DR.values())}}
/* ---- peş peşe ayetler: kaç ayet okunduğunu bul, sesi ayetlere böl ----
   beks: ayetlerin beklenen okunuşu, vasl: ayet hemze-i vasılla başlıyor mu */
function coklu(beks,duy,vasl,hepsi){const D=[];duy.forEach((x,i)=>{const s=D[D.length-1];if(s&&s.c===x.c&&x.t-s.t<.35)s.n++;else D.push({c:x.c,n:1,i});D[D.length-1].t=x.s||x.t});const E=[],U=[];for(let v=0;v<beks.length;v++){if(v&&!hepsi&&E.length>D.length*1.5+60)break;for(const x of kos([...beks[v][0]].map(c=>({c}))))E.push(x);U.push(E.length)}
  const n=E.length,m=D.length,Y=[];if(!m)return[];const sil=x=>tur(x.c)==="k"?.3:.6,DS=D.map(()=>.45),bit=new Set(U);let P=Float64Array.from({length:m+1},(_,j)=>j*.25),en=1e18,son=0,sj=0;Y.push(new Uint8Array(m+1).fill(2));let PS=P,YS=null;
  for(let i=1;i<=n;i++){const Q=new Float64Array(m+1),y=new Uint8Array(m+1),e=E[i-1],s=sil(e);Q[0]=P[0]+s;y[0]=1;for(let j=1;j<=m;j++){const a=P[j-1]+fark(e,D[j-1]),b=P[j]+s,c=Q[j-1]+DS[j-1];if(a<=b&&a<=c)Q[j]=a;else if(b<=c){Q[j]=b;y[j]=1}else{Q[j]=c;y[j]=2}}if(bit.has(i))for(let j=0;j<=m;j++){const a=PS[j]+(YS&&YS[j]===3?1.5:ATL);if(a<Q[j]){Q[j]=a;y[j]=3}}/* ayet toptan atlanmış */Y.push(y);P=Q;if(bit.has(i)){PS=Q;YS=y}
    if(bit.has(i))for(let j=0;j<=m;j++){const v=Q[j]+.5*(m-j);if(v<en-1e-9){en=v;son=i;sj=j}}}
  const K=U.indexOf(son)+1,B=new Array(K+1).fill(0);B[K]=sj;let i=son,j=sj;while(i>0){const y=Y[i][j];if(y===3){const q=U.indexOf(i);i=q?U[q-1]:0}else if(y===0){i--;j--}else if(y===1)i--;else j--;const z=U.indexOf(i);if(y!==2&&z>=0&&z<K)B[z+1]=j;if(i===0)B[0]=0}
  /* iki ayet aynı sesle birleşiyorsa sesi paylaştır */
  const sin=v=>{const b=B[v],x=E[U[v-1]-1],y=E[U[v-1]];if(y&&x.c===y.c)for(const q of[b-1,b])if(D[q]&&D[q].c===x.c&&D[q].n>1)return D[q].i+Math.min(x.n,D[q].n-1);return b<m?D[b].i:duy.length};
  const R=[];for(let v=0;v<K;v++){const r0=v?sin(v):0,r1=v===K-1?duy.length:sin(v+1),d=duy.slice(r0,r1),ek=[...beks[v][0]],w=beks[v][1].slice();d.pm=duy.pm;if(r0)d.a=duy[r0-1].t;if(r1<duy.length)d.b=duy[r1].t+.04;
    const yak=(a,b)=>b<duy.length&&a>=0&&duy[b].t-(duy[a].s||duy[a].t)<.35;
    /* geçerek okuduysa duruşa has sesler aranmaz */
    if(v<K-1&&yak(r1-1,r1))while(ek.length>2&&/[ڇهاۥۦ]/.test(ek[ek.length-1])){let z=w.length-1;while(z>=0&&!w[z])z--;if(z<0||w[z]<2)break;w[z]--;ek.pop()}
    if(v&&vasl[v]&&yak(r0-1,r0)&&ek[0]==="ء"&&w[0]>3){ek.splice(0,2);w[0]-=2}
    const x=kiyas([ek.join(""),w],d);x.bek=[ek.join(""),w];x.ilk=!v;x.t0=d.length?d[0].t:0;x.t1=d.length?d[d.length-1].s||d[d.length-1].t:0;R.push(x)}
  return R}
/* ---- uzun ses: 26 saniyeyi geçerse sessiz yerden böl ---- */
function bol(p){const X=26*16000,R=[];let i=0;while(p.length-i>X){let b=i+18*16000,mn=1e9;for(let k=i+14*16000;k<i+X-1600;k+=800){let e=0;for(let z=0;z<1600;z+=4)e+=p[k+z]*p[k+z];if(e<mn){mn=e;b=k+800}}R.push(p.subarray(i,b));i=b}R.push(p.subarray(i));return R.filter(x=>x.length>3200)}
function kirp(p){/* baştaki ve sondaki düğme tıkırtısını at; tek bir patlama sesi ölçüyü bozmasın */if(p.length>16000)p=p.subarray(1600,p.length-1600);const S=[];for(let i=0;i<p.length;i+=800){let x=0;for(let j=i;j<Math.min(i+800,p.length);j++){const v=Math.abs(p[j]);if(v>x)x=v}S.push(x)}S.sort((a,b)=>a-b);const m=S[Math.floor((S.length-1)*.95)]||0;if(m<.0015)return null;const e=Math.max(.0012,m*.04);let a=0,b=p.length-1;while(a<b&&Math.abs(p[a])<e)a++;while(b>a&&Math.abs(p[b])<e)b--;const q=p.slice(Math.max(0,a-3200),Math.min(p.length,b+4800)),g=.7/m;for(let i=0;i<q.length;i++)q[i]=Math.max(-1,Math.min(1,q[i]*Math.min(g,60)));return q}
let OT=null,SEM=null;
async function yukle(kok,cfg,buf){if(OT)return;const o=self.ort;o.env.wasm.numThreads=1;o.env.wasm.wasmPaths=kok;SEM=cfg;OT=await o.InferenceSession.create(buf,{executionProviders:["wasm"],graphOptimizationLevel:"all"})}
async function dinle(pcm,iler){const O=[],B=[];let t0=0;for(const p of bol(pcm)){if(iler){iler(t0*16000/pcm.length);await new Promise(r=>setTimeout(r,30))}const{d,T}=mel(p),o=self.ort,r=await OT.run({mel:new o.Tensor("float32",d,[1,80,T]),riwaya:new o.Tensor("int64",BigInt64Array.from([0n]),[1])}),L=r.logprobs;for(const x of coz(L.data,L.dims[1],L.dims[2],SEM)){x.t+=t0;if(x.s)x.s+=t0;O.push(x)}B.push([t0,L.dims[1],L.data]);t0+=p.length/16000}
  O.pm=(c,a,b)=>{const k=SEM.indexOf(c),V=SEM.length;if(k<0)return 0;let m=-1e9;for(const[s,T,D]of B)for(let t=Math.max(0,Math.floor((a-s)/.02));t<=Math.min(T-1,Math.ceil((b-s)/.02));t++)if(D[t*V+k]>m)m=D[t*V+k];return Math.exp(m)};return O}
/* ---- ikinci kulak: hata çıkan ayet biraz yavaşlatılıp yeniden dinlenir; iki dinlemede de çıkmayan uyarı verilmez,
   yalnız birinde kesin görünen hata sarıya iner. 110 hafız ayetinde yanlış kırmızı uyarıyı 35'ten 8'e indirdi. ---- */
function yavas(p,k){const n=Math.floor(p.length/k),o=new Float32Array(n);for(let i=0;i<n;i++){const x=i*k,j=x|0,f=x-j;o[i]=p[j]*(1-f)+(p[j+1]||0)*f}return o}
function birles(x,y){if(x.bos||y.bos)return x;const k=new Set(y.R.filter(z=>z.a===2).map(z=>z.w)),h=new Set(y.R.map(z=>z.w));return{...x,R:x.R.filter(z=>h.has(z.w)).map(z=>z.a===2&&!k.has(z.w)?{...z,a:1}:z)}}
async function iki(pcm,x,iler){if(x.bos||!x.R.length)return x;const a=x.ilk?0:Math.max(0,Math.floor((x.t0-.12)*16000)),b=Math.min(pcm.length,Math.ceil((x.t1+.35)*16000)),d=await dinle(yavas(pcm.subarray(a,b),.93),iler);if(!x.ilk)d.a=.001;return birles(x,kiyas(x.bek,d))}
async function oku(pcm,beks,vasl,iler,hepsi){const L=coklu(beks,await dinle(pcm,iler&&(o=>iler(o*.7))),vasl||[],hepsi);if(L.length)L[L.length-1].t1=pcm.length/16000;const n=L.filter(x=>!x.bos&&x.R.length).length;let k=0;for(let i=0;i<L.length;i++)if(!L[i].bos&&L[i].R.length){if(iler)iler(.7+.3*k++/n);await new Promise(r=>setTimeout(r,0));L[i]=await iki(pcm,L[i])}return L}
self.ZDin={oku,birles,mel,coz,kiyas,coklu,bol,kirp,yukle,dinle,var:()=>!!OT};
})();
