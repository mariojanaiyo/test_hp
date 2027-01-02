(function(){
'use strict';
const TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>a+(b-a)*t;
const sm=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
const wrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function glow(c,x,y,r,rgb,a){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function vgrad(c,x,y,w,h,stops){
  const g=c.createLinearGradient(0,y,0,y+h);
  stops.forEach(s=>g.addColorStop(s[0],s[1]));
  c.fillStyle=g;c.fillRect(x,y,w,h);
}
function lerpColor(a,b,t){return 'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t))).join(',')+')'}
function polyAt(pts,u){
  u=clamp(u);let L=0;const seg=[];
  for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);L+=d}
  let d=u*L;
  for(let i=0;i<seg.length;i++){
    if(d<=seg[i]||i===seg.length-1){const f=seg[i]?d/seg[i]:0;return[mix(pts[i][0],pts[i+1][0],f),mix(pts[i][1],pts[i+1][1],f)]}
    d-=seg[i];
  }
}
function stars(c,W,H,s,t,h){
  s.forEach(p=>{if(p.y>h)return;c.fillStyle='rgba(255,255,255,'+(0.25+0.45*Math.sin(t*p.f+p.p)**2)+')';c.fillRect(p.x,p.y,p.s,p.s)});
}
function mkStars(n,W,H,seed){const r=rng(seed);return Array.from({length:n},()=>({x:r()*W,y:r()*H,s:r()<.15?2:1,f:1+r()*2,p:r()*6}))}
function txt(c,s,x,y,size,color,align,weight){
  c.font=(weight||700)+' '+size+'px "Noto Sans JP",sans-serif';c.fillStyle=color;c.textAlign=align||'left';c.textBaseline='middle';c.fillText(s,x,y);
}

function fish(c,x,y,sc,dir,col){
  c.save();c.translate(x,y);c.scale(sc*dir,sc);c.fillStyle=col;
  c.beginPath();c.ellipse(0,0,7,3,0,0,TAU);c.fill();
  c.beginPath();c.moveTo(-6,0);c.lineTo(-11,-3.5);c.lineTo(-11,3.5);c.closePath();c.fill();
  c.restore();
}
// ---- 動物シルエット ----
function elk(c,x,y,sc,dir,ph,head,col){
  c.save();c.translate(x,y);c.scale(sc*dir,sc);
  c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.7;c.lineCap='round';c.shadowColor=col;c.shadowBlur=7;
  c.beginPath();c.ellipse(0,-14,12,6,0,0,TAU);c.fill();
  [[-8,0],[-4,1.6],[5,3.2],[9,4.8]].forEach(l=>{const sw=Math.sin(ph+l[1])*3;c.beginPath();c.moveTo(l[0],-10);c.lineTo(l[0]+sw,0);c.stroke()});
  const hx=mix(17,21,head),hy=mix(-27,-6,head);
  c.beginPath();c.moveTo(9,-17);c.lineTo(hx,hy);c.stroke();
  c.beginPath();c.ellipse(hx+2,hy,3.6,2.4,head*0.9,0,TAU);c.fill();
  if(head<0.6){c.lineWidth=1.2;c.beginPath();c.moveTo(hx,hy-2);c.lineTo(hx-3,hy-9);c.moveTo(hx-1.5,hy-5.5);c.lineTo(hx+2,hy-9);c.moveTo(hx-3,hy-9);c.lineTo(hx-6,hy-8);c.stroke()}
  c.restore();
}
function wolf(c,x,y,sc,dir,ph,col){
  c.save();c.translate(x,y);c.scale(sc*dir,sc);
  c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.8;c.lineCap='round';c.shadowColor=col;c.shadowBlur=9;
  c.beginPath();c.ellipse(0,-10,11,4.6,0,0,TAU);c.fill();
  [[-7,0],[-3,2],[5,3.5],[9,5.5]].forEach(l=>{const sw=Math.sin(ph*1.4+l[1])*4;c.beginPath();c.moveTo(l[0],-7);c.lineTo(l[0]+sw,0);c.stroke()});
  c.beginPath();c.moveTo(-11,-11);c.quadraticCurveTo(-18,-12,-19,-5);c.stroke();
  c.beginPath();c.ellipse(13,-14,4.2,3.4,0,0,TAU);c.fill();
  c.beginPath();c.moveTo(16,-15);c.lineTo(22,-12.5);c.lineTo(16,-12);c.fill();
  c.beginPath();c.moveTo(11,-16);c.lineTo(12,-21);c.lineTo(14,-17);c.fill();
  c.shadowBlur=0;c.fillStyle='#ff5a4a';c.beginPath();c.arc(15,-14.5,1,0,TAU);c.fill();
  c.restore();
}
function tree(c,x,y,h,g){
  const hh=h*(0.28+0.72*g);
  c.strokeStyle='rgb(120,92,62)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-hh);c.stroke();
  const r=hh*0.36*g+2;
  c.globalCompositeOperation='lighter';glow(c,x,y-hh,r*2.4,'110,255,170',0.32*g);c.globalCompositeOperation='source-over';
  c.fillStyle='hsl('+mix(55,128,g)+','+mix(22,58,g)+'%,'+mix(30,38,g)+'%)';
  c.beginPath();c.ellipse(x,y-hh,r,r*1.25,0,0,TAU);c.fill();
}

const S=[];

// 1 ─────────── オオカミと川 ───────────
S.push({
  id:'wolf',pin:{t:17,text:'川が曲がった！'},hook:['オオカミが帰ると、','川が曲がりはじめた'],tag:'栄養カスケード',dur:26,
  title:'オオカミが戻ると、川の形まで変わった？',
  beats:[
    {t:0,text:'1995年、<b>オオカミ</b>を森に戻した'},
    {t:5,text:'エルクが川辺を<b>避けはじめた</b>'},
    {t:10,text:'木が育ち、<b>ビーバー</b>も帰還'},
    {t:17,text:'岸が固まり、<b>川がくねりだす</b>'},
    {t:22,text:'捕食者1種が<b>風景を変えたと言われる</b>'}
  ],
  more:'1995年、米イエローストーン国立公園にオオカミが再導入されました。エルクが川辺の若木を食べ尽くさなくなり、ヤナギやポプラが回復。それに伴ってビーバーや鳴き鳥が増え、河岸が安定した——という「栄養カスケード(捕食者が食物網を何段も伝って影響する現象)」の代表例として知られています。',
  caveat:'「川の形まで変わった」という話はSNSで広まった単純化で、実際は気候・干ばつ・エルク駆除・ハンターなど他の要因と絡み、効果の大きさは研究者の間でも議論が続いています。動画は「こういう連鎖が起きうる」という直感のための模式図です。',
  source:{short:'Ripple & Beschta 2012, Biol. Conserv.',cite:'Ripple, W.J. & Beschta, R.L. (2012). Trophic cascades in Yellowstone: The first 15 years after wolf reintroduction. Biological Conservation, 145, 205–213.',query:'Trophic cascades in Yellowstone: The first 15 years after wolf reintroduction'},
  init(W,H){const r=rng(11);return{
    st:mkStars(50,W,H*0.3,3),
    trees:Array.from({length:11},(_,i)=>({x:10+i*33+r()*12,h:46+r()*28,y:(i%3)*5,d:r()*4})),
    ff:Array.from({length:26},()=>({x:r()*360,y:r(),f:.5+r()*1.5,p:r()*6}))}},
  draw(c,t,W,H,s){
    const gy=H*0.5,ry=H*0.575;
    vgrad(c,0,0,W,H,[[0,'#0b1a2e'],[0.3,'#1e4a5c'],[0.5,'#d9a066'],[0.51,'#17301f'],[1,'#07130d']]);
    stars(c,W,H,s.st,t,H*0.25);
    // 遠い丘
    c.fillStyle='#14303a';c.beginPath();c.moveTo(0,gy);
    for(let x=0;x<=W;x+=10)c.lineTo(x,gy-26-18*Math.sin(x*0.018+1)-9*Math.sin(x*0.05));
    c.lineTo(W,gy);c.fill();
    c.fillStyle='#0f2a22';c.beginPath();c.moveTo(0,gy+3);
    for(let x=0;x<=W;x+=10)c.lineTo(x,gy-8-9*Math.sin(x*0.03+3));
    c.lineTo(W,gy+3);c.fill();
    // 地面
    vgrad(c,0,gy,W,ry-gy+4,[[0,'#16331f'],[1,'#1d4a2a']]);
    // 川
    const wid=mix(7,17,sm(t,13,23)),amp=mix(0,6,sm(t,14,24));
    c.beginPath();c.moveTo(0,ry);
    for(let x=0;x<=W;x+=8)c.lineTo(x,ry-wid*0.5+amp*Math.sin(x*0.03));
    for(let x=W;x>=0;x-=8)c.lineTo(x,ry+wid+amp*Math.sin(x*0.03));
    c.closePath();
    vgrad(c,0,ry-10,W,wid+20,[[0,'#2c7fa0'],[1,'#0f4a6c']]);
    c.save();c.beginPath();c.moveTo(0,ry);
    for(let x=0;x<=W;x+=8)c.lineTo(x,ry-wid*0.5+amp*Math.sin(x*0.03));
    for(let x=W;x>=0;x-=8)c.lineTo(x,ry+wid+amp*Math.sin(x*0.03));
    c.closePath();c.clip();
    c.strokeStyle='rgba(180,235,255,.35)';c.lineWidth=1;
    for(let i=0;i<8;i++){const x=((i*53+t*18)%(W+40))-20;c.beginPath();c.moveTo(x,ry+2+i%3*3);c.lineTo(x+14,ry+2+i%3*3);c.stroke()}
    c.restore();
    // 木の成長(ヤナギ)
    const g=0.1+0.9*sm(t,8,18);
    s.trees.forEach(tr=>tree(c,tr.x,gy+6+tr.y,tr.h,clamp(g*(1.1-tr.d*0.06))));
    // エルク
    const away=sm(t,4.5,10);
    [[60,0],[105,1.7],[150,3.3]].forEach((e,i)=>{
      const x=mix(e[0],250+i*34,away),y=gy+16+i*2-away*5;
      const head=mix(1,0.15+0.1*Math.sin(t*2+i),sm(t,4,6));
      const graze=head>0.6?Math.sin(t*5+i)*0.12:0;
      elk(c,x,y,mix(1,0.85,away),1,t*7*(away>0&&away<1?1:0)+e[1],clamp(head+graze),'rgb(255,222,170)');
    });
    // オオカミ
    const wx=mix(-40,380,sm(t,0.5,9));
    if(wx<370)wolf(c,wx,gy+22,1.15,1,t*9,'rgb(170,205,255)');
    // ビーバー
    if(t>12){
      const a=sm(t,12,16),bx=130+20*Math.sin(t*0.8);
      c.globalAlpha=a;c.fillStyle='#8b5a34';c.beginPath();c.ellipse(bx,ry+4,7,3.5,0,0,TAU);c.fill();
      c.beginPath();c.arc(bx+7,ry+3,2.5,0,TAU);c.fill();
      c.strokeStyle='rgba(180,235,255,.5)';c.lineWidth=1;
      for(let k=0;k<2;k++){const r=((t*8+k*6)%12);c.globalAlpha=a*(1-r/12);c.beginPath();c.ellipse(bx,ry+5,8+r,3+r*0.3,0,0,TAU);c.stroke()}
      c.globalAlpha=1;
      // ダム
      c.strokeStyle='#6a4526';c.lineWidth=2;c.globalAlpha=a;
      c.beginPath();c.moveTo(210,ry+wid+1);c.lineTo(222,ry-wid*0.4);c.moveTo(216,ry+wid+1);c.lineTo(228,ry-wid*0.4);c.stroke();c.globalAlpha=1;
    }
    // 蛍
    c.globalCompositeOperation='lighter';
    s.ff.forEach(f=>{const a=sm(t,8,16)*(0.3+0.7*Math.sin(t*f.f+f.p)**2);glow(c,f.x+10*Math.sin(t*0.5+f.p),gy-20+f.y*60,5,'190,255,150',a*0.8)});
    c.globalCompositeOperation='source-over';
  }
});

// 2 ─────────── クマ・サケ・森 ───────────
S.push({
  id:'bear',pin:{t:14,text:'海が森になる！'},hook:['森は、海のサケで','できている'],tag:'海と森のつながり',dur:26,
  title:'森の木は、海のサケを食べている？',
  beats:[
    {t:0,text:'森の栄養は<b>海から来る</b>'},
    {t:5,text:'サケが川を<b>のぼる</b>'},
    {t:9,text:'クマが<b>森の奥へ</b>運ぶ'},
    {t:14,text:'窒素が<b>木の根</b>に届く'},
    {t:20,text:'クマが消えると<b>海の栄養が止まる</b>'}
  ],
  more:'サケは体の窒素の大部分を海から得ています。川を遡ったサケをクマが森に運ぶと、食べ残しや排泄物が土に入り、海由来の窒素が樹木に取り込まれます。窒素の同位体(15N)を調べると、河畔のトウヒの窒素の一部がサケ由来だと分かります。',
  caveat:'サケ由来の窒素が樹木の成長にどの程度効くかは地域・樹種・年によって異なり、「森がサケでできている」というのは表現としては誇張を含みます。クマ以外(ワシ・オオカミ・昆虫・洪水)も運び手です。',
  source:{short:'Hilderbrand et al. 1999, Oecologia',cite:'Hilderbrand, G.V. et al. (1999). Role of brown bears (Ursus arctos) in the flow of marine nitrogen into a terrestrial ecosystem. Oecologia, 121, 546–550.',query:'Role of brown bears in the flow of marine nitrogen into a terrestrial ecosystem'},
  init(W,H){const r=rng(21);
    const trees=[[235,H*.34],[290,H*.27],[260,H*.43],[320,H*.38],[215,H*.22],[310,H*.12],[250,H*.08]].map(p=>({x:p[0],y:p[1],r:15+r()*6}));
    return{trees,salmon:Array.from({length:18},(_,i)=>({u:i/18,l:(r()-.5)*2,sp:.035+r()*.02,p:r()*6})),
      bg:Array.from({length:60},()=>({x:r()*W,y:r()*H*0.62,s:1+r()*1.5}))}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#06141f'],[1,'#0a2a22']]);
    // 川 (下=海、上=上流)
    const riverX=y=>95+28*Math.sin(y*0.012)+ (1-y/(H*0.62))*10;
    c.beginPath();
    for(let y=0;y<=H;y+=6){const x=riverX(y)-26;y?c.lineTo(x,y):c.moveTo(x,y)}
    for(let y=H;y>=0;y-=6)c.lineTo(riverX(y)+26,y);
    c.closePath();vgrad(c,0,0,W,H,[[0,'#145f7e'],[0.62,'#0d3c66'],[1,'#071f3d']]);
    txt(c,'海',20,H*0.6,13,'rgba(180,230,255,.85)');txt(c,'↑ 川上',22,18+H*0.02,10,'rgba(180,230,255,.6)');
    // 森の地面
    s.bg.forEach(p=>{if(p.x>riverX(p.y)+34){c.fillStyle='rgba(60,120,70,.25)';c.fillRect(p.x,p.y,p.s,p.s)}});
    // 樹冠(上から見た図)
    const gr=sm(t,12,22);
    s.trees.forEach((tr,i)=>{
      const rr=tr.r*(1+0.35*gr);
      c.globalCompositeOperation='lighter';glow(c,tr.x,tr.y,rr*2.2,'110,255,160',0.18+0.3*gr);c.globalCompositeOperation='source-over';
      c.fillStyle='hsl(135,'+(35+25*gr)+'%,'+(20+8*gr)+'%)';c.beginPath();c.arc(tr.x,tr.y,rr,0,TAU);c.fill();
      c.fillStyle='rgba(150,255,190,.12)';c.beginPath();c.arc(tr.x-rr*.25,tr.y-rr*.25,rr*.6,0,TAU);c.fill();
    });
    // サケ
    c.globalCompositeOperation='lighter';
    s.salmon.forEach(f=>{
      const u=(f.u+t*f.sp)%1,y=H*0.62*(1-u),x=riverX(y)+f.l*16+Math.sin(t*2+f.p)*3;
      const a=sm(t,1,5);
      glow(c,x,y,9,'255,140,70',0.4*a);
      c.fillStyle='rgba(255,170,100,'+0.95*a+')';c.beginPath();c.ellipse(x,y,2.6,6.5,Math.sin(t*6+f.p)*0.2,0,TAU);c.fill();
    });
    c.globalCompositeOperation='source-over';
    // クマの動き
    const keys=[[0,150,H*.36],[3,150,H*.36],[5,122,H*.33],[6.5,122,H*.33],[10,222,H*.30],[11.5,222,H*.30],[15,300,H*.20],[26,300,H*.20]];
    let bx=150,by=H*.36,bang=Math.PI;
    for(let i=1;i<keys.length;i++){
      if(t<=keys[i][0]){const f=sm(t,keys[i-1][0],keys[i][0]);bx=mix(keys[i-1][1],keys[i][1],f);by=mix(keys[i-1][2],keys[i][2],f);
        const dx=keys[i][1]-keys[i-1][1],dy=keys[i][2]-keys[i-1][2];if(Math.hypot(dx,dy)>1)bang=Math.atan2(dy,dx);break}
    }
    c.save();c.translate(bx,by);c.rotate(bang);
    c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=8;
    c.fillStyle='#6b4528';c.beginPath();c.ellipse(0,0,17,11,0,0,TAU);c.fill();
    c.beginPath();c.arc(17,0,7,0,TAU);c.fill();
    c.beginPath();c.arc(14,-6,2.6,0,TAU);c.arc(14,6,2.6,0,TAU);c.fill();
    c.shadowBlur=0;c.fillStyle='#2a1a0e';c.beginPath();c.arc(23,0,2,0,TAU);c.fill();
    if(t>5.5&&t<10){c.fillStyle='#ff9a5c';c.beginPath();c.ellipse(25,0,6,2.4,0,0,TAU);c.fill()}
    c.restore();
    // 置かれたサケ → 分解
    const cx=232,cy=H*.30+16;
    if(t>10.5){
      const a=1-sm(t,12,20);
      c.globalAlpha=a;c.fillStyle='#ff9a5c';c.beginPath();c.ellipse(cx,cy,7,2.6,0.3,0,TAU);c.fill();c.globalAlpha=1;
      // 窒素粒子
      c.globalCompositeOperation='lighter';
      for(let k=0;k<30;k++){
        const tk=11.5+k*0.28,p=(t-tk)/5;if(p<0||p>1)continue;
        const tr=s.trees[k%s.trees.length],e=p*p*(3-2*p);
        const x=mix(cx,tr.x,e)+Math.sin(p*9+k)*6*(1-e),y=mix(cy,tr.y,e)+Math.cos(p*7+k)*6*(1-e);
        glow(c,x,y,7,'90,235,255',0.9*Math.sin(p*Math.PI));
        c.fillStyle='rgba(220,255,255,'+Math.sin(p*Math.PI)+')';c.beginPath();c.arc(x,y,1.6,0,TAU);c.fill();
      }
      c.globalCompositeOperation='source-over';
      if(t>13&&t<21)txt(c,'窒素 (N)',cx-6,cy+22,10,'rgba(140,240,255,'+sm(t,13,14.5)*(1-sm(t,19,21))+')','center');
    }
  }
});

// 3 ─────────── 菌根ネットワーク ───────────
S.push({
  id:'myco',pin:{t:16,text:'助けてる！？'},hook:['木は地下で、','会話しているのか？'],tag:'地下のネットワーク',dur:26,
  title:'森の地下には、木々をつなぐ網がある',
  beats:[
    {t:0,text:'地面の下は<b>菌のネット</b>'},
    {t:5,text:'根と菌は<b>栄養を交換</b>'},
    {t:10,text:'木から木へ<b>炭素が移動</b>した報告'},
    {t:16,text:'母なる木が<b>若木を助ける？</b>'},
    {t:21,text:'ただし<b>まだ論争中</b>'}
  ],
  more:'ほとんどの陸上植物は、根に菌根菌を共生させています。1997年のSimardらの研究では、炭素の同位体で標識した光合成産物が、菌のネットワークを通じて別種の樹木へ移動したと報告されました。「ウッド・ワイド・ウェブ」として有名になりました。',
  caveat:'近年(Karstら 2023)、「木が菌網で若木を助ける」という主張は、データに比べて過度に一般化されているとの批判論文が出ています。菌網そのものは確実に存在しますが、その生態的な意味は検証が続いています。動画前半は「分かっていること」、後半は「仮説」です。',
  source:{short:'Simard et al. 1997, Nature / Karst et al. 2023',cite:'Simard, S.W. et al. (1997). Net transfer of carbon between ectomycorrhizal tree species in the field. Nature, 388, 579–582. / Karst, J. et al. (2023). Positive citation bias and overinterpreted results lead to misinformation on common mycorrhizal networks in forests. Nature Ecology & Evolution, 7, 501–511.',query:'Net transfer of carbon between ectomycorrhizal tree species in the field'},
  init(W,H){const r=rng(33);const gy=H*0.27;
    const bases=[[50,.45,'s'],[115,.6,'s'],[180,1,'m'],[250,.5,'s'],[315,.7,'s']].map(b=>({x:b[0],y:gy,sz:b[1],m:b[2]==='m'}));
    const hubs=Array.from({length:16},()=>({x:20+r()*320,y:gy+35+r()*H*0.31}));
    const nodes=bases.concat(hubs);
    const edges=[];
    nodes.forEach((a,i)=>nodes.forEach((b,j)=>{if(j>i&&Math.hypot(a.x-b.x,a.y-b.y)<92&&!(i<5&&j<5)){edges.push({a:i,b:j,cx:(a.x+b.x)/2+(r()-.5)*24,cy:(a.y+b.y)/2+(r()-.5)*24,ph:r()*6})}}));
    // 母の木から各若木への最短経路(ダイクストラ簡易)
    const dist=nodes.map(()=>1e9),prev=nodes.map(()=>-1),done=nodes.map(()=>false);dist[2]=0;
    for(let n=0;n<nodes.length;n++){let u=-1;nodes.forEach((_,i)=>{if(!done[i]&&(u<0||dist[i]<dist[u]))u=i});if(u<0||dist[u]>=1e9)break;done[u]=true;
      edges.forEach(e=>{const v=e.a===u?e.b:e.b===u?e.a:-1;if(v<0)return;const d=dist[u]+Math.hypot(nodes[u].x-nodes[v].x,nodes[u].y-nodes[v].y);if(d<dist[v]){dist[v]=d;prev[v]=u}})}
    const paths={};[0,1,3,4].forEach(k=>{const p=[];let v=k;while(v>=0){p.unshift([nodes[v].x,nodes[v].y]);v=prev[v]}paths[k]=p});
    return{gy,bases,nodes,edges,paths,st:mkStars(60,W,gy,9),fl:Array.from({length:30},()=>({x:r()*W,y:gy+r()*H*0.3,p:r()*6}))}},
  draw(c,t,W,H,s){
    const gy=s.gy;
    vgrad(c,0,0,W,H,[[0,'#050818'],[0.2,'#0a1230'],[0.27,'#0e1f25'],[0.28,'#120c14'],[1,'#0a0610']]);
    stars(c,W,H,s.st,t,gy);
    const reveal=sm(t,0.5,4);
    // 菌糸
    c.globalCompositeOperation='lighter';
    s.edges.forEach(e=>{
      const a=s.nodes[e.a],b=s.nodes[e.b];
      c.strokeStyle='rgba(255,120,220,'+(reveal*(0.16+0.1*Math.sin(t*1.2+e.ph)))+')';c.lineWidth=1.1;
      c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(e.cx,e.cy,b.x,b.y);c.stroke();
    });
    s.nodes.forEach((n,i)=>{if(i>=5)glow(c,n.x,n.y,6,'255,130,230',0.35*reveal*(0.6+0.4*Math.sin(t*2+i)))});
    // 根
    s.bases.forEach((b,i)=>{
      c.strokeStyle='rgba(255,200,140,'+0.5*reveal+')';c.lineWidth=1.3;
      for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(b.x,b.y);c.quadraticCurveTo(b.x+k*8,b.y+18,b.x+k*14,b.y+30+Math.abs(k)*4);c.stroke()}
    });
    // 流れる光
    const flow=sm(t,9,13);
    [0,1,3,4].forEach((k,ki)=>{
      const p=s.paths[k];if(!p||p.length<2)return;
      for(let n=0;n<6;n++){
        const u=((t*0.11+n/6+ki*.17)%1);
        const pt=polyAt(p,u);
        glow(c,pt[0],pt[1],9,'255,225,120',0.85*flow*Math.sin(u*Math.PI));
      }
    });
    c.globalCompositeOperation='source-over';
    // 木
    const give=sm(t,12,20);
    s.bases.forEach((b,i)=>{
      const h=(b.m?110:58)*(b.sz>0.6?1:1)*(b.m?1:b.sz+0.3);
      c.strokeStyle='#6a5037';c.lineWidth=b.m?4:2.4;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x,b.y-h);c.stroke();
      const r=b.m?32:14+b.sz*8;
      const pulse=b.m?0.5+0.5*Math.sin(t*2.2)**2:give*0.8+0.2;
      c.globalCompositeOperation='lighter';
      glow(c,b.x,b.y-h,r*2.3,b.m?'255,225,130':'120,255,190',0.25+0.35*pulse);
      c.globalCompositeOperation='source-over';
      c.fillStyle='hsl(140,'+(40+20*pulse)+'%,'+(22+8*pulse)+'%)';c.beginPath();c.ellipse(b.x,b.y-h,r,r*1.15,0,0,TAU);c.fill();
    });
    txt(c,'母なる木',180,gy-158,10,'rgba(255,235,170,'+sm(t,15,17)+')','center');
    // 議論マーク
    if(t>20){
      const a=sm(t,20,22);c.globalAlpha=a;
      c.fillStyle='rgba(255,200,90,.14)';c.strokeStyle='rgba(255,200,90,.7)';c.lineWidth=1;
      c.beginPath();c.roundRect(110,gy+H*0.33,140,26,13);c.fill();c.stroke();
      txt(c,'⚖ 研究者の間で議論中',180,gy+H*0.33+13,11,'#ffd98a','center');c.globalAlpha=1;
    }
  }
});

// 4 ─────────── アリ(超個体) ───────────
function antReset(s){
  const r=rng(5);
  s.pher=new Float32Array(s.gw*s.gh);
  s.ants=Array.from({length:110},()=>({x:s.nest.x+(r()-.5)*10,y:s.nest.y+(r()-.5)*10,a:-Math.PI/2+(r()-.5)*2.2,f:false,w:r()}));
  s.simT=0;s.last=0;s.rnd=rng(77);
}
function antStep(s,W,dt){
  const {gw,gh,cs,nest,food,rock}=s,rnd=s.rnd;
  for(const a of s.ants){
    if(s.simT<a.w*8)continue;
    const sense=da=>{const ang=a.a+da,x=a.x+Math.cos(ang)*9,y=a.y+Math.sin(ang)*9,gx=(x/cs)|0,gy=(y/cs)|0;return(gx>=0&&gy>=0&&gx<gw&&gy<gh)?s.pher[gy*gw+gx]:0};
    if(!a.f){
      const L=sense(-.6),M=sense(0),R=sense(.6);
      if(L+M+R>0.08){if(M<L||M<R)a.a+=L>R?-.28:.28;a.a+=(rnd()-.5)*.25}
      else a.a+=(rnd()-.5)*.8+clamp(wrap(Math.atan2(food.y-a.y,food.x-a.x)-a.a),-.05,.05);
    }else{
      const ta=Math.atan2(nest.y-a.y,nest.x-a.x);
      a.a+=clamp(wrap(ta-a.a),-.22,.22)+(rnd()-.5)*.12;
      const gx=(a.x/cs)|0,gy=(a.y/cs)|0;
      if(gx>=0&&gy>=0&&gx<gw&&gy<gh){const i=gy*gw+gx;s.pher[i]=Math.min(6,s.pher[i]+.9)}
    }
    const sp=58*dt;a.x+=Math.cos(a.a)*sp;a.y+=Math.sin(a.a)*sp;
    const dx=a.x-rock.x,dy=a.y-rock.y,d=Math.hypot(dx,dy);
    if(d<rock.r+3){a.x=rock.x+dx/d*(rock.r+3);a.y=rock.y+dy/d*(rock.r+3);a.a+=.7}
    if(a.x<3||a.x>W-3){a.a=Math.PI-a.a;a.x=clamp(a.x,3,W-3)}
    if(a.y<3||a.y>s.SH-3){a.a=-a.a;a.y=clamp(a.y,3,s.SH-3)}
    if(!a.f&&Math.hypot(a.x-food.x,a.y-food.y)<14){a.f=true;a.a+=Math.PI}
    else if(a.f&&Math.hypot(a.x-nest.x,a.y-nest.y)<12){a.f=false;a.a=-Math.PI/2+(rnd()-.5)*2}
  }
  for(let i=0;i<s.pher.length;i++)s.pher[i]*=.9935;
  s.simT+=dt;
}
S.push({
  id:'ant',pin:{t:14,text:'道ができた！'},hook:['アリ1匹はバカ。','なのに群れは天才。'],tag:'超個体 / 社会生物学',dur:30,
  title:'アリの群れは、ひとつの生きものみたい',
  beats:[
    {t:0,text:'アリ1匹は<b>ほぼ無知</b>'},
    {t:7,text:'帰り道に<b>匂い</b>を残す'},
    {t:14,text:'濃い道を<b>仲間が選ぶ</b>'},
    {t:21,text:'指揮官ゼロで<b>群れが賢くなる</b>'},
    {t:26,text:'ウィルソンの<b>超個体</b>'}
  ],
  more:'アリは個体としては単純なルールしか持ちませんが、フェロモンの濃淡を介して情報を共有し、最短経路の発見や分業といった高度な振る舞いを集団として実現します。E.O.ウィルソンはアリ研究を土台に、社会性昆虫の集団を一つの「超個体」とみなす見方と、動物の社会行動を進化で説明する「社会生物学」(1975)を提唱しました。',
  caveat:'画面のアリは、フェロモンを辿る単純なルールに基づく簡易シミュレーションです(実際の種ではさらに複雑で、種ごとに違います)。「超個体」概念は強力ですが、生物学では適用範囲について今も議論があります。',
  source:{short:'Deneubourg et al. 1990 / Hölldobler & Wilson 2009',cite:'Deneubourg, J.L. et al. (1990). The self-organizing exploratory pattern of the Argentine ant. Journal of Insect Behavior, 3, 159–168. / Hölldobler, B. & Wilson, E.O. (2009). The Superorganism. W.W. Norton.',query:'The self-organizing exploratory pattern of the Argentine ant'},
  init(W,H){
    const SH=H*0.62,cs=5,gw=Math.ceil(W/cs),gh=Math.ceil(SH/cs);
    const off=document.createElement('canvas');off.width=gw;off.height=gh;
    const s={SH,cs,gw,gh,off,octx:off.getContext('2d'),nest:{x:70,y:SH-34},food:{x:282,y:92},rock:{x:178,y:SH*0.5,r:32},st:mkStars(40,W,H,4)};
    s.img=s.octx.createImageData(gw,gh);antReset(s);return s},
  draw(c,t,W,H,s){
    if(t<s.last-0.5)antReset(s);
    while(s.simT<t)antStep(s,W,1/30);
    s.last=t;
    vgrad(c,0,0,W,H,[[0,'#1a120b'],[0.62,'#241a10'],[1,'#07050a']]);
    // 土の粒
    const rr=rng(8);for(let i=0;i<90;i++){c.fillStyle='rgba(255,220,170,'+(0.03+rr()*0.05)+')';c.fillRect(rr()*W,rr()*s.SH,1+rr()*2,1+rr()*2)}
    // フェロモン
    const d=s.img.data;
    for(let i=0;i<s.pher.length;i++){const v=s.pher[i],a=Math.min(255,v*95);d[i*4]=255;d[i*4+1]=185;d[i*4+2]=60;d[i*4+3]=a}
    s.octx.putImageData(s.img,0,0);
    c.imageSmoothingEnabled=true;c.globalCompositeOperation='lighter';c.globalAlpha=sm(t,5,9)*0.9+0.1*(t>7?1:0);
    c.drawImage(s.off,0,0,s.gw*s.cs,s.gh*s.cs);c.globalAlpha=1;c.globalCompositeOperation='source-over';
    // 岩・巣・餌
    c.fillStyle='#2e2a30';c.beginPath();c.arc(s.rock.x,s.rock.y,s.rock.r,0,TAU);c.fill();
    c.fillStyle='rgba(255,255,255,.06)';c.beginPath();c.arc(s.rock.x-8,s.rock.y-8,s.rock.r*.6,0,TAU);c.fill();
    c.fillStyle='#0a0705';c.beginPath();c.ellipse(s.nest.x,s.nest.y,16,10,0,0,TAU);c.fill();
    txt(c,'巣',s.nest.x,s.nest.y+22,10,'rgba(255,230,190,.7)','center');
    c.globalCompositeOperation='lighter';glow(c,s.food.x,s.food.y,28,'120,255,160',0.45+0.15*Math.sin(t*3));c.globalCompositeOperation='source-over';
    c.fillStyle='#7be08a';for(let i=0;i<7;i++){c.beginPath();c.arc(s.food.x+Math.cos(i*2.4)*6,s.food.y+Math.sin(i*2.4)*6,2.6,0,TAU);c.fill()}
    txt(c,'餌',s.food.x,s.food.y+24,10,'rgba(200,255,210,.8)','center');
    // アリ
    s.ants.forEach((a,i)=>{
      if(s.simT<a.w*8)return;
      c.fillStyle=a.f?'#ffe08a':'#e8d9c4';
      c.beginPath();c.arc(a.x,a.y,1.7,0,TAU);c.fill();
      c.beginPath();c.arc(a.x-Math.cos(a.a)*2.4,a.y-Math.sin(a.a)*2.4,1.3,0,TAU);c.fill();
      if(a.f){c.fillStyle='#7be08a';c.beginPath();c.arc(a.x+Math.cos(a.a)*2.6,a.y+Math.sin(a.a)*2.6,1.1,0,TAU);c.fill()}
    });
    // 最初は1匹に注目
    if(t<7){const a=s.ants.find(x=>s.simT>=x.w*8)||s.ants[0];const f=1-sm(t,5.5,7);
      c.strokeStyle='rgba(255,255,255,'+0.8*f+')';c.lineWidth=1.2;c.beginPath();c.arc(a.x,a.y,9+2*Math.sin(t*6),0,TAU);c.stroke();}
  }
});

// 5 ─────────── 腸と脳 ───────────
S.push({
  id:'gut',pin:{t:12,text:'腸 → 脳！'},hook:['あなたの気分は、','お腹の菌が握ってる？'],tag:'腸内細菌と脳',dur:26,
  title:'お腹の細菌は、気分に口を出す？',
  beats:[
    {t:0,text:'腸には<b>38兆</b>の細菌'},
    {t:6,text:'腸にも<b>神経</b>がびっしり'},
    {t:12,text:'<b>腸から脳へ</b>信号が飛ぶ'},
    {t:18,text:'菌が<b>気分</b>に関わるかも'}
  ],
  more:'ヒトの腸内細菌は細胞数でほぼ体の細胞と同程度(約38兆個、Senderら2016)。腸には約5億個の神経細胞からなる腸管神経系があり、迷走神経・免疫・ホルモン・細菌の代謝産物を介して脳と双方向に連絡する「腸脳相関」が研究されています。体内セロトニンの大半が腸でつくられることも知られています。',
  caveat:'動物実験(マウス)の結果が多く、ヒトで「この菌を摂れば気分が良くなる」と言えるほどの証拠はまだ限られます。腸のセロトニンがそのまま脳内のセロトニンになるわけでもありません。',
  source:{short:'Cryan et al. 2019, Physiol. Rev.',cite:'Cryan, J.F. et al. (2019). The Microbiota-Gut-Brain Axis. Physiological Reviews, 99, 1877–2013. / Sender, R., Fuchs, S. & Milo, R. (2016). Revised estimates for the number of human and bacteria cells in the body. PLoS Biology, 14, e1002533.',query:'The Microbiota-Gut-Brain Axis Cryan 2019 Physiological Reviews'},
  init(W,H){const r=rng(41);const by=H*0.15;
    const nodes=[];while(nodes.length<36){const x=(r()-.5)*2,y=(r()-.5)*2;if(x*x+y*y<1)nodes.push({x:180+x*66,y:by+y*40,p:r()*6})}
    const edges=[];nodes.forEach((a,i)=>nodes.forEach((b,j)=>{if(j>i&&Math.hypot(a.x-b.x,a.y-b.y)<30)edges.push([i,j])}));
    const bact=Array.from({length:160},()=>({u:r(),o:(r()-.5)*2,sp:.01+r()*.03,h:[150,45,200,330,20][(r()*5)|0],p:r()*6}));
    return{by,nodes,edges,bact,gutY:H*0.43,st:mkStars(40,W,H*.6,14)}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#0a0716'],[1,'#12060f']]);
    stars(c,W,H,s.st,t,H*.6);
    const gy=s.gutY,gut=(u)=>[50+260*u,gy+24*Math.sin(u*TAU*2.2+t*0.5)];
    const up=sm(t,10,14);
    // 迷走神経
    const vag=[];for(let i=0;i<=24;i++){const u=i/24;vag.push([mix(172,66,u)+Math.sin(u*Math.PI)*-26,mix(s.by+42,gy-18,u)])}
    c.strokeStyle='rgba(255,220,120,.45)';c.lineWidth=2.2;c.beginPath();vag.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
    // 腸
    c.lineCap='round';c.lineJoin='round';
    const path=[];for(let i=0;i<=60;i++)path.push(gut(i/60));
    c.strokeStyle='rgba(255,150,170,.28)';c.lineWidth=34;c.beginPath();path.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
    c.strokeStyle='rgba(60,10,30,.8)';c.lineWidth=26;c.beginPath();path.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
    // 細菌
    c.globalCompositeOperation='lighter';
    const bn=Math.round(160*sm(t,0.3,5));
    s.bact.slice(0,bn).forEach(b=>{
      const u=(b.u+t*b.sp)%1,p=gut(u);
      const x=p[0]+Math.sin(t*2+b.p)*2,y=p[1]+b.o*9+Math.cos(t*2.3+b.p)*2;
      c.fillStyle='hsla('+b.h+',90%,62%,.9)';c.beginPath();c.ellipse(x,y,2.8,1.5,Math.sin(t+b.p),0,TAU);c.fill();
    });
    // 神経ネットワーク(腸壁の点)
    const en=sm(t,6,9);
    for(let i=0;i<30;i++){const p=gut(i/29);glow(c,p[0],p[1]-13*(i%2?-1:1),5,'255,230,130',0.5*en*(0.5+0.5*Math.sin(t*3+i)))}
    // 脳
    s.edges.forEach(e=>{const a=s.nodes[e[0]],b=s.nodes[e[1]];c.strokeStyle='rgba(150,190,255,.22)';c.lineWidth=.8;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()});
    s.nodes.forEach((n,i)=>{
      const fire=Math.max(0,Math.sin(t*2.6+n.p*3))**6;
      const extra=up*Math.max(0,Math.sin(t*1.4-(n.y-s.by)*0.05))**4;
      glow(c,n.x,n.y,8+8*(fire+extra),'140,190,255',0.35+0.55*Math.min(1,fire+extra));
    });
    // 信号(上り)
    const nUp=Math.round(2+7*up);
    for(let i=0;i<nUp;i++){const u=1-((t*0.22+i/nUp)%1),p=polyAt(vag,u);glow(c,p[0],p[1],8,'255,225,120',0.9)}
    // 下り信号
    for(let i=0;i<2;i++){const u=((t*0.2+i/2)%1),p=polyAt(vag,u);glow(c,p[0],p[1],6,'160,200,255',0.6)}
    // セロトニン風の粒
    const se=sm(t,15,17);
    for(let i=0;i<14;i++){const u=i/13,p=gut(u),ph=((t*0.3+i*.37)%1);glow(c,p[0]+Math.sin(i*5)*8,p[1]-ph*34-12,5,'210,140,255',0.8*se*(1-ph))}
    c.globalCompositeOperation='source-over';
    txt(c,'脳',286,s.by-30,12,'rgba(190,215,255,.85)','center');
    txt(c,'迷走神経',54,mix(s.by,gy,.45),10,'rgba(255,225,140,.85)','left');
    txt(c,'腸',330,gy-34,12,'rgba(255,190,200,.85)','center');
    const n=Math.round(38e12*sm(t,0.5,5)).toLocaleString('en-US');
    txt(c,n,180,H*0.585,19,'rgba(200,255,225,'+(0.95*(1-sm(t,12,14)))+')','center',900);
    txt(c,'個の腸内細菌',180,H*0.585+20,10,'rgba(200,255,225,'+(0.7*(1-sm(t,12,14)))+')','center');
    if(t>16)txt(c,'腸でつくられる化学物質(セロトニンなど)',180,H*0.585,11,'rgba(225,175,255,'+sm(t,16,18)+')','center');
  }
});

// 6 ─────────── 色覚 ───────────
S.push({
  id:'color',pin:{t:10,text:'見つけた！'},hook:['赤が見えるのは、','果物のおかげ？'],tag:'目の進化',dur:24,
  title:'赤が見えるのは、果物を探すためだった？',
  beats:[
    {t:0,text:'熟した実は<b>どれ？</b>'},
    {t:5,text:'2色型だと<b>葉に溶ける</b>'},
    {t:10,text:'3色型なら<b>一瞬で見つかる</b>'},
    {t:16,text:'食べ物探しが<b>目を変えた？</b>'}
  ],
  more:'多くの哺乳類は2色型(青と緑寄りの2種類の錐体)ですが、旧世界ザルと類人猿(ヒトを含む)は、赤と緑を区別する3色型色覚を持ちます。「熟した果実や若葉を緑の葉の中で見つけやすい」ことが進化の理由だという仮説があり、実際の果実・葉の反射スペクトルの解析がその裏づけとされています。',
  caveat:'これは有力な仮説のひとつで、「社会的なシグナル(顔色など)を読むため」という説や、昼行性・夜行性の履歴など別の要因も議論されています。画面の色は模式的な再現です。',
  source:{short:'Regan et al. 2001, Phil. Trans. R. Soc. B',cite:'Regan, B.C. et al. (2001). Fruits, foliage and the evolution of primate colour vision. Philosophical Transactions of the Royal Society B, 356, 229–283.',query:'Fruits, foliage and the evolution of primate colour vision'},
  init(W,H){const r=rng(52);const cx=180,cy=H*0.34,R=150;
    const pts=(n,pad)=>Array.from({length:n},()=>{const a=r()*TAU,d=Math.sqrt(r())*(R-pad);return{x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d,a:r()*TAU,s:.8+r()*.6,v:r()}});
    const leaves=pts(190,8),fruits=pts(13,18),over=pts(60,8);
    return{cx,cy,R,leaves,fruits,over,st:mkStars(40,W,H*.15,15)}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#0a1a14'],[1,'#050a08']]);
    const m=sm(t,10,12.5);
    const leafDi=[118,120,66],leafTri=[40,120,48],fruitDi=[132,120,62],fruitTri=[240,70,40];
    c.save();c.beginPath();c.arc(s.cx,s.cy,s.R,0,TAU);c.clip();
    c.fillStyle=lerpColor([60,58,36],[18,52,28],m);c.fillRect(s.cx-s.R,s.cy-s.R,s.R*2,s.R*2);
    const drawLeaf=l=>{
      c.save();c.translate(l.x,l.y);c.rotate(l.a);
      const vv=(l.v-.5)*18;
      c.fillStyle=lerpColor(leafDi.map(x=>x+vv),leafTri.map((x,i)=>x+(i===1?vv:vv*0.4)),m);
      c.beginPath();c.ellipse(0,0,11*l.s,5*l.s,0,0,TAU);c.fill();
      c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=.6;c.beginPath();c.moveTo(-9*l.s,0);c.lineTo(9*l.s,0);c.stroke();c.restore();
    };
    s.leaves.forEach(drawLeaf);
    s.fruits.forEach(f=>{
      c.fillStyle=lerpColor(fruitDi.map(x=>x+(f.v-.5)*10),fruitTri,m);
      c.beginPath();c.arc(f.x,f.y,7.5,0,TAU);c.fill();
      c.fillStyle='rgba(255,255,255,'+(0.16+0.2*m)+')';c.beginPath();c.arc(f.x-2.2,f.y-2.5,2.3,0,TAU);c.fill();
    });
    s.over.forEach(drawLeaf);
    c.restore();
    // 光るリング
    c.globalCompositeOperation='lighter';
    s.fruits.forEach((f,i)=>{if(m>.5){const a=(m-.5)*2*(0.5+0.5*Math.sin(t*3+i));glow(c,f.x,f.y,17,'255,150,80',0.55*a)}});
    c.globalCompositeOperation='source-over';
    c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1.5;c.beginPath();c.arc(s.cx,s.cy,s.R+2,0,TAU);c.stroke();
    // ラベル
    const ly=s.cy+s.R+24;
    c.globalAlpha=1-m;txt(c,'2色型の見え方(多くの哺乳類)',180,ly,12,'#e6e0a8','center');
    c.globalAlpha=m;txt(c,'3色型の見え方(ヒト・旧世界ザル)',180,ly,12,'#ffb89a','center');c.globalAlpha=1;
    if(t>0.5&&t<9)txt(c,'どれが熟した実?',180,s.cy-s.R-18,13,'rgba(255,255,255,'+(0.6+0.3*Math.sin(t*4))+')','center');
  }
});

// 7 ─────────── 笑いの起源 ───────────
S.push({
  id:'laugh',pin:{t:15,text:'ここが違う！'},hook:['笑いの正体は、','サルのくすぐり遊び'],tag:'人間も動物',dur:24,
  title:'笑いは、サルの遊びから始まった？',
  beats:[
    {t:0,text:'笑うのは<b>人だけ？</b>'},
    {t:5,text:'類人猿も<b>くすぐれば笑う</b>'},
    {t:10,text:'吸っても吐いても<b>ハッハッ</b>'},
    {t:15,text:'ヒトは<b>吐く息だけ</b>'},
    {t:19,text:'起源は<b>1000万年以上前？</b>'}
  ],
  more:'ヒトと大型類人猿(チンパンジー・ボノボ・ゴリラ・オランウータン)が、くすぐり遊びで出す笑い声を音響分析した研究では、笑い声の特徴が系統関係に沿って似ていることが示されました。ヒト以外では吸気と呼気が交互に出る笑いが多く、ヒトは呼気主体で、遊びに伴う発声が共通祖先まで遡るとされます。',
  caveat:'「1000万年以上前」は、系統樹と音の類似度から推定された共通祖先の話で、その時点で現在と同じ「笑い」があったという意味ではありません。画面の波形は特徴を単純化した模式図です。',
  source:{short:'Davila Ross et al. 2009, Curr. Biol.',cite:'Davila Ross, M., Owren, M.J. & Zimmermann, E. (2009). Reconstructing the evolution of laughter in great apes and humans. Current Biology, 19, 1106–1111.',query:'Reconstructing the evolution of laughter in great apes and humans'},
  init(W,H){return{st:mkStars(50,W,H*.4,18)}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#130a22'],[1,'#07040e']]);
    stars(c,W,H,s.st,t,H*.4);
    const y0=H*0.2;
    const pulse=Math.max(0,Math.sin((t*TAU)/0.9));
    const laughing=sm(t,4,5.5);
    const face=(x,y,body,ear,lau,flip,hum)=>{
      c.save();c.translate(x,y);
      c.shadowColor=body;c.shadowBlur=14;
      c.fillStyle=body;c.beginPath();c.arc(0,0,27,0,TAU);c.fill();
      c.beginPath();c.arc(-24,-6,8,0,TAU);c.arc(24,-6,8,0,TAU);c.fill();
      c.shadowBlur=0;
      c.fillStyle=ear;c.beginPath();c.arc(-24,-6,4.5,0,TAU);c.arc(24,-6,4.5,0,TAU);c.fill();
      c.beginPath();c.ellipse(0,8,18,14,0,0,TAU);c.fill();
      c.strokeStyle='#2a1608';c.lineWidth=2.4;c.lineCap='round';
      for(const ex of[-9,9]){c.beginPath();c.arc(ex,-4,4.2,Math.PI*1.1,Math.PI*1.9);c.stroke()}
      c.fillStyle='#3a0f10';c.beginPath();c.ellipse(0,11,7+3*lau,2+7*lau,0,0,TAU);c.fill();
      if(hum){c.fillStyle='#4a2a1a';c.beginPath();c.arc(0,-24,13,Math.PI,TAU);c.fill()}
      c.restore();
    };
    const bounceA=-Math.abs(Math.sin(t*3.5))*10*laughing,bounceB=-Math.abs(Math.sin(t*3.5+1.2))*10*laughing;
    const px=mix(0,14,Math.sin(t*1.5));
    face(112+px,y0+50+bounceA,'#b9763a','#e6b17c',pulse*laughing,1,false);
    face(248-px,y0+50+bounceB,'#e8b48a','#f7d1b2',pulse*laughing,-1,true);
    txt(c,'類人猿',112+px,y0+95,10,'rgba(255,220,180,.8)','center');txt(c,'ヒト',248-px,y0+95,10,'rgba(255,220,180,.8)','center');
    // 吹き出し
    if(laughing>.5){
      const k=Math.floor(t/0.9);const a=pulse>0.1?1:0.2;
      txt(c,'ハッ',k%2?112+px:248-px,y0-4-pulse*6,15,'rgba(255,240,170,'+a+')','center',900);
    }
    // 波形パネル
    const my=H*0.45,amp=26,x0=20,wpx=320;
    c.fillStyle='rgba(255,255,255,.05)';c.beginPath();c.roundRect(x0-8,my-42,wpx+16,84,12);c.fill();
    const morph=sm(t,12,15);
    const burst=(tt)=>{ // 0.55秒ごとの発声
      if(tt<0)return 0;
      const k=Math.floor(tt/0.55),dt=tt-k*0.55;if(dt>0.42)return 0;
      const env=Math.sin(dt/0.42*Math.PI)**1.5;
      const inhale=(k%2===1);
      const f=inhale?mix(-0.55,1,morph):1;
      return env*f*(0.8+0.2*Math.sin(dt*110));
    };
    const show=sm(t,5,7);
    c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1;c.beginPath();c.moveTo(x0,my);c.lineTo(x0+wpx,my);c.stroke();
    c.globalCompositeOperation='lighter';
    c.beginPath();
    for(let i=0;i<=wpx;i+=1){
      const tt=t-(1-i/wpx)*3.2;
      const v=burst(tt+0.0)*show;
      const y=my-v*amp;i?c.lineTo(x0+i,y):c.moveTo(x0+i,y);
    }
    c.strokeStyle=morph<.5?'rgba(255,190,110,.95)':'rgba(140,230,255,.95)';c.lineWidth=2;c.shadowColor=c.strokeStyle;c.shadowBlur=8;c.stroke();c.shadowBlur=0;
    c.globalCompositeOperation='source-over';
    c.globalAlpha=show;
    txt(c,'↑吐く',x0+wpx+4,my-16,9,'rgba(255,255,255,.55)','right');txt(c,'↓吸う',x0+wpx+4,my+16,9,'rgba(255,255,255,.55)','right');
    c.globalAlpha=(1-morph)*show;txt(c,'類人猿:吸う⇄吐くを交互に',x0,my-30,10,'#ffc88a','left');
    c.globalAlpha=morph*show;txt(c,'ヒト:吐く息だけで「ハッ・ハッ」',x0,my-30,10,'#9fe6ff','left');c.globalAlpha=1;
    // 系統のつながり
    const a=sm(t,18,21);
    if(a>0){
      c.globalAlpha=a;c.strokeStyle='rgba(255,230,160,.8)';c.lineWidth=1.5;c.setLineDash([4,4]);
      c.beginPath();c.moveTo(112,my+58);c.lineTo(180,my+98);c.lineTo(248,my+58);c.stroke();c.setLineDash([]);
      glow(c,180,my+98,24,'255,230,160',.5);
      txt(c,'共通祖先',180,my+118,11,'#ffe9a8','center');c.globalAlpha=1;
    }
  }
});

// 8 ─────────── マメ科と根粒菌 ───────────
S.push({
  id:'legume',pin:{t:11,text:'空気が肥料に！'},hook:['空気から肉の材料を','つくる豆の裏ワザ'],tag:'マメ科 × 微生物',dur:26,
  title:'空気からタンパク質をつくる、小さな工場',
  beats:[
    {t:0,text:'空気の<b>78%</b>は窒素'},
    {t:6,text:'でも植物は<b>使えない</b>'},
    {t:11,text:'<b>根粒菌</b>が肩代わり'},
    {t:16,text:'お礼は<b>糖</b>'},
    {t:21,text:'<b>豆</b>は動物の栄養源に'}
  ],
  more:'窒素ガス(N₂)は三重結合が強く、ほとんどの生物は直接利用できません。根粒菌(リゾビウムなど)はニトロゲナーゼという酵素でN₂をアンモニアに変え(窒素固定)、植物は光合成でつくった糖を提供します。豆類の豊富なタンパク質は、ヒトを含む多くの動物の食料になっています。',
  caveat:'植物と菌の関係は「完全な友好」ではなく、窒素をあまり固定しない菌には植物側が酸素や糖の供給を減らして制裁する(Kiersら2003)など、取引のような駆け引きが見られます。',
  source:{short:'Kiers et al. 2003, Nature',cite:'Kiers, E.T. et al. (2003). Host sanctions and the legume–rhizobium mutualism. Nature, 425, 78–81.',query:'Host sanctions and the legume-rhizobium mutualism'},
  init(W,H){const r=rng(61);const gy=H*0.31;
    return{gy,N:[236,H*0.47],st:mkStars(40,W,gy,16),
      soil:Array.from({length:120},()=>({x:r()*W,y:gy+4+r()*(H*0.62-gy),s:1+r()*2,a:r()*.1})),
      p2:Array.from({length:18},(_,k)=>({x:30+r()*300,y:gy+30+r()*H*0.27,k,tw:r()*6})),
      cap:Array.from({length:14},()=>({a:r()*TAU,d:r()*17,s:.4+r()*.8,p:r()*6}))}},
  draw(c,t,W,H,s){
    const gy=s.gy,N=s.N;
    vgrad(c,0,0,W,H,[[0,'#07162a'],[0.3,'#13324a'],[0.31,'#2b1a10'],[1,'#120a06']]);
    stars(c,W,H,s.st,t,gy);
    s.soil.forEach(p=>{c.fillStyle='rgba(255,210,160,'+p.a+')';c.fillRect(p.x,p.y,p.s,p.s)});
    c.fillStyle='rgba(60,200,100,.22)';c.fillRect(0,gy-2,W,3);
    // 空気中のN₂ラベル
    txt(c,'空気: N₂ 78%',20,gy-90,11,'rgba(180,215,255,'+(0.9-0.7*sm(t,6,8))+')','left');
    const root=[[N[0],N[1]],[N[0]-24,N[1]-14],[N[0]-56,N[1]-38],[180,gy+8],[180,gy-70]];
    // 根
    c.lineCap='round';c.strokeStyle='#d9b88a';c.lineWidth=3.2;
    c.beginPath();c.moveTo(180,gy);c.lineTo(180,gy+40);c.moveTo(180,gy+40);c.lineTo(180,H*0.56);c.stroke();
    c.beginPath();root.slice(0,4).forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
    c.lineWidth=1.4;[[-34,.52],[28,.46],[-20,.4]].forEach(b=>{c.beginPath();c.moveTo(180,H*b[1]-8);c.quadraticCurveTo(180+b[0]*.6,H*b[1]+8,180+b[0],H*b[1]+16);c.stroke()});
    // 根粒
    const act=sm(t,5,9);
    c.globalCompositeOperation='lighter';glow(c,N[0],N[1],42,'255,120,170',0.2+0.3*act*(0.7+0.3*Math.sin(t*3)));c.globalCompositeOperation='source-over';
    c.fillStyle='#e6a2b4';c.beginPath();c.arc(N[0],N[1],25*(0.4+0.6*sm(t,3,7)),0,TAU);c.fill();
    c.fillStyle='#f6c6d2';c.beginPath();c.arc(N[0]-6,N[1]-7,9,0,TAU);c.fill();
    if(t>5){const a=sm(t,5,7);c.globalAlpha=a;
      s.cap.forEach(b=>{const x=N[0]+Math.cos(b.a+t*.3*b.s)*b.d,y=N[1]+Math.sin(b.a*1.3+t*.4*b.s)*b.d*.8;c.fillStyle='#5a2a40';c.beginPath();c.ellipse(x,y,3,1.7,b.a+t,0,TAU);c.fill()});c.globalAlpha=1}
    txt(c,'根粒菌',N[0]+4,N[1]+40,10,'rgba(255,200,215,'+sm(t,6,8)+')','center');
    // N₂ → NH₃
    c.globalCompositeOperation='lighter';
    for(let k=0;k<16;k++){
      const tk=4+k*0.65,p=(t-tk)/3,P=s.p2[k];
      if(p>0&&p<1){
        const e=p*p*(3-2*p),x=mix(P.x,N[0],e)+Math.sin(p*8+k)*8*(1-e),y=mix(P.y,N[1],e)+Math.cos(p*6+k)*8*(1-e);
        glow(c,x,y,8,'150,190,255',0.8*Math.min(1,p*4));
        c.fillStyle='#cfe0ff';c.beginPath();c.arc(x-2.2,y,2,0,TAU);c.arc(x+2.2,y,2,0,TAU);c.fill();
      }
      const q=(t-tk-3)/4.5;
      if(q>0&&q<1){
        const pt=polyAt(root,q);
        glow(c,pt[0],pt[1],9,'130,255,170',0.85*Math.sin(q*Math.PI));
        c.fillStyle='#d4ffe0';c.beginPath();c.arc(pt[0],pt[1],2.4,0,TAU);c.arc(pt[0]+3,pt[1]+2,1.4,0,TAU);c.arc(pt[0]-3,pt[1]+2,1.4,0,TAU);c.arc(pt[0],pt[1]-3,1.4,0,TAU);c.fill();
      }
    }
    // 糖(上から下へ)
    for(let k=0;k<14;k++){
      const q=(t-(10+k*.8))/4.5;if(q<=0||q>=1)continue;
      const pt=polyAt(root,1-q);glow(c,pt[0]+4,pt[1],8,'255,215,100',0.85*Math.sin(q*Math.PI));
      c.fillStyle='#fff2b8';c.fillRect(pt[0]+2,pt[1]-2,4,4);
    }
    c.globalCompositeOperation='source-over';
    if(t>12)txt(c,'NH₃',N[0]-44,N[1]-56,10,'rgba(160,255,190,'+sm(t,12,14)+')','center');
    if(t>16)txt(c,'糖',150,gy+42,11,'rgba(255,225,130,'+sm(t,16,18)+')','center');
    // 植物
    const gr=sm(t,6,22);
    c.strokeStyle='#4fbf6a';c.lineWidth=4;c.beginPath();c.moveTo(180,gy);c.lineTo(180,gy-74);c.stroke();
    [[-1,-24],[1,-36],[-1,-52],[1,-62]].forEach((l,i)=>{
      const sc=0.55+0.55*gr;
      c.save();c.translate(180,gy+l[1]);c.rotate(l[0]*(-0.55)+Math.sin(t*1.2+i)*0.04);c.scale(l[0],1);
      c.globalCompositeOperation='lighter';glow(c,18*sc,0,26*sc,'120,255,160',0.18+0.15*gr);c.globalCompositeOperation='source-over';
      c.fillStyle='hsl(130,55%,'+(30+10*gr)+'%)';c.beginPath();c.ellipse(16*sc,0,18*sc,8*sc,0,0,TAU);c.fill();c.restore();
    });
    // 豆のさや
    const pod=sm(t,19,24);
    if(pod>0){
      [[205,gy-22],[158,gy-40],[210,gy-58]].forEach((p,i)=>{
        c.save();c.translate(p[0],p[1]);c.rotate(i%2?-.4:.4);c.scale(pod,pod);
        c.globalCompositeOperation='lighter';glow(c,0,12,26,'170,255,150',.25);c.globalCompositeOperation='source-over';
        c.fillStyle='#6ccf62';c.beginPath();c.roundRect(-5,0,10,34,5);c.fill();
        c.fillStyle='#c7f3a0';for(let k=0;k<4;k++){c.beginPath();c.arc(0,6+k*7.5,3.2,0,TAU);c.fill()}
        c.restore();
      });
    }
  }
});

// 9 ─────────── 大陸移動と動物 ───────────
S.push({
  id:'gondwana',pin:{t:12,text:'離ればなれ！'},hook:['大陸が割れた日、','動物の運命が分かれた'],tag:'地球のうごき × 進化',dur:28,
  title:'大陸が割れて、動物たちの運命も分かれた',
  beats:[
    {t:0,text:'南の大陸は<b>ひとつだった</b>'},
    {t:5,text:'1億8000万年前、<b>割れはじめる</b>'},
    {t:12,text:'生きものも<b>切り離された</b>'},
    {t:19,text:'豪州で<b>有袋類</b>が独自進化'},
    {t:24,text:'地球が<b>系統図</b>を描いた'}
  ],
  more:'ゴンドワナ超大陸(南米・アフリカ・インド・南極・オーストラリアなど)は、約1億8000万年前から分裂が進みました。有袋類は南米・南極・オーストラリアがまだつながっていた時代に広がり、その後オーストラリアが孤立して独自に多様化したと考えられています。遺伝子の挿入配列(レトロポゾン)の分析もこの説を支持します。',
  caveat:'図は理解のための「模式図」で、大陸の形・位置・分裂のタイミングは正確ではありません(分裂は地域ごとに数千万年単位でずれています)。有袋類の起源地や拡散経路には、まだ複数の説があります。',
  source:{short:'Nilsson et al. 2010, PLoS Biol.',cite:'Nilsson, M.A. et al. (2010). Tracking marsupial evolution using archaic genomic retroposon insertions. PLoS Biology, 8, e1000436.',query:'Tracking marsupial evolution using archaic genomic retroposon insertions'},
  init(W,H){const r=rng(71);
    const mk=(n,rad)=>{const ph=Array.from({length:5},()=>r()*TAU),am=Array.from({length:5},()=>.05+r()*.12);
      return Array.from({length:n},(_,i)=>{const a=i/n*TAU;let k=1;for(let h=0;h<5;h++)k+=am[h]*Math.sin(a*(h+2)+ph[h]);return[Math.cos(a)*rad*k,Math.sin(a)*rad*k*.9]})};
    const cont=[
      {n:'南米',j:[-62,-26],f:[-110,-40],r:36,c:'110,230,150'},
      {n:'アフリカ',j:[0,-52],f:[-24,-96],r:44,c:'255,190,100'},
      {n:'南極',j:[-12,24],f:[-4,98],r:46,c:'190,230,255'},
      {n:'インド',j:[50,-6],f:[104,-58],r:19,c:'255,150,150'},
      {n:'マダガスカル',j:[38,-32],f:[62,-46],r:8,c:'230,160,255'},
      {n:'豪州',j:[66,42],f:[110,70],r:30,c:'255,230,110'}
    ].map((c,i)=>({...c,poly:mk(26,c.r)}));
    return{cont,st:mkStars(70,W,H,19),hop:Array.from({length:7},()=>({x:(r()-.5)*40,y:(r()-.5)*30,p:r()*6}))}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#04070f'],[1,'#080d1b']]);
    stars(c,W,H,s.st,t,H);
    const cx=180,cy=H*0.37,K=1.0;
    // 緯度経度の格子
    c.strokeStyle='rgba(120,160,255,.07)';c.lineWidth=1;
    for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(cx+i*40,cy-170);c.lineTo(cx+i*40,cy+170);c.stroke();c.beginPath();c.moveTo(cx-170,cy+i*38);c.lineTo(cx+170,cy+i*38);c.stroke()}
    const p=sm(t,5,19);
    s.cont.forEach(k=>{
      const j=k.j,f=k.f;
      const wob=(1-p)*Math.sin(t*1.5+k.r)*1.2;
      const x=cx+mix(j[0],f[0],p)*K+wob,y=cy+mix(j[1],f[1],p)*K;
      const aus=k.n==='豪州',hl=aus?sm(t,18,21):0;
      c.save();c.translate(x,y);
      c.globalCompositeOperation='lighter';glow(c,0,0,k.r*K*2.3,k.c,0.14+0.28*hl*(0.7+0.3*Math.sin(t*3)));c.globalCompositeOperation='source-over';
      c.beginPath();k.poly.forEach((q,i)=>i?c.lineTo(q[0]*K,q[1]*K):c.moveTo(q[0]*K,q[1]*K));c.closePath();
      c.fillStyle='rgba('+k.c+','+(0.32+0.25*hl)+')';c.fill();
      c.strokeStyle='rgba('+k.c+',.95)';c.lineWidth=1.4;c.shadowColor='rgb('+k.c+')';c.shadowBlur=6;c.stroke();c.shadowBlur=0;
      if(k.r>10)txt(c,k.n,0,k.r*K+10,9,'rgba(255,255,255,.75)','center');
      if(aus&&hl>0.1){
        c.globalAlpha=hl;
        s.hop.forEach(h=>{const hy=-Math.abs(Math.sin(t*3+h.p))*7;c.fillStyle='#fff3b0';c.beginPath();c.arc(h.x*.6,h.y*.6+hy,2,0,TAU);c.arc(h.x*.6+3,h.y*.6+hy-3,1.2,0,TAU);c.fill()});
        txt(c,'有袋類',0,-k.r*K-12,11,'#fff0a8','center');c.globalAlpha=1;
      }
      c.restore();
    });
    // 年代
    const ma=Math.round(180*(1-p));
    txt(c,ma>0?'約 '+ma+' 百万年前':'現在',cx,cy-186+4,13,'rgba(180,210,255,.85)','center');
    txt(c,'※模式図',340,H*0.6,9,'rgba(160,190,230,.55)','right');
  }
});

// 10 ─────────── 大酸化イベント ───────────
S.push({
  id:'goe',pin:{t:9,text:'錆びた！'},hook:['地球最初の公害は、','「酸素」だった'],tag:'地球史 × 生命',dur:28,
  title:'最初の公害は、酸素だった',
  beats:[
    {t:0,text:'24億年前、<b>酸素ほぼゼロ</b>'},
    {t:4,text:'シアノバクテリアが<b>酸素を放出</b>'},
    {t:9,text:'海の鉄が<b>錆びて沈む</b>'},
    {t:15,text:'<b>空の色</b>まで変わる'},
    {t:21,text:'酸素は毒。でも<b>新時代の始まり</b>'}
  ],
  more:'大酸化イベント(約24〜20億年前)では、シアノバクテリアの光合成による酸素が、まず海中の溶存鉄を酸化して縞状鉄鉱層として沈殿させ、鉄を使い切ったあと大気へ蓄積しました。酸素は当時の嫌気性生物にとって有害でしたが、酸素呼吸は大きなエネルギーを生み、のちの多細胞生物・動物の進化の前提になりました。',
  caveat:'酸素が増えた時期や速度、空の色の変化などの詳細には幅があり、研究が進行中です。縞状鉄鉱層の形成は大酸化イベントより前から続いています。図は模式的で、時間も大きく圧縮しています。',
  source:{short:'Lyons et al. 2014, Nature',cite:'Lyons, T.W., Reinhard, C.T. & Planavsky, N.J. (2014). The rise of oxygen in Earth\'s early ocean and atmosphere. Nature, 506, 307–315.',query:'The rise of oxygen in Earth\'s early ocean and atmosphere'},
  init(W,H){const r=rng(81);
    return{fe:Array.from({length:110},()=>({x:r()*W,y:H*0.2+r()*H*0.3,tc:4+r()*11,v:.6+r()*.8,p:r()*6})),
      mats:Array.from({length:9},(_,i)=>({x:8+i*11+r()*3,h:3+r()*4})),
      ox:Array.from({length:30},()=>({x:20+r()*100,sp:.1+r()*.12,p:r()*6,o:r()})),st:mkStars(60,W,H*.2,17)}},
  draw(c,t,W,H,s){
    const surf=H*0.22,floor=H*0.64;
    const sk=sm(t,12,20);
    // 空
    vgrad(c,0,0,W,surf+4,[[0,lerpColor([48,24,24],[16,48,100],sk)],[1,lerpColor([130,78,52],[96,170,235],sk)]]);
    c.globalAlpha=1-sk;stars(c,W,H,s.st,t,surf);c.globalAlpha=1;
    // 海
    vgrad(c,0,surf,W,floor-surf,[[0,'#0d5d6e'],[1,'#06283a']]);
    c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1;c.beginPath();
    for(let x=0;x<=W;x+=6)c.lineTo(x,surf+1.5*Math.sin(x*.08+t*2));c.stroke();
    // 縞状鉄鉱層
    const layers=Math.floor(sm(t,6,18)*14);
    for(let i=0;i<layers;i++){
      const y=floor-(i+1)*3.6;c.fillStyle=i%2?'rgb(112,40,28)':'rgb(52,48,56)';c.fillRect(0,y,W,3.6);
    }
    vgrad(c,0,floor,W,H-floor,[[0,'#2c2733'],[1,'#0a090d']]);
    // 鉄イオン
    const topY=floor-layers*3.6;
    c.globalCompositeOperation='lighter';
    s.fe.forEach(f=>{
      const done=t>f.tc;
      let x=f.x+Math.sin(t*.6+f.p)*8,y=f.y+Math.cos(t*.5+f.p)*6;
      if(done){const q=clamp((t-f.tc)*.12*f.v);y=mix(y,topY-2,q*q);}
      const col=done?'255,100,60':'110,255,215';
      const a=done?0.85:0.55;
      glow(c,x,y,5.5,col,a);
    });
    c.globalCompositeOperation='source-over';
    // シアノバクテリアのマット
    const mat=sm(t,2,5);
    s.mats.forEach((m,i)=>{
      c.fillStyle='hsl(150,60%,'+(28+8*Math.sin(t*2+i))+'%)';c.beginPath();c.ellipse(m.x,surf+6,6,m.h*mat,0,0,TAU);c.fill();
    });
    c.globalCompositeOperation='lighter';
    s.mats.forEach((m,i)=>glow(c,m.x,surf+6,12,'120,255,160',.25*mat));
    // 酸素の泡
    const bub=sm(t,4,6);
    s.ox.forEach((b,i)=>{
      const k=((t*b.sp+b.o)%1);
      const y=surf+14-k*(surf*1.0+ (k>.1?0:0));
      // 水中→空気中
      const inWater=k<0.18;
      if(inWater){const yy=surf+14-k/.18*14;glow(c,b.x+Math.sin(t*3+b.p)*3,yy,4,'200,240,255',.7*bub)}
      else{
        const q=(k-.18)/.82;const yy=surf-q*surf*.9;
        glow(c,b.x+q*(40+b.o*160)+Math.sin(t*2+b.p)*4,yy,5,'200,240,255',.75*bub*(1-q*.4));
      }
    });
    c.globalCompositeOperation='source-over';
    txt(c,'O₂',16,surf-18,13,'rgba(210,240,255,'+bub+')','left',900);
    // 酸素メーター
    const lv=sm(t,10,20)*0.95+0.03;
    const mx=336,mh=surf-30;
    c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.roundRect(mx-5,18,10,mh+8,5);c.fill();
    c.fillStyle='rgb(120,220,255)';c.beginPath();c.roundRect(mx-5,18+(mh+8)*(1-lv),10,(mh+8)*lv,5);c.fill();
    txt(c,'大気の酸素',mx,surf-0,8.5,'rgba(220,240,255,.85)','center');
    // ラベル
    if(layers>3)txt(c,'縞状鉄鉱層',W-14,floor-layers*3.6/2-4,10,'rgba(255,200,170,'+sm(t,10,12)+')','right');
    if(t<8)txt(c,'溶けた鉄(Fe²⁺)',180,floor-34,10,'rgba(150,255,225,'+(0.8-0.8*sm(t,6,9))+')','center');
  }
});


// 0 ─────────── 浮気ネズミ ───────────
function vole(c,x,y,a,col,sc){
  c.save();c.translate(x,y);c.rotate(a);c.scale(sc,sc);
  c.shadowColor=col;c.shadowBlur=12;c.fillStyle=col;
  c.beginPath();c.ellipse(0,0,11,7,0,0,TAU);c.fill();
  c.beginPath();c.arc(10,0,5.5,0,TAU);c.fill();
  c.beginPath();c.arc(8,-5,2.8,0,TAU);c.arc(8,5,2.8,0,TAU);c.fill();
  c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();c.moveTo(-11,0);c.quadraticCurveTo(-18,3,-21,-2);c.stroke();
  c.shadowBlur=0;c.fillStyle='#1a1020';c.beginPath();c.arc(12,-1.8,1,0,TAU);c.fill();
  c.restore();
}
S.push({
  id:'vole',pin:{t:10.6,text:'遺伝子 +1！'},hook:['浮気ネズミが、','遺伝子1つで一途に'],tag:'愛の科学',dur:22,
  title:'浮気ネズミが、遺伝子1つで一途になった',
  beats:[
    {t:0,text:'ふつうのオスは<b>気ままに渡り歩く</b>'},
    {t:6,text:'脳の<b>バソプレシン受容体</b>に注目'},
    {t:10,text:'その遺伝子を<b>1つ足すと…</b>'},
    {t:13,text:'<b>1匹のメスに</b>ずっと寄り添う'},
    {t:18,text:'ヒトも？ <b>それはまだ不明</b>'}
  ],
  more:'ハタネズミの仲間には、つがいで暮らす種(プレーリーハタネズミ)と、特定のパートナーを持たない種(メドウハタネズミ)がいます。違いの一つは、脳の報酬系でのバソプレシン受容体(V1aR)の量。パートナーを持たない種のオスの脳でこの遺伝子を発現させると、特定のメスを好むようになりました。',
  caveat:'ネズミでの結果です。ヒトの恋愛や浮気が1つの遺伝子で決まるという意味ではありません。ヒトでは関連遺伝子と結びつきの強さの相関を調べた研究がある程度で、因果は分かっていません。',
  source:{short:'Lim et al. 2004, Nature',cite:'Lim, M.M. et al. (2004). Enhanced partner preference in a promiscuous species by manipulating the expression of a single gene. Nature, 429, 754–757.',query:'Enhanced partner preference in a promiscuous species by manipulating the expression of a single gene'},
  init(W,H){const r=rng(91);return{st:mkStars(50,W,H*.6,21),rec:Array.from({length:26},()=>({a:r()*TAU,d:Math.sqrt(r())*24,p:r()*6}))}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#150a1f'],[1,'#07040c']]);
    stars(c,W,H,s.st,t,H*.6);
    const y1=H*0.25,y2=H*0.47,cx=180,cy=(y1+y2)/2;
    const F=[[85,y1],[275,y1],[85,y2],[275,y2]];
    const B=sm(t,10.5,13.5);
    // メス
    const fp=F.map((f,i)=>i===0?[mix(f[0],cx+36,B),mix(f[1],cy,B)]:[mix(f[0],f[0]+(f[0]<cx?-30:30),B),f[1]]);
    // オスの位置
    let mx,my,ang;
    if(t<10.5){
      const k=t/2.6,i=Math.floor(k)%4,j=(i+1)%4,e=sm(k%1,0.35,1);
      mx=mix(F[i][0],F[j][0],e)+(i%2?-30:30)*(1-Math.abs(2*e-1)*0);my=mix(F[i][1],F[j][1],e);
      mx=mix(F[i][0]+(F[i][0]<cx?28:-28),F[j][0]+(F[j][0]<cx?28:-28),e);
      ang=Math.atan2(F[j][1]-F[i][1],F[j][0]-F[i][0]+(e<1?0:0));
      if(e<=0.01||e>=0.99)ang=Math.PI*(F[j][0]<cx?1:0);
    }else{const o=(t-10.5)*1.6;const rr=mix(40,34,B);mx=fp[0][0]+Math.cos(o+Math.PI)*rr*B+(1-B)*(F[0][0]+28-fp[0][0]);my=fp[0][1]+Math.sin(o+Math.PI)*rr*B+(1-B)*(F[0][1]-fp[0][1]);ang=o+Math.PI/2*1;}
    // 絆の線
    c.globalCompositeOperation='lighter';
    if(B>0){
      c.strokeStyle='rgba(255,120,190,'+0.55*B+')';c.lineWidth=2+1.5*Math.sin(t*4);
      c.beginPath();c.moveTo(fp[0][0],fp[0][1]);c.lineTo(mx,my);c.stroke();
      for(let i=0;i<6;i++){const u=(t*.4+i/6)%1;glow(c,mix(fp[0][0],mx,u),mix(fp[0][1],my,u),9,'255,140,200',0.8*B*Math.sin(u*Math.PI))}
      glow(c,(fp[0][0]+mx)/2,(fp[0][1]+my)/2,36,'255,100,170',0.25*B);
    }else{
      F.forEach((f,i)=>{c.strokeStyle='rgba(255,255,255,.08)';c.setLineDash([3,5]);c.beginPath();c.moveTo(f[0],f[1]);c.lineTo(mx,my);c.stroke();c.setLineDash([])});
    }
    c.globalCompositeOperation='source-over';
    fp.forEach((f,i)=>{c.globalAlpha=i===0?1:1-0.75*B;vole(c,f[0],f[1],i%2?Math.PI:0,'#ff9ac9',1.25);c.globalAlpha=1});
    vole(c,mx,my,ang,'#7fb4ff',1.35);
    txt(c,'オス',mx,my-22,10,'rgba(160,200,255,.9)','center');
    // 遺伝子フラッシュ
    const fl=sm(t,9.8,10.6)*(1-sm(t,10.6,12.5));
    if(fl>0){
      c.globalCompositeOperation='lighter';glow(c,cx,cy,220*fl+40,'200,150,255',0.45*fl);c.globalCompositeOperation='source-over';
      c.strokeStyle='rgba(235,210,255,'+fl+')';c.lineWidth=2.5;
      for(let k=0;k<2;k++){c.beginPath();for(let i=0;i<=40;i++){const yy=cy-70+i*3.5,xx=cx+Math.sin(i*.35+t*4+k*Math.PI)*22;i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()}
      txt(c,'遺伝子 +1',cx,cy+84,16,'rgba(240,220,255,'+fl+')','center',900);
    }
    // 脳パネル(受容体)
    const bx=292,by=H*0.585;
    c.strokeStyle='rgba(210,170,255,.5)';c.lineWidth=1.2;c.beginPath();c.ellipse(bx,by,34,22,0,0,TAU);c.stroke();
    const n=Math.round(4+22*sm(t,10.5,14));
    c.globalCompositeOperation='lighter';
    s.rec.slice(0,n).forEach(r=>glow(c,bx+Math.cos(r.a)*r.d*1.3,by+Math.sin(r.a)*r.d*.8,5,'200,140,255',0.6+0.4*Math.sin(t*3+r.p)));
    c.globalCompositeOperation='source-over';
    txt(c,'脳の受容体',bx,by+34,9,'rgba(220,190,255,.85)','center');
    txt(c,t<10.5?'ふつうのオス':'遺伝子を足したオス',20,H*0.585,11,t<10.5?'rgba(190,200,255,.85)':'rgba(255,170,215,.95)','left');
  }
});

// 12 ─────────── アメリカ大交差 ───────────
S.push({
  id:'interchange',pin:{t:12.5,text:'ぶつかった！'},hook:['大陸がぶつかると、','動物が入れ替わる'],tag:'地球のうごき × 進化',dur:24,
  title:'陸がつながった日、南北アメリカの動物が入れ替わった',
  beats:[
    {t:0,text:'南米は、長いあいだ<b>孤島</b>だった'},
    {t:5,text:'独自の動物が<b>勝手に進化</b>していた'},
    {t:10,text:'そこへ北米と<b>陸がつながる</b>'},
    {t:14,text:'南北で<b>動物が大移動</b>'},
    {t:19,text:'<b>ぶつかった場所</b>で、生態系が作り直された'}
  ],
  more:'南アメリカは約6000万年前から長く他の大陸から離れ、アルマジロやナマケモノの仲間、巨大なグリプトドンなど独自の哺乳類が進化しました。中央アメリカで陸橋が完成して南北がつながると、北からネコ科・イヌ科・ウマ・シカなどが南下し、南からはオポッサム、アルマジロ、ヤマアラシなどが北上しました(アメリカ大陸間大交差)。',
  caveat:'陸橋の完成時期は約300万年前が定説でしたが、近年は1000万年以上前から部分的にあったとする研究もあり、議論が続いています。南米の固有動物の絶滅が、北からの動物のせいかどうかも単純には言えません。図は模式図です。',
  source:{short:'Marshall et al. 1982, Science / Montes et al. 2015',cite:'Marshall, L.G. et al. (1982). Mammalian evolution and the Great American Interchange. Science, 215, 1351–1357. / Montes, C. et al. (2015). Middle Miocene closure of the Central American Seaway. Science, 348, 226–229.',query:'Mammalian evolution and the Great American Interchange'},
  init(W,H){const r=rng(97);
    const ny=H*0.2,sy=H*0.44;
    const N=[[-85,-55],[85,-60],[62,-5],[24,38],[9,70],[-9,70],[-24,34],[-72,0]].map(p=>[180+p[0],ny+p[1]]);
    const So=[[-10,-62],[10,-62],[56,-40],[60,-8],[36,42],[14,86],[0,92],[-16,52],[-46,-6],[-42,-38]].map(p=>[180+p[0],sy+p[1]]);
    const inN=()=>[180+(r()-.5)*110,ny+(r()-.5)*70-8],inS=()=>[180+(r()-.5)*60,sy+(r()-.2)*100-10];
    const an=Array.from({length:9},(_,i)=>({n:true,h:inN(),d:inS(),tk:12.5+i*.9,p:r()*6}));
    const as=Array.from({length:9},(_,i)=>({n:false,h:inS(),d:inN(),tk:12.8+i*.9,p:r()*6}));
    return{ny,sy,N,So,an:an.concat(as),st:mkStars(70,W,H,22)}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#04101f'],[1,'#06182c']]);
    stars(c,W,H,s.st,t,H);
    c.strokeStyle='rgba(120,180,255,.06)';c.lineWidth=1;
    for(let i=0;i<10;i++){c.beginPath();c.moveTo(0,H*0.05+i*38);c.lineTo(W,H*0.05+i*38);c.stroke()}
    const br=sm(t,9.5,12.5);
    const poly=(P,col,a)=>{c.beginPath();P.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();
      c.fillStyle='rgba('+col+','+a+')';c.fill();c.strokeStyle='rgba('+col+',.9)';c.lineWidth=1.4;c.shadowColor='rgb('+col+')';c.shadowBlur=7;c.stroke();c.shadowBlur=0};
    // 近づく(模式)
    const gap=mix(6,0,sm(t,6,11));
    c.save();c.translate(0,-gap);poly(s.N,'255,190,100',.28);c.restore();
    c.save();c.translate(0,gap);poly(s.So,'110,230,150',.28);c.restore();
    // 陸橋
    const by0=s.ny+70-gap,by1=s.sy-62+gap;
    c.globalCompositeOperation='lighter';
    if(br>0){const h=(by1-by0)*br;c.fillStyle='rgba(255,230,160,'+(0.55*br)+')';c.fillRect(176,by0,8,h);glow(c,180,by0+h/2,46,'255,220,140',0.3*br)}
    // 衝突の衝撃波
    c.globalCompositeOperation='source-over';
    txt(c,'北米',300,s.ny-10,12,'rgba(255,210,150,.9)','center');
    txt(c,'南米',90,s.sy+10,12,'rgba(150,240,180,.9)','center');
    // 動物
    s.an.forEach(a=>{
      const u=clamp((t-a.tk)/3.4),e=u*u*(3-2*u);
      let x,y;
      if(u<=0){x=a.h[0]+Math.sin(t*1.3+a.p)*5;y=a.h[1]+Math.cos(t*1.1+a.p)*4}
      else if(u>=1){x=a.d[0]+Math.sin(t*1.3+a.p)*5;y=a.d[1]+Math.cos(t*1.1+a.p)*4}
      else{
        const way=[[a.h[0],a.h[1]],[180,a.n?by0-4:by1+4],[180,a.n?by1+4:by0-4],[a.d[0],a.d[1]]];
        const pt=polyAt(way,e);x=pt[0];y=pt[1];
      }
      const col=a.n?'255,170,70':'90,230,140';
      c.globalCompositeOperation='lighter';glow(c,x,y,10,col,0.5);c.globalCompositeOperation='source-over';
      c.fillStyle='rgb('+col+')';
      if(a.n){c.beginPath();c.ellipse(x,y,4.5,3,0,0,TAU);c.fill();c.beginPath();c.moveTo(x+2,y-2);c.lineTo(x+3.5,y-6);c.lineTo(x+5,y-2);c.fill()}
      else{c.beginPath();c.ellipse(x,y,5.5,3.6,0,0,TAU);c.fill();c.strokeStyle='rgba(0,40,20,.55)';c.lineWidth=.8;c.beginPath();c.moveTo(x-2,y-3);c.lineTo(x-2,y+3);c.moveTo(x+1,y-3);c.lineTo(x+1,y+3);c.stroke()}
    });
    // ラベル/凡例
    const ly=H*0.585;
    c.fillStyle='#ffaa46';c.beginPath();c.arc(30,ly,4,0,TAU);c.fill();txt(c,'北の動物(ネコ・ウマ・シカなど)',40,ly,10,'rgba(255,215,160,.9)','left');
    c.fillStyle='#5ae68c';c.beginPath();c.arc(30,ly+18,4,0,TAU);c.fill();txt(c,'南の動物(アルマジロ・ナマケモノなど)',40,ly+18,10,'rgba(170,250,200,.9)','left');
    if(t>10.5)txt(c,'パナマの陸橋',204,(by0+by1)/2,10,'rgba(255,235,180,'+sm(t,10.5,12)+')','left');
  }
});

S.push({
  id:'deer',pin:{t:14,text:'足元が空っぽ！'},hook:['鹿が増えすぎると','森はどうなる？'],tag:'森と動物のつながり',dur:24,
  title:'鹿が増えすぎた森では、何が起きる？',
  beats:[
    {t:0,text:'下草が<b>茂る森</b>に、鳥の声'},
    {t:5,text:'鹿が<b>増えていく</b>'},
    {t:10,text:'草も低木も<b>食べられる</b>'},
    {t:14,text:'林の<b>足元が空っぽ</b>に'},
    {t:19,text:'<b>鳥や虫</b>にも広がる'}
  ],
  more:'シカ類は世界各地で急に増えています。シカは植物を選んで食べるので、草・低木・若木の育ち方が変わり、食べ続けられた森では植物の量と種類が減ります。その影響は昆虫や鳥、ほかの哺乳類にも広がり、一度単純になった状態は元に戻りにくいことがある、と総説は述べています。',
  caveat:'これは模式図です。頭数や時間は実際の数字ではありません。論文(総説)は「シカの過密が森を単純にし、鳥や昆虫にも波及する」と述べますが、抄録には具体的な数値はありません。また、クマやオオカミがいなくなったことがシカ増加の原因になるかは、この動画では扱っていません(未確認)。',
  source:{short:'Côté et al. 2004, Annu Rev Ecol Evol Syst',cite:'Côté, S.D., Rooney, T.P., Tremblay, J.-P., Dussault, C. & Waller, D.M. (2004). Ecological impacts of deer overabundance. Annual Review of Ecology, Evolution, and Systematics, 35, 113–147. doi:10.1146/annurev.ecolsys.35.021103.105725',query:'Ecological impacts of deer overabundance Côté 2004'},
  init(W,H){const r=rng(77);
    return{
      trunks:Array.from({length:7},(_,i)=>({x:20+i*52+r()*14,w:7+r()*5})),
      plants:Array.from({length:34},(_,i)=>({x:14+i*10.2+r()*4,h:12+r()*20,te:6+r()*9,sw:r()*6})),
      deer:Array.from({length:9},(_,i)=>({t0:2+i*1.2,x0:(i%2?W+20:-20),dir:i%2?-1:1,gx:40+r()*280,ph:r()*6,sp:6+r()*5,y:r()*10})),
      birds:Array.from({length:6},(_,i)=>({x:40+i*55+r()*15,y:0.16+r()*0.12,tl:13+i*1.6,p:r()*6}))
    }},
  draw(c,t,W,H,s){
    const gy=H*0.5;
    vgrad(c,0,0,W,H,[[0,'#07170f'],[1,'#0c2a1a']]);
    // 木の幹
    s.trunks.forEach(k=>{c.fillStyle='#1c2a1c';c.fillRect(k.x,0,k.w,gy);c.fillStyle='rgba(120,200,120,.05)';c.fillRect(k.x,0,2,gy)});
    // 樹冠の影
    c.globalCompositeOperation='lighter';glow(c,W/2,H*0.02,W*0.6,'90,200,110',0.12);c.globalCompositeOperation='source-over';
    // 地面
    vgrad(c,0,gy,W,H*0.12,[[0,'#2a1d12'],[1,'#120c07']]);
    // 下草
    s.plants.forEach(p=>{
      const eat=sm(t,p.te,p.te+2.2);
      const h=p.h*(1-eat*0.93);
      if(h<1)return;
      const sw=Math.sin(t*1.5+p.sw)*1.5;
      c.strokeStyle='hsl('+(115+p.sw*3)+',45%,'+(32+8*(1-eat))+'%)';c.lineWidth=1.6;c.lineCap='round';
      for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(p.x,gy);c.quadraticCurveTo(p.x+k*4+sw,gy-h*0.5,p.x+k*7+sw,gy-h*(k?0.75:1));c.stroke()}
    });
    // 鳥
    s.birds.forEach(b=>{
      const fl=clamp((t-b.tl)/3.5);
      let x=b.x,y=H*b.y;
      if(fl>0){x+=fl*(b.x<W/2?-1:1)*120;y-=fl*fl*H*0.2+fl*20}
      if(x<-10||x>W+10||y<-10)return;
      const wing=fl>0?Math.sin(t*22+b.p)*4:0;
      c.fillStyle='#e8d070';c.beginPath();c.ellipse(x,y,5,3.2,0,0,TAU);c.fill();
      c.beginPath();c.arc(x+4.5,y-2,2.4,0,TAU);c.fill();
      c.strokeStyle='#e8d070';c.lineWidth=1.3;c.beginPath();c.moveTo(x-1,y);c.lineTo(x-4,y-3-wing);c.stroke();
      if(fl===0){c.strokeStyle='#4a3a20';c.beginPath();c.moveTo(x-12,y+5);c.lineTo(x+12,y+5);c.stroke()}
    });
    // 鹿
    let n=0;
    s.deer.forEach(d=>{
      if(t<d.t0)return;n++;
      const u=sm(t,d.t0,d.t0+4);
      const x=mix(d.x0,d.gx,u)+Math.sin(t*0.4+d.ph)*8*u;
      const moving=u<1;
      elk(c,x,gy+6+d.y,1.5,d.dir>0?1:-1,t*d.sp*0.5+d.ph,moving?0.05:0.9+0.1*Math.sin(t*2+d.ph),'#d9b27a');
    });
    // 頭数
    txt(c,'シカ '+n+' 頭(模式)',W-12,H*0.04,12,'rgba(240,215,160,.9)','right');
    // 空っぽ表示
    const em=sm(t,14,16);
    if(em>0)txt(c,'下草がほとんどない',W/2,gy+H*0.1,13,'rgba(255,200,150,'+em+')','center');
  }
});

S.push({
  id:'otter',pin:{t:14,text:'海の森が消えた！'},hook:['ラッコがいなくなると','海の森はどうなる？'],tag:'海のつながり',dur:24,
  title:'ラッコがいなくなった海では、何が起きる？',
  beats:[
    {t:0,text:'ラッコのいる海に、<b>海藻の森</b>'},
    {t:5,text:'ラッコは<b>草食の無脊椎動物</b>を食べる'},
    {t:9,text:'ラッコが<b>いなくなる</b>'},
    {t:12,text:'草食の生き物が<b>増えていく</b>'},
    {t:17,text:'<b>海藻の森</b>が食べ尽くされる'}
  ],
  more:'アリューシャン列島の西部で、ラッコのいる島といない島を比べた研究です。ラッコは海藻を食べる草食の無脊椎動物を抑えていて、ラッコがいなくなると食べられる量が増え、海藻の群落がこわされる、と著者らは述べています。一匹の動物が、海の森の姿を左右しているというつながりです。',
  caveat:'これは模式図です。匹数や時間は実際の数字ではありません。論文は、ラッコのいる島といない島の比較にもとづく3ページの報告で、抄録には数値がありません。抄録は「草食の無脊椎動物」と書いており、ウニなど個別の種は動画では名指ししていません。その後の研究や反論は、この動画では照合していません(未確認)。',
  source:{short:'Estes & Palmisano 1974, Science',cite:'Estes, J.A. & Palmisano, J.F. (1974). Sea otters: their role in structuring nearshore communities. Science, 185(4156), 1058–1060. doi:10.1126/science.185.4156.1058',query:'Sea otters: their role in structuring nearshore communities Estes Palmisano 1974'},
  init(W,H){const r=rng(31);
    return{
      kelp:Array.from({length:14},(_,i)=>({x:14+i*25+r()*8,h:0.30+r()*0.12,te:11+r()*4.5,sw:r()*6,seg:5+Math.floor(r()*2)})),
      urch:Array.from({length:30},(_,i)=>({x:12+r()*336,y:r()*10,t0:i<5?-1:9.5+(i-5)*0.2,ph:r()*6})),
      otters:Array.from({length:3},(_,i)=>({x0:70+i*100,dir:i%2?1:-1,ph:r()*6,ts:6+i*0.9})),
      fish:Array.from({length:5},(_,i)=>({y:0.22+r()*0.2,sp:8+r()*6,x0:r()*400,ph:r()*6}))
    }},
  draw(c,t,W,H,s){
    const top=H*0.19,gy=H*0.56;
    vgrad(c,0,top,W,gy-top+H*0.1,[[0,'#0b3b52'],[0.6,'#082a40'],[1,'#051a2a']]);
    // 海面
    c.fillStyle='#1d6a8a';c.fillRect(0,top-2,W,4);
    c.globalCompositeOperation='lighter';glow(c,W*0.5,top,W*0.7,'120,210,230',0.10);c.globalCompositeOperation='source-over';
    c.strokeStyle='rgba(180,235,250,.25)';c.lineWidth=1;
    for(let i=0;i<5;i++){const wx=(i*80+t*6)%(W+40)-20;c.beginPath();c.moveTo(wx,top+3);c.quadraticCurveTo(wx+10,top+6,wx+20,top+3);c.stroke()}
    // 海底
    vgrad(c,0,gy,W,H*0.1,[[0,'#3a2c20'],[1,'#17100a']]);
    // 魚(背景)
    s.fish.forEach(f=>{const x=((f.x0+t*f.sp)%(W+60))-30,y=H*f.y+Math.sin(t*1.2+f.ph)*4;
      c.fillStyle='rgba(150,210,230,.35)';c.beginPath();c.ellipse(x,y,5,2.2,0,0,TAU);c.fill();
      c.beginPath();c.moveTo(x-5,y);c.lineTo(x-9,y-3);c.lineTo(x-9,y+3);c.fill()});
    // 海藻
    s.kelp.forEach(k=>{
      const eat=sm(t,k.te,k.te+2.4);
      const h=(gy-top)*k.h*2.2*(1-eat*0.96);
      if(h<2)return;
      const n=k.seg;let px=k.x,py=gy;
      c.strokeStyle='hsl('+(95+k.sw*4)+',55%,'+(30+8*(1-eat))+'%)';c.lineWidth=2.6;c.lineCap='round';
      c.beginPath();c.moveTo(px,py);
      for(let i=1;i<=n;i++){const u=i/n;const x=k.x+Math.sin(t*1.1+k.sw+u*2.4)*6*u;const y=gy-h*u;c.lineTo(x,y);px=x;py=y}
      c.stroke();
      // 葉
      c.fillStyle='hsl('+(100+k.sw*4)+',50%,'+(34+6*(1-eat))+'%)';
      for(let i=2;i<=n;i++){const u=i/n;const x=k.x+Math.sin(t*1.1+k.sw+u*2.4)*6*u;const y=gy-h*u;
        c.beginPath();c.ellipse(x+(i%2?5:-5),y,5.5,1.9,(i%2?-0.5:0.5),0,TAU);c.fill()}
    });
    // 草食の無脊椎動物(模式: とげのある丸)
    let n=0;
    s.urch.forEach(u=>{
      if(t<u.t0)return;n++;
      const a=u.t0<0?1:sm(t,u.t0,u.t0+1.2);
      const x=u.x,y=gy+4+u.y;
      c.strokeStyle='rgba(190,120,200,'+a+')';c.fillStyle='rgba(120,60,140,'+a+')';c.lineWidth=1.2;
      c.beginPath();c.arc(x,y,4.5,0,TAU);c.fill();
      for(let k=0;k<9;k++){const an=k/9*TAU-Math.PI/2;if(Math.sin(an)>0.6)continue;
        c.beginPath();c.moveTo(x+Math.cos(an)*4.5,y+Math.sin(an)*4.5);c.lineTo(x+Math.cos(an)*8,y+Math.sin(an)*8);c.stroke()}
    });
    // ラッコ
    s.otters.forEach(o=>{
      const gone=sm(t,o.ts,o.ts+3);
      const x=o.x0+o.dir*gone*260,y=top-1+Math.sin(t*1.6+o.ph)*2;
      if(x<-30||x>W+30)return;
      c.save();c.translate(x,y);c.scale(o.dir,1);
      c.fillStyle='#8a6a48';c.strokeStyle='#8a6a48';c.lineWidth=2;c.lineCap='round';
      c.beginPath();c.ellipse(0,0,14,5,0,0,TAU);c.fill();
      c.beginPath();c.ellipse(16,-3,5,4.2,0,0,TAU);c.fill();
      c.fillStyle='#d8bb94';c.beginPath();c.arc(17.5,-4,2.6,0,TAU);c.fill();
      c.fillStyle='#2a1c10';c.beginPath();c.arc(18.5,-4.5,0.9,0,TAU);c.fill();
      c.strokeStyle='#8a6a48';c.beginPath();c.moveTo(4,-4);c.lineTo(8,-9);c.moveTo(-3,-4);c.lineTo(1,-9);c.stroke();
      c.beginPath();c.moveTo(-13,2);c.quadraticCurveTo(-20,5,-24,2);c.stroke();
      c.restore();
    });
    // 表示
    txt(c,'草食の無脊椎動物 '+n+' 匹(模式)',W-12,H*0.62+4,11,'rgba(230,190,240,.95)','right');
    const em=sm(t,16.5,18.5);
    if(em>0)txt(c,'海藻がほとんどない',W/2,gy-H*0.12,13,'rgba(255,215,160,'+em+')','center');
    const ot=1-sm(t,9,10.5);
    if(ot>0.01&&t>1)txt(c,'ラッコ(模式)',12,H*0.62+4,11,'rgba(255,230,190,'+ot+')','left');
  }
});

S.push({
  id:'bat',pin:{t:12,text:'お返しした！'},hook:['腹ぺこの仲間に','血を分けるのは誰？'],tag:'動物の助け合い',dur:24,
  title:'吸血コウモリは、血を分け合う',
  beats:[
    {t:0,text:'ねぐらに集まる<b>吸血コウモリ</b>'},
    {t:4.5,text:'空腹の仲間へ<b>血を分ける</b>'},
    {t:10,text:'<b>別の夜</b>、立場が逆になる'},
    {t:12,text:'こんどは<b>お返し</b>'},
    {t:18,text:'分け合いは<b>血縁とお返し</b>しだい'}
  ],
  more:'野生の吸血コウモリを調べた研究です。胃の血を吐き戻して仲間に分ける行動は、血縁の近さと、お返しができる機会の多さの両方に、それぞれ独立して左右される、と著者は述べています。飼育下の実験では、血縁のないコウモリどうしでも、血を交互に分け合いました。',
  caveat:'これは模式図です。血を分ける量や回数は実際の数字ではありません。論文の抄録には標本数がなく、動画にも数字は出していません。「相手を覚えている」ことそのものは、この動画では主張していません。論文は、分け合いが血縁だけでは説明できず、お返しの機会にも左右されると述べています。その後の研究や反論は、この動画では照合していません(未確認)。',
  source:{short:'Wilkinson 1984, Nature',cite:'Wilkinson, G.S. (1984). Reciprocal food sharing in the vampire bat. Nature, 308, 181–184. doi:10.1038/308181a0',query:'Reciprocal food sharing in the vampire bat Wilkinson 1984'},
  init(W,H){const r=rng(52);
    return{
      stars:mkStars(26,W,H*0.5,9),
      drops:Array.from({length:16},(_,i)=>({u:i/16,j:r()*4-2})),
      moths:Array.from({length:5},(_,i)=>({x0:r()*W,y:0.46+r()*0.1,sp:5+r()*6,ph:r()*6}))
    }},
  draw(c,t,W,H,s){
    const y0=H*0.2;
    vgrad(c,0,0,W,H*0.62,[[0,'#120d1c'],[1,'#07050d']]);
    // 洞窟の天井
    vgrad(c,0,0,W,y0,[[0,'#241a2c'],[1,'#3a2c3c']]);
    c.fillStyle='#3a2c3c';c.beginPath();c.moveTo(0,y0);
    for(let x=0;x<=W;x+=18)c.lineTo(x,y0+3+Math.sin(x*0.5)*2.5);
    c.lineTo(W,0);c.lineTo(0,0);c.fill();
    // 別の夜への切り替え(暗転)
    const dk=Math.sin(Math.PI*clamp((t-9)/3))**2*(t>9&&t<12?1:0);
    // 水準(模式の満腹度)
    const A=t<10.3?mix(0.08,0.55,sm(t,5,9)):mix(0.92,0.6,sm(t,12,16.5));
    const B=t<10.3?mix(0.92,0.55,sm(t,5,9)):mix(0.08,0.55,sm(t,12,16.5));
    // コウモリ
    const bats=[
      {x:38,a:0.12,lv:0.5,sc:1.8,own:false,ph:1},
      {x:138,a:-0.3,lv:A,sc:2.4,own:true,ph:2},
      {x:222,a:0.3,lv:B,sc:2.4,own:true,ph:3},
      {x:322,a:-0.1,lv:0.6,sc:1.8,own:false,ph:4}
    ];
    const L=44;
    function mouth(b){return[b.x-Math.sin(b.a)*L*b.sc,y0+Math.cos(b.a)*L*b.sc]}
    bats.forEach(b=>{
      const wob=Math.sin(t*0.9+b.ph)*0.025;
      c.save();c.translate(b.x,y0+2);c.rotate(b.a+wob);c.scale(b.sc,b.sc);
      // 体
      c.fillStyle='#4a3a4a';c.strokeStyle='#4a3a4a';c.lineWidth=2;c.lineCap='round';
      c.beginPath();c.ellipse(0,20,9,17,0,0,TAU);c.fill();
      // たたんだ翼
      c.fillStyle='#352838';
      c.beginPath();c.moveTo(-8,8);c.quadraticCurveTo(-15,22,-5,34);c.quadraticCurveTo(-8,20,-5,8);c.fill();
      c.beginPath();c.moveTo(8,8);c.quadraticCurveTo(15,22,5,34);c.quadraticCurveTo(8,20,5,8);c.fill();
      // 足
      c.strokeStyle='#5a485a';c.lineWidth=1.6;c.beginPath();c.moveTo(-3,0);c.lineTo(-3,5);c.moveTo(3,0);c.lineTo(3,5);c.stroke();
      // 頭
      c.fillStyle='#5a485a';c.beginPath();c.arc(0,38,6.2,0,TAU);c.fill();
      c.beginPath();c.moveTo(-5,34);c.lineTo(-6.5,28);c.lineTo(-2,32);c.fill();
      c.beginPath();c.moveTo(5,34);c.lineTo(6.5,28);c.lineTo(2,32);c.fill();
      c.fillStyle='#ffd0a0';c.beginPath();c.arc(-2.2,38,0.9,0,TAU);c.arc(2.2,38,0.9,0,TAU);c.fill();
      // おなか(血の量: 模式)
      c.globalCompositeOperation='lighter';
      glow(c,0,20,6+14*b.lv,'255,60,70',0.15+0.5*b.lv);
      c.globalCompositeOperation='source-over';
      c.restore();
    });
    // 血のしずく(だれが渡すか)
    function flow(from,to,a,b2){
      if(t<a||t>b2)return;
      const fade=sm(t,a,a+0.6)*(1-sm(t,b2-0.8,b2));
      const m1=mouth(from),m2=mouth(to);
      s.drops.forEach(d=>{
        const u=((t-a)*0.6+d.u)%1;
        const x=mix(m1[0],m2[0],u),y=mix(m1[1],m2[1],u)-Math.sin(u*Math.PI)*10;
        c.globalCompositeOperation='lighter';
        glow(c,x,y,5,'255,70,80',0.85*fade);
        c.globalCompositeOperation='source-over';
        c.fillStyle='rgba(255,90,100,'+fade+')';c.beginPath();c.arc(x,y,1.8,0,TAU);c.fill();
      });
    }
    flow(bats[2],bats[1],5,9.4);
    flow(bats[1],bats[2],12,16.5);
    // ラベル
    const lb1=1-sm(t,9,9.8);
    if(lb1>0.01)txt(c,'ある夜',W/2,H*0.08,13,'rgba(220,210,240,'+lb1+')','center');
    if(t>11.2)txt(c,'別の夜',W/2,H*0.08,13,'rgba(220,210,240,'+sm(t,11.2,12)+')','center');
    if(t>=4.5&&t<9.4)txt(c,'血を吐き戻して分ける',W/2,H*0.52,12,'rgba(255,170,175,'+sm(t,4.5,5.5)+')','center');
    if(t>=12&&t<16.8)txt(c,'さっきのお返し',W/2,H*0.5,12,'rgba(255,170,175,'+sm(t,12,13)+')','center');
    txt(c,'赤いほど満腹(模式)',W-12,H*0.6,11,'rgba(255,150,160,.8)','right');
    // 暗転
    if(dk>0){c.fillStyle='rgba(5,3,10,'+dk*0.85+')';c.fillRect(0,0,W,H*0.62)}
  }
});

S.push({
  id:'milk',pin:{t:12,text:'腸まで届いた！'},hook:['母乳の糖は、','だれのため？'],tag:'母と子と菌',dur:24,
  title:'母乳のオリゴ糖は、赤ちゃんの先へ進む',
  beats:[
    {t:0,text:'赤ちゃんが<b>母乳</b>を飲む'},
    {t:4,text:'母乳には<b>オリゴ糖</b>(HMO)が入っている'},
    {t:8,text:'HMOは<b>ほとんど吸収されず</b>先へ進む'},
    {t:12,text:'大腸の<b>腸内細菌</b>に届く'},
    {t:17,text:'主な役割は<b>菌のエサ</b>、と総説は述べる'}
  ],
  more:'ヒトの母乳には、乳糖やタンパク質とは別に、100種類以上のオリゴ糖(HMO)が入っています。総説(Bode 2012)によると、HMOは赤ちゃん自身にはほとんど吸収されず、大部分がそのまま腸の奥の大腸まで届き、ある種の腸内細菌のエサになります。病原体の付着を防ぐ働きなどの可能性も論じられています。',
  caveat:'これは模式図です。粒の数や速さは実際の数字ではありません。HMOの役割は「菌のエサ」だけではなく、病原体の付着を防ぐ、脳の発達に必要なシアル酸を供給するなど他の可能性も論じられていますが、総説自身が、根拠の多くは試験管内・動物実験由来で、ヒトでの確認には無作為化比較試験が必要と述べています。「赤ちゃんのためではない」と言い切る動画ではありません。その後の研究は、この動画では照合していません(未確認)。',
  source:{short:'Bode 2012, Glycobiology',cite:'Bode, L. (2012). Human milk oligosaccharides: Every baby needs a sugar mama. Glycobiology, 22(9), 1147–1162. doi:10.1093/glycob/cws074',query:'Human milk oligosaccharides: Every baby needs a sugar mama Bode 2012'},
  init(W,H){const r=rng(61);
    return{
      stars:mkStars(18,W,H*0.5,5),
      parts:Array.from({length:22},(_,i)=>({u:i/22,j:(r()-0.5)*8,k:r()})),
      bugs:Array.from({length:14},(_,i)=>({a:r()*TAU,d:r(),ph:r()*6,n:i/14}))
    }},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H*0.62,[[0,'#140f1c'],[1,'#080610']]);
    stars(c,W,H,s.stars,t,H*0.5);
    const P=[[W*0.5,H*0.09],[W*0.5,H*0.17],[W*0.22,H*0.23],[W*0.78,H*0.29],[W*0.22,H*0.35],[W*0.78,H*0.41],[W*0.5,H*0.48],[W*0.5,H*0.54]];
    // 腸の管
    c.lineJoin='round';c.lineCap='round';
    c.strokeStyle='#7a4a60';c.lineWidth=26;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
    c.strokeStyle='#2a1520';c.lineWidth=20;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
    // 大腸の太い部分
    c.fillStyle='#2a1824';c.beginPath();c.ellipse(W*0.5,H*0.5,40,H*0.045,0,0,TAU);c.fill();
    // ミルク(白)とHMO(琥珀)
    const fm=sm(t,0.5,2);
    if(t<4.5){
      const mv=clamp(t/4.5);
      for(let i=0;i<8;i++){const u=clamp(mv*0.3-i*0.025);const q=polyAt(P,u);
        c.globalCompositeOperation='lighter';glow(c,q[0],q[1],7,'230,235,255',0.7*fm*(1-sm(t,3.4,4.5)));c.globalCompositeOperation='source-over'}
    }
    // HMO: 4秒から流れ、大腸に着く
    s.parts.forEach(d=>{
      if(t<4)return;
      const u=clamp((t-4)*0.085+d.u*0.55-0.0);
      const uu=Math.min(u,0.9);
      if((t-4)*0.085+d.u*0.55<0)return;
      const q=polyAt(P,uu);const x=q[0]+d.j*(uu>0.88?3:0.8),y=q[1]+(uu>0.88?d.j*2:0);
      const eaten=t>12?sm(t,12+d.k*3,14+d.k*3):0;
      const a=(1-eaten)*sm(t,4,5);
      if(a<=0.02)return;
      c.globalCompositeOperation='lighter';glow(c,x,y,7,'255,190,70',0.8*a);c.globalCompositeOperation='source-over';
      c.fillStyle='rgba(255,215,120,'+a+')';c.beginPath();c.arc(x,y,2.2,0,TAU);c.fill();
    });
    // 腸内細菌(大腸)
    const bg=sm(t,10,12.5),grow=0.4+0.6*sm(t,12,18);
    s.bugs.forEach((b,i)=>{
      if(b.n>grow)return;
      const x=W*0.5+Math.cos(b.a+t*0.15)*(8+b.d*28),y=H*0.5+Math.sin(b.a+t*0.15)*(4+b.d*H*0.03);
      const pulse=1+0.12*Math.sin(t*3+b.ph);
      const fed=sm(t,12.5,15);
      c.fillStyle='rgba(120,230,150,'+(0.35+0.5*bg)+')';c.beginPath();c.ellipse(x,y,4*pulse,2.6*pulse,b.a,0,TAU);c.fill();
      c.globalCompositeOperation='lighter';glow(c,x,y,10,'110,255,160',0.55*fed*bg);c.globalCompositeOperation='source-over';
    });
    // 吸収のしるし(わずか)
    if(t>7&&t<11){const a=sm(t,7,8)*(1-sm(t,10,11));const q=polyAt(P,0.5);
      txt(c,'吸収はほんのわずか',W*0.5,H*0.3,12,'rgba(255,215,140,'+a+')','center')}
    // ラベル
    txt(c,'赤ちゃんの腸(模式)',W-12,H*0.6,11,'rgba(220,200,230,.75)','right');
    if(t>=4&&t<12)txt(c,'オリゴ糖 HMO',W-12,H*0.14,12,'rgba(255,200,110,'+sm(t,4,5)+')','right');
    if(t>=12)txt(c,'腸内細菌',W-12,H*0.5,12,'rgba(150,240,175,'+sm(t,12,13)+')','right');
  }
});

// 17 ─────────── 窓の外の景色と術後の回復 ───────────
S.push({
  id:'window',pin:{t:12,text:'0.7日ちがい！'},hook:['窓の外に木があると、','手術後の回復が早い？'],tag:'自然と人',dur:24,
  title:'窓から木が見える病室と、壁が見える病室',
  beats:[
    {t:0,text:'ある病院の<b>2種類の病室</b>'},
    {t:4,text:'窓の外は<b>木</b>か<b>レンガ壁</b>'},
    {t:8,text:'胆のうの手術後、<b>入院日数</b>を比べた'},
    {t:12,text:'木 <b>7.96日</b> / 壁 <b>8.70日</b>'},
    {t:17,text:'<b>1病院</b>の記録比較。断定は禁物'}
  ],
  more:'1972〜1981年、アメリカ・ペンシルベニア州の病院で、胆のう摘出手術を受けた患者の記録を調べた研究です(Ulrich 1984)。年齢・性別・喫煙などをそろえた23組46人で、窓が小さな木立に向いた病室の患者は、茶色いレンガ壁に向いた病室の患者より、入院が平均7.96日と8.70日で短く(P=0.025)、強い鎮痛薬の使用も少なめでした。',
  caveat:'これは模式図です。日数の数字は論文の平均値ですが、絵の動きは実際の記録ではありません。1つの病院・1種類の手術の記録の比較で、無作為に部屋を割り当てた実験ではありません。比べた相手は何もない単調な壁で、街の景色など他の「見える景色」には当てはまると限りません。ヒト全般や他の病気への当てはめは、この論文だけでは言えません。その後の研究・反論は照合していません(未確認)。',
  source:{short:'Ulrich 1984, Science',cite:'Ulrich, R. S. (1984). View through a window may influence recovery from surgery. Science, 224(4647), 420–421. doi:10.1126/science.6143402',query:'View through a window may influence recovery from surgery Ulrich 1984'},
  init(W,H){const r=rng(17);
    return{
      stars:mkStars(10,W,H*0.5,9),
      leaves:Array.from({length:46},()=>({x:(r()-0.5)*1.5,y:(r()-0.5)*1.0,r:3+r()*3.4,ph:r()*6,h:92+r()*38})),
      bricks:Array.from({length:60},()=>r())
    }},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H*0.62,[[0,'#10141c'],[1,'#080a10']]);
    stars(c,W,H,s.stars,t,H*0.5);
    const fade=sm(t,0,1.5);
    const ww=132,wh=H*0.2,wy=H*0.1;
    const cx=[W*0.26,W*0.74];
    // 窓の外(左: 木 / 右: 壁)
    for(let k=0;k<2;k++){
      const x0=cx[k]-ww/2;
      c.save();c.globalAlpha=fade;
      c.beginPath();c.rect(x0,wy,ww,wh);c.clip();
      if(k===0){
        vgrad(c,x0,wy,ww,wh,[[0,'#6fa6c9'],[1,'#cfe6d4']]);
        c.strokeStyle='#5a4330';c.lineWidth=5;c.beginPath();c.moveTo(cx[k],wy+wh);c.lineTo(cx[k]+2,wy+wh*0.45);c.stroke();
        s.leaves.forEach(l=>{
          const sway=Math.sin(t*1.3+l.ph)*2.2;
          const x=cx[k]+l.x*ww*0.55+sway,y=wy+wh*0.38+l.y*wh*0.7;
          c.fillStyle='hsl('+l.h+',50%,'+(34+Math.sin(t+l.ph)*4)+'%)';
          c.beginPath();c.arc(x,y,l.r,0,TAU);c.fill();
        });
        c.globalCompositeOperation='lighter';glow(c,cx[k]+14,wy+wh*0.28,40,'255,240,170',0.22);c.globalCompositeOperation='source-over';
      }else{
        c.fillStyle='#7a4a3a';c.fillRect(x0,wy,ww,wh);
        c.strokeStyle='#3a2018';c.lineWidth=1.2;
        for(let y=0;y<wh;y+=11){c.beginPath();c.moveTo(x0,wy+y);c.lineTo(x0+ww,wy+y);c.stroke();
          const off=(Math.round(y/11)%2)*14;
          for(let x=-14+off;x<ww;x+=28){c.beginPath();c.moveTo(x0+x,wy+y);c.lineTo(x0+x,wy+y+11);c.stroke()}}
        s.bricks.forEach((b,i)=>{if(b<0.25){c.fillStyle='rgba(0,0,0,0.12)';c.fillRect(x0+(i*23)%ww,wy+((i*7)%Math.floor(wh/11))*11,28,11)}});
      }
      c.restore();
      // 窓枠
      c.globalAlpha=fade;
      c.strokeStyle='#d9d2c4';c.lineWidth=4;c.strokeRect(x0,wy,ww,wh);
      c.lineWidth=2;c.beginPath();c.moveTo(cx[k],wy);c.lineTo(cx[k],wy+wh);c.moveTo(x0,wy+wh/2);c.lineTo(x0+ww,wy+wh/2);c.stroke();
      c.globalAlpha=1;
    }
    txt(c,'木が見える病室',cx[0],wy+wh+16,12,'rgba(150,240,175,'+sm(t,3,4.5)+')','center');
    txt(c,'壁が見える病室',cx[1],wy+wh+16,12,'rgba(235,170,140,'+sm(t,3,4.5)+')','center');
    // 入院日数(日めくり)
    const days=clamp((t-4)*1.0,0,10);
    const ry=H*0.4;
    const treeEnd=7.96,wallEnd=8.70;
    for(let k=0;k<2;k++){
      const end=k===0?treeEnd:wallEnd;
      const col=k===0?'150,240,175':'235,170,140';
      for(let i=0;i<10;i++){
        const x=cx[k]-54+i*12,on=days>i&&t>=4;
        const a=on?(days>=end&&i+1>end?0.25:0.9):0.18;
        c.fillStyle='rgba('+col+','+a+')';
        c.fillRect(x,ry,9,9);
      }
      if(t>=4){
        const done=days>=end;
        if(!done){c.globalCompositeOperation='lighter';const gx=cx[k]-54+Math.min(days,9.5)*12+4;glow(c,gx,ry+4,14,col,0.5);c.globalCompositeOperation='source-over'}
        else{
          const a=sm(t,4+end,5+end);
          txt(c,k===0?'退院 7.96日':'退院 8.70日',cx[k],ry+32,15,'rgba('+col+','+a+')','center');
        }
      }
    }
    txt(c,'入院日数(平均)',W/2,ry-14,11,'rgba(220,225,235,'+sm(t,4,5)+')','center');
    if(t>14)txt(c,'1つの病院・胆のう手術・23組の比較(模式)',W/2,H*0.56,10,'rgba(200,205,220,'+sm(t,14,15.5)+')','center');
  }
});

// 18 ─────────── ゾンビアリと菌 ───────────
S.push({
  id:'zombie',pin:{t:12,text:'正午、かみついた！'},hook:['アリは死ぬ前に、','なぜ葉にかみつく？'],tag:'寄生と操作',dur:24,
  title:'菌に感染したアリの「最後のかみつき」',
  beats:[
    {t:0,text:'菌に感染した<b>アリ</b>が巣を離れる'},
    {t:4,text:'低い草を<b>のぼっていく</b>'},
    {t:9,text:'<b>正午ごろ</b>、葉の葉脈にかみつく'},
    {t:14,text:'菌は脳や筋肉の<b>まわり</b>にいた'},
    {t:19,text:'<b>操作のしくみは</b>まだ研究中'}
  ],
  more:'タイの熱帯雨林で、オオアリの一種(Camponotus leonardi)が菌(Ophiocordyceps unilateralis s.l.)に感染して死ぬ前の行動を観察した研究です(Hughes ほか 2011)。感染したアリは正午ごろに葉にかみつきました。頭の中を調べると、菌の細胞は脳や筋肉の中ではなく、そのまわりに広がっていました。大あごの筋肉は縮んでいて、かみついたまま固定される一因と考えられていますが、因果は今後の課題とされています。',
  caveat:'これは模式図です。絵の動きや高さは実際の記録ではありません。観察は特定の森の特定の種で、感染したアリを調べた記述的な研究です。筋肉が縮んだ原因が菌かどうかは、論文自身も今後の課題としています。「菌がアリの脳を操る」と言い切れる段階ではなく、操作のしくみは研究中です。その後の研究・反論は照合していません(未確認)。',
  source:{short:'Hughes et al. 2011, BMC Ecol',cite:'Hughes, D. P., Andersen, S. B., Hywel-Jones, N. L., et al. (2011). Behavioral mechanisms and morphological symptoms of zombie ants dying from fungal infection. BMC Ecology, 11, 13. doi:10.1186/1472-6785-11-13',query:'Behavioral mechanisms and morphological symptoms of zombie ants dying from fungal infection'},
  init(W,H){const r=rng(18);
    return{
      stars:mkStars(8,W,H*0.5,5),
      spores:Array.from({length:26},()=>({x:(r()-0.5)*60,v:6+r()*10,ph:r()*6,o:r()*14})),
      grass:Array.from({length:14},()=>({x:r()*360,h:14+r()*26,l:(r()-0.5)*8}))
    }},
  draw(c,t,W,H,s){
    const gy=H*0.56;
    // 空と太陽(朝→正午)
    const sun=clamp(t/12);
    vgrad(c,0,0,W,gy,[[0,lerpColor([30,40,70],[70,120,170],sun)],[1,lerpColor([90,70,80],[170,205,200],sun)]]);
    const sx=mix(W*0.12,W*0.5,sun),sy=mix(H*0.5,H*0.07,sm(sun,0,1));
    c.globalCompositeOperation='lighter';glow(c,sx,sy,46,'255,230,150',0.55);c.globalCompositeOperation='source-over';
    c.fillStyle='#ffe9a8';c.beginPath();c.arc(sx,sy,8,0,TAU);c.fill();
    txt(c,t<12?'午前…':'正午',W*0.86,H*0.06,12,'rgba(255,240,200,0.9)','center');
    // 地面と草
    vgrad(c,0,gy,W,H*0.04,[[0,'#1d3a26'],[1,'#10201a']]);
    c.strokeStyle='#2f6a3c';c.lineWidth=1.6;
    s.grass.forEach(g=>{c.beginPath();c.moveTo(g.x,gy);c.lineTo(g.x+g.l,gy-g.h);c.stroke()});
    // 茎と葉
    const sxm=W*0.5,top=H*0.24;
    c.strokeStyle='#3f8a4a';c.lineWidth=4;c.lineCap='round';
    c.beginPath();c.moveTo(sxm,gy);c.lineTo(sxm,top);c.stroke();
    // 葉(右へ伸びる)
    c.fillStyle='#4aa05a';c.beginPath();c.moveTo(sxm,top);
    c.quadraticCurveTo(sxm+60,top-30,sxm+130,top+4);
    c.quadraticCurveTo(sxm+60,top+22,sxm,top);c.fill();
    c.strokeStyle='#bfe6bd';c.lineWidth=1.4;c.beginPath();c.moveTo(sxm,top);c.lineTo(sxm+120,top+3);c.stroke();
    // アリの位置
    const climb=sm(t,2,11);
    const ay=mix(gy-6,top+2,climb);
    const bite=t>=12;
    const ax=bite?sxm+36:sxm+(climb<1?7:7);
    const wob=bite?0:Math.sin(t*9)*1.2;
    const aY=bite?top+1:ay;
    // 脚と体
    c.save();c.translate(ax,aY);
    if(bite)c.rotate(-0.02);else c.rotate(-Math.PI/2+0.12);
    c.strokeStyle='#1a1410';c.lineWidth=1.3;
    for(let i=-1;i<=1;i++){
      const lp=bite?0:Math.sin(t*9+i*2);
      c.beginPath();c.moveTo(i*4,0);c.lineTo(i*4-5+lp*2,-7);c.moveTo(i*4,0);c.lineTo(i*4-5-lp*2,7);c.stroke();
    }
    c.fillStyle='#2a1c14';
    c.beginPath();c.ellipse(-11,0,8,5,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(0,0,5,3.4,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(9,0,4.6,3.8,0,0,TAU);c.fill();
    c.strokeStyle='#1a1410';c.lineWidth=1.6;c.beginPath();c.moveTo(12,-2);c.lineTo(15,-1);c.moveTo(12,2);c.lineTo(15,1);c.stroke();
    c.restore();
    // かみつき演出
    if(bite){
      const a=sm(t,12,13);
      c.globalCompositeOperation='lighter';glow(c,ax+14,top+2,24*(1+0.2*Math.sin(t*6)),'255,200,120',0.5*a);c.globalCompositeOperation='source-over';
      // 菌糸(頭のまわり)
      const g=sm(t,14,19);
      c.strokeStyle='rgba(235,225,200,'+(0.85*g)+')';c.lineWidth=1;
      for(let i=0;i<9;i++){
        const ang=-Math.PI/2+(i-4)*0.32;
        c.beginPath();c.moveTo(ax+11,top);
        c.quadraticCurveTo(ax+11+Math.cos(ang)*8*g,top+Math.sin(ang)*14*g,ax+11+Math.cos(ang)*18*g,top+Math.sin(ang)*30*g);c.stroke();
      }
      // 子実体の柄
      if(t>17){
        const h=sm(t,17,22)*54;
        c.strokeStyle='#d58a3c';c.lineWidth=2.4;
        c.beginPath();c.moveTo(ax+10,top-2);c.quadraticCurveTo(ax+16,top-h*0.5,ax+10,top-h);c.stroke();
        c.fillStyle='#e3a24d';c.beginPath();c.arc(ax+10,top-h,3.2,0,TAU);c.fill();
        if(t>20){
          s.spores.forEach(p=>{
            const u=((t-20)*p.v+p.o)%90;
            c.fillStyle='rgba(240,225,170,'+(0.55*(1-u/90))+')';
            c.beginPath();c.arc(ax+10+p.x*0.5+Math.sin(t+p.ph)*5,top-h+u*0.6,1.4,0,TAU);c.fill();
          });
        }
      }
    }
    if(t<9)txt(c,'のぼる…',sxm-44,mix(gy-20,top+20,climb),11,'rgba(220,235,220,0.8)','center');
    if(t>14)txt(c,'菌は脳・筋肉の「内部」ではなく「まわり」(論文)',W/2,H*0.6,10,'rgba(210,220,225,'+sm(t,14,15.5)+')','center');
  }
});

// 19 ─────────── 社会脳仮説 ───────────
S.push({
  id:'brain',pin:{t:10,text:'ならんだ！'},hook:['脳が大きいほど、','仲間も多い？'],tag:'脳と社会',dur:24,
  title:'新皮質の大きさと、群れの大きさ',
  beats:[
    {t:0,text:'霊長類の<b>群れの大きさ</b>は種ごとにちがう'},
    {t:4,text:'脳の<b>新皮質</b>が大きい種ほど…'},
    {t:9,text:'<b>大きな群れ</b>で暮らす傾向があった'},
    {t:14,text:'食べ物など<b>生態の要因</b>では説明できなかった'},
    {t:19,text:'著者の提案:脳が<b>群れの大きさを制限</b>?'}
  ],
  more:'霊長類の種ごとに、脳の新皮質の相対的な大きさと群れの大きさ、いくつかの生態の変数を比べた研究です(Dunbar 1992)。群れの大きさは新皮質の相対的な大きさと対応し、生態の変数とは対応しませんでした。著者はこれを、脳の大きさが「同時に追える関係の数」を決め、それを超えた群れは不安定になる、という考え(社会脳仮説)で説明しています。',
  caveat:'これは模式図です。点の位置は実際のデータではなく、傾向だけを描いています。種どうしを比べた相関で、「群れが脳を大きくした」という因果を示すものではありません。著者の説明は仮説です。その後の研究・反論は照合していません(未確認)。',
  source:{short:'Dunbar 1992, J Hum Evol',cite:'Dunbar, R. I. M. (1992). Neocortex size as a constraint on group size in primates. Journal of Human Evolution, 22(6), 469–493.',query:'Neocortex size as a constraint on group size in primates'},
  init(W,H){const r=rng(19);
    const n=14;
    return{
      stars:mkStars(10,W,H*0.5,9),
      a:Array.from({length:n},(_,i)=>{const x=(i+0.5)/n;return{x:x,y:clamp(x+(r()-0.5)*0.16,0.03,0.97)}}),
      b:Array.from({length:n},(_,i)=>({x:(i+0.5)/n,y:0.1+r()*0.8})),
      ring:[3,6,10]
    }},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H*0.62,[[0,'#10162b'],[1,'#1c1f3a']]);
    s.stars.forEach(p=>{c.fillStyle='rgba(255,255,255,'+(0.2+0.3*Math.sin(t*p.f+p.p)**2)+')';c.fillRect(p.x,p.y,p.s,p.s)});
    const fa=1-sm(t,8,9.2);
    if(fa>0){
      const cxs=[W*0.18,W*0.5,W*0.82],by=H*0.2,gy=H*0.4;
      for(let k=0;k<3;k++){
        const on=sm(t,k*2.6,k*2.6+1);
        if(on<=0)continue;
        const a=on*fa,rad=[9,15,22][k],n=s.ring[k];
        // 脳(新皮質)
        c.globalCompositeOperation='lighter';glow(c,cxs[k],by,rad*2.2,'255,170,200',0.35*a);c.globalCompositeOperation='source-over';
        c.fillStyle='rgba(240,160,190,'+a+')';c.beginPath();c.arc(cxs[k],by,rad,0,TAU);c.fill();
        c.strokeStyle='rgba(120,50,80,'+(0.7*a)+')';c.lineWidth=1;
        for(let i=0;i<k+2;i++){c.beginPath();c.arc(cxs[k]+(i-(k+1)/2)*rad*0.5,by,rad*0.4,0.4,Math.PI*1.4);c.stroke()}
        txt(c,['新皮質 小','新皮質 中','新皮質 大'][k],cxs[k],by+34,10,'rgba(255,210,225,'+a+')','center');
        // 群れ(つながり線)
        const pts=[];
        for(let i=0;i<n;i++){const an=i/n*TAU+t*0.2;pts.push([cxs[k]+Math.cos(an)*(22+k*4),gy+Math.sin(an)*(22+k*4)*0.9])}
        c.strokeStyle='rgba(150,220,255,'+(0.22*a)+')';c.lineWidth=0.8;
        for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){c.beginPath();c.moveTo(pts[i][0],pts[i][1]);c.lineTo(pts[j][0],pts[j][1]);c.stroke()}
        pts.forEach(q=>{c.fillStyle='rgba(180,235,255,'+a+')';c.beginPath();c.arc(q[0],q[1],3,0,TAU);c.fill()});
        txt(c,'群れ '+n+'頭',cxs[k],gy+48,10,'rgba(190,225,245,'+a+')','center');
      }
    }
    // グラフ
    function chart(y0,h,pts,title,t0,trend,col){
      const a=sm(t,t0,t0+1.2);if(a<=0)return;
      const x0=48,w=W-48-24;
      txt(c,title,W-16,y0-8,10,'rgba(220,225,240,'+a+')','right');
      c.strokeStyle='rgba(200,210,230,'+(0.5*a)+')';c.lineWidth=1;
      c.beginPath();c.moveTo(x0,y0);c.lineTo(x0,y0+h);c.lineTo(x0+w,y0+h);c.stroke();
      pts.forEach((p,i)=>{
        const u=sm(t,t0+0.8+i*0.2,t0+1.4+i*0.2);if(u<=0)return;
        const px=x0+p.x*w,py=y0+h-p.y*h;
        c.globalCompositeOperation='lighter';glow(c,px,py,9,col,0.45*u);c.globalCompositeOperation='source-over';
        c.fillStyle='rgba('+col+','+u+')';c.beginPath();c.arc(px,py,3,0,TAU);c.fill();
      });
      if(trend){
        const u=sm(t,t0+3.4,t0+4.6);
        c.setLineDash([4,4]);c.strokeStyle='rgba(255,230,150,'+(0.9*u)+')';c.lineWidth=1.4;
        c.beginPath();c.moveTo(x0,y0+h);c.lineTo(x0+w*u,y0+h-h*u);c.stroke();c.setLineDash([]);
      }
    }
    chart(H*0.1+10,H*0.2,s.a,'新皮質の相対サイズ → 群れの大きさ(模式)',8.5,true,'150,230,255');
    chart(H*0.38+8,H*0.17,s.b,'食べ物・行動範囲など → 群れの大きさ(模式)',14,false,'255,190,140');
    if(t>14)txt(c,'対応が見えない',W-70,H*0.38+8+H*0.17*0.5,10,'rgba(255,200,160,'+sm(t,16,17.5)+')','center');
    if(t>12)txt(c,'比例して増える',W*0.36,H*0.1+10+H*0.2*0.3,10,'rgba(255,235,170,'+sm(t,12,13.5)+')','center');
  }
});

S.push({
  id:'toxo',pin:{t:12,text:'近づいた！'},hook:['ネズミが猫の匂いに','近づく？'],tag:'寄生と行動',dur:24,
  title:'感染したラットと、猫の匂い',
  beats:[
    {t:0,text:'ラットは<b>猫の匂い</b>のする場所を避ける'},
    {t:6,text:'そこに寄生虫<b>トキソプラズマ</b>が感染すると…'},
    {t:11,text:'匂いを避けず、<b>近づく</b>場合があった'},
    {t:16,text:'ほかの行動や<b>健康</b>は、保たれていた'},
    {t:20,text:'寄生虫は<b>猫の体内</b>で生活環を完結する'}
  ],
  more:'ラットには、猫の痕跡がある場所を避ける生まれつきの行動があります。トキソプラズマはラットを中間宿主、猫を終宿主として生活環を完結します。この研究は、感染したラットでは、猫のリスクの感じ方が変わり、場合によっては忌避が不用意な誘引に変わったと報告しました(Berdoy et al. 2000)。変化は選択的で、ほかの行動や全身の健康は保たれていたとされます。',
  caveat:'これは模式図です。動きは実際のデータではありません。抄録に数値はなく、動画にも出していません(本文は未入手)。この「誘引」には後年の再評価があり、Worth et al. 2014 のレビューは、感染によるげっ歯類の行動変化の向きや大きさに一貫した傾向は見られず、株・宿主・測定法の違いが影響しうると述べています。ヒトの行動への当てはめは、この研究の範囲外です。',
  source:{short:'Berdoy et al. 2000, Proc R Soc B',cite:'Berdoy, M., Webster, J. P., & Macdonald, D. W. (2000). Fatal attraction in rats infected with Toxoplasma gondii. Proceedings of the Royal Society B, 267(1452), 1591–1594. / Worth, A. R., Thompson, R. C. A., & Lymbery, A. J. (2014). Reevaluating the evidence for Toxoplasma gondii-induced behavioural changes in rodents. Advances in Parasitology, 85, 109–142.',query:'Fatal attraction in rats infected with Toxoplasma gondii'},
  init(W,H){return{dust:mkStars(26,W,H*0.5,31)}},
  draw(c,t,W,H,s){
    const top=H*0.1,bot=H*0.56,ax=18,aw=W-36,gy=bot-20;
    vgrad(c,0,0,W,H*0.62,[[0,'#16121f'],[1,'#241a2c']]);
    // アリーナ
    c.fillStyle='rgba(255,255,255,0.05)';c.fillRect(ax,top,aw,bot-top);
    c.strokeStyle='rgba(220,200,240,0.35)';c.lineWidth=1;c.strokeRect(ax,top,aw,bot-top);
    // 猫の匂い(左)
    const sx=ax+46,sy=gy-4;
    const pulse=0.5+0.5*Math.sin(t*2);
    c.globalCompositeOperation='lighter';glow(c,sx,sy-10,52,'255,150,90',0.28+0.12*pulse);c.globalCompositeOperation='source-over';
    // 肉球
    c.fillStyle='rgba(255,190,140,0.85)';
    c.beginPath();c.ellipse(sx,sy-6,9,7,0,0,TAU);c.fill();
    [[-10,-16],[-3.5,-21],[3.5,-21],[10,-16]].forEach(q=>{c.beginPath();c.ellipse(sx+q[0],sy+q[1]+4,3.2,4,0,0,TAU);c.fill()});
    txt(c,'猫の匂い',sx,sy+14,10,'rgba(255,200,160,0.95)','center');
    // ラットの位置(x)
    const near=sx+34,far=ax+aw-50;
    let rx,dir,infected=t>=7;
    if(t<2.5){rx=mix(far,near+12,sm(t,0,2.5));dir=-1}
    else if(t<4){rx=near+12;dir=-1}
    else if(t<6.5){rx=mix(near+12,far,sm(t,4,6.5));dir=1}
    else if(t<9){rx=far;dir=-1}
    else if(t<12){rx=mix(far,sx+4,sm(t,9,12));dir=-1}
    else{rx=sx+4+Math.sin(t*3)*1.5;dir=-1}
    // ラット
    const ry=gy-8,bob=Math.sin(t*10)*((t>=9&&t<12)||(t<2.5)||(t>=4&&t<6.5)?1.2:0.2);
    c.save();c.translate(rx,ry+bob);c.scale(dir,1);
    c.fillStyle='#b9b2c4';c.strokeStyle='#b9b2c4';
    c.beginPath();c.ellipse(0,0,14,8,0,0,TAU);c.fill();
    c.beginPath();c.moveTo(-12,-1);c.quadraticCurveTo(-26,-4+Math.sin(t*4)*3,-30,6);c.lineWidth=1.8;c.lineCap='round';c.stroke();
    c.beginPath();c.ellipse(15,-1,7,5,0,0,TAU);c.fill();
    c.fillStyle='#e8a9b8';c.beginPath();c.arc(11,-6,3.2,0,TAU);c.fill();
    c.fillStyle='#222';c.beginPath();c.arc(18,-3,1.2,0,TAU);c.fill();
    c.fillStyle='#e8a9b8';c.beginPath();c.arc(22,0,1.3,0,TAU);c.fill();
    c.restore();
    // 状態ラベル
    txt(c,infected?'感染したラット(模式)':'ふつうのラット(模式)',W/2,top+14,11,infected?'rgba(215,170,255,0.95)':'rgba(220,225,240,0.95)','center');
    // 寄生虫(感染後に頭のまわりへ)
    if(infected){
      const a=sm(t,7,8.5);
      for(let i=0;i<5;i++){
        const an=t*1.6+i*1.26,hx=rx+(dir*14),hy=ry-2+bob;
        const px=hx+Math.cos(an)*(9+i%2*3)*dir,py=hy+Math.sin(an)*8;
        c.globalCompositeOperation='lighter';glow(c,px,py,7,'190,120,255',0.7*a);c.globalCompositeOperation='source-over';
        c.fillStyle='rgba(215,170,255,'+a+')';c.beginPath();c.arc(px,py,1.8,0,TAU);c.fill();
      }
    }
    // 避ける/近づく表示
    if(t>1&&t<6.5){const a=sm(t,3.2,4.2)*(1-sm(t,5.8,6.5));if(a>0)txt(c,'避ける',rx+10,ry-26,12,'rgba(160,220,255,'+a+')','center')}
    if(t>12){const a=sm(t,12,13);txt(c,'近づく',rx+20,ry-30,12,'rgba(255,220,150,'+a+')','center')}
    // 猫(終宿主)
    if(t>19){
      const a=sm(t,19.5,21);
      c.globalAlpha=a;c.fillStyle='#d9b27a';
      c.beginPath();c.ellipse(W*0.76,H*0.3,16,10,0,0,TAU);c.fill();
      c.beginPath();c.arc(W*0.76+14,H*0.3-8,8,0,TAU);c.fill();
      c.beginPath();c.moveTo(W*0.76+9,H*0.3-13);c.lineTo(W*0.76+10,H*0.3-22);c.lineTo(W*0.76+15,H*0.3-15);c.fill();
      c.beginPath();c.moveTo(W*0.76+18,H*0.3-15);c.lineTo(W*0.76+22,H*0.3-22);c.lineTo(W*0.76+22,H*0.3-12);c.fill();
      c.globalAlpha=1;
      txt(c,'終宿主=猫',W*0.76,H*0.3+22,10,'rgba(255,225,180,'+a+')','center');
    }
  }
});

S.push({
  id:'cook',pin:{t:12,text:'火を使った！'},hook:['料理が、人間の脳を','育てた？'],tag:'脳と食',dur:24,
  title:'生で食べ続けると、1日が足りない',
  beats:[
    {t:0,text:'大きな脳は<b>エネルギー</b>を食う'},
    {t:5,text:'生食だと、<b>食べる時間</b>が足りなくなる'},
    {t:9,text:'ヒトの脳は、生食なら<b>1日9時間超</b>(見積もり)'},
    {t:13,text:'そこに<b>火</b>。食べる時間が減る…という仮説'},
    {t:19,text:'浮いた分が<b>脳</b>へ回った？'}
  ],
  more:'脳はニューロンの数に応じてエネルギーを使います。Fonseca-Azevedo と Herculano-Houzel(2012)は、霊長類の採食データから、生の食べ物だけでは1日に食べられる量に限りがあり、体の大きさと脳のニューロン数の合計に上限が出るというモデルを示しました。この見積もりでは、ヒトと同じ規模の脳を生食で支えるには、1日9時間を超える採食が必要になります。著者は、調理がこの制約をゆるめ、ホモ属で脳が大きくなるのを助けたのではないか、と提案しています。',
  caveat:'これは模式図です。動きは実際のデータではありません。「9時間超」は、化石種のニューロン数と霊長類の採食データから推定した値で、1日の採食時間の上限(10時間)も仮定です。調理が脳を大きくしたことは、この論文が直接確かめたものではなく、著者の提案(仮説)です。ほかの要因(代謝の変化など)も否定されていません。本文で確認したのはモデルの数値と著者の言い方までで、その後の研究・反論は未照合です。',
  source:{short:'Fonseca-Azevedo & Herculano-Houzel 2012, PNAS',cite:'Fonseca-Azevedo, K., & Herculano-Houzel, S. (2012). Metabolic constraint imposes tradeoff between body size and number of brain neurons in human evolution. Proceedings of the National Academy of Sciences, 109(45), 18571–18576. DOI 10.1073/pnas.1206390109',query:'Metabolic constraint imposes tradeoff between body size and number of brain neurons in human evolution'},
  init(W,H){return{sp:mkStars(30,W,H*0.5,77)}},
  draw(c,t,W,H,s){
    const top=H*0.1,bot=H*0.56;
    vgrad(c,0,0,W,H*0.62,[[0,'#14121c'],[1,'#26180f']]);
    // 1日24時間の帯
    const bx=24,bw=W-48,by=top+62,bh=22,hw=bw/24;
    txt(c,'1日の採食時間(模式)',W/2,top+16,11,'rgba(235,225,210,0.9)','center');
    c.fillStyle='rgba(255,255,255,0.07)';c.fillRect(bx,by,bw,bh);
    c.strokeStyle='rgba(235,225,210,0.35)';c.strokeRect(bx,by,bw,bh);
    let hrs;
    if(t<5)hrs=mix(0,6.8,sm(t,0.5,4));
    else if(t<9)hrs=6.8;
    else if(t<12.5)hrs=mix(6.8,9.4,sm(t,9,10.8));
    else hrs=mix(9.4,4,sm(t,13,17));
    const raw=t<12.5;
    c.fillStyle=raw?'rgba(150,200,120,0.9)':'rgba(255,170,80,0.9)';
    c.fillRect(bx,by,hrs*hw,bh);
    // 上限(仮定10時間)
    c.strokeStyle='rgba(255,120,110,0.9)';c.setLineDash([3,3]);c.beginPath();c.moveTo(bx+10*hw,by-6);c.lineTo(bx+10*hw,by+bh+6);c.stroke();c.setLineDash([]);
    txt(c,'上限の仮定 10時間',bx+10*hw,by+bh+16,9,'rgba(255,140,130,0.9)','center');
    // 時間の数字
    if(t>=10.5&&t<13)txt(c,'ヒトの脳・生食 9時間超(見積もり)',bx,by-12,10,'rgba(200,235,170,'+sm(t,10.5,11.2)+')','left');
    if(t>=1&&t<6)txt(c,'チンパンジー 約6.8時間(報告値)',bx,by-12,10,'rgba(200,235,170,'+(1-sm(t,5,6))*sm(t,1,2)+')','left');
    // 脳(下)
    const cx=W/2,cy=top+(bot-top)*0.66;
    const big=sm(t,6,11);
    const r=mix(20,36,big);
    const pulse=0.5+0.5*Math.sin(t*3);
    c.globalCompositeOperation='lighter';glow(c,cx,cy,r*2.2,'255,170,110',0.14+0.12*big+0.08*pulse*(t>16?1:0));c.globalCompositeOperation='source-over';
    c.fillStyle='rgba(240,150,170,0.9)';c.beginPath();c.ellipse(cx,cy,r*1.15,r,0,0,TAU);c.fill();
    c.strokeStyle='rgba(120,40,60,0.55)';c.lineWidth=1.2;
    for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(cx-r*0.9,cy+i*r*0.4);c.quadraticCurveTo(cx,cy+i*r*0.4-r*0.3,cx+r*0.9,cy+i*r*0.4);c.stroke()}
    txt(c,t<9?'脳(小)':'脳(大)',cx,cy+r+14,10,'rgba(255,200,210,0.9)','center');
    // 火
    if(t>=12){
      const a=sm(t,12,12.8);const fx=W*0.2,fy=cy+8;
      for(let i=0;i<14;i++){
        const ph=(t*1.6+i*0.37)%1,x=fx+Math.sin(i*2.1+t*3)*6*(1-ph),y=fy-ph*30;
        c.globalCompositeOperation='lighter';glow(c,x,y,10*(1-ph)+3,'255,'+(110+ph*90|0)+',50',0.6*(1-ph)*a);
      }
      c.globalCompositeOperation='source-over';
      c.fillStyle='rgba(255,230,190,'+a+')';c.beginPath();c.arc(fx,fy+2,3,0,TAU);c.fill();
      txt(c,'火・調理',fx,fy+22,10,'rgba(255,210,160,'+a+')','center');
    }
    if(t>=19){const a=sm(t,19,21);
      c.strokeStyle='rgba(255,200,150,'+a+')';c.lineWidth=1.6;c.beginPath();c.moveTo(W*0.2+22,cy+6);c.lineTo(cx-r*1.3,cy);c.stroke();
      txt(c,'浮いた時間とエネルギー(仮説)',W/2,bot-4,10,'rgba(255,215,170,'+a+')','center');}
  }
});

S.push({
  id:'elephant',pin:{t:12,text:'落とした！'},hook:['ゾウの糞が、森の','木を決める？'],tag:'種子散布',dur:24,
  title:'ゾウが運ぶ、森の種',
  beats:[
    {t:0,text:'ゾウは果実を、<b>種ごと</b>食べる'},
    {t:5,text:'種は体内に<b>1日以上</b>とどまることがある'},
    {t:10,text:'歩いた先で、<b>糞</b>といっしょに種を落とす'},
    {t:15,text:'コンゴの森では、種の<b>88%</b>が1km超運ばれた'},
    {t:20,text:'運ぶ植物は<b>451種</b>。森への効果は推定も多い'}
  ],
  more:'ゾウは果実を食べ、消化されなかった種を、遠く離れた場所で栄養のある糞とともに落とします。総説(Campos-Arceiz & Blake 2011)は、ゾウが散布する植物を451種(268属・73科)と整理し、コンゴのヌドキでは散布された種の88%が1km以上運ばれたと報告しています。ゾウが木の多様さを保つ役割をもつと著者は論じますが、ゾウがいなくなった影響は、直接測ったのではなく推定です。',
  caveat:'これは模式図です。動きと距離は実際のデータではありません。88%はコンゴ・ヌドキの1か所の報告で、アジアのゾウでは平均1〜2kmなど、地域で大きく異なります。著者自身が、ゾウ不在時の比較データがなく、ゾウの影響の多くは推定だと述べ、ガーナでは結論と合わない結果も報告されています。「森の木を決める」とは言い切れないため、タイトルは「？」型にしています。',
  source:{short:'Campos-Arceiz & Blake 2011, Acta Oecol',cite:'Campos-Arceiz, A., & Blake, S. (2011). Megagardeners of the forest – the role of elephants in seed dispersal. Acta Oecologica, 37(6), 542–553. https://doi.org/10.1016/j.actao.2011.01.014',query:'Megagardeners of the forest the role of elephants in seed dispersal'},
  init(W,H){return{fire:mkStars(22,W,H*0.5,77)}},
  draw(c,t,W,H,s){
    const gy=H*0.5,top=H*0.1;
    vgrad(c,0,0,W,H*0.62,[[0,'#0e1a1a'],[0.8,'#16301f'],[1,'#1d3a24']]);
    // ホタル
    s.fire.forEach(p=>{const a=0.25+0.35*Math.sin(t*p.f+p.p)**2;c.fillStyle='rgba(200,255,170,'+a+')';c.fillRect(p.x,p.y+top*0.3,p.s,p.s)});
    // 地面
    vgrad(c,0,gy,W,H*0.62-gy,[[0,'#2a2418'],[1,'#17130d']]);
    // 果樹(左)
    const tx=46;
    c.fillStyle='#3a2a1a';c.fillRect(tx-4,gy-70,8,70);
    c.fillStyle='#2f6b3a';[[0,-82,30],[-18,-70,22],[18,-70,22]].forEach(q=>{c.beginPath();c.arc(tx+q[0],gy+q[1],q[2],0,TAU);c.fill()});
    const fruitLeft=1-sm(t,0.8,3.5);
    c.fillStyle='#e8b04a';[[-12,-72],[8,-84],[16,-68],[-2,-64]].forEach((q,i)=>{if(i/4<fruitLeft+0.15||fruitLeft>0.6)c.beginPath(),c.arc(tx+q[0],gy+q[1],3,0,TAU),c.fill()});
    // ゾウの位置
    const ex0=tx+50,ex1=W*0.7;
    const ex=t<4?ex0:t<12?mix(ex0,ex1,sm(t,4,12)):t<13?ex1:mix(ex1,W+70,sm(t,13,19));
    const walk=(t>=4&&t<12)||t>=13;
    const ph=t*5,bob=walk?Math.sin(ph)*1.2:0;
    const sc=1.5;
    c.save();c.translate(ex,gy+bob);c.scale(sc,sc);
    c.fillStyle='#8e8a82';c.strokeStyle='#8e8a82';c.lineCap='round';c.lineJoin='round';
    // 脚
    c.lineWidth=7;[[-16,0],[-8,1.5],[10,3],[17,4.5]].forEach(l=>{const sw=walk?Math.sin(ph+l[1])*3:0;c.beginPath();c.moveTo(l[0],-20);c.lineTo(l[0]+sw,-1);c.stroke()});
    // 胴
    c.beginPath();c.ellipse(0,-30,26,17,0,0,TAU);c.fill();
    // 頭・耳
    c.beginPath();c.ellipse(26,-34,11,11,0,0,TAU);c.fill();
    c.fillStyle='#77736c';c.beginPath();c.ellipse(20,-34,8,12,0.1,0,TAU);c.fill();
    // 鼻(果実を食べる間は木へ)
    const reach=t<4?Math.sin(clamp(t/4)*Math.PI):0;
    c.strokeStyle='#8e8a82';c.lineWidth=5;
    c.beginPath();c.moveTo(33,-30);c.quadraticCurveTo(40+8*reach,-14-30*reach,34+4*reach-reach*30,-4-reach*28);c.stroke();
    c.fillStyle='#222';c.beginPath();c.arc(31,-38,1.3,0,TAU);c.fill();
    c.restore();
    // 体内の種(光る点)
    if(t>=3){
      const a=sm(t,3,4.5)*(1-sm(t,12,13.5));
      for(let i=0;i<7;i++){
        const u=((t*0.25+i/7)%1);
        const sx=ex+(-20+u*30)*sc,sy=gy-30*sc+Math.sin(i*2.1+t)*5;
        c.globalCompositeOperation='lighter';glow(c,sx,sy,7,'255,225,120',0.65*a);c.globalCompositeOperation='source-over';
        c.fillStyle='rgba(255,235,150,'+a+')';c.beginPath();c.arc(sx,sy,1.8,0,TAU);c.fill();
      }
    }
    // 糞と芽
    const dx=ex1-38*sc;
    if(t>=11.5){
      const a=sm(t,11.5,12.5);
      const dy=mix(gy-26*sc,gy-4,sm(t,11.5,12.4));
      c.fillStyle='rgba(70,48,28,'+a+')';
      c.beginPath();c.ellipse(dx,dy,10,5,0,0,TAU);c.fill();
      c.beginPath();c.ellipse(dx-6,dy+1,6,3.5,0,0,TAU);c.fill();
      c.globalCompositeOperation='lighter';glow(c,dx,gy-6,16,'255,225,120',0.4*a);c.globalCompositeOperation='source-over';
      const g=sm(t,13,18);
      if(g>0){
        c.strokeStyle='#7be07a';c.lineWidth=2;
        [[-6,0.8],[0,1],[6,0.7]].forEach((q,i)=>{
          const h=q[1]*g*30;
          c.beginPath();c.moveTo(dx+q[0],gy-4);c.lineTo(dx+q[0],gy-4-h);c.stroke();
          c.fillStyle='#7be07a';c.beginPath();c.ellipse(dx+q[0]-3,gy-4-h,4,2,-0.5,0,TAU);c.ellipse(dx+q[0]+3,gy-4-h+2,4,2,0.5,0,TAU);c.fill();
        });
      }
    }
    // 距離の矢印(模式)
    if(t>=14){
      const a=sm(t,14,15.5);
      c.strokeStyle='rgba(255,230,160,'+a+')';c.lineWidth=1.5;c.setLineDash([4,4]);
      const ay=gy+16;c.beginPath();c.moveTo(tx,ay);c.lineTo(dx,ay);c.stroke();c.setLineDash([]);
      c.beginPath();c.moveTo(dx,ay);c.lineTo(dx-6,ay-4);c.lineTo(dx-6,ay+4);c.closePath();c.fillStyle='rgba(255,230,160,'+a+')';c.fill();
      txt(c,'1km超(模式)',(tx+dx)/2,ay+14,10,'rgba(255,230,160,'+a+')','center');
    }
    if(t>=15.5){const a=sm(t,15.5,17);txt(c,'88%が1km超',W/2,top+12,13,'rgba(255,235,170,'+a+')','center');txt(c,'(コンゴ・ヌドキの報告)',W/2,top+28,9,'rgba(220,235,200,'+a+')','center')}
    if(t>=20){const a=sm(t,20,21.5);const n=Math.round(451*sm(t,20,22.5));txt(c,n+'種',W/2,top+52,20,'rgba(160,240,160,'+a+')','center');txt(c,'運ぶ植物(報告)',W/2,top+72,10,'rgba(200,230,200,'+a+')','center')}
  }
});

S.push({
  id:'pairbond',pin:{t:12,text:'ずれが出た！'},hook:['一途の遺伝子は、','人間にもある？'],tag:'愛の科学',dur:24,
  title:'ネズミの遺伝子を、人でも調べた',
  beats:[
    {t:0,text:'ハタネズミの絆は、<b>受容体の遺伝子</b>と関わる'},
    {t:5,text:'ヒトにも似た遺伝子 <b>AVPR1A</b> がある'},
    {t:9,text:'男性の<b>型のちがい</b>と、絆の強さが対応した'},
    {t:14,text:'ただし差は<b>小さい</b>(著者も「modest」)'},
    {t:19,text:'のちの研究では、<b>逆向き</b>の結果も'}
  ],
  more:'ハタネズミでは、バソプレシン受容体の遺伝子まわりの違いが、パートナーへの絆の強さと関わると報告されていました。Walumら(2008)は、スウェーデンの双子とそのパートナーのデータで、ヒトの同じ遺伝子の繰り返し配列(RS3)の型を調べました。男性では、型の違いが、パートナーへの絆の自己評価・夫婦の問題・婚姻状況と対応し、妻による結婚満足度の評価とも対応しました。',
  caveat:'これは模式図です。点の位置は実際のデータではありません。論文が示したのは遺伝子の型と回答の「対応(相関)」で、遺伝子が恋愛や一途さを決めるという証明ではありません。著者自身も影響は小さく、将来の関係を予測できないと述べています(研究機関の解説による)。男性での結果で、女性への当てはめはしていません。のちの Makhanova ら(2025, Front Psychol, 新婚70組)は、予想と逆向きの結果を報告し、小さなサンプルの候補遺伝子研究の限界を挙げています。確認したのは Walum 論文の抄録までで、本文は未入手です。',
  source:{short:'Walum et al. 2008, PNAS',cite:'Walum, H., Westberg, L., Henningsson, S., Neiderhiser, J. M., Reiss, D., Igl, W., Ganiban, J. M., Spotts, E. L., Pedersen, N. L., Eriksson, E., & Lichtenstein, P. (2008). Genetic variation in the vasopressin receptor 1a gene (AVPR1A) associates with pair-bonding behavior in humans. Proceedings of the National Academy of Sciences, 105(37), 14153–14156. DOI 10.1073/pnas.0803081105 / 反論: Makhanova et al. (2025). Front Psychol 16:1303065',query:'Genetic variation in the vasopressin receptor 1a gene (AVPR1A) associates with pair-bonding behavior in humans'},
  init(W,H){
    const r=rng(2008),g=()=>(r()+r()+r()-1.5)/1.5;
    return{a:Array.from({length:22},()=>({x:g(),y:r()})),b:Array.from({length:22},()=>({x:g(),y:r()}))};
  },
  draw(c,t,W,H,s){
    const top=H*0.1,bot=H*0.56;
    vgrad(c,0,0,W,H*0.62,[[0,'#150f1c'],[1,'#26141f']]);
    // 遺伝子の帯
    const gy=top+22,gx=40,gw=W-80,n=16,bw=gw/n;
    txt(c,'AVPR1A(バソプレシン受容体の遺伝子)',W/2,top+4,10,'rgba(235,215,225,0.9)','center');
    for(let i=0;i<n;i++){
      const rep=i>=5&&i<=10;
      c.fillStyle=rep?'rgba(255,140,170,0.9)':'rgba(255,255,255,0.14)';
      c.fillRect(gx+i*bw+1,gy,bw-2,10);
    }
    txt(c,'繰り返し(RS3)',gx+8*bw,gy+22,9,'rgba(255,170,190,0.9)','center');
    // ハタネズミ
    const va=sm(t,0,1);
    const vx=W*0.2,vy=top+88;
    c.fillStyle='rgba(210,190,170,'+va+')';c.beginPath();c.ellipse(vx,vy,16,10,0,0,TAU);c.fill();
    c.beginPath();c.arc(vx+15,vy-3,6,0,TAU);c.fill();c.beginPath();c.arc(vx+13,vy-9,2.6,0,TAU);c.fill();
    txt(c,'ハタネズミ',vx,vy+20,10,'rgba(235,215,225,'+va+')','center');
    // ヒト
    const ha=sm(t,5,6.2);
    const hx=W*0.8,hy=top+88;
    c.fillStyle='rgba(190,215,255,'+ha+')';c.beginPath();c.arc(hx,hy-12,7,0,TAU);c.fill();
    c.beginPath();c.ellipse(hx,hy+6,10,13,0,0,TAU);c.fill();
    txt(c,'ヒト(男性)',hx,hy+30,10,'rgba(200,220,255,'+ha+')','center');
    if(ha>0){c.strokeStyle='rgba(255,170,190,'+(0.6*ha)+')';c.setLineDash([4,4]);c.beginPath();c.moveTo(vx+28,vy);c.lineTo(hx-22,hy);c.stroke();c.setLineDash([]);
      txt(c,'似た遺伝子',W/2,vy-8,10,'rgba(255,190,205,'+ha+')','center');}
    // 点の分布
    if(t>=9){
      const da=sm(t,9,10.5);
      const ay=top+(bot-top)*0.7,ax0=34,ax1=W-34,cx=W/2;
      c.strokeStyle='rgba(255,255,255,'+(0.35*da)+')';c.beginPath();c.moveTo(ax0,ay+36);c.lineTo(ax1,ay+36);c.stroke();
      txt(c,'← 絆が弱い(模式)',ax0,ay+48,9,'rgba(235,215,225,'+da+')','left');
      txt(c,'絆が強い →',ax1,ay+48,9,'rgba(235,215,225,'+da+')','right');
      const shift=t<12?0:(t<19?-sm(t,12,13.5)*16:mix(-16,16,sm(t,19,21)));
      s.a.forEach(p=>{c.fillStyle='rgba(150,220,170,'+(0.85*da)+')';c.beginPath();c.arc(cx+p.x*105,ay-8+p.y*14,2.6,0,TAU);c.fill()});
      s.b.forEach(p=>{c.fillStyle='rgba(255,140,170,'+(0.85*da)+')';c.beginPath();c.arc(cx+shift+p.x*105,ay+10+p.y*14,2.6,0,TAU);c.fill()});
      txt(c,'型A',ax0,ay-2,10,'rgba(160,230,180,'+da+')','left');
      txt(c,'型B',ax0,ay+17,10,'rgba(255,160,185,'+da+')','left');
      const ma=sm(t,12,13);
      if(t>=12&&t<19)txt(c,'わずかなずれ(模式)',W/2,ay-28,10,'rgba(255,215,225,'+ma+')','center');
      if(t>=19)txt(c,'2025 新婚70組:逆向き',W/2,ay-28,10,'rgba(255,215,160,'+sm(t,19,20)+')','center');
    }
  }
});

S.push({
  id:'neander',pin:{t:12,text:'こっちが近い！'},hook:['私たちのDNAに、','別の人類が混ざる？'],tag:'人類のつながり',dur:24,
  title:'ネアンデルタール人のゲノムを、現代人と比べた',
  beats:[
    {t:0,text:'ネアンデルタール人の骨から<b>ゲノム</b>を読んだ'},
    {t:5,text:'現代人<b>5人</b>(アフリカ系2・非アフリカ系3)と比べる'},
    {t:9,text:'非アフリカ系のほうが、<b>共有する変異が多かった</b>'},
    {t:14,text:'非アフリカ人ゲノムの<b>1〜4%</b>が由来と推定'},
    {t:19,text:'ただし<b>別の説明</b>も、著者自身が挙げる'}
  ],
  more:'Greenら(2010)は、クロアチアのヴィンディヤ洞窟で見つかった3人のネアンデルタール人の骨から、40億塩基以上の配列を読み、現代人5人(サン、ヨルバ、パプア、漢、フランス)のゲノムと比べました。ネアンデルタール人は、サハラ以南のアフリカの人より、ユーラシアの人と多くの変異を共有していました。著者らは、ネアンデルタール人から、非アフリカ人の祖先へ遺伝子が流れた(交雑があった)と考え、現代の非アフリカ人のゲノムの1〜4%に当たると推定しています。',
  caveat:'これは模式図です。ます目の数や位置は実際のデータではありません。1〜4%はモデルの仮定(遺伝子が流れた時期など)に依存する推定で、論文の別の解析(S統計)では1.3〜2.7%でした。著者らは、アフリカ内の古い集団構造でも同じ傾向が説明できるかもしれないと認めています(交雑説と矛盾しない、という書き方)。交雑の場所は、中東で起きた可能性を著者が一案として挙げた程度です。確認したのは論文の本文までで、のちの追加研究は確認していません。',
  source:{short:'Green et al. 2010, Science',cite:'Green, R. E., Krause, J., Briggs, A. W., et al. (2010). A draft sequence of the Neandertal genome. Science, 328(5979), 710–722. DOI 10.1126/science.1188021',query:'A draft sequence of the Neandertal genome Green 2010'},
  init(W,H){return{}},
  draw(c,t,W,H,s){
    const top=H*0.1;
    vgrad(c,0,0,W,H*0.62,[[0,'#0d1220'],[1,'#1c1426']]);
    const NV=[2,5,7,10,13,16];       // ネアンデルタール人の変異(模式)
    const AF=[2,10];                 // アフリカ系と一致(模式)
    const EU=[2,5,10,13,16];         // 非アフリカ系と一致(模式)
    const x0=100,cw=13,n=18;
    const y1=top+80,y2=top+132;
    const ox=50,oy=top+106;
    // ネアンデルタール人(光の玉)
    const oa=sm(t,0,1.2);
    c.globalCompositeOperation='lighter';glow(c,ox,oy,46+4*Math.sin(t*2),'255,170,70',0.55*oa);c.globalCompositeOperation='source-over';
    c.fillStyle='rgba(255,200,120,'+oa+')';c.beginPath();c.arc(ox,oy,10,0,TAU);c.fill();
    txt(c,'ネアンデルタール人',ox+4,oy+30,10,'rgba(255,215,160,'+oa+')','center');
    txt(c,'(クロアチアの骨3人分)',ox+4,oy+44,8,'rgba(255,215,160,'+(0.8*oa)+')','center');
    // 行
    const ra=sm(t,4.5,6);
    txt(c,'アフリカ系 2人',x0,y1-16,10,'rgba(170,235,190,'+ra+')','left');
    txt(c,'非アフリカ系 3人',x0,y2-16,10,'rgba(160,200,255,'+ra+')','left');
    for(let i=0;i<n;i++){
      c.fillStyle='rgba(255,255,255,'+(0.14*ra)+')';
      c.fillRect(x0+i*cw,y1-6,cw-2,12);c.fillRect(x0+i*cw,y2-6,cw-2,12);
    }
    // 一致を灯す
    if(t>=8.5){
      const rows=[[AF,y1,'255,190,90'],[EU,y2,'255,190,90']];
      rows.forEach((r,ri)=>{
        r[0].forEach((idx,k)=>{
          const st=9+ri*0.4+k*0.55,a=sm(t,st,st+0.5);
          if(a<=0)return;
          const x=x0+idx*cw+(cw-2)/2;
          c.strokeStyle='rgba(255,190,90,'+(0.25*a)+')';c.lineWidth=1;
          c.beginPath();c.moveTo(ox+12,oy);c.lineTo(x,r[1]);c.stroke();
          c.globalCompositeOperation='lighter';glow(c,x,r[1],14,r[2],0.6*a);c.globalCompositeOperation='source-over';
          c.fillStyle='rgba('+r[2]+','+a+')';c.fillRect(x-(cw-2)/2,r[1]-6,cw-2,12);
        });
      });
      const la=sm(t,12,13.5);
      if(t<14){
        txt(c,'一致が少ない(模式)',x0+n*cw-2,y1-16,9,'rgba(255,215,160,'+la+')','right');
        txt(c,'一致が多い(模式)',x0+n*cw-2,y2-16,9,'rgba(255,215,160,'+la+')','right');
      }
    }
    // 1〜4%
    if(t>=14){
      const ba=sm(t,14,15.5),by=top+206,bw=n*cw-2;
      c.fillStyle='rgba(255,255,255,'+(0.14*ba)+')';c.fillRect(x0,by,bw,12);
      c.globalCompositeOperation='lighter';glow(c,x0+4,by+6,16,'255,170,70',0.7*ba);c.globalCompositeOperation='source-over';
      c.fillStyle='rgba(255,190,90,'+ba+')';c.fillRect(x0,by,6,12);
      txt(c,'非アフリカ人のゲノム全体',x0,by-12,10,'rgba(200,220,255,'+ba+')','left');
      txt(c,'ネアンデルタール由来 1〜4%(推定・図は模式)',x0,by+26,9,'rgba(255,215,160,'+ba+')','left');
    }
    // 別の説明
    if(t>=19){
      const qa=sm(t,19,20.5);
      c.setLineDash([4,4]);c.strokeStyle='rgba(255,215,160,'+(0.6*qa)+')';c.lineWidth=1;
      c.strokeRect(28,top+256,W-56,40);c.setLineDash([]);
      txt(c,'アフリカ内の古い集団構造でも',W/2,top+270,10,'rgba(255,230,190,'+qa+')','center');
      txt(c,'同じ傾向が説明できるかも(著者)',W/2,top+286,10,'rgba(255,230,190,'+qa+')','center');
    }
  }
});

S.push({
  id:'beaver',pin:{t:12,text:'池ができた！'},hook:['ビーバーのダムは、','川を作り変える？'],tag:'生態系の改変',dur:24,
  title:'ビーバーが、川を作り変える',
  beats:[
    {t:0,text:'ビーバーは、川に<b>ダム</b>を作る'},
    {t:5,text:'水がたまり、<b>池</b>ができる'},
    {t:9.5,text:'小さなダムが、土砂<b>2,000〜6,500m³</b>をためた例も'},
    {t:15,text:'ミネソタの半島で、ダムは<b>71→835</b>(1940→86年)'},
    {t:20,text:'池の無脊椎動物は、流れの場所の<b>2〜5倍</b>になりうる'}
  ],
  more:'ビーバーは川に木の枝でダムを作り、水をためて池にします。Naimanら(1988)の総説は、北米の川でこの池が土砂や炭素・窒素をためこみ、まわりの植生も変えると整理しています。ミネソタのカバトゲマ半島では、ダムが1940年の71から1986年の835に増え、池になった面積は半島の1%未満から13%になりました。小さなダム(木材4〜18m³)が土砂2,000〜6,500m³をためた例や、池の水生無脊椎動物が流れの速い場所の2〜5倍にもなりうるという報告も紹介されています。',
  caveat:'これは模式図です。ビーバーの動き、ダムの位置、池の広がりは実際のデータではありません。数字は総説が紹介する報告で、ダムの数と池の面積はミネソタのカバトゲマ半島、土砂の例とその他は別の地域・研究のものです。池の動物の「2〜5倍」は「なりうる(may be)」という書き方で、どの川でもそうとは限りません。著者自身も、ビーバーの活動どうしがどう影響し合うかは「まだ分からない」と述べています。確認したのは本文PDFで、抄録はない論文です。',
  source:{short:'Naiman, Johnston & Kelley 1988, BioScience',cite:'Naiman, R. J., Johnston, C. A., & Kelley, J. C. (1988). Alteration of North American streams by beaver. BioScience, 38(11), 753–762.',query:'Alteration of North American Streams by Beaver Naiman Johnston Kelley 1988'},
  init(W,H){
    const r=rng(2468),dots=[];
    for(let i=0;i<835;i++){const a=r()*TAU,d=Math.sqrt(r());dots.push({x:Math.cos(a)*d,y:Math.sin(a)*d,s:3+r()*5})}
    const fl=[];for(let i=0;i<46;i++)fl.push({x:r()*W,y:r(),v:0.5+r()*0.5});
    const sed=[];for(let i=0;i<22;i++)sed.push({x:70+r()*130,p:r()*6,v:0.4+r()*0.6});
    return{dots,fl,sed};
  },
  draw(c,t,W,H,s){
    const top=H*0.1;
    vgrad(c,0,0,W,H*0.62,[[0,'#0d1a24'],[0.7,'#142a2a'],[1,'#1a3326']]);
    const A=1-sm(t,12.6,14),B=sm(t,13.2,14.6);
    // ---- 前半: 川とダム(横から) ----
    if(A>0.01){
      c.save();c.globalAlpha=A;
      const gy=top+215,dx=210;
      const dh=sm(t,1.5,7)*52;           // ダムの高さ
      const lvl=sm(t,5.5,11.5)*46;       // 池の水位
      // 川底
      vgrad(c,0,gy,W,H*0.62-gy,[[0,'#2c2418'],[1,'#17130d']]);
      // 池
      const wl=gy-6-lvl;
      if(lvl>0.5){c.fillStyle='rgba(60,130,190,0.35)';c.fillRect(24,wl,dx-24,gy-wl)}
      // 流れの粒(ダムができると、上流側は遅くなる)
      s.fl.forEach(p=>{
        const slow=t>6?1-0.8*sm(t,6,9):1;
        const x=((p.x+t*30*p.v*slow)%W);
        const upstream=x<dx;
        if(x>dx-4&&x<dx+10&&dh>6)return;
        const y=upstream?mix(gy-4,wl+4,p.y):gy-4-p.y*6;
        c.fillStyle='rgba(140,200,255,'+(upstream&&lvl>1?0.35:0.5)+')';c.fillRect(x,y,2,1.5);
      });
      // 沈む土砂
      if(t>8){const k=sm(t,8,12);
        s.sed.forEach(p=>{const u=((t*0.25*p.v+p.p/6)%1);const y=mix(wl,gy-4,u);
          c.fillStyle='rgba(190,150,100,'+(0.7*k)+')';c.fillRect(p.x,y,2,2)});
        const sh=k*9;c.fillStyle='rgba(176,138,92,'+(0.8*k)+')';
        c.beginPath();c.moveTo(24,gy);c.lineTo(24,gy-sh*0.3);c.quadraticCurveTo(dx*0.6,gy-sh*0.6,dx,gy-sh);c.lineTo(dx,gy);c.fill();
      }
      // ダム(木の枝)
      if(dh>0.5){
        c.strokeStyle='#6a4a2a';c.lineWidth=3;c.lineCap='round';
        for(let i=0;i<14;i++){const f=i/14,y=gy-3-f*dh;c.beginPath();c.moveTo(dx-9+((i*7)%5),y);c.lineTo(dx+9-((i*5)%4),y-2+((i*3)%3));c.stroke()}
      }
      // 下流は水が減る(細い流れ)
      // ビーバー
      const bx=t<7?mix(60,dx-16,sm(t,0,3.2)):dx-16+Math.sin(t*1.5)*4,by=gy-8-(dh+2)*(t<7?sm(t,3.2,3.6):1)+Math.sin(t*6)*0.8;
      c.fillStyle='#7a5430';c.beginPath();c.ellipse(bx,by,12,7,0,0,TAU);c.fill();
      c.beginPath();c.ellipse(bx+11,by-3,5,4.4,0,0,TAU);c.fill();
      c.fillStyle='#3a2a18';c.beginPath();c.ellipse(bx-14,by+2,7,2.6,0.1,0,TAU);c.fill();
      c.fillStyle='#fff';c.fillRect(bx+14,by-1,2,2.2);
      if(t<7){c.strokeStyle='#8a6a3a';c.lineWidth=2;c.beginPath();c.moveTo(bx+14,by-2);c.lineTo(bx+4,by-9);c.stroke()}
      // ラベル
      if(t>=9.5){const a=sm(t,9.5,11);txt(c,'土砂が たまる',90,gy-lvl-22,10,'rgba(235,205,160,'+a+')','center')}
      if(t>=5.5){const a=sm(t,5.5,7);txt(c,'池',90,wl+16,13,'rgba(180,225,255,'+a+')','center')}
      c.restore();
    }
    // ---- 後半: 半島の地図(上から) ----
    if(B>0.01){
      c.save();c.globalAlpha=B;
      const cx=W/2,cy=top+128,rx=128,ry=88;
      c.fillStyle='#1f4a2c';c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,TAU);c.fill();
      c.strokeStyle='rgba(150,220,160,0.5)';c.lineWidth=1;c.stroke();
      const k=sm(t,14.5,19.5);
      const n=Math.round(mix(71,835,k));
      // 池(青)
      for(let i=0;i<n;i++){const d=s.dots[i];const x=cx+d.x*(rx-10),y=cy+d.y*(ry-10);
        c.fillStyle='rgba(70,150,220,0.38)';c.beginPath();c.arc(x,y,d.s,0,TAU);c.fill()}
      // ダム(点)
      for(let i=0;i<n;i++){const d=s.dots[i];const x=cx+d.x*(rx-10),y=cy+d.y*(ry-10);
        c.fillStyle='rgba(255,220,150,0.9)';c.fillRect(x,y,1.5,1.5)}
      txt(c,(k<0.5?'1940年':'1986年')+'(模式)',125,cy-ry-12,11,'rgba(220,235,220,1)','left');
      txt(c,'ダム '+n,cx-62,cy+ry+18,13,'rgba(255,225,160,1)','center');
      txt(c,'池 '+(k<0.05?'1%未満':k>0.97?'13%':Math.round(mix(1,13,k))+'%'),cx+62,cy+ry+18,13,'rgba(150,205,255,1)','center');
      if(t>=20){const a=sm(t,20,21.5);txt(c,'池の無脊椎動物 2〜5倍(報告)',W-30,cy-ry-28,9,'rgba(200,235,200,'+a+')','right')}
      c.restore();
    }
  }
});

// 26 ─────────── アカシアとアリ ───────────
S.push({
  id:'acacia',pin:{t:12,text:'入れ替わった！'},hook:['大型動物を締め出すと','木とアリは？'],tag:'共生のくずれ',dur:24,
  title:'ゾウやキリンがいなくなると、木のアリが入れ替わる',
  beats:[
    {t:0,text:'アカシアは、アリに<b>家とみつ</b>をあげる'},
    {t:5,text:'大型動物を<b>柵で10年</b>、締め出すと'},
    {t:9,text:'木が出す<b>家とみつ</b>が減った'},
    {t:13,text:'みつに頼らない<b>別のアリ</b>が約2倍に'},
    {t:19,text:'その木は、枯れる率が<b>2倍</b>'}
  ],
  more:'ケニアのサバンナでは、アカシア(Acacia drepanolobium)が、アリに「ふくらんだトゲ(家)」と「みつ」をあげ、アリが木を守ります。Palmerら(2008)は、15kg超の野生の草食動物を1995年から柵で締め出した区画と、開けた区画を比べました。10年後の柵の中では、木が出す家とみつが減り、みつに頼らないアリ(Crematogaster sjostedti)が住む木の割合が約2倍になり、木を守る種(C. mimosae)の割合は30%超減りました。このアリの木は、ほかの3種のアリの木より成長が遅く、枯れる率が約2倍でした。著者は、大型の哺乳類がこの共生を保っていると結論しています。',
  caveat:'これは模式図です。アリの数や動き、木の形は実際のデータではありません。柵で締め出したのはゾウやキリンなど15kg超の草食動物全体で、どの動物が効いたかを分けた研究ではありません。「枯れる率2倍」は、みつに頼らないアリが住む木と、ほかの3種のアリが住む木の比較です。確認したのは本文PDFで、サンプルは2005年・12区画(各4ha)の1か所のサバンナです。',
  source:{short:'Palmer et al. 2008, Science',cite:'Palmer, T. M., Stanton, M. L., Young, T. P., Goheen, J. R., Pringle, R. M., & Karban, R. (2008). Breakdown of an ant-plant mutualism follows the loss of large herbivores from an African savanna. Science, 319(5860), 192–195.',query:'Breakdown of an ant-plant mutualism follows the loss of large herbivores from an African savanna Palmer 2008'},
  init(W,H){
    const r=rng(9021),ants=[],dom=[],nec=[],twig=[];
    for(let i=0;i<14;i++)ants.push({k:0,a:r()*TAU,v:0.5+r()*0.8,u:0.5+r()*0.5,p:r()*6});
    for(let i=0;i<8;i++)ants.push({k:1,a:r()*TAU,v:0.5+r()*0.8,u:0.5+r()*0.5,p:r()*6});
    for(let i=0;i<22;i++){const a=r()*TAU,d=Math.sqrt(r());dom.push({x:Math.cos(a)*d,y:Math.sin(a)*d})}
    for(let i=0;i<20;i++){const a=r()*TAU,d=Math.sqrt(r());nec.push({x:Math.cos(a)*d,y:Math.sin(a)*d,p:r()*6})}
    for(let i=0;i<46;i++){const a=r()*TAU,d=Math.sqrt(r());twig.push({x:Math.cos(a)*d,y:Math.sin(a)*d,l:2+r()*3})}
    return{ants,dom,nec,twig};
  },
  draw(c,t,W,H,s){
    const top=H*0.1,gy=top+240,cx=W/2,cy=gy-112,rx=88,ry=26;
    vgrad(c,0,0,W,H*0.62,[[0,'#2a1c33'],[0.55,'#6a4040'],[1,'#8a6238']]);
    vgrad(c,0,gy,W,H*0.62-gy,[[0,'#4a3520'],[1,'#2a1e12']]);
    // 動物(柵の前: 草食動物が木を食べる)
    const leave=sm(t,5.5,8.5);
    const giraffe=(x,dir,ph)=>{
      c.save();c.translate(x,gy);c.scale(dir,1);c.strokeStyle='#2a1a14';c.fillStyle='#2a1a14';c.lineWidth=2;c.lineCap='round';
      c.beginPath();c.ellipse(0,-34,14,7,0,0,TAU);c.fill();
      [[-9,0],[-5,1.5],[6,3],[10,4.5]].forEach(l=>{const sw=Math.sin(ph+l[1])*3;c.beginPath();c.moveTo(l[0],-30);c.lineTo(l[0]+sw,0);c.stroke()});
      c.lineWidth=3;c.beginPath();c.moveTo(10,-38);c.lineTo(20,-70);c.stroke();
      c.beginPath();c.ellipse(23,-72,5,3,-0.3,0,TAU);c.fill();c.restore();
    };
    const elephant=(x,dir,ph)=>{
      c.save();c.translate(x,gy);c.scale(dir,1);c.strokeStyle='#2c2420';c.fillStyle='#2c2420';c.lineWidth=4;c.lineCap='round';
      c.beginPath();c.ellipse(0,-26,19,12,0,0,TAU);c.fill();
      [[-11,0],[-4,1.5],[6,3],[13,4.5]].forEach(l=>{const sw=Math.sin(ph+l[1])*2;c.beginPath();c.moveTo(l[0],-20);c.lineTo(l[0]+sw,0);c.stroke()});
      c.beginPath();c.ellipse(21,-32,8,7,0,0,TAU);c.fill();
      c.lineWidth=3;c.beginPath();c.moveTo(27,-30);c.quadraticCurveTo(32,-18,28,-8);c.stroke();c.restore();
    };
    if(leave<0.99){
      const ph=t*3;
      giraffe(mix(86,-40,leave),1,ph);
      elephant(mix(285,W+60,leave),-1,ph*0.8);
    }
    // 木の状態
    const decl=sm(t,8,12.5),swap=sm(t,11,15),die=sm(t,16.5,22.5);
    // 幹
    c.strokeStyle=lerpColor([86,62,40],[70,60,52],die);c.lineWidth=4;c.lineCap='round';
    c.beginPath();c.moveTo(cx,gy);c.lineTo(cx,cy+10);c.stroke();
    c.lineWidth=2.5;c.beginPath();c.moveTo(cx,cy+22);c.lineTo(cx-46,cy+8);c.moveTo(cx,cy+30);c.lineTo(cx+50,cy+12);c.stroke();
    // 樹冠
    const green=lerpColor([88,150,70],[120,104,66],die);
    c.fillStyle=green;c.globalAlpha=1-0.35*die;
    c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(cx-48,cy+16,40,12,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(cx+52,cy+18,38,11,0,0,TAU);c.fill();
    c.globalAlpha=1;
    // トゲ
    c.strokeStyle='rgba(235,225,200,0.55)';c.lineWidth=1;
    s.twig.forEach(p=>{const x=cx+p.x*(rx-6),y=cy+p.y*(ry-3);c.beginPath();c.moveTo(x,y);c.lineTo(x+p.l*0.6,y-p.l);c.stroke()});
    // ふくらんだトゲ(家)
    const nd=Math.round(mix(22,12,decl));
    for(let i=0;i<nd;i++){const d=s.dom[i];const x=cx+d.x*(rx-8),y=cy+d.y*(ry-4);
      c.fillStyle='#1a1410';c.beginPath();c.arc(x,y,3,0,TAU);c.fill();
      c.strokeStyle='rgba(240,230,200,0.6)';c.lineWidth=0.8;c.stroke()}
    // みつ
    const nn=Math.round(mix(20,8,decl));
    c.globalCompositeOperation='lighter';
    for(let i=0;i<nn;i++){const d=s.nec[i];const x=cx+d.x*(rx-6),y=cy+d.y*(ry-3)+4;
      glow(c,x,y,6,'255,210,90',0.35+0.2*Math.sin(t*2+d.p))}
    c.globalCompositeOperation='source-over';
    // アリ(守る種=緑、みつに頼らない種=赤)
    const ng=Math.round(mix(14,9,swap)),nr=Math.round(mix(4,8,swap));
    let gi=0,ri=0;
    s.ants.forEach(a=>{
      const idx=a.k===0?gi++:ri++;
      if(idx>=(a.k===0?ng:nr))return;
      const ang=a.a+t*a.v*0.5,rr=0.35+a.u*0.6;
      const x=cx+Math.cos(ang)*(rx-4)*rr+Math.sin(t*3+a.p)*2,y=cy+Math.sin(ang)*(ry-1)*rr+4+Math.cos(t*4+a.p);
      c.fillStyle=a.k===0?'#9aff7a':'#ff5a4a';c.globalCompositeOperation='lighter';
      glow(c,x,y,8,a.k===0?'150,255,120':'255,90,70',0.5);c.globalCompositeOperation='source-over';
      c.fillRect(x-2.2,y-2.2,4.4,4.4);
    });
    // カミキリムシ(模式)
    if(t>=15.5){const a=sm(t,15.5,17.5),y=mix(gy-6,cy+30,sm(t,15.5,20));
      c.fillStyle='rgba(30,22,16,'+a+')';c.beginPath();c.ellipse(cx+3,y,3.4,1.8,1.2,0,TAU);c.fill();
      c.strokeStyle='rgba(30,22,16,'+a+')';c.lineWidth=0.8;c.beginPath();c.moveTo(cx+4,y-2);c.lineTo(cx+12,y-9);c.moveTo(cx+2,y-2);c.lineTo(cx-6,y-8);c.stroke()}
    // 柵
    const fz=sm(t,4,6.5);
    if(fz>0.01){
      c.strokeStyle='rgba(230,215,180,'+(0.85*fz)+')';c.lineWidth=2;
      [26,100,260,334].forEach(x=>{c.beginPath();c.moveTo(x,gy);c.lineTo(x,gy-46*fz);c.stroke()});
      c.lineWidth=1;[0.3,0.65,1].forEach(f=>{c.beginPath();c.moveTo(26,gy-46*fz*f);c.lineTo(100,gy-46*fz*f);c.moveTo(260,gy-46*fz*f);c.lineTo(334,gy-46*fz*f);c.stroke()});
    }
    // ラベル
    if(t>=6.5&&t<8.6)txt(c,'柵:15kg超の草食動物は入れない',W/2,top+10,10,'rgba(240,225,190,'+sm(t,6.5,7.5)+')','center');
    if(t>=8){const k=sm(t,8,11.5),yr=Math.round(1+9*k);
      txt(c,'柵の中 '+yr+'年め',W/2,top+10,12,'rgba(255,240,200,0.95)','center')}
    if(t>=9.5)txt(c,'家とみつ ↓(報告)',W-18,gy-150,9.5,'rgba(255,225,150,'+sm(t,9.5,11)+')','right');
    if(t>=19.5){const a=sm(t,19.5,21);txt(c,'枯れる率 2倍',cx,cy-34,13,'rgba(255,200,160,'+a+')','center')}
    // 凡例
    c.fillStyle='#9aff7a';c.fillRect(34,gy+26,6,6);txt(c,'木を守るアリ',46,gy+29,10,'rgba(235,235,215,0.9)','left');
    c.fillStyle='#ff5a4a';c.fillRect(34,gy+44,6,6);txt(c,'みつに頼らないアリ',46,gy+47,10,'rgba(235,235,215,0.9)','left');
    if(t>=15)txt(c,'みつに頼らないアリ ↑',W-18,gy+29,10,'rgba(255,140,120,'+sm(t,15,16.5)+')','right');
    if(t>=12){const a=sm(t,12,13.5);txt(c,'模式図(アリの数は実測ではない)',W-18,gy+47,9,'rgba(220,210,190,'+0.8*a+')','right')}
  }
});

S.push({
  id:'extinct',pin:{t:12,text:'世界だけ戻った！'},hook:['大絶滅のあと','命はすぐ戻った？'],tag:'大絶滅と回復',dur:24,
  title:'ペルム紀末の大絶滅:世界の「種類」は戻っても、場所ごとの顔ぶれは戻らなかった',
  beats:[
    {t:0,text:'約<b>2億5100万年前</b>、ペルム紀末'},
    {t:5,text:'陸の脊椎動物の<b>科が大きく減った</b>'},
    {t:8.5,text:'世界全体の科の数は、<b>早く戻った</b>'},
    {t:13,text:'でも、ひとつの場所の<b>顔ぶれは薄いまま</b>'},
    {t:18,text:'生態系の回復は、約<b>3000万年</b>かかった'}
  ],
  more:'SahneyとBenton(2008)は、ペルム紀から三畳紀の陸の脊椎動物69群集のデータで、回復の速さを2つの見方で比べました。世界全体の「科」の数は、リストロサウルスのような「災害種」が広がり、三畳紀の初め(オレネキアン期)には絶滅前の水準に戻って見えます。ところが群集ごとに調べると、1つの場所にいる科の数(アルファ多様性)は戻らず、ふさがらないまま残った役割(食性や大きさのグループ)もありました。著者は、生態系としての回復には約3000万年かかったと述べています。数字だけでなく「場所ごとの中身」を見ると、回復の姿が変わります。',
  caveat:'これは模式図です。点の数や戻る速さは実際のデータではありません。対象は陸の脊椎動物の科で、海の生物や植物の話ではありません。化石の見つかり方は地域に偏っており、著者も標本の偏りと、一部の分類の曖昧さを注記しています。「約3000万年」は著者の見積もりで、論文には群集の多様性が最後まで絶滅前に戻らなかったという記述もあります。確認したのはPMCの本文で、数字の元データまでは照合していません。',
  source:{short:'Sahney & Benton 2008, Proc R Soc B',cite:'Sahney, S., & Benton, M. J. (2008). Recovery from the most profound mass extinction of all time. Proceedings of the Royal Society B, 275(1636), 759–765. doi:10.1098/rspb.2007.1370',query:'Recovery from the most profound mass extinction of all time Sahney Benton 2008'},
  init(W,H){
    const r=rng(25101),pool=[],com=[];
    for(let i=0;i<30;i++){const a=r()*TAU,d=Math.sqrt(r());pool.push({x:Math.cos(a)*d,y:Math.sin(a)*d,u:i/30,p:r()*6})}
    for(let k=0;k<4;k++){const g=[];for(let i=0;i<10;i++){const a=r()*TAU,d=Math.sqrt(r());g.push({x:Math.cos(a)*d,y:Math.sin(a)*d,u:r(),p:r()*6})}com.push(g)}
    return{pool,com};
  },
  draw(c,t,W,H,s){
    const top=H*0.1,cx=W/2,py=top+78,pr=58,cy=top+196,cr=31;
    vgrad(c,0,0,W,H*0.62,[[0,'#1c1226'],[0.5,'#3a1c2a'],[1,'#2a1a1a']]);
    // 絶滅のフラッシュ
    const boom=sm(t,5,5.6)*(1-sm(t,5.6,8));
    if(boom>0.01){c.globalCompositeOperation='lighter';glow(c,cx,py+40,230,'255,110,60',0.28*boom);c.globalCompositeOperation='source-over'}
    // レベル(0〜1)
    const drop=sm(t,5,7);
    const gLvl=1-0.67*drop+0.67*sm(t,8.5,12.5);
    const cLvl=1-0.7*drop+0.55*sm(t,15,22);
    // 世界ぜんたい
    c.strokeStyle='rgba(200,190,230,0.5)';c.lineWidth=1.2;c.beginPath();c.arc(cx,py,pr,0,TAU);c.stroke();
    txt(c,'世界ぜんたい(科の数)',cx,top+4,10.5,'rgba(225,215,245,0.9)','center');
    s.pool.forEach(d=>{
      if(d.u>gLvl)return;
      const x=cx+d.x*(pr-6)+Math.sin(t*0.8+d.p)*1.5,y=py+d.y*(pr-6)+Math.cos(t*0.7+d.p)*1.5;
      const late=d.u>0.33&&t>8.5; // 回復で増えた点(災害種など)
      const col=late?'255,190,90':'150,235,160';
      c.globalCompositeOperation='lighter';glow(c,x,y,7,col,0.5);c.globalCompositeOperation='source-over';
      c.fillStyle=late?'#ffc860':'#9af0a8';c.fillRect(x-1.8,y-1.8,3.6,3.6);
    });
    // 矢印
    txt(c,'↓ ひとつの場所(群集)ごとに見ると',cx,py+pr+16,10,'rgba(225,215,245,0.8)','center');
    // 群集
    for(let k=0;k<4;k++){
      const x=48+k*88;
      c.strokeStyle='rgba(200,190,230,0.45)';c.lineWidth=1;c.beginPath();c.arc(x,cy,cr,0,TAU);c.stroke();
      s.com[k].forEach(d=>{
        if(d.u>cLvl)return;
        const px=x+d.x*(cr-5)+Math.sin(t*0.9+d.p)*1.2,qy=cy+d.y*(cr-5)+Math.cos(t*0.8+d.p)*1.2;
        c.globalCompositeOperation='lighter';glow(c,px,qy,6,'150,235,160',0.5);c.globalCompositeOperation='source-over';
        c.fillStyle='#9af0a8';c.fillRect(px-1.6,qy-1.6,3.2,3.2);
      });
    }
    // 時間バー
    const by=cy+cr+26;
    c.fillStyle='rgba(255,255,255,0.12)';c.fillRect(30,by,W-60,3);
    if(t>=15){const f=sm(t,15,22);c.fillStyle='rgba(255,200,110,0.9)';c.fillRect(30,by,(W-60)*f,3);
      txt(c,'絶滅から +'+Math.round(30*f)+'百万年',W/2,by+14,11,'rgba(255,225,170,'+sm(t,15,16)+')','center')}
    // ラベル
    if(t<5)txt(c,'ペルム紀末(約2億5100万年前)',W/2,by+14,10.5,'rgba(235,225,250,0.9)','center');
    if(t>=5&&t<8.5)txt(c,'大絶滅',W/2,by+14,13,'rgba(255,150,110,'+sm(t,5,5.8)+')','center');
    if(t>=8.5&&t<15)txt(c,'世界の科の数は戻ったように見える',W/2,by+14,10.5,'rgba(255,225,170,'+sm(t,8.5,10)+')','center');
    if(t>=12.5&&t<15.5)txt(c,'でも、場所の中身は薄いまま',W/2,by+32,11,'rgba(255,170,140,'+sm(t,12.5,13.5)+')','center');
    txt(c,'模式図(点の数は実測ではない)',W-14,by+50,9,'rgba(220,210,235,0.75)','right');
  }
});

S.push({
  id:'whale',pin:{t:12,text:'ふんが浮いた！'},hook:['クジラのふんが','海を肥やす？'],tag:'海の栄養の循環',dur:24,
  title:'クジラのふんが、海の表面に窒素を運ぶ?(ホエール・ポンプ)',
  beats:[
    {t:0,text:'クジラは<b>深い所</b>でえさを食べる'},
    {t:5,text:'そして<b>海面</b>に浮かび上がる'},
    {t:10.5,text:'<b>ふん</b>が表面近くに広がる'},
    {t:14,text:'ふんの<b>窒素</b>が、植物プランクトンのえさになる'},
    {t:19,text:'メイン湾では、川ぜんぶより<b>多い</b>と見積もり'}
  ],
  more:'RomanとMcCarthy(2010)は、米国のメイン湾で、クジラやアザラシが海の「窒素」の循環に果たす役割を、現地の測定と個体数のデータから見積もりました。海の表面では窒素が足りず、植物プランクトンが増えにくい季節があります。クジラのふんは表面近くにただよう「ふわふわした塊(プルーム)」になり、窒素を表面にとどめます。著者はこれを「ホエール・ポンプ」と呼び、クジラとアザラシが戻す窒素は、年に約2万3000トンで、メイン湾の川ぜんぶより多いかもしれないと見積もっています。捕鯨の前は、大気から入る窒素の3倍を超えていたと考えられるとしています。',
  caveat:'これは模式図です。クジラの大きさ、ふんの広がり、点の数は実際のデータではありません。数字は著者の見積もり(論文の表現は「かもしれない」「だったと考えられる」)で、対象はメイン湾という1つの沿岸域だけです。捕鯨前の個体数も推定です。ほかの海域では鉄など別の栄養が足りないことがあり、同じことが成り立つとは限りません。確認したのは書誌と抄録(複数のサイト)で、本文の数式や元データまでは照合していません。',
  source:{short:'Roman & McCarthy 2010, PLoS ONE',cite:'Roman, J., & McCarthy, J. J. (2010). The whale pump: Marine mammals enhance primary productivity in a coastal basin. PLoS ONE, 5(10), e13255. doi:10.1371/journal.pone.0013255',query:'The whale pump marine mammals enhance primary productivity in a coastal basin Roman McCarthy 2010'},
  init(W,H){
    const r=rng(61010),prey=[],plume=[],plank=[],bub=[];
    for(let i=0;i<22;i++)prey.push({x:r(),y:r(),p:r()*6,u:r()});
    for(let i=0;i<46;i++){const a=r()*TAU;plume.push({a:a,d:r(),sp:0.5+r(),p:r()*6,u:r()})}
    for(let i=0;i<40;i++)plank.push({x:r(),y:r(),p:r()*6,u:r()});
    for(let i=0;i<14;i++)bub.push({x:r(),p:r()*6,sp:0.4+r()});
    return{prey,plume,plank,bub};
  },
  draw(c,t,W,H,s){
    const top=H*0.1,surf=top+34,deep=top+226,bot=top+300;
    // 海
    vgrad(c,0,top-6,W,bot-top+14,[[0,'#2f8fa8'],[0.18,'#176a88'],[0.6,'#0b3a5c'],[1,'#06213c']]);
    // 海面の波
    c.strokeStyle='rgba(210,245,255,0.55)';c.lineWidth=1.4;c.beginPath();
    for(let x=0;x<=W;x+=6){const y=surf+Math.sin(x*0.07+t*1.6)*1.6;x?c.lineTo(x,y):c.moveTo(x,y)}
    c.stroke();
    // 光の筋
    c.globalCompositeOperation='lighter';
    for(let k=0;k<4;k++){const x=40+k*92+Math.sin(t*0.4+k)*10;
      const g=c.createLinearGradient(0,surf,0,surf+170);g.addColorStop(0,'rgba(170,235,255,0.10)');g.addColorStop(1,'rgba(170,235,255,0)');
      c.fillStyle=g;c.beginPath();c.moveTo(x-10,surf);c.lineTo(x+10,surf);c.lineTo(x+34,surf+170);c.lineTo(x-14,surf+170);c.fill()}
    c.globalCompositeOperation='source-over';
    // クジラの位置
    const down=1-sm(t,5,10.5); // 1=深い, 0=海面
    const wx=mix(110,235,sm(t,0,10.5))+(t>12?(t-12)*3:0);
    const wy=mix(surf+14,deep,down)+Math.sin(t*0.9)*2;
    const rise=sm(t,5,10.5)*(1-sm(t,10.5,11));
    const ang=-0.35*rise;
    // 深い所のえさ(窒素をふくむ)
    s.prey.forEach(p=>{
      const bx=40+p.x*(W-80),by=deep-16+p.y*50;
      const pull=sm(t,1.5+p.u*2.5,4.8);
      const x=mix(bx,wx-30,pull),y=mix(by,wy,pull);
      const a=(1-pull)*0.9;if(a<0.03)return;
      c.globalCompositeOperation='lighter';glow(c,x,y,7,'255,190,90',0.45*a);c.globalCompositeOperation='source-over';
      c.fillStyle='rgba(255,205,120,'+a+')';c.fillRect(x-1.5,y-1.5,3,3);
    });
    // ふんのプルーム(表面近く)
    const pt=t-12;
    if(pt>0){
      const tx=wx-52,ty=wy+4;
      s.plume.forEach(p=>{
        const k=clamp(pt/6),dist=(10+p.d*70)*sm(pt,0,4+p.u*3)*p.sp;
        const x=tx-Math.abs(Math.cos(p.a))*dist*0.9-4,y=ty+Math.sin(p.a)*dist*0.35+pt*1.3+Math.sin(t*0.9+p.p)*1.5;
        const a=0.8*(1-0.4*k);
        c.globalCompositeOperation='lighter';glow(c,x,y,9,'255,170,70',0.4*a);c.globalCompositeOperation='source-over';
        c.fillStyle='rgba(255,196,110,'+a+')';c.beginPath();c.arc(x,y,2.1,0,TAU);c.fill();
      });
    }
    // 植物プランクトン(表面の緑、窒素がふえると増える)
    const gro=sm(t,13,20);
    s.plank.forEach(p=>{
      if(p.u>0.12+0.88*gro)return;
      const x=20+p.x*(W-40)*(0.55+0.45*gro)+ (t>12?0:0),y=surf+8+p.y*58+Math.sin(t*0.8+p.p)*2;
      const near=p.x<0.7;
      c.globalCompositeOperation='lighter';glow(c,x,y,8,'120,255,150',0.38);c.globalCompositeOperation='source-over';
      c.fillStyle='#8cf5a0';c.fillRect(x-1.7,y-1.7,3.4,3.4);
    });
    // クジラ
    const drawWhale=()=>{
      c.save();c.translate(wx,wy);c.rotate(ang);
      c.fillStyle='#1b2d42';c.shadowColor='rgba(150,220,255,0.6)';c.shadowBlur=10;
      c.beginPath();c.ellipse(0,0,46,15,0,0,TAU);c.fill();
      c.beginPath();c.moveTo(-40,-2);c.quadraticCurveTo(-62,-4,-70,-16);c.quadraticCurveTo(-60,-2,-52,2);c.quadraticCurveTo(-60,8,-70,16);c.quadraticCurveTo(-62,2,-40,4);c.fill();
      c.beginPath();c.moveTo(-4,10);c.quadraticCurveTo(6,26,18,24);c.quadraticCurveTo(10,14,8,9);c.fill();
      c.shadowBlur=0;
      c.fillStyle='#5a7da0';c.beginPath();c.ellipse(0,9,38,5,0,0,Math.PI);c.fill();
      c.fillStyle='#cfe8ff';c.beginPath();c.arc(32,-3,1.6,0,TAU);c.fill();
      c.restore();
    };
    drawWhale();
    // 泡
    if(rise>0.05)s.bub.forEach(b=>{const u=(t*0.25*b.sp+b.p)%1;const x=wx+20+(b.x-0.5)*40,y=wy-u*(wy-surf);
      c.strokeStyle='rgba(220,245,255,'+0.5*rise*(1-u)+')';c.lineWidth=1;c.beginPath();c.arc(x,y,1.5+b.x*2,0,TAU);c.stroke()});
    // ラベル
    if(t<5)txt(c,'深い海',W-16,deep+34,11,'rgba(200,235,255,0.85)','right');
    if(t>=5&&t<12)txt(c,'海面',W-16,surf-14,11,'rgba(220,245,255,'+sm(t,5,6)+')','right');
    if(t>=12)txt(c,'窒素(ふんの中)',16,surf+86+(t>=14?0:0),10.5,'rgba(255,205,130,'+sm(t,12.5,13.5)+')','left');
    if(t>=14)txt(c,'植物プランクトン',16,surf+102,10.5,'rgba(150,255,175,'+sm(t,14,15)+')','left');
    // 比べる棒(模式)
    if(t>=18){
      const a=sm(t,18,19.5),by=bot-30,bw=62;
      const f=sm(t,18.5,21.5);
      c.fillStyle='rgba(255,255,255,'+0.1*a+')';c.fillRect(W/2-120,by-62,240,62);
      c.fillStyle='rgba(150,200,240,'+0.9*a+')';c.fillRect(W/2-96,by-26*f,bw,26*f);
      c.fillStyle='rgba(255,196,110,'+0.95*a+')';c.fillRect(W/2+34,by-52*f,bw,52*f);
      txt(c,'川ぜんぶ',W/2-65,by+11,10.5,'rgba(215,235,255,'+a+')','center');
      txt(c,'クジラ・アザラシ',W/2+65,by+11,10.5,'rgba(255,225,170,'+a+')','center');
    }
    c.shadowBlur=0;txt(c,'模式図(大きさ・点の数は実測ではない)',W-12,bot-4,9,'rgba(220,235,250,0.8)','right');
  }
});

S.push({
  id:'gabi',pin:{t:12,text:'陸がつながった！'},hook:['陸がつながると','動物はどうなる？'],tag:'大陸の接触と動物の交流',dur:24,
  title:'パナマで北米と南米がつながると、動物が行き来した?(アメリカ大陸の大交流)',
  beats:[
    {t:0,text:'北と南の大陸は、<b>海</b>でへだてられていた'},
    {t:5,text:'パナマの陸が<b>せり上がる</b>(約300万年前)'},
    {t:12.5,text:'<b>つながった</b>道を、動物が行き来する'},
    {t:16.5,text:'北→南へ入った属が<b>多め</b>'},
    {t:20,text:'南米の科の数は、<b>増えて</b>、また落ち着いた'}
  ],
  more:'Marshallほか(1982)は、北米と南米の陸の哺乳類の化石の記録をまとめ直しました。パナマの陸橋ができたのは約300万年前で、そのあと北と南で動物が入れ替わりました。論文の抄録によると、南米の陸の哺乳類の科の数は、交流の前の32から39まで増え、現在は35です。北米でも似た動きがあります。著者はこれを、島の種数は入れ替わりながら平衡に近づくというMacArthurとWilsonの理論と合う、と見ています。また、北米から南米に入った属のほうが、逆より多かったと報告しています。',
  caveat:'これは模式図です。大陸の形、動物の点の数や動きは実際のデータではありません。数字(32→39→35)は論文の抄録からで、本文の表までは照合していません。陸橋ができた時期と、動物が渡った時期は、のちの研究で見直されています(約1000万年前に一部の動物が渡った証拠もあります)。「平衡説と合う」は著者の解釈で、論文自身も、あとの時期の入れ替わりは平衡説で予想される形ではないと述べています。',
  source:{short:'Marshall et al. 1982, Science',cite:'Marshall, L. G., Webb, S. D., Sepkoski, J. J., Jr., & Raup, D. M. (1982). Mammalian evolution and the Great American Interchange. Science, 215(4538), 1351-1357. doi:10.1126/science.215.4538.1351',query:'Mammalian evolution and the Great American Interchange Marshall Webb Sepkoski Raup 1982'},
  init(W,H){
    const r=rng(82153),ns=[],sn=[],lf=[];
    for(let i=0;i<16;i++)ns.push({u:r(),sp:0.10+r()*0.06,o:(r()-0.5)*22,p:r()*6,st:r()*5});
    for(let i=0;i<8;i++)sn.push({u:r(),sp:0.09+r()*0.05,o:(r()-0.5)*22,p:r()*6,st:r()*6});
    for(let i=0;i<30;i++)lf.push({x:r(),y:r(),p:r()*6});
    return{ns,sn,lf};
  },
  draw(c,t,W,H,s){
    const top=H*0.1,nb=top+98,sT=top+196,bot=top+300,cx=W/2;
    // 海
    vgrad(c,0,top-6,W,bot-top+14,[[0,'#0e3a5c'],[0.5,'#12577a'],[1,'#0a2f4d']]);
    c.strokeStyle='rgba(180,230,255,0.12)';c.lineWidth=1;
    for(let k=0;k<5;k++){c.beginPath();for(let x=0;x<=W;x+=8){const y=nb+14+k*16+Math.sin(x*0.05+t*1.2+k)*1.5;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
    // 北の大陸(上)
    const land=(y0,y1,col,edge)=>{
      c.fillStyle=col;c.beginPath();c.moveTo(0,y0);c.lineTo(W,y0);
      c.lineTo(W,y1-6);c.quadraticCurveTo(W*0.78,y1+10,cx+30,y1);c.lineTo(cx-30,y1);c.quadraticCurveTo(W*0.22,y1+10,0,y1-8);c.closePath();c.fill();
      c.strokeStyle=edge;c.lineWidth=1.2;c.stroke();
    };
    land(top-6,nb,'#3a5a2e','rgba(170,230,150,0.5)');
    // 南の大陸(下): 上下反転で描く
    c.fillStyle='#2f6a46';c.beginPath();c.moveTo(cx-30,sT);c.lineTo(cx+30,sT);
    c.quadraticCurveTo(W*0.78,sT-10,W,sT+8);c.lineTo(W,bot+8);c.lineTo(0,bot+8);c.lineTo(0,sT+8);c.quadraticCurveTo(W*0.22,sT-10,cx-30,sT);c.closePath();c.fill();
    c.strokeStyle='rgba(170,235,170,0.5)';c.lineWidth=1.2;c.stroke();
    // 木の点
    s.lf.forEach(p=>{
      c.fillStyle='rgba(150,220,130,0.35)';
      c.fillRect(10+p.x*(W-20),top+p.y*70,2,2);
      c.fillStyle='rgba(130,225,170,0.35)';
      c.fillRect(10+p.x*(W-20),sT+16+p.y*(bot-sT-24),2,2);
    });
    // パナマの陸橋(せり上がる)
    const rise=sm(t,5,12);
    const bw=26*rise;
    if(rise>0.01){
      const y0=nb-2,y1=sT+2,span=y1-y0,vis=span*rise;
      // 北と南の両端から伸びてつながる
      c.fillStyle='#4b6b34';c.beginPath();c.rect(cx-bw/2,y0,bw,vis/2);c.fill();
      c.fillStyle='#3a7a4e';c.beginPath();c.rect(cx-bw/2,y1-vis/2,bw,vis/2);c.fill();
      c.strokeStyle='rgba(190,235,160,0.55)';c.lineWidth=1;
      c.strokeRect(cx-bw/2,y0,bw,vis/2);c.strokeRect(cx-bw/2,y1-vis/2,bw,vis/2);
    }
    // 動物(北→南が多い、南→北が少ない)
    const go=t-12;
    if(go>0){
      const span=sT-nb+16;
      s.ns.forEach(p=>{
        const k=((go-p.st*0.4)*p.sp);if(k<0)return;
        const u=k%1.35;const v=clamp(u/1.1);
        const x=cx+p.o*0.28+Math.sin(t*2+p.p)*2.2,y=nb-8+v*span;
        const a=u<1.1?1:0;if(!a)return;
        c.globalCompositeOperation='lighter';glow(c,x,y,8,'255,190,80',0.45);c.globalCompositeOperation='source-over';
        c.fillStyle='#ffd27a';c.fillRect(x-1.8,y-1.8,3.6,3.6);
      });
      s.sn.forEach(p=>{
        const k=((go-p.st*0.5)*p.sp);if(k<0)return;
        const u=k%1.5;const v=clamp(u/1.1);
        const x=cx+p.o*0.28+Math.sin(t*2+p.p)*2.2,y=sT+8-v*span;
        if(u>=1.1)return;
        c.globalCompositeOperation='lighter';glow(c,x,y,8,'110,235,230',0.42);c.globalCompositeOperation='source-over';
        c.fillStyle='#8ff3ea';c.fillRect(x-1.8,y-1.8,3.6,3.6);
      });
    }
    // ラベル
    txt(c,'北アメリカ',14,top+14,11,'rgba(215,245,200,0.9)','left');
    txt(c,'南アメリカ',14,bot-6,11,'rgba(210,250,225,0.9)','left');
    if(t>=5)txt(c,'パナマ',cx+bw/2+8,(nb+sT)/2+4,10.5,'rgba(235,245,200,'+sm(t,5,7)*(1-sm(t,19,19.5))+')','left');
    if(t<5)txt(c,'海',cx,(nb+sT)/2+4,11,'rgba(190,230,255,0.8)','center');
    if(t>=12&&t<20){
      txt(c,'北→南(多い)',W-14,nb+30,10.5,'rgba(255,215,140,'+sm(t,13,14)+')','right');
      txt(c,'南→北(少ない)',W-14,nb+46,10.5,'rgba(150,245,235,'+sm(t,14,15)+')','right');
    }
    // 科の数(抄録の数字): 32 → 39 → 35
    if(t>=19.5){
      const a=sm(t,19.5,21),f=sm(t,20,23);
      const bx=W-150,by=sT-16,sc=0.9;
      c.fillStyle='rgba(8,28,48,'+0.55*a+')';c.fillRect(bx-8,nb+12,148,sT-nb-24);
      txt(c,'南米の陸の哺乳類の科',bx+66,nb+26,9.5,'rgba(220,240,255,'+a+')','center');
      [[32,'前'],[39,'交流後'],[35,'今']].forEach((d,i)=>{
        const x=bx+4+i*46,h=d[0]*sc*f;
        c.fillStyle='rgba(150,225,170,'+0.9*a+')';c.fillRect(x,by-h,26,h);
        txt(c,String(d[0]),x+13,by-h-3,10,'rgba(235,250,235,'+a+')','center');
        txt(c,d[1],x+13,by+9,9,'rgba(210,230,245,'+a+')','center');
      });
    }
    c.shadowBlur=0;txt(c,'模式図(形・点の数は実測ではない)',W-12,bot-4,9,'rgba(225,238,250,0.85)','right');
  }
});

S.push({
  id:'germfree',pin:{t:12,text:'動きがちがう！'},hook:['腸の菌がいないと','マウスは変わる？'],tag:'腸の菌と脳・行動',dur:24,
  title:'腸の菌がいないマウスは、行動も脳も変わる?(無菌マウスの比較)',
  beats:[
    {t:0,text:'<b>無菌</b>のマウスと、ふつうのマウス'},
    {t:5,text:'同じ箱で、<b>歩き方</b>を見比べる'},
    {t:12.5,text:'無菌のほうが<b>活発</b>で、不安っぽさが少ない'},
    {t:16.5,text:'脳の遺伝子の働きも<b>ちがった</b>'},
    {t:20,text:'早く菌を入れると、脳の一部は<b>近づいた</b>'}
  ],
  more:'Diaz Heijtzほか(2011)は、腸内細菌のいない「無菌」のマウスと、ふつうの腸内細菌をもつマウスを比べました。論文の抄録によると、無菌のマウスのほうが運動量が多く、不安のような行動が少なめでした。運動や不安にかかわる脳の領域では、遺伝子の働き方もちがいました。さらに、生まれてから早い時期に腸内細菌をもたせた無菌マウスでは、線条体のたんぱく質(PSD-95とシナプトフィジン)の量がふつうのマウスに近づきました。著者は、腸内細菌が入ってくると、運動や不安にかかわる神経の回路に影響する信号が始まる、と考えています。',
  caveat:'これは模式図です。箱の大きさ、動きの軌跡、腸と脳をつなぐ線は、実際のデータや仕組みの証明ではありません。マウスでの1つの研究の抄録にもとづき、本文の数値・方法までは照合していません。人間に当てはめることは、この研究からは言えません。「不安のような行動」はマウスの行動テストでの指標で、感情そのものではありません。のちの研究での再現性や反論は未照合です。',
  source:{short:'Diaz Heijtz et al. 2011, PNAS',cite:'Diaz Heijtz, R., Wang, S., Anuar, F., Qian, Y., Bjorkholm, B., Samuelsson, A., Hibberd, M. L., Forssberg, H., & Pettersson, S. (2011). Normal gut microbiota modulates brain development and behavior. Proceedings of the National Academy of Sciences, 108(7), 3047-3052. doi:10.1073/pnas.1010529108',query:'Normal gut microbiota modulates brain development and behavior Diaz Heijtz 2011'},
  init(W,H){
    const r=rng(20110131),bac=[],nodes=[];
    for(let i=0;i<22;i++)bac.push({u:r(),sp:0.05+r()*0.05,o:(r()-0.5)*8,p:r()*6});
    for(let i=0;i<14;i++){const a=r()*TAU,d=Math.sqrt(r())*24;nodes.push({x:Math.cos(a)*d,y:Math.sin(a)*d*0.85,p:r()*6})}
    return{bac,nodes};
  },
  draw(c,t,W,H,s){
    const top=H*0.1,ay=top+44,ah=122,aw=156,ax=[16,188];
    vgrad(c,0,top-6,W,300,[[0,'#10202f'],[1,'#0b1622']]);
    const appear=sm(t,0.3,2);
    // 無菌=Lissajous(広く速い)、ふつう=壁ぞい(ゆっくり)
    const posGF=u=>({x:Math.sin(0.9*u+0.5*Math.sin(0.37*u)),y:Math.sin(1.3*u+1.0)});
    const posSP=u=>{
      const p=((0.11*u+0.12*Math.sin(0.8*u))%1+1)%1*4,e=Math.floor(p),f=p-e;
      const q=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]];
      const a=q[e],b=q[e+1];
      return{x:mix(a[0],b[0],f)*0.82,y:mix(a[1],b[1],f)*0.82};
    };
    const defs=[{fn:posGF,col:'255,200,90',name:'無菌'},{fn:posSP,col:'120,225,215',name:'ふつう'}];
    defs.forEach((d,i)=>{
      const x0=ax[i],cx=x0+aw/2,cy=ay+ah/2;
      c.fillStyle='rgba(20,40,58,'+0.9*appear+')';c.fillRect(x0,ay,aw,ah);
      c.strokeStyle='rgba(170,210,235,'+0.55*appear+')';c.lineWidth=1.2;c.strokeRect(x0,ay,aw,ah);
      txt(c,d.name,cx,ay-8,12,'rgba(235,245,255,'+appear+')','center','700');
      const pt=u=>{const p=d.fn(u);return{x:cx+p.x*(aw/2-12),y:cy+p.y*(ah/2-12)}};
      if(t>=5){
        const u=t-5;
        for(let k=40;k>=1;k--){
          const uu=u-k*0.15;if(uu<0)continue;const q=pt(uu);
          c.fillStyle='rgba('+d.col+','+0.30*(1-k/40)+')';c.beginPath();c.arc(q.x,q.y,2.2,0,TAU);c.fill();
        }
        const q=pt(u),q2=pt(u+0.05),ang=Math.atan2(q2.y-q.y,q2.x-q.x);
        c.globalCompositeOperation='lighter';glow(c,q.x,q.y,12,d.col,0.4);c.globalCompositeOperation='source-over';
        c.save();c.translate(q.x,q.y);c.rotate(ang);
        c.fillStyle='rgb('+d.col+')';c.beginPath();c.ellipse(0,0,6.5,3.6,0,0,TAU);c.fill();
        c.beginPath();c.arc(6,0,2.6,0,TAU);c.fill();
        c.strokeStyle='rgba('+d.col+',0.8)';c.lineWidth=1;c.beginPath();c.moveTo(-6.5,0);c.quadraticCurveTo(-11,3,-14,-1);c.stroke();
        c.restore();
      }
    });
    // 下の模式図: 腸 → 脳
    const gy=top+228,bx0=26;
    const ph=sm(t,14.5,16.5);
    c.globalAlpha=ph;
    // 腸(波うつ管)
    c.strokeStyle='rgba(235,170,140,0.75)';c.lineWidth=9;c.lineCap='round';
    c.beginPath();for(let x=0;x<=130;x+=4){const y=gy+Math.sin(x*0.09)*9;x?c.lineTo(bx0+x,y):c.moveTo(bx0+x,y)}c.stroke();
    c.strokeStyle='rgba(60,30,25,0.6)';c.lineWidth=5;
    c.beginPath();for(let x=0;x<=130;x+=4){const y=gy+Math.sin(x*0.09)*9;x?c.lineTo(bx0+x,y):c.moveTo(bx0+x,y)}c.stroke();
    // 腸の菌(つぶ)
    s.bac.forEach(b=>{
      const x=bx0+((b.u+t*b.sp)%1)*130,y=gy+Math.sin((x-bx0)*0.09)*9+b.o*0.4;
      c.fillStyle='rgba(150,245,170,0.9)';c.fillRect(x-1.4,y-1.4,2.8,2.8);
    });
    txt(c,'腸の菌',bx0+65,gy+26,10.5,'rgba(235,225,215,0.95)','center');
    // 脳(模式)
    const bxn=272,byn=gy;
    c.strokeStyle='rgba(190,200,255,0.6)';c.lineWidth=1.4;c.fillStyle='rgba(60,70,120,0.4)';
    c.beginPath();c.ellipse(bxn,byn,38,30,0,0,TAU);c.fill();c.stroke();
    const on=sm(t,16.5,18);
    s.nodes.forEach((n,i)=>{
      const pul=0.5+0.5*Math.sin(t*3+n.p);
      c.globalCompositeOperation='lighter';glow(c,bxn+n.x,byn+n.y,7,'160,170,255',0.15+0.3*on*pul);c.globalCompositeOperation='source-over';
      c.fillStyle='rgba(200,210,255,'+(0.55+0.4*on)+')';c.fillRect(bxn+n.x-1.2,byn+n.y-1.2,2.4,2.4);
    });
    // 線条体(最後に強調)
    const hi=sm(t,20,21.5);
    if(hi>0){
      c.strokeStyle='rgba(255,215,120,'+0.9*hi+')';c.lineWidth=1.6;c.beginPath();c.ellipse(bxn+10,byn+4,13,9,0,0,TAU);c.stroke();
      c.globalCompositeOperation='lighter';glow(c,bxn+10,byn+4,22,'255,200,90',0.35*hi);c.globalCompositeOperation='source-over';
      txt(c,'線条体',bxn+10,byn-22,10,'rgba(255,225,150,'+hi+')','center');
    }
    txt(c,'脳',bxn,byn+41,10.5,'rgba(215,220,255,0.95)','center');
    // 腸→脳の信号(模式)
    if(t>=16.5){
      for(let i=0;i<5;i++){
        const u=((t*0.35+i/5)%1);
        const x=bx0+140+u*(bxn-38-bx0-146),y=gy;
        c.globalCompositeOperation='lighter';glow(c,x,y,6,'255,210,120',0.5*on);c.globalCompositeOperation='source-over';
      }
    }
    c.globalAlpha=1;
    c.shadowBlur=0;txt(c,'模式図(軌跡・線は実測ではない)',W-12,top+287,9,'rgba(225,238,250,0.85)','right');
  }
});

S.push({
  id:'honeyguide',pin:{t:12,text:'こたえた！'},hook:['野生の鳥は、','人の声に応える？'],tag:'鳥と人の協力',dur:24,
  title:'ミツオシエは、蜂蜜ハンターを巣へ案内する',
  beats:[
    {t:0,text:'<b>ミツオシエ</b>(鳥)と<b>蜂蜜ハンター</b>'},
    {t:4.5,text:'<b>ほかの音</b>では来にくい'},
    {t:10,text:'ハンターが<b>特別な呼び声</b>を出すと…'},
    {t:12.5,text:'鳥が<b>こたえて</b>巣へ案内する'},
    {t:18,text:'案内される割合が<b>約33→66%</b>'}
  ],
  more:'モザンビークの蜂蜜ハンターが出す特別な呼び声を、野生のオオミツオシエに実験で聞かせた研究です。ほかの動物や人の音と比べると、案内してもらえる確率が約33%から約66%、蜂の巣を見つける確率が約17%から約54%に上がりました。著者は、野生動物が人の「協力の合図」に適応的に応えている例だと結論しています。',
  caveat:'これは模式図です。鳥や人の動き、場所の絵は実測ではありません。数字は論文の抄録にある「約」の値で、モザンビークでの実験の結果です。他の地域でも同じかどうかは、この動画では確かめていません。「鳥が呼び声の意味を理解している」とまでは、この動画は言っていません。',
  source:{short:'Spottiswoode et al. 2016, Science',cite:'Spottiswoode, C.N., Begg, K.S., Begg, C.M. (2016). Reciprocal signaling in honeyguide-human mutualism. Science, 353(6297), 387. doi:10.1126/science.aaf4885',query:'Reciprocal signaling in honeyguide-human mutualism Spottiswoode 2016'},
  init(W,H){const r=rng(77);
    return{
      stars:mkStars(18,W,H*0.3,5),
      grass:Array.from({length:40},()=>({x:r()*W,h:3+r()*6,p:r()*6})),
      bees:Array.from({length:12},()=>({a:r()*TAU,r:4+r()*9,sp:2+r()*3}))
    }},
  draw(c,t,W,H,s){
    const gy=H*0.40;
    // 夕方の空
    vgrad(c,0,0,W,gy,[[0,'#1c1830'],[0.55,'#5a3a4a'],[1,'#c98a55']]);
    stars(c,W,H,s.stars,t,gy*0.45);
    c.globalCompositeOperation='lighter';glow(c,80,gy-6,70,'255,190,110',0.35);c.globalCompositeOperation='source-over';
    // 地面
    vgrad(c,0,gy,W,H*0.62-gy,[[0,'#2a1d1a'],[1,'#120c0b']]);
    c.strokeStyle='rgba(120,160,80,.55)';c.lineWidth=1;
    s.grass.forEach(g=>{const sw=Math.sin(t*1.2+g.p)*1.5;c.beginPath();c.moveTo(g.x,gy+2);c.lineTo(g.x+sw,gy+2-g.h);c.stroke()});
    // アカシア風の木と巣
    const tx=292;
    c.strokeStyle='#1d130f';c.fillStyle='#1d130f';c.lineWidth=5;c.lineCap='round';
    c.beginPath();c.moveTo(tx,gy+2);c.lineTo(tx-2,gy-38);c.stroke();
    c.lineWidth=3;c.beginPath();c.moveTo(tx-2,gy-34);c.lineTo(tx-34,gy-48);c.moveTo(tx-2,gy-34);c.lineTo(tx+30,gy-50);c.stroke();
    c.beginPath();c.ellipse(tx-4,gy-56,46,12,0,0,TAU);c.fill();
    const hx0=tx-24,hy0=gy-38;
    c.fillStyle='#8a5a22';c.beginPath();c.ellipse(hx0,hy0+6,6,9,0,0,TAU);c.fill();
    const found=sm(t,17,19);
    s.bees.forEach(b=>{
      const x=hx0+Math.cos(t*b.sp+b.a)*b.r,y=hy0+6+Math.sin(t*b.sp*1.3+b.a)*b.r*0.8;
      c.fillStyle='rgba(255,215,90,'+(0.35+0.55*found)+')';c.fillRect(x-1,y-1,2,2);
    });
    if(found>0){c.globalCompositeOperation='lighter';glow(c,hx0,hy0+6,26,'255,200,80',0.35*found);c.globalCompositeOperation='source-over'}
    // ハンター(位置)
    const hx=t<12?mix(46,92,t/12):mix(92,224,sm(t,12.5,19.5));
    const wk=(t<12?1:(t>12.5&&t<19.5?1:0))*Math.sin(t*5);
    c.strokeStyle='#0d0908';c.fillStyle='#0d0908';c.lineWidth=3;c.lineCap='round';
    c.beginPath();c.arc(hx,gy-30,4.5,0,TAU);c.fill();
    c.beginPath();c.moveTo(hx,gy-25);c.lineTo(hx,gy-11);c.stroke();
    c.beginPath();c.moveTo(hx,gy-11);c.lineTo(hx-4*wk,gy+1);c.moveTo(hx,gy-11);c.lineTo(hx+4*wk,gy+1);c.stroke();
    c.beginPath();c.moveTo(hx,gy-22);c.lineTo(hx+8,gy-16);c.stroke();
    // 鳥(位置)
    const off=hx+28;
    let bx,by;
    if(t<4){bx=off+Math.sin(t*2)*4;by=gy-50+Math.sin(t*3)*3}
    else if(t<10){const u=sm(t,4,9);bx=off-52*u+Math.sin(t*2)*4;by=gy-50-8*u+Math.sin(t*3)*3}
    else if(t<12.5){const u=sm(t,10,12.4);bx=mix(off-52,off,u);by=gy-58+8*u+Math.sin(t*3)*3}
    else{const u=sm(t,12.5,19);bx=mix(off,tx-26,u)+Math.sin(t*2)*2;by=mix(gy-50,gy-52,u)-Math.sin(u*Math.PI*6)*4}
    const flap=Math.sin(t*(t>12.5&&t<19?22:14))*5;
    c.fillStyle='#f4e7c8';c.strokeStyle='#f4e7c8';c.lineWidth=2;
    c.beginPath();c.ellipse(bx,by,9,5,0,0,TAU);c.fill();c.beginPath();c.arc(bx+8,by-2,3.2,0,TAU);c.fill();
    c.beginPath();c.moveTo(bx-1,by);c.lineTo(bx-7,by-flap*1.4-6);c.moveTo(bx+1,by);c.lineTo(bx+7,by-flap*1.4-6);c.stroke();
    c.globalCompositeOperation='lighter';glow(c,bx,by,13,'255,235,190',0.3);c.globalCompositeOperation='source-over';
    // 音の輪(ハンターの声)
    function ring(t0,rgb,w){
      const d=t-t0;if(d<0||d>1.6)return;
      const r=6+d*28,a=(1-d/1.6)*0.85;
      c.strokeStyle='rgba('+rgb+','+a+')';c.lineWidth=w;c.beginPath();c.arc(hx+5,gy-30,r,0,TAU);c.stroke();
    }
    ring(5.3,'160,160,170',1.4);ring(7.3,'160,160,170',1.4);
    ring(10.4,'255,210,110',2);ring(11.2,'255,210,110',2);ring(12,'255,210,110',2.4);ring(12.8,'255,210,110',2);
    // ラベル
    if(t>=4.5&&t<9.8)txt(c,'ほかの音',W/2,H*0.08,13,'rgba(200,200,215,'+sm(t,4.5,5.5)*(1-sm(t,9,9.8))+')','center');
    if(t>=10.2&&t<17)txt(c,'特別な呼び声',W/2,H*0.08,13,'rgba(255,220,140,'+sm(t,10.2,11)*(1-sm(t,16,17))+')','center');
    txt(c,'模式図',W-12,H*0.6,10,'rgba(225,238,250,.8)','right');
    // 結果(抄録の数値)
    const fb=sm(t,17.5,19);
    if(fb>0){
      const rows=[['案内された',33,66],['巣を見つけた',17,54]];
      rows.forEach((rw,i)=>{
        const y=H*0.455+i*H*0.07;
        txt(c,rw[0],12,y,11,'rgba(235,230,225,'+fb+')','left');
        c.fillStyle='rgba(150,150,165,'+0.85*fb+')';c.fillRect(88,y-5,rw[1]*1.9*fb,4.5);
        c.fillStyle='rgba(255,205,100,'+0.95*fb+')';c.fillRect(88,y+0.5,rw[2]*1.9*fb,4.5);
        txt(c,'約'+rw[1]+'%',92+rw[1]*1.9,y-3,9.5,'rgba(200,200,215,'+fb+')','left');
        txt(c,'約'+rw[2]+'%',92+rw[2]*1.9,y+3,9.5,'rgba(255,225,150,'+fb+')','left');
      });
      txt(c,'灰=ほかの音 / 金=呼び声(実験)',12,H*0.455+H*0.14+2,9.5,'rgba(225,238,250,'+0.85*fb+')','left');
    }
  }
});

S.push({
  id:'salmon',pin:{t:12,text:'森にとけた！'},hook:['サケの体が、','森の木になる？'],tag:'海と森のつながり',dur:24,
  title:'サケがはこぶ海の窒素は、川ぞいの森に入る',
  beats:[
    {t:0,text:'海で育った<b>サケ</b>が川をのぼる'},
    {t:5,text:'産卵して<b>力つきる</b>'},
    {t:9,text:'体の<b>窒素</b>が川と土にとけ出す'},
    {t:12.5,text:'川ぞいの木が<b>それを吸う</b>'},
    {t:18,text:'トウヒの葉の窒素の<b>約24%</b>がサケ由来'}
  ],
  more:'アラスカ南東部の2つの川で、窒素の同位体を使って調べた研究です。サケが産卵する場所の近くの木や草は、葉の窒素の約22〜24%をサケから得ていました。ベイトウヒは、産卵場所の近くでは幹が太くなる速さが約3倍以上でした。著者は、直径50cmに達するのに産卵場所で約86年、サケのいない対照地点で約307年かかる計算だとしています。',
  caveat:'これは模式図です。サケや木の絵は実測ではなく、数字は論文の本文の値(約)です。調べたのは2つの川で、各川の産卵場所と対照地点を1か所ずつ比べたものです。葉の窒素の同位体比と木の成長の速さは直接は対応しておらず、「サケが木を育てた」という因果は著者の推定の部分があります。川の環境へのよい循環(大きな倒木が増えてサケの住みかが良くなる)も、実測ではなく推定です。',
  source:{short:'Helfield & Naiman 2001, Ecology',cite:'Helfield, J.M., Naiman, R.J. (2001). Effects of salmon-derived nitrogen on riparian forest growth and implications for stream productivity. Ecology, 82(9), 2403-2409.',query:'Effects of salmon-derived nitrogen on riparian forest growth and implications for stream productivity Helfield Naiman 2001'},
  init(W,H){const r=rng(31);
    return{
      fish:Array.from({length:16},()=>({u:r(),sp:0.05+r()*0.04,o:(r()-0.5)*14,p:r()*6})),
      n:Array.from({length:46},()=>({u:r(),side:r()<0.5?-1:1,d:r(),p:r()*6,o:r()}))
    }},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.58;
    vgrad(c,0,top-4,W,bot-top+8,[[0,'#0e2236'],[1,'#10261c']]);
    // 川の中心線(上=海 → 下=上流ではなく、手前から奥へ)
    const rv=u=>[mix(180,150,u)+Math.sin(u*5)*14,mix(bot-6,top+34,u)];
    // 木(左=サケがいる側、右=いない対照側の表示用)
    const feed=sm(t,12,18);
    const trees=[];
    for(let i=0;i<7;i++){const u=0.1+i*0.13,[rx,ry]=rv(u);trees.push([rx-54-(i%2)*14,ry,1,i]);}
    for(let i=0;i<4;i++){const u=0.14+i*0.2,[rx,ry]=rv(u);trees.push([rx+60+(i%2)*10,ry,0,i]);}
    trees.sort((a,b)=>a[1]-b[1]).forEach(([x,y,fed,i])=>{
      const k=fed?1+0.55*feed:0.9;
      const h=(14+i*1.2)*k;
      c.fillStyle='#2a1d12';c.fillRect(x-1,y-4,2,5);
      c.fillStyle=fed?lerpColor([28,74,50],[46,130,78],feed):'#1d4a35';
      c.beginPath();c.moveTo(x,y-4-h);c.lineTo(x-h*0.38,y-3);c.lineTo(x+h*0.38,y-3);c.fill();
    });
    // 川
    c.strokeStyle='#244e74';c.lineWidth=16;c.lineCap='round';c.beginPath();
    for(let i=0;i<=24;i++){const [x,y]=rv(i/24);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    c.strokeStyle='#2d6296';c.lineWidth=10;c.beginPath();
    for(let i=0;i<=24;i++){const [x,y]=rv(i/24);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    // サケ: 手前から奥へのぼる。5〜9秒で産卵地点に集まり、色が薄れる
    const spawn=sm(t,5,9);
    s.fish.forEach(f=>{
      const u=clamp(f.u*0.15+sm(t,0,5.5)*0.65+ (t>5?0.05:0));
      const [x,y]=rv(u);
      const wob=Math.sin(t*6+f.p)*1.5;
      const al=1-0.7*sm(t,8,12);
      c.fillStyle='rgba(255,140,110,'+al+')';
      c.beginPath();c.ellipse(x+f.o*0.4+wob,y+f.o*0.3,4.5,1.8,0.9,0,TAU);c.fill();
    });
    // 窒素の粒(金)が川から木へ
    const rel=sm(t,8.5,12);
    s.n.forEach(q=>{
      const [rx,ry]=rv(0.35+q.u*0.4);
      const tx=rx+q.side*(48+q.d*20),ty=ry-8;
      const m=sm(t,9+q.o*3,12.5+q.o*3);
      const x=mix(rx,tx,m),y=mix(ry,ty,m)-Math.sin(m*Math.PI)*8;
      const a=rel*(q.side<0?0.95:0.12)*(0.6+0.4*Math.sin(t*3+q.p));
      c.globalCompositeOperation='lighter';glow(c,x,y,5,'255,210,100',a);c.globalCompositeOperation='source-over';
    });
    c.globalCompositeOperation='lighter';
    const [px,py]=rv(0.5);
    glow(c,px,py,34,'255,200,90',0.28*sm(t,11,13)*(1-sm(t,16,19)));
    c.globalCompositeOperation='source-over';
    if(t<5)txt(c,'海から川へ',W/2,H*0.135,13,'rgba(200,225,245,'+sm(t,0,1)+')','center');
    if(t>=12&&t<18)txt(c,'窒素が木へ',W/2,H*0.135,13,'rgba(255,225,150,'+sm(t,12,13)*(1-sm(t,17,18))+')','center');
    txt(c,'模式図',W-12,H*0.6,10,'rgba(225,238,250,.8)','right');
    const fb=sm(t,18,20);
    if(fb>0){
      const rows=[['産卵地点の近く',86,'#ffcc66'],['サケのいない地点',307,'#9aa0b0']];
      txt(c,'直径50cmに達する年数(推定)',12,H*0.465,10.5,'rgba(235,235,240,'+fb+')','left');
      rows.forEach((rw,i)=>{
        const y=H*0.51+i*H*0.045;
        txt(c,rw[0],12,y,10,'rgba(235,230,225,'+fb+')','left');
        c.globalAlpha=0.95*fb;c.fillStyle=rw[2];c.fillRect(108,y-5,rw[1]*0.55*fb,5);c.globalAlpha=1;
        txt(c,'約'+rw[1]+'年',112+rw[1]*0.55*fb,y,9.5,'rgba(235,235,240,'+fb+')','left');
      });
    }
  }
});

// ---- ヘリコニウス(蝶の羽の柄の遺伝子) ----
function butterfly(c,x,y,sc,flap,bandRGB,bandA,baseRGB){
  const f=0.35+0.65*Math.abs(Math.cos(flap));
  c.save();c.translate(x,y);c.scale(sc,sc);
  [-1,1].forEach(d=>{
    c.save();c.scale(d*f,1);
    c.fillStyle='rgb('+baseRGB+')';c.shadowColor='rgba('+bandRGB+',0.6)';c.shadowBlur=8;
    c.beginPath();c.ellipse(10,-6,11,6.5,-0.5,0,TAU);c.fill();
    c.beginPath();c.ellipse(8,6,7,5,0.5,0,TAU);c.fill();
    c.shadowBlur=0;
    c.fillStyle='rgba('+bandRGB+','+bandA+')';
    c.beginPath();c.ellipse(11,-6,6.5,2.4,-0.5,0,TAU);c.fill();
    c.fillStyle='rgba(245,245,235,.75)';
    c.beginPath();c.arc(17,-9,0.9,0,TAU);c.arc(15,-11,0.9,0,TAU);c.fill();
    c.restore();
  });
  c.strokeStyle='#e8e0d0';c.lineWidth=1.6;c.lineCap='round';
  c.beginPath();c.moveTo(0,-9);c.lineTo(0,9);c.stroke();
  c.lineWidth=0.8;c.beginPath();c.moveTo(0,-9);c.lineTo(-4,-15);c.moveTo(0,-9);c.lineTo(4,-15);c.stroke();
  c.restore();
}
S.push({
  id:'heliconius',pin:{t:13,text:'柄が移った！'},hook:['ちがう種から、','羽の柄を借りた？'],tag:'種の境界でおきること',dur:24,
  title:'ヘリコニウスの蝶は、種のあいだで羽の柄の遺伝子をやりとりしている',
  beats:[
    {t:0,text:'同じ森にすむ、近い<b>3種の蝶</b>'},
    {t:5,text:'羽の<b>赤い柄</b>は、ゲノムのある領域で決まる'},
    {t:9,text:'種のあいだで<b>交雑</b>が起きる'},
    {t:12.5,text:'その領域が、となりの種に<b>うつった</b>形跡'},
    {t:18,text:'ゲノム全体では<b>約2〜5%</b>が交換と推定'}
  ],
  more:'ヘリコニウスは、毒をもつ南米の蝶です。2012年、研究チームはHeliconius melpomeneのゲノムを読み、H. melpomene・H. timareta・H. elevatus の3種を調べました。赤い柄を決める領域では、遺伝子の系統が「種」ではなく「柄」ごとにまとまり、種のあいだで遺伝子が移ったと考えるのが最も自然だと報告しています。ゲノム全体では、2〜5%ほどが交換されたと見積もられました。',
  caveat:'これは模式図です。蝶・遺伝子・うつる向きは単純化した絵で、実測ではありません。論文は「交雑による遺伝子の移動が最もよく説明できる」という推定で、直接の証明ではありません。黄色の柄の領域では、2つの比較のうち片方で有意ではありませんでした。ゲノムの約4%の領域を調べた解析も含みます。2〜5%はD統計からの見積もりです。',
  source:{short:'Heliconius Genome Consortium 2012, Nature',cite:'The Heliconius Genome Consortium (2012). Butterfly genome reveals promiscuous exchange of mimicry adaptations among species. Nature, 487(7405), 94-98. doi:10.1038/nature11041',query:'Butterfly genome reveals promiscuous exchange of mimicry adaptations among species'},
  init(W,H){const r=rng(41);
    return{
      sp:Array.from({length:26},()=>({a:r(),o:r(),p:r()*6,y:(r()-0.5)*18}))
    }},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.58;
    vgrad(c,0,top-4,W,bot-top+8,[[0,'#10202c'],[1,'#0d2a22']]);
    // 近づいて出会う(5〜10秒)→ 離れる
    const meet=sm(t,4.5,9.5)*(1-sm(t,16,20)*0.6);
    const yb=top+(bot-top)*0.30;
    const lx=mix(88,138,meet),rx=mix(272,222,meet);
    const swap=sm(t,14,17.5);
    const bandL=[mix(240,236,swap),mix(205,64,swap),mix(80,52,swap)].map(Math.round).join(',');
    butterfly(c,lx,yb+Math.sin(t*1.3)*3,1.9,t*9,bandL,0.95,'28,24,30');
    butterfly(c,rx,yb+Math.cos(t*1.2)*3,1.9,t*9+1.7,'236,64,52',0.95,'28,24,30');
    txt(c,'H. melpomene',88,yb+36,9.5,'rgba(225,235,245,.8)','center',600);
    txt(c,'H. timareta',272,yb+36,9.5,'rgba(225,235,245,.8)','center',600);
    // 染色体(ゲノムの1本)を模した棒。赤い領域=柄を決める領域
    const by=top+(bot-top)*0.70;
    const bw=130,lx0=23,rx0=207,seg=[0.58,0.78];
    const hi=sm(t,5,7);
    [[lx0,0],[rx0,1]].forEach(([x0,isR])=>{
      c.fillStyle='rgba(120,140,160,.35)';c.fillRect(x0,by-4,bw,8);
      const col=isR?'rgba(236,64,52,':'rgba('+bandL+',';
      const a=isR?0.55+0.45*hi:(0.35+0.45*hi);
      c.fillStyle=col+a+')';c.fillRect(x0+bw*seg[0],by-4,bw*(seg[1]-seg[0]),8);
      c.strokeStyle='rgba(200,215,230,.4)';c.lineWidth=1;c.strokeRect(x0,by-4,bw,8);
    });
    if(t>=5&&t<12)txt(c,'柄を決める領域',W/2,by+22,10,'rgba(255,215,200,'+sm(t,5,6)*(1-sm(t,11,12))+')','center');
    // 赤い領域が右の棒から左の棒へうつる粒
    const mv=sm(t,12.5,16.5);
    c.globalCompositeOperation='lighter';
    s.sp.forEach(q=>{
      const m=clamp((mv*1.3)-q.o*0.3);
      if(m<=0||m>=1)return;
      const sx=rx0+bw*mix(seg[0],seg[1],q.a),ex=lx0+bw*mix(seg[0],seg[1],q.a);
      const x=mix(sx,ex,m),y=by+q.y*Math.sin(m*Math.PI)*-1.2-Math.sin(m*Math.PI)*16;
      glow(c,x,y,6,'255,110,90',0.9*Math.sin(m*Math.PI)*(0.7+0.3*Math.sin(t*5+q.p)));
    });
    glow(c,lx0+bw*0.68,by,28,'255,110,90',0.55*sm(t,15.5,16.8)*(1-sm(t,18,20)));
    c.globalCompositeOperation='source-over';
    txt(c,'模式図',W-12,H*0.6,10,'rgba(225,238,250,.8)','right');
    // 結果の表示
    const fb=sm(t,18.5,20.5);
    if(fb>0){
      txt(c,'ゲノム全体で入れ替わった割合(推定)',12,H*0.49,10.5,'rgba(235,235,240,'+fb+')','left');
      const y=H*0.53,w=300;
      c.fillStyle='rgba(120,140,160,'+0.4*fb+')';c.fillRect(30,y-5,w,10);
      c.fillStyle='rgba(255,130,100,'+0.95*fb+')';c.fillRect(30+w*0.02,y-5,w*0.03*fb,10);
      txt(c,'約2〜5%',30,y+16,10.5,'rgba(255,200,180,'+fb+')','left');
    }
  }
});

S.push({
  id:'lake',pin:{t:13,text:'水が澄んだ！'},hook:['大きな魚を入れると、','湖の水が澄む？'],tag:'食う・食われるの連鎖',dur:24,
  title:'湖では、大きな魚の増減が、藻の量まで変えうる',
  beats:[
    {t:0,text:'緑にごった湖。小魚が<b>ミジンコ</b>を食べている'},
    {t:5,text:'そこへ、小魚を食べる<b>大きな魚</b>が増える'},
    {t:9,text:'小魚が<b>減る</b>'},
    {t:12.5,text:'ミジンコが<b>増えて大きく</b>なり、藻を食べる'},
    {t:18,text:'<b>4段</b>のつながりが、上から下へ伝わる'}
  ],
  more:'1985年、Carpenter らは湖の生態系を「大きな魚→小魚→動物プランクトン→植物プランクトン」の4段で整理しました。大きな魚が増えると小魚が減り、小魚に食べられていた大きめの動物プランクトンが増えて、藻(植物プランクトン)が食べられて減る、という流れです。小魚を取り除いた複数の湖で、プランクトンが大きくなり、藻が減り、水の透明度が上がった例が集められています。栄養分(リン)の量が土台であることは変わらず、食物網の効果とは「補い合う」関係だと著者は述べています。',
  caveat:'これは模式図です。魚・プランクトンの数や動きは単純化した絵で、実測ではありません。論文は、シミュレーションと過去の実験をまとめた概念的な総説で、藻の生産量はこの連鎖で増えることも減ることもあると述べています。栄養分が上限をきめ、効果が出るまでにも時間差があります。',
  source:{short:'Carpenter, Kitchell & Hodgson 1985, BioScience',cite:'Carpenter, S. R., Kitchell, J. F., & Hodgson, J. R. (1985). Cascading trophic interactions and lake productivity. BioScience, 35(10), 634-639.',query:'Cascading trophic interactions and lake productivity Carpenter Kitchell Hodgson 1985'},
  init(W,H){const r=rng(77);
    return{
      sf:Array.from({length:8},()=>({x:r()*W,y:r(),sp:14+r()*14,o:r(),p:r()*6})),
      zo:Array.from({length:34},()=>({x:r()*W,y:r(),o:r(),p:r()*6})),
      ph:Array.from({length:140},()=>({x:r()*W,y:r(),o:r(),p:r()*6}))
    }},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.44,h=bot-top;
    c.fillStyle='#000';c.fillRect(0,0,W,H);
    vgrad(c,0,top,W,h,[[0,'#123a4a'],[1,'#0a2230']]);
    const algae=1-0.85*sm(t,12,18);
    c.fillStyle='rgba(70,160,70,'+(0.42*algae)+')';c.fillRect(0,top,W,h);
    // 植物プランクトン
    s.ph.forEach(q=>{
      if(q.o>algae)return;
      const x=(q.x+Math.sin(t*0.5+q.p)*6+W)%W,y=top+6+q.y*(h-12);
      c.fillStyle='rgba(120,210,90,.75)';c.fillRect(x,y,2,2);
    });
    // 動物プランクトン(大きくなり、増える)
    const zg=sm(t,11,17),zs=mix(1.5,3.2,zg),zc=mix(0.35,1,zg);
    c.globalCompositeOperation='lighter';
    s.zo.forEach(q=>{
      if(q.o>zc)return;
      const x=(q.x+t*4*(q.p-3)/3+W*2)%W,y=top+8+q.y*(h-16)+Math.sin(t*1.4+q.p)*4;
      glow(c,x,y,zs*3.2,'255,230,170',0.55);
      c.fillStyle='rgba(255,236,190,.95)';c.beginPath();c.ellipse(x,y,zs,zs*0.8,0,0,TAU);c.fill();
    });
    c.globalCompositeOperation='source-over';
    // 小魚
    s.sf.forEach(q=>{
      const a=1-sm(t,9+q.o*3.5,10.2+q.o*3.5);
      if(a<=0)return;
      const x=(q.x+t*q.sp)%(W+40)-20,y=top+14+q.y*(h-28)+Math.sin(t*2+q.p)*3;
      fish(c,x,y,0.9,1,'rgba(200,225,235,'+a+')');
    });
    // 大きな魚(5〜9秒に入ってきて、そのあと泳ぎ回る)
    const bx0=mix(-40,170,sm(t,5,9));
    const bx=t<9?bx0:170+Math.sin((t-9)*0.7)*70,by=top+h*0.5+Math.sin(t*0.9)*12;
    if(t>=4.5)fish(c,bx,by,2.6,t<9?1:Math.cos((t-9)*0.7)>=0?1:-1,'rgba(255,170,90,'+sm(t,4.5,5.5)+')');
    txt(c,'模式図',W-12,top+h+12,10,'rgba(225,238,250,.8)','right');
    // 4段のつながり
    const y0=H*0.485,gap=H*0.043,fb=sm(t,17,19);
    const rows=[['大きな魚','rgba(255,170,90,','↑'],['小魚','rgba(200,225,235,','↓'],['動物プランクトン','rgba(255,236,190,','↑'],['藻(植物プランクトン)','rgba(120,210,90,','↓']];
    rows.forEach((r,i)=>{
      const a=sm(t,4+i*0.1,5)*0.9+0.1;
      c.fillStyle=r[1]+a+')';c.beginPath();c.arc(34,y0+i*gap,4,0,TAU);c.fill();
      txt(c,r[0],48,y0+i*gap,11,'rgba(235,238,245,'+a+')','left',600);
      if(fb>0)txt(c,r[2]+(r[2]==='↑'?' 増える':' 減る'),W-30,y0+i*gap,11,r[1]+fb+')','right',700);
    });
  }
});

S.push({
  id:'sanction',pin:{t:12,text:'はんぶんに減った！'},hook:['働かない菌には、','豆が罰を与える？'],tag:'マメ科 × 根粒菌の取り引き',dur:24,
  title:'ダイズは、窒素を作らない根粒菌の子孫を減らしていた',
  beats:[
    {t:0,text:'ダイズの根のこぶ(<b>根粒</b>)に、菌がすむ'},
    {t:4,text:'菌は空気の<b>窒素</b>を、豆の栄養に変える'},
    {t:7,text:'片方の根だけ、窒素の無い空気に<b>かえる</b>'},
    {t:12,text:'働けない根粒の菌は、<b>約半分</b>に'},
    {t:18,text:'豆が<b>働かない菌をえらんで</b>罰する？'}
  ],
  more:'マメ科の根には、窒素を栄養に変える根粒菌がすみます。菌は働くのにコストがかかるため、サボる菌が得をしてしまわないかが謎でした。2003年、Kiers らは、ダイズの根の片側だけを窒素のない空気(アルゴンと酸素)に置いて、菌が窒素を作れない状態にしました。すると、その根粒の菌の子孫の数は約50%減ったと報告しています。豆が、働かない菌に不利になるようにしている「制裁」で、この助け合いが保たれているのではないか、という考えです。',
  caveat:'これは模式図です。根粒・菌の数や動きは単純化した絵で、実測ではありません。実験は、ダイズと根粒菌の1組での結果です。窒素のない空気という人工的な条件で働けなくしたもので、自然のサボり菌を調べたものではありません。「約50%減」は抄録の値で、仕組みは酸素の供給の減少が関わるかもしれない、という著者の示唆です。ほかの共生にもあてはまるかは未確認です。',
  source:{short:'Kiers et al. 2003, Nature',cite:'Kiers, E. T., Rousseau, R. A., West, S. A., & Denison, R. F. (2003). Host sanctions and the legume-rhizobium mutualism. Nature, 425(6953), 78-81. doi:10.1038/nature01931',query:'Host sanctions and the legume-rhizobium mutualism Kiers 2003'},
  init(W,H){const r=rng(88);
    const mk=()=>Array.from({length:3},()=>Array.from({length:12},()=>({a:r()*TAU,d:r(),o:r(),p:r()*6})));
    return{L:mk(),R:mk()}},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.50,h=bot-top;
    c.fillStyle='#000';c.fillRect(0,0,W,H);
    vgrad(c,0,top,W,h,[[0,'#2a2018'],[1,'#17110c']]);
    // 茎と根
    const cx=W/2,sy=top+8,ry=top+h*0.2;
    c.strokeStyle='rgb(110,170,90)';c.lineWidth=3;c.lineCap='round';
    c.beginPath();c.moveTo(cx,sy);c.lineTo(cx,ry);c.stroke();
    c.strokeStyle='rgb(150,115,80)';c.lineWidth=2;
    const nod=[[[78,top+h*0.45],[112,top+h*0.62],[62,top+h*0.78]],[[282,top+h*0.45],[248,top+h*0.62],[298,top+h*0.78]]];
    [0,1].forEach(k=>{
      const sg=k?1:-1;
      c.beginPath();c.moveTo(cx,ry);c.quadraticCurveTo(cx+sg*50,ry+6,cx+sg*86,top+h*0.34);
      c.lineTo(nod[k][0][0],nod[k][0][1]);c.stroke();
      c.beginPath();c.moveTo(cx+sg*86,top+h*0.34);c.lineTo(nod[k][1][0],nod[k][1][1]);c.stroke();
      c.beginPath();c.moveTo(nod[k][0][0],nod[k][0][1]);c.lineTo(nod[k][2][0],nod[k][2][1]);c.stroke();
    });
    // 空気の表示(右だけ窒素ぬき)
    const lab=sm(t,6,7.5);
    txt(c,'ふつうの空気',82,bot-4,10.5,'rgba(190,230,255,'+(0.35+0.6*lab)+')','center',600);
    txt(c,lab>0.5?'N₂ぬき(Ar+O₂)':'ふつうの空気',278,bot-4,10.5,'rgba(255,200,170,'+(0.35+0.6*lab)+')','center',600);
    c.strokeStyle='rgba(255,255,255,'+0.25*lab+')';c.setLineDash([3,4]);c.lineWidth=1;
    c.beginPath();c.moveTo(cx,top+h*0.3);c.lineTo(cx,bot-4);c.stroke();c.setLineDash([]);
    // 根粒と菌
    const stop=sm(t,7,9);
    const dec=sm(t,9,13.5);
    c.globalCompositeOperation='lighter';
    [0,1].forEach(k=>{
      const arr=k?s.R:s.L;
      nod[k].forEach((p,i)=>{
        const fix=k?1-stop:1;
        const pulse=0.6+0.4*Math.sin(t*3+i);
        glow(c,p[0],p[1],26,'110,255,170',0.5*fix*pulse);
        arr[i].forEach(q=>{
          if(k&&q.o<0.5*dec)return;
          const x=p[0]+Math.cos(q.a+t*0.3*(q.p-3))*q.d*9,y=p[1]+Math.sin(q.a+t*0.3*(q.p-3))*q.d*9;
          glow(c,x,y,3.4,k&&stop>0.5?'255,160,120':'140,255,190',0.9);
        });
      });
    });
    c.globalCompositeOperation='source-over';
    nod.forEach((g,k)=>g.forEach(p=>{
      c.strokeStyle=k&&stop>0.5?'rgba(210,150,120,.85)':'rgba(160,230,180,.85)';c.lineWidth=1.5;
      c.beginPath();c.arc(p[0],p[1],13,0,TAU);c.stroke();
    }));
    txt(c,'模式図',W-12,top+h+12,10,'rgba(225,238,250,.8)','right');
    // 結果の表示
    const fb=sm(t,17,19.5);
    if(fb>0){
      const y0=H*0.56,w=190;
      txt(c,'菌の子孫の数(約値・抄録)',12,y0-14,10.5,'rgba(235,235,240,'+fb+')','left');
      [['ふつう',1,'110,255,170'],['窒素ぬき',0.5,'255,160,120']].forEach((r,i)=>{
        const y=y0+10+i*24;
        txt(c,r[0],12,y,10.5,'rgba(235,238,245,'+fb+')','left',600);
        c.fillStyle='rgba(120,140,160,'+0.35*fb+')';c.fillRect(80,y-5,w,10);
        c.fillStyle='rgba('+r[2]+','+0.95*fb+')';c.fillRect(80,y-5,w*r[1]*fb,10);
      });
      txt(c,'約50%減',W-12,y0+34,11,'rgba(255,200,180,'+fb+')','right');
    }
  }
});

S.push({
  id:'attine',pin:{t:12,text:'ねらい撃ち！'},hook:['アリの畑を守るのは、','体の細菌？'],tag:'アリ × 菌 × 細菌の共生',dur:24,
  title:'菌を育てるアリは、体に抗生物質の細菌をまとっていた',
  beats:[
    {t:0,text:'ハキリアリの仲間は、<b>菌の畑</b>を育てて食べる'},
    {t:4,text:'畑には、<b>寄生する菌</b>(エスコボプシス)も入りこむ'},
    {t:8,text:'アリの体の表面に、<b>放線菌</b>(ストレプトマイセス)がすむ'},
    {t:12,text:'その菌が<b>抗生物質</b>で、寄生菌を狙っておさえる'},
    {t:18,text:'細菌は<b>親から子の巣へ</b>受けつがれる？'}
  ],
  more:'菌の畑を育てて食べるアリ(attine アリ)の畑には、エスコボプシスという寄生菌が入りこみます。1999年、Currie らは、アリの体の表面にすむストレプトマイセス属の細菌が、この寄生菌の成長をおさえる抗生物質を出すと報告しました。この細菌は調べた限りのすべての種にいて、親の巣から子の巣へ受けつがれ、畑の菌の成長を助ける力もあるとされます。アリ・畑の菌・寄生菌に加えて、細菌が「3つ目の仲間」としてかかわるという話です。',
  caveat:'これは模式図です。アリ・菌・細菌の数や動き、体のどこにいるかは単純化した絵で、実測ではありません。確認したのは論文の抄録までで、実験の方法・数字・サンプル数は未確認のため、動画には出していません。1999年の報告で、その後の研究(別の細菌や体の場所、ほかの共生者の存在)で見直された点があるかは未確認です。',
  source:{short:'Currie et al. 1999, Nature',cite:'Currie, C. R., Scott, J. A., Summerbell, R. C., & Malloch, D. (1999). Fungus-growing ants use antibiotic-producing bacteria to control garden parasites. Nature, 398(6729), 701-704. doi:10.1038/19519',query:'Fungus-growing ants use antibiotic-producing bacteria to control garden parasites Currie 1999'},
  init(W,H){const r=rng(2399);
    const gard=Array.from({length:46},()=>({a:r()*TAU,d:Math.sqrt(r()),p:r()*6}));
    const esc=Array.from({length:26},()=>({a:r()*TAU,d:0.15+0.85*r(),o:r(),p:r()*6}));
    const bac=Array.from({length:14},()=>({u:r(),v:r()*2-1,p:r()*6}));
    return{gard,esc,bac}},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.52,h=bot-top;
    c.fillStyle='#000';c.fillRect(0,0,W,H);
    vgrad(c,0,top,W,h,[[0,'#1d1812'],[1,'#120f0b']]);
    // 畑(右下)
    const gx=W*0.66,gy=top+h*0.66,gr=h*0.27;
    c.globalCompositeOperation='lighter';
    glow(c,gx,gy,gr*1.7,'150,230,140',0.22);
    s.gard.forEach(q=>{
      const x=gx+Math.cos(q.a)*q.d*gr*1.25,y=gy+Math.sin(q.a)*q.d*gr*0.8;
      glow(c,x,y,5+2*Math.sin(t*1.6+q.p),'190,240,150',0.7);
    });
    // 寄生菌(4秒から入り、12秒以降おさえられる)
    const inv=sm(t,4,8),kill=sm(t,12.2,17);
    s.esc.forEach(q=>{
      if(q.o>inv)return;
      const live=1-kill*(0.35+0.65*q.o);
      if(live<=0.03)return;
      const x=gx+Math.cos(q.a)*q.d*gr*1.1,y=gy+Math.sin(q.a)*q.d*gr*0.7;
      glow(c,x,y,3.6*live+0.6,'255,90,70',0.95*live);
    });
    c.globalCompositeOperation='source-over';
    txt(c,'菌の畑',gx,gy+gr*1.05,10.5,'rgba(215,240,205,.9)','center',600);
    if(inv>0.4)txt(c,kill>0.6?'寄生菌が減る':'寄生菌',W-48,gy-gr*0.95,10,kill>0.6?'rgba(255,200,180,.95)':'rgba(255,130,110,.95)','center',600);
    // アリ(左から畑へ)
    const ax=mix(46,W*0.38,sm(t,7,11.5)),ay=top+h*0.36+Math.sin(t*5)*0.8*(t<11.5&&t>7?1:0);
    c.save();c.translate(ax,ay);c.scale(1.6,1.6);
    c.strokeStyle='rgb(200,120,70)';c.fillStyle='rgb(200,120,70)';c.lineWidth=1.3;c.lineCap='round';
    for(let i=0;i<3;i++){const sw=Math.sin(t*9+i*2)*1.8;
      c.beginPath();c.moveTo(-1+i*4-4,0);c.lineTo(-4+i*4-4+sw,-8);c.moveTo(-1+i*4-4,0);c.lineTo(-4+i*4-4-sw,8);c.stroke()}
    c.beginPath();c.ellipse(-12,0,6,4.2,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(-3,0,3.4,2.6,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(6,0,4.4,3.4,0,0,TAU);c.fill();
    c.restore();
    // 体表の細菌(8秒から現れる)
    const b0=sm(t,8,9.5);
    c.globalCompositeOperation='lighter';
    if(b0>0){
      s.bac.forEach(q=>{
        const lx=ax+(-24+q.u*30)*1.6/1.6*1.0,ly=ay+q.v*6*1.0;
        glow(c,lx,ly,2.8+0.6*Math.sin(t*3+q.p),'120,220,255',0.9*b0);
      });
      glow(c,ax-8,ay,18,'120,220,255',0.18*b0);
    }
    // 抗生物質の波(12秒の瞬間から畑へ)
    const w=t-12;
    if(w>0&&w<6){
      for(let k=0;k<3;k++){
        const u=clamp(w/4-k*0.18);if(u<=0)continue;
        const x=mix(ax+8,gx,u),y=mix(ay,gy,u),rr=10+u*gr*1.0;
        c.strokeStyle='rgba(130,225,255,'+0.7*(1-u)+')';c.lineWidth=1.6;
        c.beginPath();c.arc(x,y,rr*0.55,0,TAU);c.stroke();
      }
      glow(c,gx,gy,gr*1.4,'120,220,255',0.16*sm(w,0.5,3)*(1-sm(w,4,6)));
    }
    c.globalCompositeOperation='source-over';
    if(b0>0.5)txt(c,'ストレプトマイセス(細菌)',ax-6,ay-26,9.5,'rgba(150,230,255,'+b0+')','center',600);
    // 親→子へ(18秒から)
    const f=sm(t,17.5,19.5);
    if(f>0){
      const y1=top+h*0.2,px=W*0.26,qx=W*0.66;
      txt(c,'親の巣',px,y1,10,'rgba(235,235,240,'+f+')','center',600);
      txt(c,'子の巣',qx,y1,10,'rgba(235,235,240,'+f+')','center',600);
      c.strokeStyle='rgba(150,230,255,'+0.7*f+')';c.lineWidth=1.4;
      c.beginPath();c.moveTo(px+28,y1);c.lineTo(qx-28,y1);c.stroke();
      c.beginPath();c.moveTo(qx-34,y1-4);c.lineTo(qx-28,y1);c.lineTo(qx-34,y1+4);c.stroke();
      c.globalCompositeOperation='lighter';
      for(let k=0;k<3;k++){const u=((t*0.35+k/3)%1);glow(c,mix(px+28,qx-28,u),y1,3.2,'120,220,255',0.9*f)}
      c.globalCompositeOperation='source-over';
    }
    txt(c,'模式図',W-12,top+h+12,10,'rgba(225,238,250,.8)','right');
  }
});

// 37 ─────────── 頂点の捕食者の消失(Estes 2011 総説) ───────────
S.push({
  id:'trophic',pin:{t:12,text:'人のそばまで！'},hook:['ライオンが消えると、','ヒヒが人に近づく？'],tag:'頂点の捕食者と連鎖',dur:24,
  title:'頂点の捕食者がいなくなると、病気まで変わる(という総説)',
  beats:[
    {t:0,text:'ライオンやヒョウは、サバンナの<b>頂点の捕食者</b>'},
    {t:5,text:'いなくなると、ヒヒが<b>ふえて</b>いった'},
    {t:10,text:'ヒヒは人の暮らしの<b>近くまで</b>来るように'},
    {t:15,text:'腸の<b>寄生虫</b>が、ヒヒにも近くの人にも<b>ふえた</b>と報告'},
    {t:20,text:'総説は、火事や炭素の循環への<b>影響</b>も挙げる'}
  ],
  more:'2011年、Estes らは25人の共著による総説で、大型の頂点の捕食者が世界じゅうで減ったことの影響をまとめました。論文があげる一例が、サハラ以南のアフリカです。ライオンやヒョウが減ると、ヒヒがふえて行動も変わり、人との接触がふえ、ヒヒと近くの人で腸の寄生虫の感染率が上がった、と報告された研究を紹介しています(論文中の引用)。総説は、捕食者の損失が病気・火事・炭素の循環・外来種などにも広がりうると述べ、見落とされてきた影響の大きさを指摘しています。',
  caveat:'これは模式図です。動物や人の数、動き、場所は単純化した絵で、実測ではありません。確認したのは総説(Review)の全文で、ヒヒと寄生虫の個別研究そのものは未確認です(総説の中の紹介のみ)。総説は影響の一部を「知られている、または疑われている」と書き、「捕食者の損失が大きな生態系の異変を引き起こした、または助けた」という点は著者らの提案としています。数字は動画に出していません。',
  source:{short:'Estes et al. 2011, Science',cite:'Estes, J. A., Terborgh, J., Brashares, J. S., Power, M. E., Berger, J., Bond, W. J., … Wardle, D. A. (2011). Trophic downgrading of planet Earth. Science, 333, 301-306. doi:10.1126/science.1205106',query:'Trophic downgrading of planet Earth Estes 2011'},
  init(W,H){const r=rng(3711);
    const bab=Array.from({length:14},(_,i)=>({x0:W*(0.3+0.2*r()),x1:W*(0.44+0.15*r()),y:r(),o:i<4?0:0.15+0.85*(i-4)/9,p:r()*6,par:r()}));
    const ppl=Array.from({length:4},(_,i)=>({x:W*(0.70+0.045*i)+r()*3,y:r(),par:0.2+0.8*r()}));
    return{bab,ppl}},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.52,h=bot-top,gy=top+h*0.8;
    c.fillStyle='#000';c.fillRect(0,0,W,H);
    vgrad(c,0,top,W,h,[[0,'#1b1710'],[1,'#0f0d08']]);
    c.strokeStyle='rgba(190,170,110,.25)';c.lineWidth=1;c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke();
    c.save();c.translate(W/2,gy);c.scale(1.28,1.28);c.translate(-W/2,-gy);
    // 村(右)
    const vx=W*0.68;
    c.fillStyle='rgba(120,100,80,.9)';c.fillRect(vx,gy-22,W*0.2,22);
    c.fillStyle='rgba(90,70,55,.95)';c.beginPath();c.moveTo(vx-4,gy-22);c.lineTo(vx+W*0.1,gy-36);c.lineTo(vx+W*0.2+4,gy-22);c.fill();
    txt(c,'人のくらし',vx+W*0.1,gy+14,10,'rgba(235,225,205,.9)','center',600);
    // ライオン(0-5秒いる、5-8秒で消える)
    const la=1-sm(t,5,8);
    if(la>0.02){
      const lx=84+Math.sin(t*0.8)*4,ly=gy-10;
      c.globalAlpha=la;
      c.fillStyle='rgb(215,170,90)';c.shadowColor='rgb(255,200,100)';c.shadowBlur=8;
      c.beginPath();c.ellipse(lx,ly,15,7,0,0,TAU);c.fill();
      [[-9,0],[-4,1.5],[6,3],[11,4.5]].forEach(l=>{const sw=Math.sin(t*3+l[1])*1.5;c.strokeStyle='rgb(215,170,90)';c.lineWidth=2;c.beginPath();c.moveTo(lx+l[0],ly+3);c.lineTo(lx+l[0]+sw,gy);c.stroke()});
      c.beginPath();c.moveTo(lx-14,ly-2);c.quadraticCurveTo(lx-24,ly-8,lx-22,ly-16);c.stroke();
      c.fillStyle='rgb(150,95,45)';c.beginPath();c.arc(lx+16,ly-6,7,0,TAU);c.fill();
      c.fillStyle='rgb(230,185,105)';c.beginPath();c.arc(lx+19,ly-5,4,0,TAU);c.fill();
      c.shadowBlur=0;c.globalAlpha=1;
      txt(c,'ライオン',lx,ly-26,10,'rgba(255,225,160,'+la+')','center',600);
    }
    if(t>5.5&&t<9)txt(c,'いなくなる…',90,gy-48,10,'rgba(255,215,150,'+(1-sm(t,8,9.5))*sm(t,5.5,6.5)+')','center',600);
    // ヒヒ
    const spread=sm(t,9,12.5),par0=sm(t,14,17.5);
    let shown=0;
    c.globalCompositeOperation='source-over';
    s.bab.forEach(b=>{
      const vis=b.o===0?1:sm(t,5.5+b.o*5,6.5+b.o*5);
      if(vis<0.02)return;shown++;
      const x=mix(b.x0,b.x1,spread)+Math.sin(t*1.3+b.p)*3,y=gy-3-b.y*h*0.22+Math.abs(Math.sin(t*3+b.p))*(-1.5);
      c.globalAlpha=vis;
      c.fillStyle='rgb(160,120,80)';c.beginPath();c.ellipse(x,y-5,5.5,3.4,0,0,TAU);c.fill();
      c.beginPath();c.arc(x+5.5,y-8,2.6,0,TAU);c.fill();
      c.fillStyle='rgb(120,85,60)';c.fillRect(x-3,y-3,1.4,3.5);c.fillRect(x+2,y-3,1.4,3.5);
      c.globalAlpha=1;
      if(b.par<0.7&&par0>0){c.globalCompositeOperation='lighter';glow(c,x,y-5,4.5,'200,255,80',0.9*par0);c.globalCompositeOperation='source-over'}
    });
    if(t>7&&t<22)txt(c,'ヒヒ',W*0.46,gy-h*0.34,10.5,'rgba(235,205,160,'+sm(t,7,9)+')','center',600);
    // 人
    s.ppl.forEach(p=>{
      const x=p.x,y=gy-2;
      c.fillStyle='rgb(230,215,195)';c.beginPath();c.arc(x,y-14,2.6,0,TAU);c.fill();
      c.strokeStyle='rgb(230,215,195)';c.lineWidth=2;c.beginPath();c.moveTo(x,y-11);c.lineTo(x,y-3);c.stroke();
      if(p.par<0.8&&par0>0.2){c.globalCompositeOperation='lighter';glow(c,x,y-7,5,'200,255,80',0.9*sm(par0,0.2,1));c.globalCompositeOperation='source-over'}
    });
    c.restore();
    if(par0>0.3)txt(c,'腸の寄生虫がふえた',W*0.5,top+h*0.28,12,'rgba(215,250,130,'+sm(par0,0.3,0.9)+')','center',700);
    // 次のつながり(20秒から)
    const f=sm(t,20,22);
    if(f>0)['火事','炭素','病気'].forEach((k,i)=>{
      const x=W*(0.25+0.28*i);
      txt(c,'→ '+k,x,top+h*0.19,12,'rgba(255,215,170,'+f+')','center',700);
    });
    txt(c,'模式図',W-12,top+h+12,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'finch',pin:{t:12,text:'大きい鳥だけ！'},hook:['かんばつの島で、','生き残ったのは？'],tag:'気候と自然選択',dur:24,
  title:'かんばつの年、くちばしの大きなフィンチが生き残った(という報告)',
  beats:[
    {t:0,text:'ガラパゴスの島に、<b>くちばしの大小</b>がまざったフィンチ'},
    {t:5,text:'<b>かんばつ</b>。やわらかい小さな種が先になくなる'},
    {t:9,text:'のこるのは、<b>大きくて硬い種</b>'},
    {t:14,text:'生き残りは、<b>大きな鳥</b>、とくにくちばしの大きなオス'},
    {t:19,text:'選択の強さは、脊椎動物で<b>最高の記録</b>'}
  ],
  more:'1981年、Boag と Grant は、ガラパゴスのダフネ島のダーウィンフィンチを調べ、かんばつのあいだの生き残り方が、でたらめではなかったと報告しました。抄録によると、大きな鳥、とくにくちばしの大きなオスが最もよく生き残りました。かんばつの間に多かった大きくて硬い種を割れたからです。選択の強さは、脊椎動物の集団でこれまで記録された中でもっとも高い、とされています。気候の変動が、島の鳥の姿かたちを一世代で動かしうることを示した研究です。',
  caveat:'これは模式図です。鳥の数、くちばしの形、種の量や配置は単純化した絵で、実測ではありません。確認したのは Science 論文の抄録(要約サイト経由)で、本文は開けなかったため、数字は動画に出していません。著者名は、後年の Grant & Grant 2002(Science 296:707)の引用で照合しました。同じ著者らの2002年の論文は、選択の向きが年によって変わりうる(予測しにくい)ことも述べています。1回のかんばつの結果を、いつでも同じ向きに進化する話として受け取らないでください。',
  source:{short:'Boag & Grant 1981, Science',cite:'Boag, P. T., & Grant, P. R. (1981). Intense natural selection in a population of Darwin\'s finches (Geospizinae) in the Galápagos. Science, 214(4516), 82-85. doi:10.1126/science.214.4516.82',query:'Intense natural selection in a population of Darwin\'s finches Galapagos Boag Grant 1981'},
  init(W,H){const r=rng(8128);
    const birds=Array.from({length:16},(_,i)=>{const beak=i<7?0.62+0.38*r():0.05+0.45*r();return{x:W*(0.12+0.76*r()),beak:beak,live:beak>0.55,die:9+r()*3.2,p:r()*6,k:r()}});
    const small=Array.from({length:34},()=>({x:W*(0.06+0.88*r()),o:5+r()*3.5,p:r()*6}));
    const big=Array.from({length:9},()=>({x:W*(0.1+0.8*r()),p:r()*6}));
    return{birds,small,big}},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.52,h=bot-top,gy=top+h*0.78;
    c.fillStyle='#000';c.fillRect(0,0,W,H);
    const dry=sm(t,4,8);
    vgrad(c,0,top,W,h,[[0,lerpColor([34,52,78],[92,52,30],dry)],[1,lerpColor([22,36,40],[58,34,20],dry)]]);
    c.globalCompositeOperation='lighter';glow(c,W*0.82,top+h*0.16,26+30*dry,'255,200,110',0.18+0.5*dry);c.globalCompositeOperation='source-over';
    c.fillStyle=lerpColor([46,62,38],[88,62,36],dry);c.fillRect(0,gy,W,top+h-gy);
    c.strokeStyle='rgba(220,190,130,.3)';c.lineWidth=1;c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke();
    // 小さい種(やわらかい)
    s.small.forEach(d=>{const a=1-sm(t,d.o,d.o+1.5);if(a<0.02)return;c.fillStyle='rgba(235,205,120,'+a+')';c.beginPath();c.arc(d.x,gy+5+(d.p%1)*10,1.6,0,TAU);c.fill()});
    // 大きい種(硬い)
    s.big.forEach(d=>{c.fillStyle='rgb(110,70,40)';c.shadowColor='rgb(255,170,80)';c.shadowBlur=5*dry;c.beginPath();c.ellipse(d.x,gy+9+(d.p%1)*8,4.6,3.4,0,0,TAU);c.fill();c.shadowBlur=0});
    // フィンチ
    let alive=0;
    s.birds.forEach(b=>{
      const a=b.live?1:1-sm(t,b.die,b.die+1.8);
      if(a<0.02)return;alive++;
      const hop=Math.abs(Math.sin(t*2.4+b.p))*(3+2*b.k),x=b.x+Math.sin(t*0.5+b.p)*4,y=gy-6-hop;
      const settle=b.live?sm(t,12,16):0,bx=mix(x,s.big[Math.floor(b.k*8.99)].x,settle*0.5);
      c.globalAlpha=a;c.save();c.translate(bx,y);c.scale(1.7,1.7);c.translate(-bx,-y);
      c.fillStyle='rgb(40,30,24)';c.beginPath();c.ellipse(bx,y,7,4.6,0,0,TAU);c.fill();
      c.beginPath();c.arc(bx+6,y-3,3.6,0,TAU);c.fill();
      c.fillStyle='rgb(255,205,110)';c.beginPath();c.moveTo(bx+8.6,y-5);c.lineTo(bx+8.6+3+7*b.beak,y-2.6);c.lineTo(bx+8.6,y-0.6+2*b.beak);c.closePath();c.fill();
      c.restore();c.globalAlpha=1;
      if(b.live&&t>14){c.globalCompositeOperation='lighter';glow(c,bx+14,y-5,13,'255,210,120',0.45*sm(t,14,16));c.globalCompositeOperation='source-over'}
    });
    // 注記
    txt(c,'くちばしの大小がまざる',W*0.5,top+h*0.14,11.5,'rgba(240,235,220,'+(1-sm(t,5,6.5))+')','center',700);
    if(t>4.5&&t<10)txt(c,'かんばつ',W*0.5,top+h*0.14,13,'rgba(255,200,130,'+sm(t,4.5,6)*(1-sm(t,9,10))+')','center',700);
    if(t>9&&t<14)txt(c,'のこる種は、大きくて硬い',W*0.5,top+h*0.14,11.5,'rgba(255,215,160,'+sm(t,9,10)*(1-sm(t,13,14))+')','center',700);
    if(t>14)txt(c,'くちばしの大きな鳥が多くのこる',W*0.5,top+h*0.14,11.5,'rgba(255,225,170,'+sm(t,14,15.5)+')','center',700);
    txt(c,'小さい種',W*0.2,gy+h*0.2,9.5,'rgba(235,210,140,'+(1-sm(t,5,8))*0.85+')','center',600);
    txt(c,'大きくて硬い種',W*0.7,gy+h*0.2,9.5,'rgba(255,190,120,.85)','center',600);
    txt(c,'模式図',W-12,top+h+12,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'dust',pin:{t:12,text:'砂が森へ！'},hook:['サハラの砂が、','アマゾンを肥やす？'],tag:'風が運ぶ養分',dur:24,
  title:'サハラの砂が、アマゾンの森に養分を運ぶ(と推定)',
  beats:[
    {t:0,text:'サハラの砂は、風にのって<b>大西洋</b>をこえる'},
    {t:5,text:'行き先は、アマゾンの<b>熱帯雨林</b>'},
    {t:10,text:'衛星の観測から、年に約<b>2800万トン</b>と推定'},
    {t:15,text:'砂にふくまれる<b>リン</b>は、年に約2.2万トン'},
    {t:20,text:'雨で流れ出るリンと<b>同じくらい</b>、と著者は見積もる'}
  ],
  more:'2015年、Yu らは、衛星のレーザー観測(CALIOP)の2007〜2013年の7年分から、アフリカ(おもにサハラ)の砂がアマゾン盆地にどれだけ降るかを、はじめて複数年で見積もりました。7年平均は年に約2800万トン(幅は800万〜4800万トン)。砂にはリンがふくまれ、年に約2.2万トンのリンが森に届くと計算しています。熱帯雨林は養分、とくにリンが成長の足かせになりやすく、このリンの量は、雨や川で流れ出るリンの量と同じくらいです。著者らは、砂が数十年〜数百年のあいだリンの枯渇を防ぐ助けになっているかもしれない、と書いています。砂の量は年によって変わり、前の年のサヘルの雨が少ないほど多く運ばれる傾向がありました。',
  caveat:'これは模式図です。砂の粒の動きや量、地形は単純化した絵で、実測ではありません。数字は著者の見積もりで、衛星データの不確かさは約±70%と著者自身が述べています(幅は800万〜4800万トン)。期間は7年だけで、森の成長にどれだけ必要かは、論文でも「まだ分からない」とされています。森に落ちるリンの大部分は、森の中での落ち葉の再循環(砂のリンの数十倍以上)で、砂のリンはその一部を補う位置づけです。以前の別の見積もりより小さい値で、研究どうしで推定が分かれています。確認したのは論文の全文(著者所属機関で公開されているPDF)です。',
  source:{short:'Yu et al. 2015, GRL',cite:'Yu, H., Chin, M., Yuan, T., Bian, H., Remer, L. A., Prospero, J. M., Omar, A., Winker, D., Yang, Y., Zhang, Y., Zhang, Z., & Zhao, C. (2015). The fertilizing role of African dust in the Amazon rainforest: A first multiyear assessment based on data from Cloud-Aerosol Lidar and Infrared Pathfinder Satellite Observations. Geophysical Research Letters, 42(6), 1984-1991. doi:10.1002/2015GL063040',query:'The fertilizing role of African dust in the Amazon rainforest Yu 2015 CALIPSO'},
  init(W,H){const r=rng(5521);
    const dust=Array.from({length:110},()=>({o:4+r()*8,sp:5+r()*2.5,y:r(),p:r()*6,k:r()}));
    const trees=Array.from({length:26},()=>({x:W*(0.7+0.26*r()),y:r(),z:0.7+0.6*r(),p:r()*6}));
    return{dust,trees}},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.52,h=bot-top;
    c.fillStyle='#000';c.fillRect(0,0,W,H);
    const x1=W*0.27,x2=W*0.67;
    // 海
    vgrad(c,x1,top,x2-x1,h,[[0,'#0d2236'],[1,'#08141f']]);
    // サハラ
    vgrad(c,0,top,x1,h,[[0,'#6b5128'],[1,'#3d2e16']]);
    // アマゾン
    const rain=sm(t,11,18);
    vgrad(c,x2,top,W-x2,h,[[0,lerpColor([16,52,30],[22,78,40],rain)],[1,lerpColor([8,30,18],[12,48,26],rain)]]);
    // 森の木
    s.trees.forEach(tr=>{const x=tr.x,y=top+h*(0.3+0.62*tr.y);c.fillStyle=lerpColor([40,110,60],[110,210,100],rain);c.beginPath();c.arc(x,y,4.2*tr.z,0,TAU);c.fill()});
    // 砂の粒
    let arrived=0;
    c.globalCompositeOperation='lighter';
    s.dust.forEach(d=>{
      const u=(t-d.o)/d.sp;if(u<0)return;
      const uu=clamp(u),x=mix(W*0.08,W*0.86,uu),yb=top+h*(0.25+0.55*d.y);
      const lift=Math.sin(Math.PI*uu)*h*0.16;
      const y=uu<1?yb-lift+Math.sin(t*2+d.p)*3:yb+Math.min(1,(u-1)*0.5)*h*0.08;
      let a=0.85;
      if(u>1){arrived++;a=0.85*(1-sm(u,1,1.9))}
      if(a<0.02)return;
      glow(c,x,y,uu<1?5:4,uu<0.5?'235,190,110':'255,225,150',a);
    });
    c.globalCompositeOperation='source-over';
    // 森のかがやき
    if(rain>0){c.globalCompositeOperation='lighter';glow(c,W*0.84,top+h*0.62,64,'140,255,130',0.28*rain);c.globalCompositeOperation='source-over'}
    // 地名
    const lab=1-sm(t,6,8)*0.35;
    txt(c,'サハラ',x1/2,top+h*0.2,11,'rgba(255,225,170,'+lab+')','center',700);
    txt(c,'大西洋',(x1+x2)/2,top+h*0.2,11,'rgba(190,220,250,'+lab+')','center',700);
    txt(c,'アマゾン',(x2+W)/2,top+h*0.2,11,'rgba(200,250,190,'+lab+')','center',700);
    // 注記
    const f1=sm(t,10,11.5)*(1-sm(t,14,15));
    if(f1>0)txt(c,'年に約2800万トン(推定)',W*0.5,top+h*0.93,12,'rgba(255,235,180,'+f1+')','center',700);
    const f2=sm(t,15,16.5)*(1-sm(t,19.5,20.5));
    if(f2>0)txt(c,'リン 年に約2.2万トン',W*0.5,top+h*0.93,12,'rgba(190,255,170,'+f2+')','center',700);
    const f3=sm(t,20.5,22);
    if(f3>0)txt(c,'流れ出るリンと同じくらい',W*0.5,top+h*0.93,12,'rgba(210,255,190,'+f3+')','center',700);
    txt(c,'模式図',W-12,top+h+12,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'gnu',pin:{t:12,text:'川に沈んだ！'},hook:['ヌーの溺死が、','川を肥やす？'],tag:'川にとどく養分',dur:24,
  title:'ヌーの大移動で溺れた体が、マラ川の養分になる(と推定)',
  beats:[
    {t:0,text:'ヌーの大移動。約<b>120万頭</b>が、マラ川をわたる'},
    {t:5,text:'わたる途中で、<b>溺れる</b>群れがある'},
    {t:10,text:'平均で年に約<b>6250頭</b>、重さは約1100トン'},
    {t:15,text:'体は川の<b>養分</b>に。窒素は年に約25トン、リンは約13トン'},
    {t:20,text:'骨は約<b>7年</b>かけて分解'}
  ],
  more:'2017年、Subalusky らは、タンザニアとケニアのあいだを流れるマラ川で、ヌーの大移動のときに起こる集団溺死(100頭以上)を調べました。この15年のうち少なくとも13年で起きていて、2011〜2015年の観察では、年に平均約4.6回、約6250頭(±3000)が溺れたと見積もっています。重さは年に約1100トン(乾燥重量で約300トン)。炭素約107トン、窒素約25トン、リン約13トンが川に入る計算です。やわらかい部分は数週間で分解し、骨は約7年かけて分解します。リンの約95%は骨にふくまれます。ヌーが渡る時期の約28日間は、上流から流れてくる全リンの31〜451%に当たる量が、死体から加わりました。',
  caveat:'これは模式図です。ヌーの数、川の形、溺れる場所、養分の動きは単純化した絵で、実測ではありません。数字は著者の見積もりで、予測しにくい出来事を機会的に調べたため、データが少ない部分があると著者自身が述べています(養分の取り込みは1回の溺死のみ、流れの測定は3回のみ)。死体のうち、炭素と窒素は約半分、リンは約94%の行方が追えていて、残りは川の動物に食べられたか、大気に出た可能性があります。確認したのは論文の本文(PMC)です。',
  source:{short:'Subalusky et al. 2017, PNAS',cite:'Subalusky, A. L., Dutton, C. L., Rosi, E. J., & Post, D. M. (2017). Annual mass drownings of the Serengeti wildebeest migration influence nutrient cycling and storage in the Mara River. Proceedings of the National Academy of Sciences, 114(29), 7647-7652. doi:10.1073/pnas.1614778114',query:'Annual mass drownings of the Serengeti wildebeest migration influence nutrient cycling and storage in the Mara River'},
  init(W,H){const r=rng(7731);
    const gnu=Array.from({length:64},(_,i)=>({x:W*(0.06+0.88*r()),o:r()*5.5,sp:3.2+r()*1.4,p:r()*6,drown:i%5===0,sink:6+r()*3.5}));
    const bits=Array.from({length:70},()=>({x:0,k:r(),o:11+r()*7,p:r()*6,sp:14+r()*10}));
    return{gnu,bits}},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.52,h=bot-top;
    const y1=top+h*0.36,y2=top+h*0.66,ym=(y1+y2)/2;
    c.fillStyle='#000';c.fillRect(0,0,W,H);
    // 岸(上は乾いた草原、下は緑)
    vgrad(c,0,top,W,y1-top,[[0,'#6f5a2c'],[1,'#8a7138']]);
    vgrad(c,0,y2,W,top+h-y2,[[0,'#4f6a30'],[1,'#33481f']]);
    // 川(養分で少し明るくなる)
    const rich=sm(t,13,18);
    vgrad(c,0,y1,W,y2-y1,[[0,lerpColor([16,52,70],[22,84,84],rich)],[1,lerpColor([10,34,48],[14,60,60],rich)]]);
    c.strokeStyle='rgba(180,220,235,.12)';c.lineWidth=1;
    for(let i=0;i<5;i++){const yy=y1+(y2-y1)*(0.15+0.18*i);c.beginPath();for(let x=0;x<=W;x+=12){const y=yy+Math.sin(x*0.05+t*1.2+i)*1.6;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
    // 骨(のこる)
    const boneA=sm(t,16,19);
    // ヌー
    s.gnu.forEach(g=>{
      const u=(t-g.o)/g.sp;if(u<0)return;
      const uu=clamp(u);
      let y=mix(top+h*0.12,top+h*0.9,uu),x=g.x+Math.sin(t*1.4+g.p)*2;
      let a=1,col='46,32,24';
      if(g.drown){
        const sk=sm(t,g.sink,g.sink+1.6);
        y=mix(y,ym+((g.p%1)-0.5)*(y2-y1)*0.4,sk*(uu>0.3?1:0));
        if(uu<0.45&&t<g.sink)y=mix(top+h*0.12,ym,uu/0.45);
        else if(t>=g.sink)y=ym+((g.p%1)-0.5)*(y2-y1)*0.4;
        x+=(t>g.sink?(t-g.sink)*1.2:0);
        a=1-0.55*sk;
      }
      c.globalAlpha=a;c.fillStyle='rgb('+col+')';
      c.beginPath();c.ellipse(x,y,5.2,3.2,0,0,TAU);c.fill();
      c.beginPath();c.arc(x+4.6,y-1.6,2.2,0,TAU);c.fill();
      c.globalAlpha=1;
      if(g.drown&&t>g.sink+1){
        const gl=sm(t,g.sink+1,g.sink+3)*(1-0.4*boneA);
        c.globalCompositeOperation='lighter';glow(c,x,y,15,'255,190,110',0.5*gl);c.globalCompositeOperation='source-over';
        if(boneA>0){c.fillStyle='rgba(240,236,220,'+0.8*boneA+')';c.fillRect(x-4,y-0.6,8,1.4);c.fillRect(x-1,y-3,1.4,6)}
      }
    });
    // 養分(川下へ流れる)
    c.globalCompositeOperation='lighter';
    const carc=s.gnu.filter(g=>g.drown);
    s.bits.forEach((b,i)=>{
      const g=carc[i%carc.length];const u=(t-b.o)/12;if(u<0)return;
      const x=g.x+(t-g.sink)*1.2+u*b.sp*3,y=ym+((g.p%1)-0.5)*(y2-y1)*0.4+Math.sin(t*1.6+b.p)*5+u*6;
      if(x>W+6)return;
      const a=0.8*(1-sm(u,0.6,1));if(a<0.02)return;
      glow(c,x,y,5,i%3===0?'255,225,150':'150,255,170',a);
    });
    c.globalCompositeOperation='source-over';
    // 注記
    txt(c,'マラ川',W*0.9,y1-7,10.5,'rgba(190,225,245,.85)','center',700);
    const f1=sm(t,0.3,1.5)*(1-sm(t,4.5,5.5));
    if(f1>0)txt(c,'約120万頭のヌーが川をわたる',W*0.5,top+h*0.27,11.5,'rgba(255,240,200,'+f1+')','center',700);
    const f2=sm(t,10,11.5)*(1-sm(t,14,15));
    if(f2>0)txt(c,'年に約6250頭(見積もり)',W*0.5,top+h*0.97,12,'rgba(255,225,170,'+f2+')','center',700);
    const f3=sm(t,15,16.5)*(1-sm(t,19.5,20.5));
    if(f3>0)txt(c,'窒素 約25トン・リン 約13トン',W*0.5,top+h*0.97,12,'rgba(190,255,190,'+f3+')','center',700);
    const f4=sm(t,20.5,22);
    if(f4>0)txt(c,'骨は約7年かけて分解',W*0.5,top+h*0.97,12,'rgba(240,236,220,'+f4+')','center',700);
    txt(c,'模式図',W-12,top+h+12,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'lignin',pin:{t:12,text:'菌がかじった！'},hook:['炭素が埋まらなくなる','のは、菌のせい？'],tag:'菌と石炭紀',dur:24,
  title:'木を分解する菌の登場と、石炭づくりの終わりは重なった？',
  beats:[
    {t:0,text:'石炭紀。倒れた木は、<b>腐らず</b>積もっていった'},
    {t:5,text:'木が硬いのは<b>リグニン</b>のせい'},
    {t:10,text:'リグニンを分解できるのは、<b>白色腐朽菌</b>'},
    {t:15,text:'菌の遺伝子を比べると、分解の力は<b>先祖で広がった</b>'},
    {t:20,text:'石炭紀の終わり、<b>埋まる炭素が急減</b>。重なる？'}
  ],
  more:'2012年、Floudas らは31種の菌のゲノム(うち12種は今回新たに解読)を比べました。木のリグニンを大きく分解できる生きものは、ハラタケ綱の白色腐朽菌だけです。リグニンを分解する酵素(ペルオキシダーゼ)は、ハラタケ綱の祖先につながる系統で増え、その祖先は白色腐朽菌だったと再構成されました。のちに褐色腐朽菌や菌根菌の系統では、この酵素が減っています。分子時計の分析から、リグニン分解の起源は、石炭紀の終わりごろの有機炭素の埋まる速さの急な低下と重なっていたかもしれない、と抄録は述べています。',
  caveat:'これは模式図です。丸太の数、菌の広がり方は絵で、実測ではありません。確認したのは論文の抄録(OSTI と USDA の記録ページ)で、本文は未確認です。抄録は「重なっていたかもしれない」という時期の一致で、菌が石炭の終わりの原因だとは言っていません。年代の数字は抄録になかったため、動画には出していません。石炭紀に石炭が多くできた理由は、この説のほかにも議論があります。',
  source:{short:'Floudas et al. 2012, Science',cite:'Floudas, D., Binder, M., Riley, R., Barry, K., Blanchette, R. A., Henrissat, B., Martinez, A. T., Otillar, R., Spatafora, J. W., Yadav, J. S., et al., Grigoriev, I. V., & Hibbett, D. S. (2012). The Paleozoic origin of enzymatic lignin decomposition reconstructed from 31 fungal genomes. Science, 336, 1715-1719.',query:'The Paleozoic origin of enzymatic lignin decomposition reconstructed from 31 fungal genomes'},
  init(W,H){const r=rng(4242);
    const logs=Array.from({length:30},(_,i)=>({layer:Math.floor(i/6),k:i%6,x:40+r()*280,a:(r()-.5)*0.5,l:34+r()*22,o:i*0.28,e:11+r()*3.5,p:r()*6}));
    const co=Array.from({length:46},()=>({x:30+r()*300,o:r()*5,sp:10+r()*8,p:r()*6}));
    const hy=Array.from({length:22},()=>({x:r()*W,y:r(),a:r()*TAU,l:16+r()*26,o:r()}));
    return{logs,co,hy,st:mkStars(30,W,H*.2,3)}},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.52,h=bot-top;
    c.fillStyle='#000';c.fillRect(0,0,W,H);
    vgrad(c,0,top,W,h*0.34,[[0,'#17302a'],[1,'#26402f']]);
    // 空に立つ木(石炭紀の森)
    const fall=sm(t,0.4,4);
    for(let i=0;i<7;i++){
      const x=30+i*50,hh=h*0.3*(1-0.12*(i%3));
      c.strokeStyle='#5a4326';c.lineWidth=5;c.beginPath();c.moveTo(x,top+h*0.34);c.lineTo(x,top+h*0.34-hh);c.stroke();
      c.fillStyle='#2f6a3c';c.beginPath();c.ellipse(x,top+h*0.34-hh,13,7,0,0,TAU);c.fill();
    }
    // 地面
    const gy=top+h*0.34;
    vgrad(c,0,gy,W,top+h-gy,[[0,'#2b1f14'],[1,'#120d08']]);
    // 丸太(ふえて積もる)。菌が来ると消える
    const eat=sm(t,11,19);
    c.lineCap='round';
    s.logs.forEach(g=>{
      const grow=sm(t,g.o,g.o+0.9);if(grow<=0)return;
      const y=gy+h*0.62-g.layer*h*0.1-(g.k%2)*3;
      const vis=1-clamp(eat*1.5-g.layer*0.12-(g.k*0.04),0,1);
      if(vis<=0.02)return;
      c.globalAlpha=grow*vis;
      c.strokeStyle='#6b4a2a';c.lineWidth=g.e;c.beginPath();c.moveTo(g.x-g.l/2,y+g.a*20);c.lineTo(g.x+g.l/2,y-g.a*20);c.stroke();
      c.strokeStyle='#8a6a40';c.lineWidth=g.e*0.35;c.beginPath();c.moveTo(g.x-g.l/2+2,y+g.a*20-2);c.lineTo(g.x+g.l/2-2,y-g.a*20-2);c.stroke();
      c.globalAlpha=1;
    });
    // リグニンのラベル
    const lg=sm(t,5,6.2)*(1-sm(t,9.5,10.5));
    if(lg>0){
      txt(c,'硬い成分: リグニン',W*0.5,gy+h*0.16,12.5,'rgba(255,225,160,'+lg+')','center',700);
    }
    // 菌糸(白く光る)
    const hy=sm(t,10,14);
    if(hy>0){
      c.globalCompositeOperation='lighter';
      s.hy.forEach((m,i)=>{
        const L=m.l*hy,x0=m.x,y0=gy+h*0.3+m.y*h*0.32;
        c.strokeStyle='rgba(235,245,255,'+0.55*hy*(1-0.5*sm(t,19,23))+')';c.lineWidth=1.1;
        c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0+Math.cos(m.a)*L*0.5+Math.sin(t*1.4+i)*3,y0+Math.sin(m.a)*L*0.5,x0+Math.cos(m.a)*L,y0+Math.sin(m.a)*L);c.stroke();
        glow(c,x0+Math.cos(m.a)*L,y0+Math.sin(m.a)*L,7,'200,235,255',0.5*hy);
      });
      // 空にのぼる炭素(CO2)
      s.co.forEach(p=>{
        const u=(t-11.5-p.o)/6;if(u<0||u>1)return;
        const x=p.x+Math.sin(t*1.5+p.p)*5,y=gy+h*0.55-u*h*0.55;
        glow(c,x,y,6,'255,200,140',0.7*Math.sin(u*Math.PI));
      });
      c.globalCompositeOperation='source-over';
    }
    const fb=sm(t,11,12.5)*(1-sm(t,16,17));
    if(fb>0)txt(c,'白色腐朽菌が、木をかじる',W*0.5,gy+h*0.16,12.5,'rgba(225,240,255,'+fb+')','center',700);
    // 埋まる炭素の量(模式グラフ: 数字なし)
    const gx=W-92,gyy=top+h*0.03;
    c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(gx-6,gyy-2,88,46,8);c.fill();
    txt(c,'炭素が埋まる量',gx+38,gyy+8,9,'rgba(225,238,250,.85)','center',700);
    c.strokeStyle='rgba(255,215,140,.95)';c.lineWidth=2;c.beginPath();
    const n=44,prog=sm(t,1,22);
    for(let i=0;i<=n*prog;i++){const u=i/n,x=gx+u*76,v=u<0.55?0.75:mix(0.75,0.08,sm(u,0.55,0.8));const y=gyy+40-v*24;i?c.lineTo(x,y):c.moveTo(x,y)}
    c.stroke();
    const f5=sm(t,19.5,21);
    if(f5>0)txt(c,'時期が重なった？',W*0.5,top+h*0.97,12,'rgba(255,230,170,'+f5+')','center',700);
    txt(c,'模式図',W-12,top+h+12,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'seabird',pin:{t:12,text:'ふんが海へ！'},hook:['島のネズミが、','サンゴ礁を変える？'],tag:'海鳥と礁',dur:24,
  title:'ネズミのいない島のそばの礁は、魚が多かった',
  beats:[
    {t:0,text:'同じ環礁の島。<b>ネズミのいない島</b>と、いる島'},
    {t:5,text:'海鳥の密度は、いない島で<b>約760倍</b>'},
    {t:10,text:'鳥のふんの窒素が、<b>海にしみ出す</b>'},
    {t:15,text:'そばの礁は、魚の量が<b>約48%多い</b>'},
    {t:20,text:'海鳥が礁を育てる？ <b>自然の実験</b>'}
  ],
  more:'2018年、Graham らはインド洋のチャゴス諸島で、ネズミが入った島(6島)と、ネズミのいない島(6島)を比べました。ネズミは海鳥のひなや卵を食べるため、いない島では海鳥の密度が約760倍、鳥のふんなどに由来する窒素の流入が約251倍と見積もられました。いない島のそばの礁では、魚の総量が約48%多く、藻を食べる回数や、サンゴをけずる働きも大きい結果でした。著者は、島のネズミの駆除を優先すべきだと述べています。',
  caveat:'これは模式図です。鳥や魚の数、窒素の粒の動きは絵で、実測ではありません。確認したのは論文の抄録と本文(著者機関が公開するPDFの大半)で、補足資料と図の数値は未確認です。島は自然に分かれた12島の比較で、ネズミ以外の違いが混ざる可能性があります。窒素の流入は著者の見積もりで、窒素同位体の差は、土・低木・大型藻類では明確ですが、海綿・ターフ藻・スズメダイでは区間が0をまたぎます。サンゴの被度に差はありませんでした。',
  source:{short:'Graham et al. 2018, Nature',cite:'Graham, N. A. J., Wilson, S. K., Carr, P., Hoey, A. S., Jennings, S., … MacNeil, M. A. (2018). Seabirds enhance coral reef productivity and functioning in the absence of invasive rats. Nature, 559(7713), 250–253. https://doi.org/10.1038/s41586-018-0202-3',query:'Seabirds enhance coral reef productivity and functioning in the absence of invasive rats'},
  init(W,H){const r=rng(5151);
    const birds=Array.from({length:26},()=>({x:r()*170,y:r(),sp:6+r()*8,p:r()*6,o:r()*4}));
    const pts=Array.from({length:40},()=>({x:20+r()*140,o:r()*5,p:r()*6}));
    const fl=Array.from({length:12},()=>({x:r(),y:r(),sp:5+r()*5,p:r()*6,sz:.8+r()*.4}));
    const fr=Array.from({length:6},()=>({x:r(),y:r(),sp:5+r()*5,p:r()*6,sz:.7+r()*.3}));
    return{birds,pts,fl,fr,st:mkStars(0,W,H,1)}},
  draw(c,t,W,H,s){
    const top=H*0.08,bot=H*0.56,h=bot-top,hw=W/2;
    c.fillStyle='#000';c.fillRect(0,0,W,H);
    vgrad(c,0,top,W,h*0.34,[[0,'#16304a'],[1,'#2a5470']]);
    const sy=top+h*0.34; // 海面
    vgrad(c,0,sy,W,bot-sy,[[0,'#0f4a63'],[1,'#07202e']]);
    // 島(左: ネズミなし / 右: あり)
    const isl=sm(t,0.2,2);
    [0,1].forEach(k=>{
      const cx=k*hw+hw/2;
      c.fillStyle='#d9c58f';c.beginPath();c.ellipse(cx,sy,58*isl,10,0,Math.PI,TAU);c.fill();
      c.fillStyle='#3f7a45';c.beginPath();c.ellipse(cx,sy-9*isl,32*isl,12*isl,0,Math.PI,TAU);c.fill();
    });
    // 仕切り
    c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1;c.beginPath();c.moveTo(hw,top);c.lineTo(hw,bot);c.stroke();
    // ラベル
    const lb=sm(t,0.6,1.8);
    txt(c,'ネズミ なし',hw/2,sy+14,12,'rgba(210,255,220,'+lb+')','center',700);
    txt(c,'ネズミ あり',hw+hw/2,sy+14,12,'rgba(255,215,200,'+lb+')','center',700);
    // ネズミ(右の島)
    if(lb>0){c.fillStyle='rgba(190,170,150,'+lb+')';c.beginPath();c.ellipse(hw+hw/2+8,sy-14,6,3.2,0,0,TAU);c.fill();c.beginPath();c.arc(hw+hw/2+13,sy-15,2.6,0,TAU);c.fill();
      c.strokeStyle='rgba(190,170,150,'+lb+')';c.lineWidth=1;c.beginPath();c.moveTo(hw+hw/2+2,sy-14);c.quadraticCurveTo(hw+hw/2-4,sy-18,hw+hw/2-8,sy-12);c.stroke()}
    // 海鳥: 左に多数、右はごく少数
    const bd=sm(t,4,6);
    if(bd>0){
      s.birds.forEach((b,i)=>{
        const right=i<2; if(i>=2&&i>=26)return;
        const nShow=sm(t,4+b.o*0.25,5.5+b.o*0.25);
        const bx0=(b.x+t*b.sp)%170;
        const x=bx0+(right?hw:0)+4,y=top+h*0.12+b.y*h*0.15+Math.sin(t*2+b.p)*3;
        const wing=Math.sin(t*9+b.p)*3;
        c.strokeStyle='rgba(255,255,255,'+0.95*nShow+')';c.lineWidth=1.4;
        c.beginPath();c.moveTo(x-5,y+wing);c.quadraticCurveTo(x,y-3,x+5,y+wing);c.stroke();
      });
      txt(c,'海鳥 多い',hw/2,top+h*0.3,10.5,'rgba(255,255,255,'+bd*0.9+')','center',700);
      txt(c,'ほぼいない',hw+hw/2,top+h*0.3,10.5,'rgba(255,255,255,'+bd*0.8+')','center',700);
    }
    // ふん(窒素)が海へ: 左の島のまわりだけ緑に光る
    const fn=sm(t,10,13);
    if(fn>0){
      c.globalCompositeOperation='lighter';
      glow(c,hw/2,sy+22,70*fn,'120,255,150',0.28*fn);
      s.pts.forEach(p=>{
        const u=((t-10-p.o*0.4)/4);if(u<0)return;const v=u%1;
        const x=p.x+Math.sin(t*1.3+p.p)*4,y=sy-12+v*(bot-sy)*0.6;
        glow(c,x,y,5,'150,255,170',0.8*Math.sin(v*Math.PI));
      });
      glow(c,hw+hw/2,sy+22,22*fn,'120,255,150',0.05*fn);
      c.globalCompositeOperation='source-over';
    }
    // 礁と魚
    const reefY=bot-h*0.1;
    [0,1].forEach(k=>{
      c.fillStyle=k?'#4a4a42':'#5a6b4a';
      for(let i=0;i<9;i++){const x=k*hw+12+i*18;c.beginPath();c.ellipse(x,reefY+4,11,6+((i*7)%4),0,Math.PI,TAU);c.fill()}
    });
    const fp=sm(t,14,17);
    if(fp>0){
      s.fl.forEach((f,i)=>{
        const x=6+((f.x*160+t*f.sp)%160)+0,y=sy+16+f.y*(reefY-sy-24);
        fish(c,x,y,f.sz*1.05,1,'rgba(255,200,110,'+fp+')');
      });
      s.fr.forEach(f=>{
        const x=hw+6+((f.x*160+t*f.sp)%160),y=sy+16+f.y*(reefY-sy-24);
        fish(c,x,y,f.sz*0.9,1,'rgba(220,170,120,'+fp*0.85+')');
      });
      txt(c,'魚の量 約48%多い',hw/2,bot+h*0.07,11,'rgba(255,225,160,'+fp+')','center',700);
    }
    const f5=sm(t,19.5,21);
    if(f5>0)txt(c,'海鳥が、礁を育てた？',W*0.5,bot+h*0.16,12.5,'rgba(255,240,180,'+f5+')','center',700);
    txt(c,'模式図',W-12,bot+h*0.16,10,'rgba(225,238,250,.8)','right');
  }
});

// 43 ─────────── 乳糖耐性(別々に生まれた) ───────────
S.push({
  id:'lactase',pin:{t:12,text:'別々に生まれた！'},hook:['ミルクを飲める力は、','何度も生まれた？'],tag:'遺伝子と文化',dur:24,
  title:'大人がミルクを飲める力は、別々の場所で生まれた？',
  beats:[
    {t:0,text:'大人でも<b>ミルクを消化できる</b>力がある人'},
    {t:5,text:'ヨーロッパでは<b>ある1か所の変異</b>と関連'},
    {t:9,text:'東アフリカで、<b>別の3つの変異</b>が見つかった'},
    {t:15,text:'変異は<b>たがいに別のもと</b>から生まれた'},
    {t:20,text:'家畜とミルクの文化が、<b>遺伝子を選んだ？</b>'}
  ],
  more:'乳糖を分解する酵素ラクターゼは、多くの人で大人になると働きが弱まります。ミルクを大人になっても消化できる性質を「ラクターゼ活性持続(乳糖耐性)」と呼びます。2007年、Tishkoff らはタンザニア・ケニア・スーダンの470人を調べ、この性質と関連する3つの変異(G/C-14010、T/G-13915、C/G-13907)を見つけました。これらは、ヨーロッパで知られていた変異(C/T-13910)ともたがいにも、別の遺伝子型の背景から生まれていました。著者は、家畜の飼育と大人のミルク飲用という共通の文化が強い選択をかけた、収斂進化の例だとしています。',
  caveat:'これは模式図です。点の数・色・広がりは絵で、実際の割合ではありません。確認したのは論文の抄録(PubMed ほか)までで、本文・方法・標本数の内訳・選択の強さの数字は未確認です。「約7000年」は、変異のうちC-14010をもつ染色体で見られた selective sweep(選択による広がり)の痕跡が、過去約7000年のあいだと「合う」という推定で、牧畜がその原因だと証明したわけではありません。',
  source:{short:'Tishkoff et al. 2007, Nat. Genet.',cite:'Tishkoff, S. A., Reed, F. A., Ranciaro, A., Voight, B. F., Babbitt, C. C., Silverman, J. S., … Deloukas, P. (2007). Convergent adaptation of human lactase persistence in Africa and Europe. Nature Genetics, 39(1), 31–40. https://doi.org/10.1038/ng1946',query:'Convergent adaptation of human lactase persistence in Africa and Europe'},
  init(W,H){const r=rng(7007);
    const mk=(x0,n)=>Array.from({length:n},(_,i)=>({x:x0+(i%6)*22+(r()-.5)*5,y:(Math.floor(i/6))*22+(r()-.5)*5,o:r(),on:r()<.62,p:r()*6}));
    return{eu:mk(30,30),af:mk(200,30),milk:Array.from({length:14},()=>({o:r()*6,sp:.25+r()*.15,k:r()}))}},
  draw(c,t,W,H,s){
    const top=H*0.14,bot=H*0.6;
    vgrad(c,0,0,W,H,[[0,'#10161f'],[1,'#07090d']]);
    const y0=top+H*0.17;
    const cols=['255,215,90','110,220,255','205,150,255'];
    // 牛
    const cow=(x,y)=>{c.fillStyle='rgba(235,225,210,.9)';c.beginPath();c.ellipse(x,y,13,7,0,0,TAU);c.fill();c.beginPath();c.ellipse(x+14,y-4,5,4,0,0,TAU);c.fill();
      c.strokeStyle='rgba(235,225,210,.9)';c.lineWidth=1.6;[-7,-3,4,8].forEach(d=>{c.beginPath();c.moveTo(x+d,y+5);c.lineTo(x+d,y+12);c.stroke()})};
    const ca=sm(t,0.3,2);
    c.globalAlpha=ca;cow(70,top+22);cow(112,top+30);cow(250,top+22);cow(292,top+30);c.globalAlpha=1;
    // ミルクの粒(牛→人)
    const ml=sm(t,3,5)*(1-sm(t,9,11)*0.6);
    c.globalCompositeOperation='lighter';
    s.milk.forEach((m,i)=>{const v=((t*m.sp+m.o)%1);const side=i%2?200:30;
      const x=(side+10+m.k*120),y=top+40+v*(y0-top-34);
      glow(c,x,y,5,'255,250,235',0.7*ml*Math.sin(v*Math.PI))});
    c.globalCompositeOperation='source-over';
    // 人(点)
    const drawP=(arr,eu)=>arr.forEach((p,i)=>{
      const x=p.x,y=y0+p.y;
      const tu=(eu?5.5:9)+p.o*(eu?5:5);
      const k=p.on?sm(t,tu,tu+1.2):0;
      let rgb=eu?'255,140,100':cols[i%3];
      c.fillStyle='rgba(170,180,195,.75)';c.beginPath();c.arc(x,y,4.2,0,TAU);c.fill();
      if(k>0){c.globalCompositeOperation='lighter';glow(c,x,y,13*k,rgb,0.8*k);c.fillStyle='rgba('+rgb+','+k+')';c.beginPath();c.arc(x,y,4.2,0,TAU);c.fill();c.globalCompositeOperation='source-over'}
    });
    drawP(s.eu,true);drawP(s.af,false);
    // ラベル
    const lb=sm(t,0.6,2);
    txt(c,'ヨーロッパ',92,top+4,12,'rgba(255,225,205,'+lb+')','center',700);
    txt(c,'東アフリカ(3集団)',262,top+4,12,'rgba(225,240,255,'+lb+')','center',700);
    const a1=sm(t,6,8);
    txt(c,'変異 C/T-13910',92,y0+5*22+6,10.5,'rgba(255,170,130,'+a1+')','center',700);
    const a2=sm(t,10,12);
    txt(c,'3つの別の変異',262,y0+5*22+6,10.5,'rgba(255,230,160,'+a2+')','center',700);
    const a3=sm(t,15.5,17);
    if(a3>0){const mx=180,my=y0+3*22;
      c.strokeStyle='rgba(255,255,255,'+0.5*a3+')';c.lineWidth=1;c.setLineDash([3,3]);c.beginPath();c.moveTo(140,my);c.lineTo(220,my);c.stroke();c.setLineDash([]);
      txt(c,'≠',mx,my-9,16,'rgba(255,240,180,'+a3+')','center',900);
      txt(c,'別の起源',mx,my+11,10,'rgba(255,240,180,'+a3+')','center',700)}
    const f5=sm(t,20,21.5);
    if(f5>0)txt(c,'ミルクの文化が、遺伝子を選んだ？',W*0.5,bot-H*0.02,12.5,'rgba(255,240,180,'+f5+')','center',700);
    txt(c,'模式図',W-12,bot+H*0.03,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'volatile',pin:{t:12,text:'やってきた！'},hook:['かじられた草は、','敵を呼んでいる？'],tag:'植物と虫',dur:24,
  title:'かじられた植物が出す香りは、防衛になる？',
  beats:[
    {t:0,text:'野生のタバコの仲間に、<b>ガがたまごを産む</b>'},
    {t:5,text:'かじられると、葉は<b>香りの成分</b>を出す'},
    {t:10,text:'成分を<b>1つずつ</b>、野外でまねて試した'},
    {t:14.5,text:'3つの成分で、<b>たまごを食べる捕食者</b>が増えた'},
    {t:19.5,text:'一部の成分と全体で、<b>産まれるたまごは減った</b>'}
  ],
  more:'植物は動けませんが、虫にかじられると特有の香りの成分(揮発性物質)を出します。1990年代から、この香りが虫の天敵を呼ぶかもしれないと言われてきましたが、自然の中での確認は多くありませんでした。2001年、Kessler と Baldwin は、アメリカ西部の野生のタバコの仲間(Nicotiana attenuata)で、葉を食べる3種の虫に食べられたときの香りを調べ、よく出る5つの成分を1つずつまねて放出しました。その結果、3つの成分(cis-3-hexen-1-ol、linalool、cis-alpha-bergamotene)で、たまごが食べられる率が上がり、linalool と成分全体では、ガの産卵が減りました。著者は、こうした香りで虫の数を90%以上減らせる可能性があると見積もり、自然の中でも間接防衛が働きうると結論しています。',
  caveat:'これは模式図です。虫・粒・動きは絵で、実際の量や割合ではありません。確認したのは論文の書誌と抄録の要旨(MPI の記録・Pherobase の MEDLINE 記載)までで、本文・方法・数字の内訳は未確認です。「90%以上」は抄録の見積もりで、実験の直接の結果ではありません。香りの成分を人工的に放出する野外実験が1つの種で行われた報告で、すべての植物にあてはまるとは言えません。のちの研究(Schuman ら 2012, eLife)でも、この種で香りが植物の適応度を高めうることが示されています。',
  source:{short:'Kessler & Baldwin 2001, Science',cite:'Kessler, A., & Baldwin, I. T. (2001). Defensive function of herbivore-induced plant volatile emissions in nature. Science, 291(5511), 2141–2144. https://doi.org/10.1126/science.291.5511.2141',query:'Defensive function of herbivore-induced plant volatile emissions in nature'},
  init(W,H){const r=rng(4411);
    return{eggs:Array.from({length:7},(_,i)=>({k:i,a:r()*6,tk:13.5+i*0.75+r()*.3})),
      vol:Array.from({length:26},()=>({o:r(),sp:.12+r()*.1,x:(r()-.5)*70,k:r(),w:r()*6})),
      leaves:[[-1,.62,38],[1,.52,40],[-1,.38,34],[1,.28,30],[-1,.2,26]]}},
  draw(c,t,W,H,s){
    const top=H*0.14,bot=H*0.6;
    vgrad(c,0,0,W,H,[[0,'#0d1a14'],[1,'#060b08']]);
    const gy=bot-H*0.04,cx=150,ph=gy-top-16;
    // 地面
    c.fillStyle='rgba(60,80,50,.5)';c.fillRect(0,gy,W,3);
    // 茎
    c.strokeStyle='rgba(120,200,120,.9)';c.lineWidth=3;c.beginPath();c.moveTo(cx,gy);c.lineTo(cx,gy-ph);c.stroke();
    const bite=sm(t,5,9);
    // 葉
    const lp=[];
    s.leaves.forEach((L,i)=>{const lx=cx,ly=gy-ph*L[1];const d=L[0];
      c.fillStyle='rgba(100,200,110,.85)';c.beginPath();c.ellipse(lx+d*L[2]*.55,ly-4,L[2]*.55,7,d*-.35,0,TAU);c.fill();
      c.strokeStyle='rgba(60,130,70,.9)';c.lineWidth=1;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+d*L[2]*1.05,ly-12);c.stroke();
      lp.push([lx+d*L[2]*.55,ly-4,d]);
      if(i<=1&&bite>0){c.fillStyle='#0d1a14';[.3,.6,.9].forEach(f=>{c.beginPath();c.arc(lx+d*L[2]*(.7+f*.3)+d*2,ly-4-6+f*3,2.2*bite,0,TAU);c.fill()})}
    });
    // たまご(ガが産む)
    const eg=sm(t,1,4);
    s.eggs.forEach(e=>{const l=lp[e.k%4];const ex=l[0]+(e.k%3-1)*9,ey=l[1]-3+(e.k%2)*3;
      const gone=sm(t,e.tk,e.tk+.7);
      const vis=eg*(1-gone);
      if(vis>0){c.fillStyle='rgba(250,245,225,'+vis+')';c.beginPath();c.arc(ex,ey,2.3,0,TAU);c.fill()}});
    // ガ(産卵のとき)
    const mt=sm(t,0.2,2);
    const mothDraw=(x,y,a)=>{c.fillStyle='rgba(215,200,170,'+a+')';const f=Math.sin(t*14)*.5;
      c.beginPath();c.ellipse(x-5,y,6,2.5+f,-.5,0,TAU);c.fill();c.beginPath();c.ellipse(x+5,y,6,2.5+f,.5,0,TAU);c.fill();
      c.fillStyle='rgba(120,100,80,'+a+')';c.fillRect(x-1,y-4,2,8)};
    if(t<3.5)mothDraw(lp[1][0]+10-8*sm(t,0,3),lp[1][1]-22+6*sm(t,0,3),mt*(1-sm(t,3,3.5)));
    // イモムシ(かじる)
    const ca=sm(t,4.5,5.5)*(1-sm(t,16,18)*.0);
    if(ca>0){const lx=lp[0][0]-8,ly=lp[0][1]-12;
      c.fillStyle='rgba(210,230,110,'+ca+')';
      for(let i=0;i<4;i++){c.beginPath();c.arc(lx+i*5+Math.sin(t*5+i)*.8,ly-Math.abs(Math.sin(t*5+i))*1.5,3.2,0,TAU);c.fill()}}
    // 香りの粒
    const vv=sm(t,8,10.5)*(1-sm(t,21.5,23.5)*.7);
    c.globalCompositeOperation='lighter';
    s.vol.forEach((v,i)=>{const u=((t*v.sp+v.o)%1);
      const x=cx+v.x*(.3+u*1.3)+Math.sin(t*1.5+v.w)*6,y=gy-ph*.55-u*(ph*.55+8);
      glow(c,x,y,7+u*5,i%3?'200,255,150':'255,235,140',.55*vv*Math.sin(u*Math.PI))});
    c.globalCompositeOperation='source-over';
    // 捕食者(右から来て、たまごを食べる)
    const pa=sm(t,11,14);
    if(pa>0){const bx=mix(W+20,cx+34,pa)+Math.sin(t*3)*2,by=gy-ph*.5-8*Math.sin(t*2);
      c.fillStyle='rgba(255,150,110,.95)';c.beginPath();c.ellipse(bx,by,9,4.2,0,0,TAU);c.fill();
      c.beginPath();c.arc(bx-9,by-1,3,0,TAU);c.fill();
      c.strokeStyle='rgba(255,170,130,.9)';c.lineWidth=1;[-3,0,3].forEach(d=>{c.beginPath();c.moveTo(bx+d,by+3);c.lineTo(bx+d-2,by+8);c.stroke()});
      c.globalCompositeOperation='lighter';glow(c,bx,by,16,'255,140,100',.35*pa);c.globalCompositeOperation='source-over'}
    // ガが引き返す(産卵が減る)
    const mr=sm(t,19.5,21);
    if(mr>0&&t<23.5){const mx=mix(W-30,W+30,sm(t,20.5,23)),my=top+H*.1+Math.sin(t*2)*4;
      c.globalAlpha=mr*(1-sm(t,22.5,23.5));mothDraw(mx,my,1);c.globalAlpha=1}
    // ラベル
    txt(c,'野生のタバコの仲間',cx,gy+H*0.025,11,'rgba(210,240,210,'+sm(t,.3,1.5)+')','center',700);
    const l2=sm(t,9,10.5);
    if(l2>0)txt(c,'香りの成分',cx+70,top+H*.05,11,'rgba(225,255,170,'+l2+')','left',700);
    const l3=sm(t,12.5,14);
    if(l3>0)txt(c,'捕食者',W-52,gy-ph*.5-24,11,'rgba(255,190,160,'+l3+')','center',700);
    const f5=sm(t,21.5,23);
    if(f5>0)txt(c,'香りが、植物の防衛になる？',W*0.5,bot+H*0.015,12.5,'rgba(235,255,190,'+f5+')','center',700);
    txt(c,'模式図',W-12,bot+H*0.045,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'azolla',pin:{t:12,text:'シダが、浮かんだ！'},hook:['北極の海に、','シダが浮いていた？'],tag:'地球史と植物',dur:24,
  title:'約5000万年前の北極海に、浮きシダがいた？',
  beats:[
    {t:0,text:'約5000万年前、<b>北極海</b>の海底の泥を掘った'},
    {t:5,text:'泥の層に、<b>浮きシダ(アゾラ)</b>の化石があった'},
    {t:10,text:'真水に近い海面で、<b>シダが育って増えた</b>'},
    {t:15,text:'この状態は、<b>約80万年</b>つづいたとみられる'},
    {t:20,text:'塩辛い水が入ると、<b>シダの時代は終わった</b>'}
  ],
  more:'北極海の海底を掘る国際調査(ACEX)で、約5000万年前(始新世の中ごろ)の泥の層から、水に浮かんで育つシダ「アゾラ」の化石が大量に見つかりました。Brinkhuis らは、いっしょに見つかった淡水の微化石とあわせて、当時の北極海の海面が時どき真水に近づき、アゾラがそこで育って増えたと考えました。この時期は約80万年つづき、終わりごろには海面の水温が約10℃から約13℃へ上がっています。著者らは、まわりの海から塩辛くて暖かい水が入りやすくなったためだと考えています。',
  caveat:'これは模式図です。シダ・波・粒は絵で、本当の量や分布ではありません。確認したのは、論文の書誌と、抄録・本文(機関リポジトリのPDF)です。約5000万年前・約80万年・約10℃→13℃は論文の記述にもとづきます。年代は他の海の記録との対応づけで決めた部分があり、アゾラの種は正式に特定されていません(新種の可能性)。著者は、水の入れ替わりがシダの時代を決めたという説明を仮説として述べています。アゾラが二酸化炭素を減らして地球を冷やした、という話はこの論文には出てきません(別の議論)ので、この動画では扱いません。',
  source:{short:'Brinkhuis et al. 2006, Nature',cite:'Brinkhuis, H., Schouten, S., Collinson, M. E., Sluijs, A., Sinninghe Damsté, J. S., Dickens, G. R., et al. (2006). Episodic fresh surface waters in the Eocene Arctic Ocean. Nature, 441(7093), 606–609. https://doi.org/10.1038/nature04692',query:'Episodic fresh surface waters in the Eocene Arctic Ocean'},
  init(W,H){const r=rng(5051);
    return{ferns:Array.from({length:46},()=>({x:r(),y:r(),s:.7+r()*.8,a:r()*6,k:r()})),
      sed:Array.from({length:9},(_,i)=>({y:i/9,c:r()}))}},
  draw(c,t,W,H,s){
    const top=H*0.14,bot=H*0.6;
    vgrad(c,0,0,W,H,[[0,'#0b1620'],[1,'#050a10']]);
    const sy=top+(bot-top)*0.34;        // 海面
    const fy=top+(bot-top)*0.86;        // 海底(泥)
    const fresh=sm(t,6,10)*(1-sm(t,19,21.5));   // 海面の真水っぽさ
    const growth=sm(t,8,14)*(1-sm(t,19.5,22.5)); // シダの量
    // 水
    vgrad(c,0,sy,W,fy-sy,[[0,lerpColor([30,80,120],[60,150,150],fresh)],[1,'#0a1c2c']]);
    // 海面の波
    c.strokeStyle='rgba(180,230,255,.55)';c.lineWidth=1.4;c.beginPath();
    for(let x=0;x<=W;x+=6){const y=sy+Math.sin(x*.05+t*1.6)*1.6;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    // 真水が広がる(上層だけ緑がかる)
    if(fresh>0){c.fillStyle='rgba(120,230,150,'+(.16*fresh)+')';c.fillRect(0,sy,W,(fy-sy)*.22)}
    // 海底の泥の層(縞)
    const dig=sm(t,0,4);
    s.sed.forEach((l,i)=>{const y=fy+i*(H*0.007);
      const al=.35+.25*l.c;
      c.fillStyle='rgba('+Math.round(70+l.c*40)+','+Math.round(60+l.c*25)+','+Math.round(48+l.c*20)+','+al+')';
      c.fillRect(0,y,W,H*0.007)});
    // コアを掘る(縦の筒)
    const cx=W*0.5;
    if(dig>0){const cy2=fy+(H*0.007*9)*dig;
      c.fillStyle='rgba(235,225,200,'+(.8*dig)+')';c.fillRect(cx-4,sy-14,8,0);
      c.strokeStyle='rgba(235,225,200,'+(.85*dig)+')';c.lineWidth=2;c.beginPath();c.moveTo(cx,sy-18);c.lineTo(cx,cy2);c.stroke();
      c.fillStyle='rgba(235,225,200,'+dig+')';c.fillRect(cx-5,cy2-2,10,4)}
    // 泥の層に、シダの化石(5秒から)
    const fos=sm(t,5,8);
    if(fos>0){for(let i=0;i<5;i++){const x=cx-34+i*17,y=fy+H*0.016+(i%2)*H*0.012;
      c.strokeStyle='rgba(150,235,140,'+(.9*fos)+')';c.lineWidth=1.3;
      c.beginPath();c.moveTo(x-5,y);c.lineTo(x+5,y);c.stroke();
      for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(x+k*2,y);c.lineTo(x+k*2,y-3-(2-Math.abs(k)));c.stroke()}}
      c.globalCompositeOperation='lighter';glow(c,cx,fy+H*0.03,34,'140,255,150',.28*fos*(.7+.3*Math.sin(t*3)));c.globalCompositeOperation='source-over'}
    // 海面のシダ
    if(growth>0){s.ferns.forEach(f=>{
      const show=clamp(growth*1.4-f.k*.6);if(show<=0)return;
      const x=f.x*W,y=sy+2+(f.y-.5)*4+Math.sin(t*1.3+f.a)*1.2;
      const sz=4.5*f.s*show;
      c.fillStyle='rgba('+Math.round(90+f.k*40)+',220,110,'+(.9*show)+')';
      c.beginPath();c.ellipse(x,y-sz*.3,sz*1.3,sz*.55,0,0,TAU);c.fill();
      c.beginPath();c.ellipse(x+sz*.9,y-sz*.1,sz*.8,sz*.4,.4,0,TAU);c.fill();
      c.beginPath();c.ellipse(x-sz*.9,y-sz*.1,sz*.8,sz*.4,-.4,0,TAU);c.fill()});
      c.globalCompositeOperation='lighter';
      glow(c,W*.5,sy-3,W*.55,'110,230,120',.14*growth);
      c.globalCompositeOperation='source-over'}
    // 塩辛い水が横から入る(終わり)
    const salt=sm(t,19.5,22.5);
    if(salt>0){c.globalCompositeOperation='lighter';
      for(let i=0;i<14;i++){const u=((t*.25+i*.37)%1);const y=sy+8+(i*13%(fy-sy-16));
        const x=mix(W+10,W*.2,sm(salt*(.6+.4*(i%3)/2)+u*.2,0,1));
        glow(c,x,y,8,'255,200,140',.4*salt)}
      c.globalCompositeOperation='source-over'}
    // ラベル
    txt(c,'北極海(約5000万年前)',W*0.5,top+H*0.03,11.5,'rgba(215,235,250,'+sm(t,.3,1.5)+')','center',700);
    const l2=sm(t,5.5,7);
    if(l2>0)txt(c,'泥の中のアゾラ化石',cx+68,fy+H*0.04,11,'rgba(190,255,170,'+l2+')','left',700);
    const l3=sm(t,10.5,12);
    if(l3>0)txt(c,'浮きシダ(アゾラ)',W*0.5,sy-H*0.045,11.5,'rgba(190,255,170,'+l3+')','center',700);
    const l4=sm(t,15,16.5)*(1-sm(t,19,20));
    if(l4>0)txt(c,'約80万年',W*0.5,sy+H*0.07,13,'rgba(235,255,210,'+l4+')','center',700);
    const l5=sm(t,21.5,23);
    if(l5>0)txt(c,'海の水の入れ替わりで決まった？',W*0.5,bot+H*0.065,12,'rgba(255,225,190,'+l5+')','center',700);
    txt(c,'模式図',W-12,bot+H*0.045,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'locust',pin:{t:12,text:'群れ型に！'},hook:['脚をさわると、','バッタは群れる？'],tag:'脳と群れ',dur:25,
  title:'脚への刺激で、バッタは群れ型に変わる？',
  beats:[
    {t:0,text:'ひとり育ちのバッタは<br><b>仲間を避ける</b>'},
    {t:5,text:'<b>後ろ脚</b>をなで続けると…'},
    {t:10,text:'約2時間で<br>仲間に<b>寄っていく</b>'},
    {t:15,text:'このとき胸の神経で<br><b>セロトニン</b>が増える'},
    {t:20,text:'薬で働きを止めると<br><b>群れ型にならない</b>'}
  ],
  more:'サバクトビバッタは、ふだんは仲間を避けてくらす「孤独型」ですが、混み合うと寄り集まる「群生型」に変わります。Anstey らの実験では、後ろ脚への刺激や、仲間の姿とにおいで、数時間のうちに行動が群生型に切り替わりました。このとき胸の神経節のセロトニンが増え、いちばん群れ型の行動をした個体は、いちばん孤独型の個体の約3倍でした。セロトニンの働きを薬で止めると切り替わらず、逆にセロトニンを与えると、混み合わせなくても群れ型の行動が出ました。',
  caveat:'これは模式図です。バッタの形・数・動き・光る粒は絵で、実験の配置ではありません。確かめたのは実験室での「行動」の切り替わりで、体の色や形の変化や、野外で大群ができる過程そのものを示したものではありません。確認したのは Anstey ら 2009 の本文(大学サーバーのPDF)です。反論・別の結果もあります。別の種のトノサマバッタでは、脳のセロトニンは逆に孤独型の行動を強めたと報告されています(Guo ら 2013)。サバクトビバッタでも、行動の切り替わりはもっと遅いとする批判があり、原著の著者を含むチームは反論しています(Rogers ら 2014)。',
  source:{short:'Anstey et al. 2009, Science',cite:'Anstey, M. L., Rogers, S. M., Ott, S. R., Burrows, M., & Simpson, S. J. (2009). Serotonin mediates behavioral gregarization underlying swarm formation in desert locusts. Science, 323(5914), 627–630. https://doi.org/10.1126/science.1165939 / 別の結果: Guo, X., Ma, Z., & Kang, L. (2013). Frontiers in Behavioral Neuroscience, 7, 129.',query:'Serotonin mediates behavioral gregarization underlying swarm formation in desert locusts'},
  init(W,H){const r=rng(6061);
    const home=[[.13,.12],[.5,.05],[.87,.15],[.24,.45],[.72,.40],[.08,.80],[.46,.62],[.91,.70],[.30,.95],[.68,.92]];
    return{bugs:home.map((h,i)=>({hx:h[0],hy:h[1],a:r()*TAU,p:r()*TAU,
      gx:.5+Math.cos(i*2.4)*(.05+.021*i),gy:.5+Math.sin(i*2.4)*(.07+.031*i)}))}},
  draw(c,t,W,H,s){
    const top=H*0.14;
    vgrad(c,0,0,W,H,[[0,'#1c140c'],[0.55,'#2a1c0e'],[1,'#0c0805']]);
    // バッタ1匹(横から/上から見た簡単な形)。dir=向き
    const bug=(x,y,sc,ang,ph,col)=>{
      c.save();c.translate(x,y);c.rotate(ang);if(Math.cos(ang)<0)c.scale(1,-1);c.scale(sc,sc);
      c.strokeStyle=col;c.fillStyle=col;c.lineCap='round';c.lineJoin='round';
      c.beginPath();c.ellipse(-2,0,12,3.6,0,0,TAU);c.fill();
      c.beginPath();c.arc(11,-1,3.6,0,TAU);c.fill();
      c.lineWidth=.8;c.beginPath();c.moveTo(13,-3);c.quadraticCurveTo(17,-10,22,-10);c.stroke();
      const k=Math.sin(ph)*1.2;
      c.lineWidth=1.8;c.beginPath();c.moveTo(-1,1);c.lineTo(-10,-8+k);c.lineTo(-15,7);c.stroke(); // 後ろ脚
      c.lineWidth=1.1;[[3,6],[8,11]].forEach(l=>{c.beginPath();c.moveTo(l[0],2);c.lineTo(l[1]+k,8);c.stroke()});
      c.fillStyle='#1c140c';c.beginPath();c.arc(12,-2,1,0,TAU);c.fill();
      c.restore();
    };
    // ── 上段: 1匹の拡大図 ──
    const bx=W*0.5,by=top+H*0.085,S0=4.2;
    const ly=Math.max(top+H*0.012,116); // 分類タグと重ならない高さ
    const blocked=sm(t,19.4,20.4);
    c.globalCompositeOperation='lighter';glow(c,bx,by,90,'255,180,90',.12);c.globalCompositeOperation='source-over';
    bug(bx,by,S0,0,t*1.5,'#c9a46a');
    // 後ろ脚をなでる筆
    const brush=sm(t,4.6,5.6)*(1-sm(t,12,13)*.0)*(1-sm(t,14.2,15));
    const brush2=sm(t,20.4,21.2);
    const br=Math.max(brush,brush2);
    if(br>0){const kx=bx-10*S0,ky=by-8*S0,w=Math.sin(t*7)*11;
      c.globalAlpha=br;c.strokeStyle='#e9eef5';c.lineWidth=3;c.lineCap='round';
      c.beginPath();c.moveTo(kx-34+w,ky-24);c.lineTo(kx-8+w,ky+2);c.stroke();
      c.lineWidth=1;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(kx-8+w,ky+2);c.lineTo(kx+w+i*2.4,ky+13-Math.abs(i));c.stroke()}
      c.globalAlpha=1;
      txt(c,'後ろ脚をなでる',16,ly,11.5,'rgba(235,240,250,'+br+')','left',700)}
    // 胸の神経のセロトニン
    const ser=sm(t,15,17.5);
    if(ser>0){c.globalCompositeOperation='lighter';
      for(let i=0;i<18;i++){const on=clamp(ser*1.5-i/36);if(on<=0)continue;
        const x=bx+8+Math.cos(i*2.4+t*.9)*(3+i*1.25),y=by+Math.sin(i*2.4+t*.9)*(2+i*.55);
        glow(c,x,y,6,'60,235,200',.42*on);c.fillStyle='rgba(190,255,235,'+on+')';c.beginPath();c.arc(x,y,1.5,0,TAU);c.fill()}
      c.globalCompositeOperation='source-over';
      txt(c,'胸の神経のセロトニン',W-14,by+H*0.058,11.5,'rgba(160,255,215,'+ser+')','right',700)}
    // 薬で働きを止める
    if(blocked>0){const x=bx+14,y=by;c.globalAlpha=blocked;c.strokeStyle='#ff8a78';c.lineWidth=4;c.lineCap='round';
      c.beginPath();c.moveTo(x-17,y-17);c.lineTo(x+17,y+17);c.moveTo(x+17,y-17);c.lineTo(x-17,y+17);c.stroke();c.globalAlpha=1;
      txt(c,'働きを止める薬',W-14,ly,11.5,'rgba(255,170,150,'+blocked+')','right',700)}
    // ── 下段: 仲間との距離 ──
    const fx=20,fw=W-40,fy=H*0.355,fh=H*0.195;
    c.strokeStyle='rgba(255,220,170,.22)';c.lineWidth=1;c.strokeRect(fx-8,fy-14,fw+16,fh+28);
    // 群れる度合い: 10→12秒で集まる。薬の場面は別のバッタで、集まらない
    const swap=sm(t,19.2,19.8)*(1-sm(t,19.8,20.4));   // 場面の切り替え
    const greg=t<19.8?sm(t,9.8,12.2):0;
    const col=lerpColor([186,170,130],[255,196,92],greg);
    c.globalAlpha=1-swap;
    s.bugs.forEach((b,i)=>{
      const j=Math.sin(t*1.4+b.p);
      const x=fx+mix(b.hx,b.gx,greg)*fw+Math.cos(t*.9+b.p)*4,y=fy+mix(b.hy,b.gy,greg)*fh+j*3;
      // 孤独型は外向き、群れ型は中心向き
      const out=Math.atan2(b.hy-.5,b.hx-.5),inw=Math.atan2((.5-b.gy)*fh,(.5-b.gx)*fw)+j*.25;
      bug(x,y,1.35,greg>.5?inw:out+j*.2,t*6+i,col);
    });
    c.globalAlpha=1;
    if(greg>0){c.globalCompositeOperation='lighter';glow(c,fx+fw*.5,fy+fh*.5,100,'255,170,60',.2*greg);c.globalCompositeOperation='source-over'}
    const lab=t<10.8?'仲間を避ける(孤独型)':t<19.8?'仲間に寄る(群れ型)':'別のバッタ: 寄っていかない';
    txt(c,lab,fx,fy-26,11.5,'rgba(255,232,195,'+sm(t,.3,1.5)+')','left',700);
    const l2=sm(t,10.5,11.5)*(1-sm(t,18.8,19.4));
    if(l2>0)txt(c,'約2時間後',W-14,fy-26,11.5,'rgba(255,215,130,'+l2+')','right',700);
    txt(c,'模式図',W-12,fy+fh+27,10,'rgba(240,232,215,.8)','right');
  }
});

S.push({
  id:'raft',pin:{t:12,text:'生きて到着！'},hook:['津波の漂流物で、','命が海を渡る？'],tag:'海を越える命',dur:25,
  title:'津波の漂流物が、生きものを運んだ？',
  beats:[
    {t:0,text:'2011年の津波で<br>多くの物が<b>海へ流れた</b>'},
    {t:5,text:'そこには日本の海辺の<br><b>生きもの</b>がついていた'},
    {t:10,text:'太平洋を渡り<br><b>北米やハワイ</b>に着いた'},
    {t:15,text:'生きて着いたのは<br>少なくとも<b>289種</b>'},
    {t:20,text:'長旅の多くは<br><b>腐らない物</b>に乗って'}
  ],
  more:'多くの命が失われた2011年の東日本大震災の津波では、たくさんの物が海へ流れ出ました。Carlton らは、北米やハワイに流れ着いた日本の漂流物を調べ、日本の沿岸の生きもの289種(16の門にわたる)が生きて海を渡っていたと報告しました。ブイや船、浮き桟橋などで、多くはガラス繊維強化プラスチックや発泡スチロールのような腐らない素材でした。木の漂流物はフナクイムシに壊されやすく、長くはもちませんでした。生きものの到着は、約6年たった2017年にも続いていました。',
  caveat:'これは模式図です。漂流物の形、生きものの種類や数、航路、時間の縮め方は絵です。289種は調べた漂流物で確認できた数で、原生生物なども含み、著者は実際にはもっと多いとみています。渡ってきたことは、住みついたこととは別です。論文の時点では、この漂流物が原因で定着した例は見つかっていませんでした(定着が分かるまで何年もかかることがあります)。プラスチックや嵐が外来種の侵入を増やすかもしれない、という点は著者の見通しです。確認したのは Carlton ら 2017 の本文(PDF)と、スミソニアンの機関リポジトリの記録です。',
  source:{short:'Carlton et al. 2017, Science',cite:'Carlton, J. T., Chapman, J. W., Geller, J. B., Miller, J. A., Carlton, D. A., McCuller, M. I., Treneman, N. C., Steves, B. P., & Ruiz, G. M. (2017). Tsunami-driven rafting: Transoceanic species dispersal and implications for marine biogeography. Science, 357(6358), 1402–1406. https://doi.org/10.1126/science.aao1498',query:'Tsunami-driven rafting: Transoceanic species dispersal and implications for marine biogeography'},
  init(W,H){const r=rng(4711);
    return{
      barn:Array.from({length:26},()=>({u:r(),v:r(),s:1.6+r()*2.2,d:r()})),
      weed:Array.from({length:11},(_,i)=>({u:(i+.3+r()*.4)/11,l:18+r()*28,p:r()*TAU})),
      wave:Array.from({length:46},()=>({x:r()*W,y:r(),l:8+r()*22,v:10+r()*22})),
      st:mkStars(40,W,H*.25,77)}},
  draw(c,t,W,H,s){
    const top=H*0.14,sea=H*0.31;
    vgrad(c,0,0,W,sea,[[0,'#071022'],[1,'#1d3a5c']]);
    vgrad(c,0,sea,W,H-sea,[[0,'#10516b'],[0.35,'#08283f'],[1,'#030b14']]);
    stars(c,W,H,s.st,t,H*0.22);
    // 流れ(西→東)
    c.strokeStyle='rgba(150,220,240,.22)';c.lineWidth=1;
    s.wave.forEach(w=>{const x=(w.x+t*w.v)%(W+40)-20,y=sea+4+w.y*H*0.13;c.beginPath();c.moveTo(x,y);c.lineTo(x+w.l,y);c.stroke()});
    const bob=Math.sin(t*1.5)*3,tilt=Math.sin(t*1.1)*.035;
    const cmp=sm(t,19.4,20.8);           // 木との比較の場面
    // ── 漂流物(浮き桟橋のかけら) ──
    const raft=(cx,cy,w,h,life)=>{
      c.save();c.translate(cx,cy);c.rotate(tilt);
      c.fillStyle='#c9d3d8';c.fillRect(-w/2,-h*.55,w,h);
      c.fillStyle='#8f9ea8';c.fillRect(-w/2,h*.12,w,h*.33);
      c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1;c.strokeRect(-w/2,-h*.55,w,h);
      // 海藻
      c.lineCap='round';
      s.weed.forEach(d=>{const x=-w/2+d.u*w,y=h*.45,sw=Math.sin(t*2+d.p)*5,len=d.l*w/190*life;if(len<1)return;
        c.strokeStyle='rgba(110,220,140,'+life+')';c.lineWidth=2.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-7+sw,y+len*.55,x-14+sw*1.6,y+len);c.stroke()});
      // フジツボと貝
      s.barn.forEach((b,i)=>{const on=clamp(life*1.6-b.d*.6);if(on<=0)return;
        const x=-w/2+6+b.u*(w-12),y=h*.14+b.v*h*.34;c.globalAlpha=on;
        if(i%3){c.fillStyle='#f1e6cf';c.beginPath();c.arc(x,y,b.s*w/190,0,TAU);c.fill();c.fillStyle='#6b5a45';c.beginPath();c.arc(x,y,b.s*w/520,0,TAU);c.fill()}
        else{c.fillStyle='#2b2f55';c.strokeStyle='#8f9bd8';c.lineWidth=.8;c.beginPath();c.ellipse(x,y+3,b.s*2.2*w/190,b.s*1.1*w/190,1.1,0,TAU);c.fill();c.stroke()}
        c.globalAlpha=1});
      // カニと魚
      if(life>0){c.globalAlpha=life;
        const kx=Math.sin(t*.8)*w*.22,ky=-h*.55-6,k=w/190;
        c.strokeStyle='#ff9a6a';c.fillStyle='#ff9a6a';c.lineWidth=1.6*k;
        c.beginPath();c.ellipse(kx,ky,9*k,5.5*k,0,0,TAU);c.fill();
        [-1,1].forEach(d=>{for(let i=0;i<3;i++){c.beginPath();c.moveTo(kx+d*6*k,ky);c.lineTo(kx+d*(13+i*2)*k,ky+(-3+i*4+Math.sin(t*5+i))*k);c.stroke()}
          c.beginPath();c.arc(kx+d*11*k,ky-8*k,2.8*k,0,TAU);c.fill()});
        fish(c,-w*.62+Math.sin(t*1.3)*7,h*.9+Math.cos(t*1.7)*3,1.3*k,1,'#9fe3ff');
        fish(c,w*.55+Math.cos(t*1.1)*8,h*1.15,1.0*k,-1,'#ffd27a');
        c.globalAlpha=1}
      c.restore();
    };
    const life=sm(t,4.8,7);
    const rx=mix(W*0.5,W*0.73,cmp),ry=sea-4+bob,rw=mix(190,120,cmp),rh=mix(44,30,cmp);
    if(life>0){c.globalCompositeOperation='lighter';glow(c,rx,ry+8,rw*.75,'110,255,190',.2*life);c.globalCompositeOperation='source-over'}
    raft(rx,ry,rw,rh,life);
    // ── 木の漂流物は穴があいて崩れる ──
    if(cmp>0){
      const br=sm(t,21,23.6),wx=W*0.26,wy=sea-2+Math.sin(t*1.5+2)*3;
      c.globalAlpha=cmp;
      for(let i=0;i<5;i++){const off=(i-2)*23;c.save();
        c.translate(wx+off+(i-2)*br*5,wy+br*(8+((i*7)%11)*2));c.rotate(tilt+br*(i%2?.45:-.38));
        c.fillStyle='#8a5a34';c.fillRect(-11,-13,23,26);
        c.fillStyle='#b07b49';c.fillRect(-11,-13,23,5);
        c.fillStyle='#2a190c';for(let k=0;k<4;k++){if(br*5>k){c.beginPath();c.arc(-6+((i*5+k*9)%14),-5+((i*3+k*7)%15),2.1,0,TAU);c.fill()}}
        c.restore()}
      c.globalAlpha=1;
      const ly=sea-H*0.075;
      txt(c,'木',wx,ly,13,'rgba(255,214,170,'+cmp+')','center',700);
      txt(c,'腐らない素材',rx,ly,13,'rgba(220,240,255,'+cmp+')','center',700);
      txt(c,'フナクイムシに壊される',wx,sea+H*0.075,11,'rgba(255,214,170,'+br+')','center',700);
      txt(c,'長くもつ',rx,sea+H*0.075,11,'rgba(220,240,255,'+br+')','center',700);
    }
    // ── 説明ラベル ──
    const ly0=Math.max(top+H*0.014,118);
    const l1=sm(t,5.6,6.8)*(1-sm(t,14.4,15));
    if(l1>0)txt(c,'貝・フジツボ・カニ・海藻など',W*0.5,ly0,12,'rgba(200,255,225,'+l1+')','center',700);
    const l2=sm(t,15,16)*(1-sm(t,19.2,19.8));
    if(l2>0){const n=Math.round(289*sm(t,15,16.8));
      txt(c,n+'種以上',W*0.5,ly0+8,30,'rgba(190,255,215,'+l2+')','center',900)}
    // ── 太平洋の航路(模式図) ──
    const my=H*0.50,x0=44,x1=W-62,u=sm(t,5,12);
    const pt=v=>[mix(x0,x1,v),my-Math.sin(v*Math.PI)*H*0.038];
    c.setLineDash([3,5]);c.strokeStyle='rgba(190,230,245,.5)';c.lineWidth=1.2;c.beginPath();
    for(let i=0;i<=40;i++){const p=pt(i/40);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke();c.setLineDash([]);
    c.strokeStyle='#7dffc4';c.lineWidth=2.4;c.beginPath();
    for(let i=0;i<=40;i++){const p=pt(u*i/40);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke();
    const here=pt(u);
    c.globalCompositeOperation='lighter';glow(c,here[0],here[1],16,'125,255,196',.8);
    const arr=sm(t,11.8,12.4);
    if(arr>0)glow(c,x1,my,44,'255,215,120',.55*arr);
    // 次々に着く小さな漂流物
    if(t>12.4)for(let i=0;i<7;i++){const p=pt(((t-12.4)*.11+i/7)%1);glow(c,p[0],p[1]+Math.sin(i*3)*6,7,'255,215,140',.55)}
    c.globalCompositeOperation='source-over';
    c.fillStyle='#eaf4ff';[[x0,my],[x1,my]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],4,0,TAU);c.fill()});
    c.fillStyle='#eaf4ff';c.fillRect(here[0]-5,here[1]-3,10,6);
    txt(c,'日本',x0,my+17,12,'#eaf4ff','center',700);
    txt(c,'北米・ハワイ',x1,my+17,12,'#eaf4ff','center',700);
    txt(c,'太平洋',W*0.5,my-H*0.012,11,'rgba(170,215,240,.85)','center',700);
    const l3=sm(t,12.6,13.6);
    if(l3>0)txt(c,'約6年後も流れ着いた',W*0.5,my+H*0.052,12,'rgba(255,225,165,'+l3+')','center',700);
    txt(c,'模式図',W-12,my+H*0.08,10,'rgba(225,238,250,.8)','right');
  }
});

// 48 ─────────── ハリガネムシと川の魚 ───────────
S.push({
  id:'hairworm',pin:{t:12,text:'虫が川へ！'},hook:['寄生虫が、','川の魚を養う？'],tag:'寄生虫と食物網',dur:25,
  title:'寄生虫が、森の虫を川の魚へ運ぶ？',
  beats:[
    {t:0,text:'日本の川の上流で<br><b>魚の食事</b>を調べた'},
    {t:5,text:'森の虫の中に<br><b>ハリガネムシ</b>がいる'},
    {t:10,text:'寄生された虫は<br><b>約20倍</b>、川に入りやすい'},
    {t:15,text:'川に入った虫を<br><b>イワナ</b>の仲間が食べる'},
    {t:19.5,text:'一年にとるエネルギーの<br><b>約6割</b>が、この虫から'}
  ],
  more:'ハリガネムシは、陸の虫の体の中で育ち、水の中に出て大人になる寄生虫です。Sato らは日本の川の上流で、寄生されたカマドウマやキリギリスの仲間が、約20倍川に入りやすいことを示しました。寄生虫が虫を水へ向かわせる、という考えを支える結果です。絶滅が心配されるイワナの仲間はその虫をよく食べ、その集団が一年にとるエネルギーの約6割にあたると見積もられました。虫が手に入る時期、イワナは水の底の生きものを、いる割合ほどには食べませんでした。同じ研究グループの2012年の野外実験では、虫が川に入ると底の生きものが食べられにくくなり、藻が減り、落ち葉の分解が少し速くなりました。',
  caveat:'これは模式図です。虫・魚・寄生虫の形や大きさ、数、動き、時間は絵で、実際の観察の映像ではありません。約20倍と約6割は、日本の1つの上流の川の調査にもとづく著者の値と見積もりで、ほかの川や魚にそのまま当てはまるとは限りません。同じグループが9つの川を調べた研究でも、胃の中身にしめる虫の割合は川によって大きくちがいました。確認したのは2011年の論文の書誌と抄録(米国地質調査所の記録)で、本文は開けていません。2012年の実験と9つの川の研究も抄録だけの確認です。',
  source:{short:'Sato et al. 2011, Ecology',cite:'Sato, T., Watanabe, K., Kanaiwa, M., Niizuma, Y., Harada, Y., & Lafferty, K. D. (2011). Nematomorph parasites drive energy flow through a riparian ecosystem. Ecology, 92(1), 201–207. https://doi.org/10.1890/09-1565.1',query:'Nematomorph parasites drive energy flow through a riparian ecosystem'},
  init(W,H){const r=rng(4807);
    return{
      trees:Array.from({length:17},(_,i)=>({x:i*23+r()*14-6,h:.06+r()*.07,w:14+r()*12})),
      stones:Array.from({length:26},()=>({x:r()*W,y:r(),s:3+r()*7})),
      flow:Array.from({length:40},()=>({x:r()*W,y:r(),l:8+r()*20,v:14+r()*22})),
      ff:Array.from({length:20},()=>({x:r()*W,y:r(),p:r()*TAU}))}},
  draw(c,t,W,H,s){
    const bank=H*0.36,water=H*0.425,bed=H*0.625;
    vgrad(c,0,0,W,water,[[0,'#06121a'],[1,'#123225']]);
    s.trees.forEach(tr=>{const th=tr.h*H,y=H*0.335;c.fillStyle='#0b2a1e';
      c.beginPath();c.moveTo(tr.x,y-th);c.lineTo(tr.x+tr.w,y);c.lineTo(tr.x-tr.w,y);c.fill()});
    vgrad(c,0,H*0.33,W,water-H*0.33,[[0,'#2c4a24'],[1,'#3a2a17']]);
    vgrad(c,0,water,W,H-water,[[0,'#126079'],[0.3,'#0a3248'],[1,'#030b12']]);
    s.stones.forEach(o=>{c.fillStyle='rgba(120,140,140,.28)';c.beginPath();c.ellipse(o.x,bed-6+o.y*14,o.s,o.s*.55,0,0,TAU);c.fill()});
    c.strokeStyle='rgba(170,230,245,.22)';c.lineWidth=1;
    s.flow.forEach(f=>{const x=(f.x+t*f.v)%(W+30)-15,y=water+4+f.y*(bed-water-16);c.beginPath();c.moveTo(x,y);c.lineTo(x+f.l,y);c.stroke()});
    c.strokeStyle='rgba(200,245,255,.7)';c.lineWidth=1.6;c.beginPath();
    for(let x=0;x<=W;x+=8){const y=water+Math.sin(x*.06+t*2.4)*1.8;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    c.globalCompositeOperation='lighter';
    s.ff.forEach(f=>glow(c,f.x,H*0.18+f.y*H*0.18,4,'170,255,170',.18+.15*Math.sin(t*1.6+f.p)));
    c.globalCompositeOperation='source-over';
    // ハリガネムシ(光る糸)
    const worm=(x,y,len,a,amp)=>{if(a<=0)return;
      c.save();c.globalAlpha=a;c.globalCompositeOperation='lighter';glow(c,x,y,len*.7,'255,190,90',.5);
      c.strokeStyle='#ffd27a';c.lineWidth=1.8;c.lineCap='round';c.beginPath();
      for(let i=0;i<=18;i++){const u=i/18,px=x-len/2+u*len,py=y+Math.sin(u*11+t*6)*amp;i?c.lineTo(px,py):c.moveTo(px,py)}
      c.stroke();c.restore()};
    // カマドウマ
    const cricket=(x,y,k,ang,inf,a)=>{if(a<=0)return;
      c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(ang);c.scale(k,k);
      c.strokeStyle='#d9b58a';c.lineWidth=1.5;c.lineCap='round';
      const step=Math.sin(t*9+x*.2)*1.5;
      c.beginPath();c.moveTo(-3,0);c.lineTo(-13,-11);c.lineTo(-16+step,8);c.moveTo(0,2);c.lineTo(-2-step,9);c.moveTo(5,1);c.lineTo(9+step,9);c.stroke();
      c.lineWidth=.8;c.beginPath();c.moveTo(10,-3);c.quadraticCurveTo(18,-18,3,-20);c.moveTo(10,-2);c.quadraticCurveTo(23,-12,24,-1);c.stroke();
      c.fillStyle='#a4774b';c.beginPath();c.ellipse(0,0,10,6,0,0,TAU);c.fill();
      c.beginPath();c.arc(10,-1,3.6,0,TAU);c.fill();
      c.fillStyle='#14100c';c.beginPath();c.arc(11.5,-2,1,0,TAU);c.fill();
      c.restore();
      if(inf>0)worm(x,y,17*k,inf*a,2.2)};
    const show=sm(t,4.8,6.2);
    // 寄生されていない虫は森にとどまる
    [[0.14,0.352,0],[0.86,0.343,2.1],[0.55,0.337,4]].forEach(v=>cricket(W*v[0]+Math.sin(t*.7+v[2])*14,H*v[1],1,0,0,1));
    // 寄生された虫が川へ
    const jump=[{x:.27,t0:10.4,eat:15.6},{x:.5,t0:10.7},{x:.73,t0:11,eat:16.8},{x:.4,t0:13.6},{x:.64,t0:13.9,eat:18.1},{x:.18,t0:17.2},{x:.83,t0:15.5,eat:19.4}];
    jump.forEach((j,i)=>{
      const x0=W*j.x-24,y0=H*0.375-(i%2)*8;
      const walk=sm(t,j.t0-3,j.t0),fall=clamp((t-j.t0)/1.2);
      const x=x0+walk*12+fall*22,eaten=j.eat||99;
      let y=mix(y0,bank+H*0.028,walk);
      y=fall<=0?y:mix(y,water+H*0.045+(i%3)*H*0.022,fall*fall)-Math.sin(fall*Math.PI)*H*0.04;
      const drift=Math.max(0,t-j.t0-1.2);
      const a=(i<3?1:sm(t,j.t0-3,j.t0-2))*(1-sm(t,eaten-.15,eaten+.1));
      cricket(x+drift*5,y+(drift?Math.sin(t*3+i)*3:0),1.15,fall*.7,show,a);
      const sp=t-j.t0-.8;
      if(sp>0&&sp<1.2){c.strokeStyle='rgba(220,250,255,'+(1-sp/1.2)+')';c.lineWidth=1.6;
        [1,1.8].forEach(m=>{c.beginPath();c.ellipse(x,water,sp*22*m,sp*6*m,0,0,TAU);c.stroke()})}
      // 食べられなかった虫からは、寄生虫が水へ出る
      if(eaten===99){const out=sm(t,j.t0+3,j.t0+4.5);
        worm(x+drift*5-out*20,y+out*H*0.04,46,out,5)}
    });
    // イワナ
    const trout=(x,y,k,dir)=>{
      c.save();c.globalCompositeOperation='lighter';glow(c,x,y,26*k,'110,220,255',.22);c.restore();
      fish(c,x,y,3*k,dir,'#9fc7c0');
      c.fillStyle='#ffe9c4';for(let i=0;i<5;i++){c.beginPath();c.arc(x+dir*(i*7-14)*k,y+Math.sin(i*2.4)*4*k,1.4*k,0,TAU);c.fill()}
      c.fillStyle='#06131a';c.beginPath();c.arc(x+dir*15*k,y-2*k,1.7*k,0,TAU);c.fill()};
    [{i:0,hx:.16,hy:.575},{i:2,hx:.86,hy:.59},{i:4,hx:.46,hy:.60},{i:6,hx:.7,hy:.555}].forEach((f,n)=>{
      const j=jump[f.i],eat=j.eat,drift=eat-j.t0-1.2;
      const tx=W*j.x-24+34+drift*5,ty=water+H*0.045+(f.i%3)*H*0.022;
      const go=sm(t,eat-1.6,eat),back=sm(t,eat+.2,eat+2);
      const k=go*(1-back);
      const hx=W*f.hx+Math.sin(t*.9+n*2)*14,hy=H*f.hy+Math.sin(t*1.6+n)*3;
      const dir=(tx>hx)===(back<=0)?1:-1;
      trout(mix(hx,tx-(tx>hx?1:-1)*22,k),mix(hy,ty,k),1,k>0.02&&k<0.98?dir:(n%2?-1:1));
      const fl=t-eat;if(fl>0&&fl<.8){c.globalCompositeOperation='lighter';glow(c,tx,ty,30*(0.5+fl),'255,220,130',.8*(1-fl/.8));c.globalCompositeOperation='source-over'}
    });
    // ラベル
    const l1=sm(t,6,7)*(1-sm(t,9.4,10));
    if(l1>0)txt(c,'光る糸 = 寄生しているハリガネムシ',W/2,H*0.235,13,'rgba(255,220,150,'+l1+')','center',700);
    // 川への入りやすさ
    const l2=sm(t,12.6,13.4)*(1-sm(t,16.8,17.4));
    if(l2>0){const x=96,w=W-x-22,g=sm(t,13,14.6);
      c.globalAlpha=l2;c.fillStyle='rgba(2,10,14,.72)';c.fillRect(12,H*0.17,W-24,H*0.11);
      txt(c,'川への入りやすさ',W/2,H*0.19,13,'#eaf4ff','center',700);
      txt(c,'寄生なし',22,H*0.224,11,'#c4d4dc');c.fillStyle='#8da2ad';c.fillRect(x,H*0.224-5,w*.038,10);
      txt(c,'寄生あり',22,H*0.255,11,'#ffd27a');c.fillStyle='#ffd27a';c.fillRect(x,H*0.255-5,w*.038*(1+19*g),10);
      txt(c,'約20倍',x+w,H*0.255,13,'rgba(255,225,160,'+g+')','right',900);
      c.globalAlpha=1}
    // 一年のエネルギー
    const l3=sm(t,19.4,20.2);
    if(l3>0){const x=26,w=W-52,y=H*0.232,g=sm(t,20,21.8);
      c.globalAlpha=l3;c.fillStyle='rgba(2,10,14,.76)';c.fillRect(12,H*0.17,W-24,H*0.115);
      txt(c,'イワナの仲間が一年にとるエネルギー',W/2,H*0.192,12.5,'#eaf4ff','center',700);
      c.fillStyle='#5b707c';c.fillRect(x,y-11,w,22);
      c.fillStyle='#ffd27a';c.fillRect(x,y-11,w*.6*g,22);
      if(g>.6){txt(c,'川に入った虫 約6割',x+w*.3,y,11.5,'#241802','center',900);txt(c,'そのほか',x+w*.8,y,11,'#eaf4ff','center',700)}
      txt(c,'調査にもとづく見積もり',W/2,H*0.267,10,'#b9cdd8','center',500);
      c.globalAlpha=1}
    txt(c,'模式図',W-12,H*0.64,10,'rgba(225,238,250,.8)','right');
  }
});
S.push({
  id:'hadza',pin:{t:13,text:'もどってきた！'},hook:['腸の菌は、','季節で消える？'],tag:'腸内細菌と暮らし',dur:25,
  title:'狩猟採集民の腸の菌は、季節で入れ替わる？',
  beats:[
    {t:0,text:'タンザニアの狩猟採集民<br><b>ハッザ</b>のうんちを調べた'},
    {t:4.5,text:'<b>188人</b>、1年にわたって'},
    {t:8,text:'雨季になると、ある菌が<br><b>検出できなくなった</b>'},
    {t:13.2,text:'乾季になると、その菌が<br><b>もどってきた</b>'},
    {t:18,text:'工業化した社会の腸には<br>この仲間が<b>少ない</b>'}
  ],
  more:'Smits らは、タンザニアのハッザ族の便350サンプル(188人、2か所の野営地、1年)の菌を調べました。雨季(11〜4月)と乾季(5〜10月)で菌の構成が変わり、一部の菌は検出できなくなって、あとでまた現れました。2年続けた乾季の構成は互いに似て、あいだの雨季とはちがいました。世界18集団との比較では、ハッザで季節によって大きく動く菌は、工業化した社会と伝統的な暮らしの集団を分ける菌と重なり、工業化した社会の人では減っていることが示唆されました。',
  caveat:'これは模式図です。菌の形・数・動き・色・時間は絵で、実際の観察の映像ではありません。「検出できなくなる」は、遺伝子の読み取りで見つからなくなるという意味で、体からいなくなったとは限りません。この研究には、乾季のほうが菌の種類が多いという結果や季節ごとの分け方が再現できない、食事の記録が足りない、都市の欧米人の季節データがないので「失われた」とは言えない、という批判の投稿(bioRxiv 2018)があります。著者たち自身も、近代化にともなう食事以外の多くの要因が関わりうると述べています。棒グラフの約30%と約8%は、本文にある科(Prevotellaceae)の平均の値で、集団の選び方に左右されます。確認したのは書誌と、PMCの本文です(要約ツール経由で読んだため、細部は未確認)。',
  source:{short:'Smits et al. 2017, Science',cite:'Smits, S. A., Leach, J., Sonnenburg, E. D., Gonzalez, C. G., Lichtman, J. S., Reid, G., Knight, R., Manjurano, A., Changalucha, J., Elias, J. E., Dominguez-Bello, M. G., & Sonnenburg, J. L. (2017). Seasonal cycling in the gut microbiome of the Hadza hunter-gatherers of Tanzania. Science, 357(6353), 802–806. https://doi.org/10.1126/science.aan4834',query:'Seasonal cycling in the gut microbiome of the Hadza hunter-gatherers of Tanzania'},
  init(W,H){const r=rng(5112);
    return{
      bac:Array.from({length:44},(_,i)=>({a:r()*TAU,d:Math.sqrt(r())*.86,p:r()*TAU,sp:.25+r()*.4,seas:i%5<2,sz:2.6+r()*2.2,ret:r()*1.2})),
      rain:Array.from({length:46},()=>({x:r()*W,y:r(),v:150+r()*120,l:6+r()*8})),
      dust:Array.from({length:22},()=>({x:r()*W,y:r(),p:r()*TAU}))}},
  draw(c,t,W,H,s){
    const wet=sm(t,6,7.4)*(1-sm(t,12.6,13.6));
    const cmp=sm(t,17.2,18.4);
    // 空: 乾季は暖色、雨季は青
    const top=[mix(34,10,wet),mix(24,28,wet),mix(14,44,wet)],bot=[mix(70,14,wet),mix(40,40,wet),mix(18,52,wet)];
    vgrad(c,0,0,W,H*0.66,[[0,'rgb('+top.map(Math.round)+')'],[1,'rgb('+bot.map(Math.round)+')']]);
    if(wet<0.98){c.globalCompositeOperation='lighter';
      s.dust.forEach(d=>glow(c,d.x,H*0.12+d.y*H*0.5,5,'255,200,120',(.15+.12*Math.sin(t*1.5+d.p))*(1-wet)*(1-cmp*.6)));
      c.globalCompositeOperation='source-over'}
    if(wet>0.02){c.strokeStyle='rgba(170,210,255,'+(.4*wet)+')';c.lineWidth=1;
      s.rain.forEach(d=>{const y=((d.y*H*0.6+t*d.v)%(H*0.6))+H*0.04,x=d.x-(y*.15);c.beginPath();c.moveTo(x,y);c.lineTo(x-d.l*.15,y+d.l);c.stroke()})}
    // 季節の帯
    const bx=24,bw=W-48,by=H*0.215;
    const lab=(x,w,a,txtS,col)=>{c.fillStyle='rgba('+col+','+a+')';c.fillRect(x,by-9,w,18);txt(c,txtS,x+w/2,by,11,'#fff','center',700)};
    lab(bx,bw*.28,.35,'乾季','255,180,80');lab(bx+bw*.28,bw*.44,.35,'雨季','110,160,255');lab(bx+bw*.72,bw*.28,.35,'乾季','255,180,80');
    const mk=bx+bw*clamp(t/22);
    c.fillStyle='#fff';c.beginPath();c.moveTo(mk,by+11);c.lineTo(mk-5,by+19);c.lineTo(mk+5,by+19);c.fill();
    // 腸(模式図)
    const cx=W/2,cy=H*0.43,R=Math.min(W*0.3,H*0.14),ga=1-cmp*.75;
    c.save();c.globalAlpha=ga;
    c.fillStyle='rgba(255,150,130,.10)';c.beginPath();c.arc(cx,cy,R,0,TAU);c.fill();
    c.strokeStyle='rgba(255,190,170,.55)';c.lineWidth=2;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();
    s.bac.forEach(b=>{
      const ang=b.a+t*b.sp*.3,d=b.d*R*.92,x=cx+Math.cos(ang)*d+Math.sin(t*b.sp*3+b.p)*4,y=cy+Math.sin(ang)*d+Math.cos(t*b.sp*2.6+b.p)*4;
      if(!b.seas){c.globalCompositeOperation='lighter';glow(c,x,y,b.sz*3,'110,230,210',.35);c.globalCompositeOperation='source-over';
        c.fillStyle='#8ff0dc';c.beginPath();c.arc(x,y,b.sz,0,TAU);c.fill();return}
      const gone=sm(t,7+b.ret*.8,9.5+b.ret*.8),back=sm(t,13+b.ret*.4,14.4+b.ret*.4);
      const vis=gone>0&&back<1?(1-gone)*(1-back)+back:1-gone+back*gone;
      const a=clamp(gone>0?(back>0?back:1-gone):1);
      // 消えた場所には、うすい輪だけ残す
      if(gone>0.4&&back<0.5){c.strokeStyle='rgba(255,200,120,'+(.35*(1-back*2))+')';c.lineWidth=1;c.setLineDash([2,3]);c.beginPath();c.arc(x,y,b.sz+2,0,TAU);c.stroke();c.setLineDash([])}
      const al=Math.max(a,0.0);
      if(al>0.02){c.globalCompositeOperation='lighter';glow(c,x,y,b.sz*4.5,'255,190,90',.5*al);
        const fl=back>0&&back<1?Math.sin(back*Math.PI):0;if(fl>0)glow(c,x,y,b.sz*9,'255,240,170',.6*fl);
        c.globalCompositeOperation='source-over';c.globalAlpha=ga*al;c.fillStyle='#ffc86e';c.beginPath();c.arc(x,y,b.sz*1.1,0,TAU);c.fill();c.globalAlpha=ga}
    });
    c.restore();
    // 凡例
    if(cmp<.5){c.globalAlpha=1-cmp*2;
      c.fillStyle='#8ff0dc';c.beginPath();c.arc(28,H*0.60,4,0,TAU);c.fill();txt(c,'あまり変わらない菌',38,H*0.60,11,'#d6e8ee');
      c.fillStyle='#ffc86e';c.beginPath();c.arc(W/2+8,H*0.60,4,0,TAU);c.fill();txt(c,'季節で消えやすい菌',W/2+18,H*0.60,11,'#ffe0a8');
      c.globalAlpha=1}
    const nd=sm(t,7.6,8.6)*(1-sm(t,12.2,12.8));
    txt(c,'ハッザの腸(模式図)',W/2,H*0.268,11,'rgba(230,240,250,'+(.85*(1-nd)*(1-cmp))+')','center',500);
    if(nd>0)txt(c,'点線の輪 = 検出できない',W/2,H*0.268,12,'rgba(255,220,160,'+nd+')','center',700);
    // 比較パネル
    if(cmp>0){const x=30,w=W-60,y0=H*0.27,g=sm(t,18.4,20.4);
      c.globalAlpha=cmp;
      txt(c,'プレボテラ科(菌の科)の平均の割合',W/2,y0-6,12,'#eaf4ff','center',700);
      const row=(yy,label,val,col,tc)=>{txt(c,label,x,yy,11,tc,'left',700);
        c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x,yy+10,w,16);c.fillStyle=col;c.fillRect(x,yy+10,w*val*g/0.4,16);
        txt(c,'約'+Math.round(val*100)+'%',x+w*val*g/0.4+6,yy+18,12,tc,'left',900)};
      row(y0+22,'伝統的な暮らしの集団',.298,'#ffc86e','#ffe0a8');
      row(y0+72,'工業化した社会',.076,'#8da2ad','#d6e8ee');
      txt(c,'18集団の比較。この仲間は工業化社会で少ない',W/2,y0+128,10.5,'#b9cdd8','center',500);
      c.globalAlpha=1}
    txt(c,'模式図',W-12,H*0.64,10,'rgba(225,238,250,.8)','right');
  }
});
S.push({
  id:'moss',pin:{t:15,text:'氷が広がる？'},hook:['コケが地球を','冷やした？'],tag:'植物と気候',dur:26,
  title:'陸の最初の植物は、地球を冷やした？',
  beats:[
    {t:0,text:'大昔の陸に広がった<br><b>コケのような植物</b>'},
    {t:5,text:'すると、<b>岩がとける</b>のが<br>速まった(と考えられる)'},
    {t:10,text:'岩がとける反応は、<br>空気の<b>CO₂</b>を使う'},
    {t:15.2,text:'CO₂が減って、<br><b>氷床</b>が育ったのかもしれない'},
    {t:20.4,text:'でも「効き目は<b>小さい</b>」という<br>実験もある'}
  ],
  more:'オルドビス紀の後期(約4億4400万年前まで)には、氷河期が始まりました。Lenton らは、根も維管束もないコケのような植物が陸に広がって岩の化学的な風化を速め、大気のCO₂を氷床が育つほど減らしたのかもしれない、と提案しました。Porada らのモデル(2016)では、コケや地衣類が当時の岩を風化させる力は、今の地球全体の化学的風化の約3倍に達しうると見積もられています。',
  caveat:'これは模式図です。植物の形、CO₂の粒、地球と氷の大きさ、時間は絵で、当時の観察ではありません。この説は決着していません。Quirk ら(2015)は、菌と共生するゼニゴケの仲間を使った実験で、粒の表面では風化が速まるものの根が浅いため、陸全体での効き目は今の樹木の数%ほどと小さく、オルドビス紀の氷河期には別の原因が必要だと主張しています。Porada らの値はモデルの見積もりで、条件によって小さくなり、著者には Lenton も含まれます。Lenton ら(2012)は書誌と抄録の冒頭部分(2文)だけを確認し、本文は読めていません。',
  source:{short:'Lenton et al. 2012, Nat Geosci',cite:'Lenton, T. M., Crouch, M., Johnson, M., Pires, N., & Dolan, L. (2012). First plants cooled the Ordovician. Nature Geoscience, 5(2), 86–89. https://doi.org/10.1038/ngeo1390 / Porada, P., et al. (2016). High potential for weathering and climate effects of non-vascular vegetation in the Late Ordovician. Nature Communications, 7, 12113. https://doi.org/10.1038/ncomms12113 / 反論: Quirk, J., et al. (2015). Constraining the role of early land plants in Palaeozoic weathering and global cooling. Proceedings of the Royal Society B, 282, 20151115. https://doi.org/10.1098/rspb.2015.1115',query:'First plants cooled the Ordovician'},
  init(W,H){const r=rng(4440);
    return{
      st:mkStars(40,W,H*0.35,91),
      co2:Array.from({length:30},(_,i)=>({x:18+r()*(W*0.66),y:0.19+r()*0.17,p:r()*TAU,go:i<22?9.6+r()*6.4:99,lx:30+r()*(W*0.5)})),
      moss:Array.from({length:64},(_,i)=>({u:(i+r()*.8)/64,h:5+r()*8,p:r()*TAU,d:r()})),
      rock:Array.from({length:60},()=>({x:r(),y:r(),s:3+r()*9})),
      ion:Array.from({length:34},()=>({u:r(),p:r(),v:.16+r()*.14}))}},
  draw(c,t,W,H,s){
    const cold=sm(t,12,18.5);
    const gy=x=>H*0.43+(x/W)*H*0.055+Math.sin(x*.045)*5;
    const sea=H*0.505,shore=W*0.7;
    vgrad(c,0,0,W,H,[[0,lerpColor([48,18,14],[6,12,32],cold)],[0.42,lerpColor([128,58,30],[40,76,112],cold)],[1,'#05080d']]);
    c.globalAlpha=cold;stars(c,W,H,s.st,t,H*0.3);c.globalAlpha=1;
    // 地球(右上): 氷が広がる
    const ex=W-62,ey=H*0.235,R=34,ice=sm(t,13.4,19);
    c.globalCompositeOperation='lighter';glow(c,ex,ey,R*1.8,cold>.5?'140,200,255':'255,150,90',.28);c.globalCompositeOperation='source-over';
    c.save();c.beginPath();c.arc(ex,ey,R,0,TAU);c.clip();
    c.fillStyle='#1d5f86';c.fillRect(ex-R,ey-R,R*2,R*2);
    c.fillStyle='#8a6a45';
    [[-10,14,22,14,.3],[12,-12,13,9,-.5],[-18,-14,9,6,.4]].forEach(b=>{c.beginPath();c.ellipse(ex+b[0],ey+b[1],b[2],b[3],b[4],0,TAU);c.fill()});
    const iy=ey+R-ice*R*0.95;
    c.fillStyle='#eefaff';c.beginPath();c.moveTo(ex-R,ey+R);
    for(let x=-R;x<=R;x+=6)c.lineTo(ex+x,iy+Math.sin(x*.4)*3*ice+Math.abs(x)*.12);
    c.lineTo(ex+R,ey+R);c.fill();
    c.restore();
    c.strokeStyle='rgba(220,240,255,.6)';c.lineWidth=1.4;c.beginPath();c.arc(ex,ey,R,0,TAU);c.stroke();
    if(ice>0&&t>15&&t<17){const k=(t-15)/2;c.strokeStyle='rgba(210,245,255,'+(1-k)+')';c.lineWidth=2;c.beginPath();c.arc(ex,ey,R+k*34,0,TAU);c.stroke()}
    // 海
    vgrad(c,shore-30,sea,W-shore+30,H-sea,[[0,'#1b6f8a'],[0.35,'#06202e'],[1,'#05080d']]);
    // 陸(岩)
    c.save();c.beginPath();c.moveTo(0,gy(0));
    for(let x=0;x<=shore;x+=8)c.lineTo(x,gy(x));
    c.lineTo(shore+16,sea+14);c.lineTo(shore+34,H*0.64);c.lineTo(shore+60,H);c.lineTo(0,H);c.closePath();
    c.fillStyle='#4a3d38';c.fill();c.clip();
    s.rock.forEach(o=>{c.fillStyle='rgba(180,160,150,.17)';c.beginPath();c.arc(o.x*(shore+30),H*0.45+o.y*H*0.19,o.s,0,TAU);c.fill()});
    c.restore();
    vgrad(c,0,H*0.6,W,H*0.4,[[0,'rgba(5,8,13,0)'],[0.45,'#05080d'],[1,'#05080d']]);
    // コケが広がる
    const spread=sm(t,.8,8);
    s.moss.forEach(m=>{
      if(m.u>spread)return;
      const x=m.u*shore,y=gy(x),k=clamp((spread-m.u)*7),h=m.h*k;
      c.strokeStyle=m.d>.5?'#9be36a':'#5fbf5a';c.lineWidth=2.4;c.lineCap='round';
      for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(x+i*2,y+2);c.quadraticCurveTo(x+i*4,y-h*.5,x+i*5+Math.sin(t*1.6+m.p),y-h*(i?.7:1));c.stroke()}
      c.globalCompositeOperation='lighter';glow(c,x,y-3,9,'150,255,130',.16*k);c.globalCompositeOperation='source-over';
      // 岩の割れ目
      const cr=sm(t,5.2+m.d*3,8.2+m.d*3);
      if(cr>0&&m.d>.45){c.strokeStyle='rgba(255,210,140,'+(.7*cr)+')';c.lineWidth=1.1;c.beginPath();c.moveTo(x,y+3);c.lineTo(x+4*cr,y+10*cr+3);c.lineTo(x-1,y+22*cr+3);c.stroke()}
    });
    // とけた成分が海へ
    const fl=sm(t,6.4,8);
    if(fl>0){c.globalCompositeOperation='lighter';
      s.ion.forEach(o=>{const u=(o.p+t*o.v)%1,x0=o.u*shore*.85,x=mix(x0,shore+26+o.u*60,u),y=u<.7?mix(gy(x0)+10,sea+12+o.p*12,u/.7):sea+12+o.p*12+(u-.7)*H*0.2*o.u;
        glow(c,x,y,5,'255,215,140',.75*fl*(1-sm(u,.86,1)))});
      c.globalCompositeOperation='source-over'}
    // 海の底にたまる炭素(石灰の層)
    const dep=sm(t,11.5,19);
    if(dep>0){c.fillStyle='rgba(240,232,205,.85)';c.beginPath();c.ellipse(W-52,H*0.6,40,2+7*dep,0,0,TAU);c.fill()}
    // CO2
    let left=0;
    s.co2.forEach(p=>{
      const k=sm(t,p.go,p.go+2.2);
      if(k>=1)return;
      left++;
      const x=mix(p.x+Math.sin(t*.8+p.p)*9,p.lx,k),y=mix(H*p.y+Math.cos(t*.9+p.p)*6,gy(p.lx)-4,k);
      c.globalCompositeOperation='lighter';glow(c,x,y,13,'255,140,100',.4*(1-k*.5));c.globalCompositeOperation='source-over';
      c.fillStyle='#ffb59a';c.beginPath();c.arc(x,y,3.4,0,TAU);c.fill();
      if(p.p<2.2&&k<.7)txt(c,'CO₂',x+6,y-6,9,'rgba(255,215,200,.9)');
    });
    // ラベル
    const a1=sm(t,4,4.5)*(1-sm(t,8.8,9.6));
    if(a1>0)txt(c,'根のない小さな植物',16,H*0.39,12,'rgba(205,255,180,'+a1+')','left',700);
    const a2=sm(t,6.8,7.8)*(1-sm(t,13,14));
    if(a2>0){txt(c,'とけた成分 → 海へ',16,H*0.55,12,'rgba(255,225,165,'+a2+')','left',700)}
    const a3=sm(t,12.4,13.4)*(1-sm(t,19.4,20.2));
    if(a3>0)txt(c,'炭素は海の石へ',W-12,H*0.565,11,'rgba(245,238,215,'+a3+')','right',700);
    const a4=sm(t,13.8,14.8)*(1-sm(t,19.4,20.2));
    if(a4>0)txt(c,'氷床',ex,ey+R+14,12,'rgba(230,248,255,'+a4+')','center',700);
    // 賛成と反対
    const pn=sm(t,20.2,21);
    if(pn>0){c.globalAlpha=pn;
      const y=H*0.325,w=(W-36)/2;
      c.fillStyle='rgba(4,10,18,.92)';c.fillRect(12,y,w,H*0.135);c.fillRect(24+w,y,w,H*0.135);
      c.strokeStyle='#9be36a';c.lineWidth=1.5;c.strokeRect(12,y,w,H*0.135);
      c.strokeStyle='#ffb59a';c.strokeRect(24+w,y,w,H*0.135);
      const col=(x,a,b,d,col)=>{txt(c,a,x,y+H*0.027,11,'#b9cdd8','center',700);txt(c,b,x,y+H*0.069,17,col,'center',900);txt(c,d,x,y+H*0.11,10.5,'#d6e8ee','center',500)};
      col(12+w/2,'モデルの見積もり','効きうる','岩をとかす力が大きい','#c4ff9e');
      col(24+w*1.5,'別の実験(2015)','小さい','根が浅いから','#ffc8b0');
      c.fillStyle='rgba(4,10,18,.92)';c.fillRect(W/2-76,y+H*0.16-12,152,24);
      txt(c,'まだ決着していない',W/2,y+H*0.16,13,'#ffffff','center',900);
      c.globalAlpha=1}
    txt(c,'模式図',W-12,H*0.64,10,'rgba(225,238,250,.8)','right');
  }
});


// 51 ─────────── 分蜂するミツバチと「止め」の合図 ───────────
S.push({
  id:'swarm',pin:{t:12,text:'頭突き！'},hook:['ハチの群れは、','脳のように決める？'],tag:'超個体と意思決定',dur:27,
  title:'引っ越し先をめぐって、ハチは頭突きで止め合う',
  beats:[
    {t:0,text:'候補は<b>そっくりな2つ</b>の箱'},
    {t:5,text:'偵察バチは<b>ダンス</b>で仲間を呼ぶ'},
    {t:10.4,text:'ライバルに<b>頭突き</b>で「止め」'},
    {t:16.4,text:'モデルでは<b>引き分けが崩れる</b>'},
    {t:21.4,text:'脳の<b>おさえ合い</b>に似てる？'}
  ],
  more:'分蜂(ぶんぽう)したミツバチの群れは、偵察バチが候補地を調べ、8の字ダンスで仲間を呼びます。研究チームは天然の巣穴がない島で、群れにそっくりな巣箱を2つ用意しました。決めている最中の踊り手は、おもに「もう一方の箱」を推すハチから、頭突きをともなう短い振動の「止め」の合図を受けていました。数理モデルでは、このおさえ合いが一定より強いと、同じ良さの2候補でも引き分けにならず、どちらかに決まります。',
  caveat:'観察されたのは「だれがだれに止め信号を送るか」と、踊りの終わりに信号が集まることです。引き分けを抜け出せるという点は数理モデルの結果です。箱の良さに差がある場合も、論文ではモデルでの検討です。脳との似かたは仕組みの対比で、群れに意識があるという意味ではありません。2023年の総説は、ハチのおさえ合いが神経と同じように働くかを未解決の問いに挙げています。画面は模式図で、ハチの数や動きは実際の値ではありません。',
  source:{short:'Seeley et al. 2012, Science',cite:'Seeley, T.D., Visscher, P.K., Schlegel, T., Hogan, P.M., Franks, N.R. & Marshall, J.A.R. (2012). Stop signals provide cross inhibition in collective decision-making by honeybee swarms. Science, 335, 108–111. / Goldberg, T.S. & Bloch, G. (2023). Inhibitory signaling in collective social insect networks, is it indeed uncommon? Current Opinion in Insect Science, 59, 101107.',query:'Stop signals provide cross inhibition in collective decision-making by honeybee swarms'},
  init(W,H){const r=rng(5101);
    return{st:mkStars(40,W,H*0.3,51),
      ball:Array.from({length:230},()=>{const a=r()*TAU,d=Math.sqrt(r());return{x:Math.cos(a)*d,y:Math.sin(a)*d,a:r()*TAU,p:r()*TAU}}),
      fly:Array.from({length:30},(_,i)=>({side:i%2,u:r(),v:.17+r()*.12,p:r()*TAU,o:r()-.5})),
      dan:Array.from({length:10},(_,i)=>({side:i%2,x:(i%2?1:-1)*(22+r()*62),y:-34+r()*60,p:r()*TAU,stop:i%2?17+(i>>1)*.75:(i<4?15.5+i:99)}))}},
  draw(c,t,W,H,s){
    const PINK='255,120,180',YEL='255,214,80',col=i=>i?YEL:PINK;
    const bee=(x,y,ang,sc,mark,al)=>{
      c.save();c.translate(x,y);c.rotate(ang);c.scale(sc,sc);c.globalAlpha*=al===undefined?1:al;
      c.fillStyle='rgba(220,240,255,.55)';
      c.beginPath();c.ellipse(-1,-5,5,2.6,-.5,0,TAU);c.fill();c.beginPath();c.ellipse(-1,5,5,2.6,.5,0,TAU);c.fill();
      c.fillStyle='#d9961f';c.beginPath();c.ellipse(-4,0,6.5,4,0,0,TAU);c.fill();
      c.fillStyle='#3a2408';c.fillRect(-7,-3.6,2,7.2);c.fillRect(-3,-3.9,2,7.8);
      c.beginPath();c.arc(3.5,0,3.4,0,TAU);c.fill();c.beginPath();c.arc(8,0,2.6,0,TAU);c.fill();
      if(mark!==null){c.fillStyle='rgb('+mark+')';c.beginPath();c.arc(3.5,0,2.3,0,TAU);c.fill()}
      c.restore();
    };
    const win=sm(t,16.6,21);
    vgrad(c,0,0,W,H,[[0,'#0d1430'],[0.3,'#3a2748'],[0.46,'#7a4a34'],[0.7,'#150d0c'],[1,'#05080d']]);
    stars(c,W,H,s.st,t,H*0.24);
    const cx=W/2,cy=H*0.44,bx=[56,W-56],by=H*0.215;
    // 枝
    c.strokeStyle='#3b261a';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(-10,cy-80);c.quadraticCurveTo(cx,cy-62,W*0.72,cy-78);c.stroke();
    // 巣箱
    for(let i=0;i<2;i++){
      const x=bx[i],dim=i?1-.55*win:1;
      c.globalCompositeOperation='lighter';glow(c,x,by,58+(i?0:18*win),col(i),(.2+(i?0:.2*win))*dim);c.globalCompositeOperation='source-over';
      c.globalAlpha=dim;
      c.fillStyle='#8c6a43';c.fillRect(x-24,by-20,48,42);
      c.fillStyle='#b38d5c';c.beginPath();c.moveTo(x-30,by-20);c.lineTo(x,by-34);c.lineTo(x+30,by-20);c.fill();
      c.fillStyle='#1a0f08';c.beginPath();c.arc(x,by+4,7,0,TAU);c.fill();
      c.fillStyle='rgb('+col(i)+')';c.fillRect(x-24,by+25,48,4);
      txt(c,i?'候補B':'候補A',x,by+42,12,'#fff','center',700);
      c.globalAlpha=1;
    }
    const same=sm(t,1,1.6)*(1-sm(t,9,9.8));
    if(same>0)txt(c,'同じ形の箱',cx,by,13,'rgba(255,255,255,'+same+')','center',900);
    // 蜂球
    s.ball.forEach(b=>bee(cx+b.x*104+Math.sin(t*1.7+b.p)*1.6,cy+b.y*62+Math.cos(t*1.9+b.p)*1.4,b.a+Math.sin(t+b.p)*.3,.9,null,.72));
    // 往復する偵察バチ
    s.fly.forEach(f=>{
      const al=sm(t,.3,1.5)*(f.side?1-win:1);if(al<=0)return;
      const u=(f.u+t*f.v)%1,k=u<.5?u*2:2-u*2,x0=cx+(f.side?60:-60),y0=cy-42;
      const x=mix(x0,bx[f.side],k)+Math.sin(k*Math.PI)*f.o*46,y=mix(y0,by+8,k)-Math.sin(k*Math.PI)*(26+f.o*30);
      const dir=u<.5?1:-1,ang=Math.atan2((by+8-y0)*dir,(bx[f.side]-x0)*dir);
      c.globalCompositeOperation='lighter';glow(c,x,y,9,col(f.side),.35*al);c.globalCompositeOperation='source-over';
      bee(x,y,ang,.9,col(f.side),al);
    });
    // 8の字ダンス
    s.dan.forEach(d=>{
      const on=sm(t,4.6+d.p*.15,5.6+d.p*.15);if(on<=0)return;
      const stopped=t>=d.stop,tt=stopped?d.stop:t,ph=tt*4.2+d.p;
      const x=cx+d.x+Math.sin(ph)*11,y=cy+d.y+Math.sin(ph*2)*6;
      const al=on*(stopped?(1-.6*sm(t,d.stop+.2,d.stop+1.2)):1);
      if(!stopped){c.strokeStyle='rgba('+col(d.side)+','+(.75*on)+')';c.lineWidth=1.6;c.beginPath();
        for(let i=0;i<=36;i++){const q=i/36*TAU,px=cx+d.x+Math.sin(q)*11,py=cy+d.y+Math.sin(q*2)*6;i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke()}
      c.globalCompositeOperation='lighter';glow(c,x,y,16,col(d.side),.55*al);c.globalCompositeOperation='source-over';
      bee(x,y,Math.atan2(Math.cos(ph*2)*12,Math.cos(ph)*11),1.35,col(d.side),Math.max(al,.4*on));
      // 止めの合図
      const k=(t-d.stop+.8)/.8;
      if(k>0&&k<1){const px=mix(cx-(d.side?70:-70),x,k),py=mix(cy+(d.p-3)*14,y,k);
        bee(px,py,Math.atan2(y-py,x-px),1.35,col(1-d.side),1)}
      const hit=(t-d.stop)/.7;
      if(hit>=0&&hit<1){c.strokeStyle='rgba(255,255,255,'+(1-hit)+')';c.lineWidth=2.4;c.beginPath();c.arc(x,y,8+hit*20,0,TAU);c.stroke()}
    });
    // 支持の綱引き
    const gauge=sm(t,6,7)*(1-sm(t,10,10.5))+sm(t,16.4,17)*(1-sm(t,21,21.5));
    if(gauge>0){c.globalAlpha=gauge;
      const y=H*0.575,w=W-80,sp=.5+.47*win;
      c.fillStyle='rgb('+PINK+')';c.fillRect(40,y,w*sp,9);
      c.fillStyle='rgb('+YEL+')';c.fillRect(40+w*sp,y,w*(1-sp),9);
      txt(c,'A',24,y+5,13,'rgb('+PINK+')','center',900);txt(c,'B',W-24,y+5,13,'rgb('+YEL+')','center',900);
      txt(c,win<.5?'ダンスの勢い: 引き分け':'モデル: 一方がリード(どちらかは偶然)',cx,y+23,11.5,'#fff','center',700);
      c.globalAlpha=1}
    // 拡大図: 頭突き
    const zo=sm(t,10.3,10.9)*(1-sm(t,14,14.5));
    if(zo>0){c.globalAlpha=zo;
      const zy=H*0.455,R=84;
      c.fillStyle='#9a7433';c.beginPath();c.arc(cx,zy,R,0,TAU);c.fill();
      c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
      c.save();c.beginPath();c.arc(cx,zy,R-2,0,TAU);c.clip();
      const hitT=11.9,stop=t>=hitT;
      const wag=stop?0:Math.sin(t*26)*.22;
      const k=sm(t,10.7,hitT),back=stop?Math.sin(clamp((t-hitT)/.5)*Math.PI)*10:0;
      const ax=mix(cx-100,cx-38,k)-back;
      bee(cx+31,zy+2,wag,3.2,PINK);
      bee(ax,mix(zy-34,zy+2,k),mix(.45,0,k),3.2,YEL);
      if(!stop){c.strokeStyle='rgba(255,180,215,.9)';c.lineWidth=2;
        for(let i=0;i<3;i++){c.beginPath();c.arc(cx+30,zy+2,36+i*8,-.35,.35);c.stroke()}}
      else{const h=clamp((t-hitT)/.9);c.strokeStyle='rgba(255,255,255,'+(1-h)+')';c.lineWidth=3;
        c.beginPath();c.arc(cx-4,zy+2,8+h*40,0,TAU);c.stroke();
        c.globalCompositeOperation='lighter';glow(c,cx-4,zy+2,18,'255,255,220',.8*(1-h));c.globalCompositeOperation='source-over'}
      c.fillStyle='rgba(10,6,4,.85)';c.fillRect(cx-62,zy+40,124,24);
      txt(c,stop?'踊りにブレーキ':'ダンス中',cx,zy+52,13,stop?'#fff':'rgb('+PINK+')','center',900);
      c.restore();
      txt(c,'短い振動＋頭突きの合図',cx,zy+R+16,12,'#fff','center',700);
      c.globalAlpha=1}
    // 観察の数
    const nm=sm(t,14.4,14.9)*(1-sm(t,16.2,16.6));
    if(nm>0){c.globalAlpha=nm;
      const y=H*0.375,h=H*0.165;
      c.fillStyle='rgba(6,8,16,.95)';c.fillRect(18,y,W-36,h);
      txt(c,'決定中の踊り手が受けた「止め」',cx,y+18,12.5,'#fff','center',700);
      txt(c,'ライバル側から',cx-80,y+43,11.5,'#d9e4f2','center',700);
      txt(c,'同じ側から',cx+80,y+43,11.5,'#d9e4f2','center',700);
      txt(c,'213回',cx-80,y+74,30,'#7dffc4','center',900);
      txt(c,'24回',cx+80,y+74,30,'#9db0c8','center',900);
      txt(c,'(Seeleyら 2012の記録)',cx,y+h-13,10,'#9db0c8','center',500);
      c.globalAlpha=1}
    // 脳との対比
    const br=sm(t,21.4,22.2);
    if(br>0){c.globalAlpha=br;
      const y=H*0.31,h=H*0.285;
      c.fillStyle='rgba(6,8,18,.96)';c.fillRect(14,y,W-28,h);
      const pair=(py,label,isBee)=>{
        txt(c,label,cx,py-34,12,'#fff','center',700);
        for(let i=0;i<2;i++){const x=cx+(i?82:-82);
          c.globalCompositeOperation='lighter';glow(c,x,py,34,col(i),.45+.2*Math.sin(t*3+i*Math.PI));c.globalCompositeOperation='source-over';
          if(isBee)for(let j=0;j<5;j++)bee(x+Math.cos(j*1.26+t)*13,py+Math.sin(j*1.26+t)*11,j*1.26+t+1.57,1.1,col(i),br);
          else for(let j=0;j<5;j++){const qx=x+Math.cos(j*1.26)*14,qy=py+Math.sin(j*1.26)*12;
            c.strokeStyle='rgba('+col(i)+',.8)';c.lineWidth=1.4;c.beginPath();c.moveTo(x,py);c.lineTo(qx,qy);c.stroke();
            c.fillStyle='rgb('+col(i)+')';c.beginPath();c.arc(qx,qy,3.6,0,TAU);c.fill()}
        }
        for(let i=0;i<2;i++){const d=i?-1:1,x0=cx-d*52,x1=cx+d*48,yy=py+(i?10:-10);
          c.strokeStyle='rgb('+col(i)+')';c.lineWidth=2.4;c.beginPath();c.moveTo(x0,yy);c.lineTo(x1,yy);c.moveTo(x1,yy-7);c.lineTo(x1,yy+7);c.stroke();
          const u=(t*.7+i*.5)%1;glow(c,mix(x0,x1,u),yy,7,'255,255,255',.9)}
      };
      pair(y+56,'脳の中の神経グループ(モデル)',false);
      pair(y+h-34,'ハチの偵察グループ',true);
      c.globalAlpha=1}
    txt(c,'模式図',W-12,H*0.64,10,'rgba(225,238,250,.8)','right');
  }
});

// 52 ─────────── イカと光る細菌 ───────────
S.push({
  id:'squid',pin:{t:12.2,text:'影がまぎれる！'},hook:['このイカは、','菌の光で影を消す？'],tag:'共生する光',dur:30,
  title:'夜のイカは、菌の光で自分の影を消す？',
  beats:[
    {t:0,text:'下からは<b>黒い影</b>に見える'},
    {t:5,text:'光る菌は<b>海から</b>取り込む'},
    {t:10.4,text:'腹の光で<b>影をまぎらわせる</b>'},
    {t:15.4,text:'上の光が強いと<b>腹も明るく</b>'},
    {t:20.4,text:'朝、菌の<b>大半を外へ</b>出す'},
    {t:25.2,text:'敵よけの効果は<b>まだ仮説</b>'}
  ],
  more:'ハワイのダンゴイカ(Euprymna scolopes)は、体の中の「発光器」に光る細菌 Vibrio fischeri をすまわせています。菌は親から受けつぐのではなく、ふ化したあと海水から取り込みます。夜は菌の光を腹側に向けて、上からの光でできる輪郭をまぎらわせると考えられています(カウンターイルミネーション)。2004年の研究では、上から当てる光の強さに合わせて、イカが菌の光の強さを変えることを実験で確かめました。毎朝、菌の大部分は外に出され、残った菌がまた増えます。',
  caveat:'2004年の研究で確かめたのは「上からの光の強さと、出す光の強さがそろう」ことです。そのおかげで敵に見つかりにくくなるかは、専門の総説でも仮説とされています。実験室の結果で、野外の見え方は測っていません(抄録で照合。本文は未入手)。取り込み・吐き出しの話は2021年の総説によります。吐き出す割合は70〜95%と幅があります。画面は模式図で、大きさ・数・明るさは実際の値ではありません。',
  source:{short:'Jones & Nishiguchi 2004, Mar. Biol.',cite:'Jones, B.W. & Nishiguchi, M.K. (2004). Counterillumination in the Hawaiian bobtail squid, Euprymna scolopes Berry (Mollusca: Cephalopoda). Marine Biology, 144, 1151–1155. / Nyholm, S.V. & McFall-Ngai, M.J. (2021). A lasting symbiosis: how the Hawaiian bobtail squid finds and keeps its bioluminescent bacterial partner. Nature Reviews Microbiology, 19, 666–679.',query:'Counterillumination in the Hawaiian bobtail squid, Euprymna scolopes'},
  init(W,H){const r=rng(5201);
    return{st:mkStars(30,W,H*0.12,52),
      snow:Array.from({length:50},()=>({x:r()*W,y:r()*H,v:3+r()*8,p:r()*6})),
      bac:Array.from({length:34},()=>({x:r()*W,y:H*(0.16+r()*0.3),p:r()*TAU,d:r(),ox:r()-.5,oy:r()-.5}))}},
  draw(c,t,W,H,s){
    const CY='110,240,255';
    const dawn=sm(t,20.4,21.8)*(1-sm(t,24.8,25.8));
    const wave=sm(t,15.4,16)*(1-sm(t,19.8,20.4));
    const L=0.55+wave*0.42*Math.sin((t-15.4)*2.1);           // 上からの光の強さ(模式)
    const lit=sm(t,10.6,12.4)*(1-dawn);                      // 腹の光
    const surf=mix(L,0.85,dawn);
    vgrad(c,0,0,W,H,[[0,lerpColor([20+70*surf,60+90*surf,100+90*surf],[236,170,130],dawn)],[0.34,lerpColor([8,32,62],[60,78,110],dawn)],[0.7,'#06152a'],[1,'#05080d']]);
    stars(c,W,H,s.st,t,H*0.1);
    // 上から差す光
    c.globalCompositeOperation='lighter';
    for(let i=0;i<6;i++){const x=20+i*66+Math.sin(t*0.5+i)*12;
      c.fillStyle='rgba(170,220,255,'+0.07*surf+')';c.beginPath();c.moveTo(x,0);c.lineTo(x+22,0);c.lineTo(x+50,H*0.46);c.lineTo(x-4,H*0.46);c.fill()}
    s.snow.forEach(p=>{c.fillStyle='rgba(200,230,255,.18)';c.fillRect(p.x+Math.sin(t+p.p)*4,(p.y+t*p.v)%H,1.5,1.5)});
    c.globalCompositeOperation='source-over';
    // 砂地(朝)
    if(dawn>0){c.globalAlpha=dawn;c.fillStyle='#8a6b45';c.beginPath();c.moveTo(0,H*0.5);
      for(let x=0;x<=W;x+=20)c.lineTo(x,H*0.5+Math.sin(x*0.05)*5);c.lineTo(W,H);c.lineTo(0,H);c.fill();c.globalAlpha=1}
    // 横から見たイカ
    const sx=W*0.5+Math.sin(t*0.7)*14,sy=mix(H*0.27+Math.sin(t*1.6)*5,H*0.475,dawn);
    const sc=mix(0.72,1.12,sm(t,8.2,10.4));
    c.save();c.translate(sx,sy);c.scale(sc,sc);
    c.lineCap='round';
    for(let i=0;i<6;i++){c.strokeStyle='#c9768a';c.lineWidth=6-i*0.4;c.beginPath();c.moveTo(40,2+i*3);
      c.quadraticCurveTo(62,i*6-6+Math.sin(t*3+i)*5,78-i*2,i*7-4+Math.sin(t*3+i+1)*8);c.stroke()}
    c.fillStyle='#d98a97';c.beginPath();c.ellipse(32,4,19,19,0,0,TAU);c.fill();
    c.fillStyle='#e49aa5';c.beginPath();c.ellipse(-16,0,43,29,0,0,TAU);c.fill();
    const flap=Math.sin(t*4)*0.25;
    c.fillStyle='rgba(240,170,185,.9)';c.save();c.translate(-30,-22);c.rotate(-0.4+flap);c.beginPath();c.ellipse(0,-6,15,10,0,0,TAU);c.fill();c.restore();
    c.fillStyle='#fff';c.beginPath();c.arc(34,-4,9,0,TAU);c.fill();c.fillStyle='#12202c';c.beginPath();c.arc(36,-4,4.6,0,TAU);c.fill();
    for(let i=0;i<14;i++){c.fillStyle='rgba(130,50,80,.55)';c.beginPath();c.arc(-48+(i*17)%66,-18+(i*11)%26,2,0,TAU);c.fill()}
    // 発光器
    const have=sm(t,6.4,9.4)*(1-0.85*sm(t,21.6,22.8)*(1-sm(t,23.4,24.8)));
    c.fillStyle='rgba(60,30,50,.65)';c.beginPath();c.ellipse(-6,13,20,10,0,0,TAU);c.fill();
    for(let i=0;i<22;i++){if(i/22>have)break;
      c.fillStyle='rgb('+CY+')';c.beginPath();c.ellipse(-6+Math.cos(i*2.4)*(i%7+3)*2,13+Math.sin(i*2.4)*(i%4+2)*1.7,2.8,1.4,i,0,TAU);c.fill()}
    if(lit>0){c.globalCompositeOperation='lighter';
      glow(c,-6,18,40,CY,0.75*lit*(0.4+0.6*L));
      const g=c.createLinearGradient(0,20,0,100);g.addColorStop(0,'rgba('+CY+','+(0.7*lit*L)+')');g.addColorStop(1,'rgba('+CY+',0)');
      c.fillStyle=g;c.beginPath();c.moveTo(-28,18);c.lineTo(16,18);c.lineTo(34,100);c.lineTo(-46,100);c.fill();
      c.globalCompositeOperation='source-over'}
    c.restore();
    // 菌が海から入る
    const inA=sm(t,5,5.6)*(1-sm(t,9.6,10.2));
    if(inA>0){s.bac.forEach(b=>{const k=clamp((t-5.4-b.d*2.6)/1.5);if(k>=1)return;
        const x=mix(b.x+Math.sin(t*2+b.p)*6,sx-6,k*k),y=mix(b.y+Math.cos(t*2+b.p)*6,sy+13*sc,k*k);
        c.globalCompositeOperation='lighter';glow(c,x,y,8,CY,0.55*inA);c.globalCompositeOperation='source-over';
        c.fillStyle='rgba('+CY+','+inA+')';c.beginPath();c.ellipse(x,y,3.4,1.7,b.p,0,TAU);c.fill()});
      txt(c,'海の中の光る細菌',W*0.5,H*0.17,12.5,'rgba(190,250,255,'+inA+')','center',900)}
    // 朝: 吐き出して、また増える
    if(t>21.4&&t<25.4){const al=1-sm(t,24.6,25.4);
      s.bac.forEach(b=>{const q=clamp((t-21.4-b.d*1.2)/2.2);if(q<=0||q>=1)return;const k=Math.sqrt(q);
        c.fillStyle='rgba('+CY+','+((1-q)*al)+')';c.beginPath();
        c.ellipse(sx-6+b.ox*210*k,sy+13+(b.oy*80-40)*k,3.4,1.7,b.p,0,TAU);c.fill()});
      const a=sm(t,21.6,22)*(1-sm(t,23.2,23.6)),b2=sm(t,23.6,24)*al;
      txt(c,'朝: 菌の多くを外へ',W*0.5,H*0.18,13,'rgba(255,255,255,'+a+')','center',900);
      txt(c,'残った菌がまた増える',W*0.5,H*0.18,13,'rgba(255,255,255,'+b2+')','center',900)}
    // 上の光と腹の光
    if(wave>0){c.globalAlpha=wave;
      const bar=(x,label,col)=>{const top=H*0.18,h=H*0.18,v=clamp(L);
        c.fillStyle='rgba(5,10,22,.7)';c.fillRect(x-9,top,18,h);
        c.fillStyle=col;c.fillRect(x-9,top+h*(1-v),18,h*v);
        txt(c,label,x,top+h+14,11,'#fff','center',900)};
      bar(34,'上の光','#cfe6ff');bar(W-34,'腹の光','rgb('+CY+')');
      c.globalAlpha=1}
    // 下から見上げた景色
    const view=1-sm(t,20.2,20.8)+sm(t,25.2,25.8);
    if(view>0){c.globalAlpha=clamp(view);
      const vx=W*0.5,vy=H*0.55,R=Math.min(66,H*0.095);
      const bg=[30+110*L,80+130*L,120+120*L];
      c.save();c.beginPath();c.arc(vx,vy,R,0,TAU);c.clip();
      c.fillStyle=lerpColor(bg,bg,0);c.fillRect(vx-R,vy-R,R*2,R*2);
      const m=lit*0.9;
      c.fillStyle=lerpColor([6,10,18],bg,m);
      const k=R/66;
      c.save();c.translate(vx+Math.sin(t*0.7)*5,vy);c.scale(k,k);
      c.beginPath();c.ellipse(0,-8,22,30,0,0,TAU);c.fill();
      c.beginPath();c.ellipse(-27,-18,12,9,-.5,0,TAU);c.ellipse(27,-18,12,9,.5,0,TAU);c.fill();
      c.beginPath();c.ellipse(0,22,14,12,0,0,TAU);c.fill();
      c.strokeStyle=c.fillStyle;c.lineWidth=4.5;c.lineCap='round';
      for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*5,28);c.quadraticCurveTo(i*9,42,i*8+Math.sin(t*3+i)*4,52);c.stroke()}
      c.restore();
      c.restore();
      c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;c.beginPath();c.arc(vx,vy,R,0,TAU);c.stroke();
      txt(c,'下から見上げると',vx,vy-R-12,12,'#fff','center',900);
      txt(c,lit>0.5?'光あり':'光なし',vx+R+34,vy,12.5,lit>0.5?'rgb('+CY+')':'#c4d2e6','center',900);
      c.globalAlpha=1}
    // 敵の目(仮説)
    const f=sm(t,25.4,26.4);
    if(f>0){const x=mix(-40,56,f),y=H*0.4+Math.sin(t*2)*4;
      fish(c,x,y,3,1,'#6f86a8');
      c.fillStyle='#fff';c.beginPath();c.arc(x+13,y-3,3,0,TAU);c.fill();
      c.fillStyle='#0a1020';c.beginPath();c.arc(x+14,y-4,1.6,0,TAU);c.fill();
      txt(c,'？',x+14,y-28,28,'rgba(255,214,80,'+f+')','center',900);
      txt(c,'見つかりにくい？ は仮説',W*0.5,H*0.17,13,'rgba(255,224,150,'+f+')','center',900)}
    txt(c,'模式図',W-12,H*0.66,10,'rgba(225,238,250,.8)','right');
  }
});

// 53 ─────────── 雑種のヒマワリ ───────────
S.push({
  id:'sunflower',pin:{t:11.2,text:'親をこえた！'},hook:['雑種だから、','砂丘に住めた？'],tag:'交わりと進化',dur:30,
  title:'ヒマワリは、交ざって新しい場所へ出た？',
  beats:[
    {t:0,text:'2種の<b>ヒマワリ</b>が交わる'},
    {t:5.4,text:'子の形は<b>ばらばら</b>になる'},
    {t:9.4,text:'<b>親の範囲をこえる</b>子も'},
    {t:15.6,text:'砂丘などの3種は<b>昔の雑種</b>'},
    {t:20.6,text:'人工の雑種で<b>違いの多くを再現</b>'},
    {t:25.4,text:'交雑が<b>新天地への道</b>に？'}
  ],
  more:'北米の野生のヒマワリのうち、砂丘・砂漠の盆地・塩分の多い湿地という厳しい場所にすむ3種は、昔の雑種に由来します。研究チームは親とみられる2種をかけ合わせて人工の雑種をつくり、昔の雑種と見比べました。違いの多くは、両親の遺伝子の組み合わせ方で再現でき、野外の実験では選択で有利にはたらきました。',
  caveat:'画面は模式図で、葉の厚みは「親の範囲をこえる性質」の例です。2023年の全ゲノム研究は、砂丘と砂漠の2種は想定と違う近縁種がおもな親で、1回の交雑から生まれたようだとし、雑種からできた種という見方は支持しつつ決定的な証明ではないとしています。著者の2006年の総説は、染色体の組み替えなど別の仕組みが主な原因である可能性や、野外実験が1シーズン・少数の場所だったことも挙げています。2003年の原著は抄録で照合し、本文は未入手です。',
  source:{short:'Rieseberg et al. 2003, Science',cite:'Rieseberg, L.H. et al. (2003). Major ecological transitions in wild sunflowers facilitated by hybridization. Science, 301(5637), 1211–1216. / Rieseberg, L.H. et al. (2006). Hybridization and the colonization of novel habitats by annual sunflowers. Genetica, 129(2), 149–165. / Owens, G.L., Huang, K., Todesco, M. & Rieseberg, L.H. (2023). Re-evaluating homoploid reticulate evolution in Helianthus sunflowers. Molecular Biology and Evolution, 40(2), msad013.',query:'Major ecological transitions in wild sunflowers facilitated by hybridization'},
  init(W,H){const r=rng(5301);
    return{st:mkStars(40,W,H*0.22,53),
      pol:Array.from({length:44},()=>({d:r(),o:r()-.5,p:r()*TAU,dir:r()<.5?1:-1})),
      sand:Array.from({length:70},()=>({x:r()*W,y:r(),v:20+r()*40}))}},
  draw(c,t,W,H,s){
    const gy=H*0.5;
    const flower=(x,y,h,R,th,col,seed,a)=>{ // 地面(x,y)から高さh。thは葉の厚み
      if(a<=0)return;c.save();c.globalAlpha=a;c.lineCap='round';
      const sway=Math.sin(t*1.3+seed)*3,hx=x+sway,hy=y-h;
      c.strokeStyle='#4f9a52';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-sway,y-h*0.5,hx,hy);c.stroke();
      c.fillStyle=th>0.75?'#8fe0b0':'#5fb862';
      [[-1,0.32],[1,0.55]].forEach(p=>{c.beginPath();c.ellipse(x+p[0]*(7+R*0.45),y-h*p[1],6+R*0.5,1.6+th*7,p[0]*-0.35,0,TAU);c.fill()});
      c.fillStyle=col;for(let i=0;i<13;i++){const an=i/13*TAU+Math.sin(t+seed)*0.12;
        c.beginPath();c.ellipse(hx+Math.cos(an)*R,hy+Math.sin(an)*R,R*0.55,R*0.22,an,0,TAU);c.fill()}
      c.fillStyle='#6b3f1e';c.beginPath();c.arc(hx,hy,R*0.62,0,TAU);c.fill();
      c.restore();
    };
    const hab=sm(t,15.4,16.4);
    vgrad(c,0,0,W,H,[[0,'#0b1730'],[0.3,'#28486e'],[0.5,'#c98a5a'],[0.502,'#2c3a22'],[1,'#06090a']]);
    stars(c,W,H,s.st,t,H*0.18);
    // ── 前半: 親と子 ──
    const first=1-sm(t,15,15.8);
    if(first>0){
      const small=sm(t,5.2,6.8);
      const py=mix(gy,H*0.27,small),ph=mix(H*0.17,H*0.075,small),pr=mix(20,11,small);
      const ax=mix(80,114,small),bx=mix(280,246,small);
      flower(ax,py,ph,pr,0.25,'#ffd23f',1,first);
      flower(bx,py,ph*0.86,pr*0.8,0.5,'#ffb52e',4,first);
      txt(c,'親A',ax-mix(0,40,small),py+13,12,'rgba(255,255,255,'+first+')','center',900);
      txt(c,'親B',bx+mix(0,40,small),py+13,12,'rgba(255,255,255,'+first+')','center',900);
      // 花粉
      const pa=sm(t,0.8,1.6)*(1-small);
      if(pa>0){c.globalCompositeOperation='lighter';
        s.pol.forEach(p=>{const k=(t*0.3+p.d)%1,u=p.dir>0?k:1-k;
          const x=mix(ax,bx,u),y=py-ph-Math.sin(u*Math.PI)*36+p.o*20+Math.sin(t*3+p.p)*3;
          glow(c,x,y,6,'255,220,110',0.8*pa*Math.sin(k*Math.PI))});
        c.globalCompositeOperation='source-over';
        txt(c,'花粉がまざる',W*0.5,H*0.2,13,'rgba(255,232,160,'+pa+')','center',900)}
      // 子を「葉の厚み」で並べる
      const kids=sm(t,6,7);
      if(kids>0){
        const by=H*0.55,X=v=>34+v*292;
        c.globalAlpha=kids*first;
        c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.5;c.beginPath();c.moveTo(24,by);c.lineTo(336,by);c.stroke();
        c.beginPath();c.moveTo(330,by-5);c.lineTo(338,by);c.lineTo(330,by+5);c.stroke();
        // 親の範囲
        c.fillStyle='rgba(255,210,63,.22)';c.fillRect(X(0.27),by-H*0.13,X(0.73)-X(0.27),H*0.13);
        c.strokeStyle='#ffd23f';c.lineWidth=2;c.beginPath();c.moveTo(X(0.27),by+6);c.lineTo(X(0.73),by+6);c.stroke();
        txt(c,'親の範囲',X(0.5),by+18,11.5,'#ffe08a','center',900);
        txt(c,'葉が厚い →',336,by+36,11,'rgba(220,235,250,.9)','right');
        c.globalAlpha=1;
        const out=sm(t,9.4,10.8);
        [0.35,0.65,0.45,0.55,0.13,0.01,0.87,0.99].forEach((v,i)=>{
          const wide=i>=4?out:kids;
          const grow=sm(t,i>=4?9.4+(i-4)*0.25:6.2+i*0.35,i>=4?10.8+(i-4)*0.25:7.6+i*0.35);
          const x=X(v),beyond=v>0.73||v<0.27;
          const h=H*(i%2?0.1:0.065)*grow;
          if(grow>0&&beyond&&t>11){c.globalCompositeOperation='lighter';glow(c,x,by-h*0.6,30,'125,255,196',0.4*sm(t,11,11.8)*first);c.globalCompositeOperation='source-over'}
          if(grow>0)flower(x,by,h,8,clamp(v*v*1.25),'#ffc834',i*2,first*Math.min(1,wide*2));
        });
      }
    }
    // ── 後半: 3つの場所 ──
    if(hab>0){
      const art=sm(t,20.6,21.2)*(1-sm(t,24.8,25.4)),go=sm(t,25.4,26.2);
      const three=hab*(1-sm(t,20,20.6));
      if(three>0){
        [['砂丘','#c99a5b',62],['砂漠の盆地','#8d7a66',180],['塩の湿地','#4f7f86',298]].forEach((p,i)=>{
          const a=three*sm(t,15.8+i*0.7,16.6+i*0.7);if(a<=0)return;
          const x=p[2],y=H*0.45;
          c.globalAlpha=a;c.fillStyle=p[1];c.beginPath();c.ellipse(x,y+6,54,18,0,0,TAU);c.fill();
          if(i===0){c.fillStyle='#e0b676';c.beginPath();c.moveTo(x-54,y+6);c.quadraticCurveTo(x-12,y-30,x+54,y+6);c.fill()}
          if(i===1){c.fillStyle='#6d5c4c';for(let k=0;k<6;k++){c.beginPath();c.arc(x-40+k*15,y+8+(k%2)*6,3.5,0,TAU);c.fill()}}
          if(i===2){c.fillStyle='#fff';for(let k=0;k<14;k++)c.fillRect(x-44+(k*17)%90,y+(k*5)%14,2.5,2.5)}
          c.globalAlpha=1;
          flower(x,y-(i===0?10:0),H*0.12,12,[0.95,0.45,0.8][i],'#ffd23f',i*3,a);
          txt(c,p[0],x,y+36,13,'rgba(255,255,255,'+a+')','center',900);
        });
        txt(c,'親より厳しい場所にすむ雑種の3種',W*0.5,H*0.2,13,'rgba(255,232,160,'+three+')','center',900);
      }
      if(art>0){
        const a=art*hab,y=H*0.43;
        flower(96,y,H*0.15,17,0.9,'#ffd23f',2,a);
        flower(264,y,H*0.15*sm(t,21.2,23),17,0.9,'#ffd23f',2,a);
        txt(c,'昔の雑種',96,y+18,13,'rgba(255,255,255,'+a+')','center',900);
        txt(c,'人工の雑種',264,y+18,13,'rgba(125,255,196,'+a+')','center',900);
        txt(c,'≒',180,y-H*0.08,40,'rgba(255,255,255,'+a*sm(t,22.6,23.4)+')','center',900);
        txt(c,'親とみる2種をかけ直して比較',W*0.5,H*0.2,13,'rgba(255,232,160,'+a+')','center',900);
      }
      if(go>0){
        c.globalAlpha=go;
        const dune=(base,amp,col,ph)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);
          for(let x=0;x<=W;x+=15)c.lineTo(x,base-amp*Math.sin(x*0.014+ph));c.lineTo(W,H);c.fill()};
        dune(H*0.4,22,'#a5773f',0.6);dune(H*0.47,16,'#c99a5b',3.2);
        c.globalAlpha=1;
        s.sand.forEach(p=>{c.fillStyle='rgba(255,225,170,'+0.4*go+')';c.fillRect((p.x+t*p.v)%W,H*(0.3+p.y*0.24),3,1.2)});
        [[70,0],[150,1],[235,2],[305,3]].forEach(p=>{
          const g=sm(t,25.8+p[1]*0.6,27+p[1]*0.6);
          if(g>0)flower(p[0],H*0.47-16*Math.sin(p[0]*0.014+3.2)+8,H*0.12*g,11,0.9,'#ffd23f',p[1]*2,go);
        });
        txt(c,'砂丘へ広がる(模式)',W*0.5,H*0.2,13,'rgba(255,240,200,'+go+')','center',900);
      }
    }
    txt(c,'模式図',W-12,H*0.65,10,'rgba(225,238,250,.8)','right');
  }
});

// 54 ─────────── ツパイとウツボカズラ ───────────
S.push({
  id:'pitcher',pin:{t:12.4,text:'ふんが入った！'},hook:['食虫植物の袋は、','トイレだった？'],tag:'共生',dur:25,
  title:'食虫植物の袋に、ツパイのふんが入る',
  beats:[
    {t:0,text:'ボルネオの山の<b>ウツボカズラ</b>'},
    {t:5,text:'育つと、虫をとる袋の<b>特徴がなくなる</b>'},
    {t:9,text:'ふたの<b>みつ</b>をなめに、ツパイが来る'},
    {t:12.6,text:'そして、袋の中に<b>ふんを</b>'},
    {t:15.6,text:'ふんの窒素が、葉の窒素の<b>57〜100%</b>'},
    {t:20,text:'みつと窒素の<b>助け合い</b>？'}
  ],
  more:'ボルネオの山にすむウツボカズラの一種 Nepenthes lowii は、若いうちは虫をとる袋をつくりますが、育つと虫をとる特徴のない袋をつけます。ツパイはその袋のふたから出るみつをなめ、袋の中にふんをします。研究チームは、このふんが葉の窒素の57〜100%をまかなっていると報告しました。栄養の少ない山で、みつとふんを交換する関係だと著者は考えています。',
  caveat:'画面は模式図です。1種の植物についての研究で、ほかのウツボカズラに当てはまるとは限りません。「トイレ」は論文のタイトルにある言い方です。57〜100%は、著者が報告した幅です。原著は書誌と抄録(大学リポジトリの記録)で照合し、本文は未入手です。',
  source:{short:'Clarke et al. 2009, Biol Lett',cite:'Clarke, C.M., Bauer, U., Lee, C.C., Tuen, A.A., Rembold, K. & Moran, J.A. (2009). Tree shrew lavatories: a novel nitrogen sequestration strategy in a tropical pitcher plant. Biology Letters, 5(5), 632–635.',query:'Tree shrew lavatories: a novel nitrogen sequestration strategy in a tropical pitcher plant'},
  init(W,H){const r=rng(5401);
    return{st:mkStars(40,W,H*0.25,54),
      mist:Array.from({length:14},()=>({x:r()*W,y:r(),w:50+r()*70,v:4+r()*8})),
      nit:Array.from({length:16},()=>({d:r()}))}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#0a1a24'],[0.4,'#18404a'],[0.7,'#245247'],[1,'#07120f']]);
    stars(c,W,H,s.st,t,H*0.22);
    // 山の霧
    s.mist.forEach(m=>{const x=((m.x+t*m.v)%(W+160))-80,y=H*(0.14+m.y*0.5);
      c.fillStyle='rgba(200,230,230,0.07)';c.beginPath();c.ellipse(x,y,m.w,9,0,0,TAU);c.fill()});
    const cx=W*0.5,gy=H*0.62;
    const grow=sm(t,5,8);          // 大人の袋になる
    const pw=mix(26,40,grow),ph=mix(34,62,grow);
    const topY=gy-H*0.2-ph*0.2;    // 袋の口の高さ
    // つる・葉
    c.lineCap='round';c.strokeStyle='#3f8a52';c.lineWidth=4;
    c.beginPath();c.moveTo(cx-70,gy+H*0.08);c.quadraticCurveTo(cx-60,gy-H*0.05,cx-8,topY-ph*0.1);c.stroke();
    const leaf=(x,y,a,len)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#4aa860';
      c.beginPath();c.ellipse(len/2,0,len/2,6,0,0,TAU);c.fill();c.restore()};
    const leafGlow=sm(t,15.4,17.4);
    leaf(cx-62,gy+H*0.02,-0.5,56);leaf(cx-40,gy-H*0.04,-0.9,50);leaf(cx-70,gy+H*0.07,0.3,52);
    if(leafGlow>0){c.globalCompositeOperation='lighter';
      [[cx-62+22,gy+H*0.02-14],[cx-40+16,gy-H*0.04-20],[cx-70+26,gy+H*0.07+7]].forEach(p=>glow(c,p[0],p[1],26,'150,255,170',0.45*leafGlow));
      c.globalCompositeOperation='source-over'}
    // 袋(口の上の下)
    const bx=cx,by=topY+ph*0.5;
    c.fillStyle=grow>0.5?'#9bd36a':'#7cc060';
    c.beginPath();c.moveTo(bx-pw*0.55,topY);c.quadraticCurveTo(bx-pw,by+ph*0.1,bx-pw*0.45,topY+ph);
    c.quadraticCurveTo(bx,topY+ph*1.1,bx+pw*0.45,topY+ph);c.quadraticCurveTo(bx+pw,by+ph*0.1,bx+pw*0.55,topY);c.closePath();c.fill();
    // ふち(口)
    c.fillStyle='#d8a23a';c.beginPath();c.ellipse(bx,topY,pw*0.62,7,0,0,TAU);c.fill();
    c.fillStyle='#3a2a14';c.beginPath();c.ellipse(bx,topY,pw*0.46,4.5,0,0,TAU);c.fill();
    // 中にたまったふん
    const dung=sm(t,13,14);
    if(dung>0){c.fillStyle='rgba(120,80,40,'+(0.9*dung)+')';c.beginPath();c.ellipse(bx,topY+ph*0.86,pw*0.34*dung,5,0,0,TAU);c.fill()}
    // ふた(みつ)
    const lidY=topY-mix(10,26,grow);
    c.fillStyle='#c8ee90';c.beginPath();c.ellipse(bx,lidY,pw*0.7,mix(7,11,grow),0,0,TAU);c.fill();
    const honey=sm(t,8.4,9.4);
    if(honey>0){c.globalCompositeOperation='lighter';
      glow(c,bx,lidY,pw*0.9,'255,226,120',0.5*honey*(0.8+0.2*Math.sin(t*4)));
      c.globalCompositeOperation='source-over'}
    // 若い袋の虫(前半だけ)
    const bug=(1-sm(t,5,7))*sm(t,1.2,2.2);
    if(bug>0){const bxp=cx+pw+22+Math.sin(t*3)*8,byp=topY-14+Math.cos(t*2.4)*8;
      c.fillStyle='rgba(30,30,30,'+bug+')';c.beginPath();c.ellipse(bxp,byp,4,2.6,0,0,TAU);c.fill();
      txt(c,'虫をとる袋',bx,topY+ph+20,12,'rgba(255,255,255,'+bug+')','center',900)}
    const adult=sm(t,6.4,7.6);
    if(adult>0&&t<9)txt(c,'虫をとらない大きな袋',bx,topY+ph+20,12,'rgba(255,238,170,'+adult+')','center',900);
    // ツパイ
    const come=sm(t,9,11),leave=sm(t,15,17.5);
    const sx=mix(-40,cx-pw-8,come)-leave*140;
    const sy=lidY+4-(1-come)*0+Math.sin(t*5)*(come<1?1.5:0);
    if(sx>-60){
      const turn=sm(t,12,12.6); // 後ろ向きになる
      c.save();c.translate(sx,sy);
      c.fillStyle='#9a7a56';
      c.beginPath();c.ellipse(-12,10,18,10,0.1,0,TAU);c.fill();      // 体
      c.beginPath();c.ellipse(8,4,8,6,-0.2,0,TAU);c.fill();           // 頭
      c.beginPath();c.moveTo(14,4);c.lineTo(24,mix(2,8,1-honey),0);c.lineTo(14,7);c.fill(); // 鼻先
      c.strokeStyle='#9a7a56';c.lineWidth=4;c.beginPath();c.moveTo(-28,10);c.quadraticCurveTo(-44,-2,-40,-14);c.stroke(); // しっぽ
      c.fillStyle='#2a1a10';c.beginPath();c.arc(11,2,1.6,0,TAU);c.fill();
      c.restore();
      if(honey>0&&t<12.4)txt(c,'みつをなめる',sx,sy-20,12,'rgba(255,232,160,'+honey+')','center',900);
    }
    // 落ちるふん
    if(t>12.4&&t<14){const u=clamp((t-12.4)/1.2);
      const dx=mix(cx-pw-22,bx,Math.min(1,u*1.4)),dy=mix(lidY+14,topY+ph*0.8,u*u);
      c.fillStyle='#7a4f2a';c.beginPath();c.arc(dx,dy,3.5,0,TAU);c.fill()}
    // 窒素が葉へ
    if(t>14&&t<21){c.globalCompositeOperation='lighter';
      const a=sm(t,14,15)*(1-sm(t,19.6,21));
      s.nit.forEach(n=>{const k=(t*0.35+n.d)%1;
        const x=mix(bx,cx-60,k)+Math.sin(k*9+n.d*6)*5,y=mix(topY+ph*0.8,gy+H*0.02,Math.sin(k*Math.PI/2)*0.4+k*0.6)-k*20;
        glow(c,x,y,7,'150,255,170',0.85*a*Math.sin(k*Math.PI))});
      c.globalCompositeOperation='source-over';
      txt(c,'ふんの窒素が、葉へ',W*0.5,H*0.17,13,'rgba(190,255,200,'+a+')','center',900)}
    // 57〜100% の幅
    const bar=sm(t,16,17.4)*(1-sm(t,20.4,21.2));
    if(bar>0){const X=v=>36+v*288,y=H*0.3;
      c.globalAlpha=bar;
      c.fillStyle='rgba(255,255,255,.18)';c.fillRect(X(0),y-7,X(1)-X(0),14);
      c.fillStyle='rgba(150,255,170,.85)';c.fillRect(X(0.57),y-7,X(1)-X(0.57),14);
      txt(c,'0',X(0),y+20,11,'#fff','center',900);txt(c,'100%',X(1),y+20,11,'#fff','center',900);
      txt(c,'57%',X(0.57),y+20,11,'#c8ffd0','center',900);
      txt(c,'葉の窒素のうち、ふん由来(報告された幅)',W*0.5,y-24,12,'#fff','center',900);
      c.globalAlpha=1}
    // 助け合い
    const mu=sm(t,20.4,21.6);
    if(mu>0){c.globalAlpha=mu;
      c.strokeStyle='rgba(255,226,140,.9)';c.lineWidth=2.5;
      const ay=H*0.3;
      c.beginPath();c.moveTo(70,ay);c.lineTo(290,ay);c.stroke();
      c.beginPath();c.moveTo(80,ay-6);c.lineTo(70,ay);c.lineTo(80,ay+6);c.stroke();
      c.beginPath();c.moveTo(280,ay-6);c.lineTo(290,ay);c.lineTo(280,ay+6);c.stroke();
      txt(c,'ツパイ',44,ay,12,'#fff','center',900);txt(c,'植物',326,ay,12,'#fff','center',900);
      txt(c,'みつ →',180,ay-14,12,'#ffe29a','center',900);
      txt(c,'← 窒素(ふん)',180,ay+16,12,'#c8ffd0','center',900);
      txt(c,'助け合い？と著者は考える',W*0.5,ay-42,12.5,'rgba(255,240,200,1)','center',900);
      c.globalAlpha=1}
    txt(c,'模式図',W-12,H*0.66,10,'rgba(225,238,250,.8)','right');
  }
});

// 55 ─────────── フンコロガシと天の川 ───────────
S.push({
  id:'milkyway',pin:{t:12.6,text:'天の川だけ！'},hook:['フンコロガシは、','天の川で進む？'],tag:'虫と星空',dur:26,
  title:'フンコロガシは、天の川を手がかりにする',
  beats:[
    {t:0,text:'夜、ふんの玉を<b>まっすぐ</b>転がす虫'},
    {t:5,text:'<b>くもり空</b>では、道がぶれる'},
    {t:9.2,text:'空に<b>天の川だけ</b>を映すと'},
    {t:13.2,text:'満天の星と<b>同じくらい</b><br>向きを保てた'},
    {t:17,text:'後の研究：手がかりは<br><b>明るさの差</b>らしい'},
    {t:21.8,text:'小さな虫が、<br><b>銀河</b>を道しるべに？'}
  ],
  more:'アフリカのフンコロガシは、ふんの玉を転がしてまっすぐ遠ざかります。研究では、星空の下ではまっすぐ進めましたが、くもり空ではその力が失われました。プラネタリウムでは、天の川だけを映しても、満天の星と同じくらい向きを保てました。2017年の研究は、星の並びではなく、天の川の両側の明るさの違いを比べていると考えています。',
  caveat:'画面は模式図で、虫の道すじや星空は実際の記録ではありません。2013年の研究は抄録の要約で確認しました(本文は未読)。「明るさの差」は2017年の研究チームの説明で、いちばん明るい所を目印にする方法との区別はつききっていません。人のように「銀河」として見ているという意味ではありません。',
  source:{short:'Dacke et al. 2013, Curr Biol',cite:'Dacke, M., Baird, E., Byrne, M., Scholtz, C.H. & Warrant, E.J. (2013). Dung beetles use the Milky Way for orientation. Current Biology, 23(4), 298–300. / Foster, J.J. et al. (2017). Stellar performance: mechanisms underlying Milky Way orientation in dung beetles. Philosophical Transactions of the Royal Society B, 372, 20160079.',query:'Dung beetles use the Milky Way for orientation'},
  init(W,H){const r=rng(5501);
    return{st:Array.from({length:90},()=>({x:r()*W,y:r()*H*0.34,s:r()<.12?2:1,f:1+r()*2,p:r()*6})),
      mw:Array.from({length:520},()=>({u:r(),v:(r()+r()+r()-1.5)/1.5,a:.25+r()*.6,s:r()<.08?2:1.2})),
      cl:Array.from({length:22},()=>({x:r()*W,y:H*(0.08+r()*0.24),w:40+r()*60,v:6+r()*9}))}},
  draw(c,t,W,H,s){
    const dome=sm(t,9,10.2),cloud=sm(t,4.8,6)*(1-sm(t,8.8,9.4)),two=sm(t,16.6,17.6)*(1-sm(t,21.4,22.2));
    vgrad(c,0,0,W,H,[[0,'#03060f'],[0.35,'#0b1530'],[0.6,'#221c2a'],[1,'#07050a']]);
    // 星(プラネタリウムでは消える → 最後に戻る)
    const starA=1-sm(t,9.4,10.6)*(1-sm(t,21.6,23));
    c.globalAlpha=starA;stars(c,W,H,s.st,t,H*0.34);c.globalAlpha=1;
    // 天の川(左上→右下の帯)。後半は片側を明るく
    const A=[-20,H*0.11],B=[W+20,H*0.3];
    const mwA=1-cloud*0.92;
    c.globalCompositeOperation='lighter';
    for(let i=0;i<=12;i++){const u=i/12;glow(c,mix(A[0],B[0],u),mix(A[1],B[1],u),42,'130,150,255',0.12*mwA*(1+two*(u>0.5?1.6:-0.7)))}
    s.mw.forEach(p=>{const k=1+two*(p.u>0.5?0.7:-0.6);
      c.fillStyle='rgba(225,232,255,'+clamp(p.a*mwA*k)+')';
      c.fillRect(mix(A[0],B[0],p.u)-p.v*5,mix(A[1],B[1],p.u)+p.v*30,p.s,p.s)});
    c.globalCompositeOperation='source-over';
    // くも
    if(cloud>0){s.cl.forEach(m=>{const x=((m.x+t*m.v)%(W+160))-80;
      c.fillStyle='rgba(74,82,104,'+(0.75*cloud)+')';c.beginPath();c.ellipse(x,m.y,m.w,17,0,0,TAU);c.fill()})}
    // プラネタリウムのドーム
    if(dome>0){c.strokeStyle='rgba(160,200,255,'+(0.75*dome*(1-sm(t,21.6,23)))+')';c.lineWidth=2.5;
      c.beginPath();c.moveTo(14,H*0.34);c.bezierCurveTo(14,H*0.04,W-14,H*0.04,W-14,H*0.34);c.stroke()}
    const lab=(str,a,col)=>{if(a>0)txt(c,str,W/2,H*0.175,14,'rgba('+col+','+a+')','center',900)};
    lab('星空',sm(t,0.6,1.4)*(1-sm(t,4.6,5)),'230,238,255');
    lab('くもり空',cloud,'255,255,255');
    lab('プラネタリウム:天の川だけ',sm(t,9.6,10.4)*(1-sm(t,16.4,17)),'190,220,255');
    // 2つの側の明るさをくらべる
    if(two>0){c.globalAlpha=two;
      txt(c,'暗めの側',66,H*0.325,13,'#aab6d8','center',900);
      txt(c,'明るい側',W-66,H*0.325,13,'#fff6c8','center',900);
      txt(c,'⇔ くらべる',W/2,H*0.325,13,'#ffe29a','center',900);
      c.globalAlpha=1}
    // 地面(上から見た円)
    const cx=W/2,cy=H*0.475,R=Math.min(104,H*0.125);
    c.fillStyle='#4a3524';c.beginPath();c.ellipse(cx,cy,R*1.45,R*0.82,0,0,TAU);c.fill();
    c.strokeStyle='rgba(255,230,190,.35)';c.lineWidth=1.5;c.setLineDash([4,5]);c.stroke();c.setLineDash([]);
    const EX=R*1.45,EY=R*0.82;
    const straight=(ang,u)=>[cx+Math.cos(ang)*EX*u,cy+Math.sin(ang)*EY*u];
    const wander=u=>[cx+Math.sin(u*13)*EX*0.5*u+Math.sin(u*5.3)*14*u,cy+Math.sin(u*9+1.6)*EY*0.55*u-EY*0.55*u*0.4];
    const trail=(f,u,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();
      for(let i=0;i<=80;i++){const p=f(u*i/80);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke()};
    const beetle=(f,u,roll)=>{const p=f(u),q=f(Math.max(0,u-0.02)),n=f(Math.min(1,u+0.02));
      const a=Math.atan2(n[1]-q[1],n[0]-q[0]);
      c.save();c.translate(p[0],p[1]);c.rotate(a);
      c.fillStyle='#8a5a2c';c.beginPath();c.arc(8,0,11,0,TAU);c.fill();
      c.strokeStyle='#c8955a';c.lineWidth=1.5;c.beginPath();c.arc(8,0,7,roll,roll+2);c.stroke();
      c.strokeStyle='#7fd8c8';c.lineWidth=2;
      for(let k=0;k<3;k++){const x=-14+k*5,g=Math.sin(roll*2+k*2)*3;
        c.beginPath();c.moveTo(x,0);c.lineTo(x+g,-10);c.moveTo(x,0);c.lineTo(x-g,10);c.stroke()}
      c.fillStyle='#101418';c.strokeStyle='#8ff0dd';c.lineWidth=1.5;
      c.beginPath();c.ellipse(-9,0,10,7,0,0,TAU);c.fill();c.stroke();
      c.restore()};
    const roll=t*7;
    if(t<5){const u=sm(t,0.3,4.8)*0.92,f=v=>straight(-0.5,v);
      trail(f,u,'rgba(255,226,140,.9)',3);beetle(f,u,roll)}
    else if(t<9.2){const u=clamp((t-5.2)/3.8);
      trail(v=>straight(-0.5,v),0.92,'rgba(255,226,140,.22)',2);
      trail(wander,u,'rgba(255,140,120,.95)',3);beetle(wander,u,roll)}
    else if(t<17){const u=sm(t,10.2,12.8)*0.94,f=v=>straight(-2.6,v);
      trail(wander,1,'rgba(255,140,120,'+(0.3*(1-sm(t,9.4,10.4)))+')',2);
      trail(f,u,'rgba(150,220,255,.95)',3.5);beetle(f,u,roll);
      const cmp=sm(t,13.2,14.2);
      if(cmp>0){const g=v=>straight(-0.5,v);trail(g,0.94*cmp,'rgba(255,226,140,.95)',3.5);
        txt(c,'天の川だけ',cx-EX*0.6,cy+EY*0.3,12.5,'rgba(170,225,255,'+cmp+')','center',900);
        txt(c,'満天の星',cx+EX*0.6,cy+EY*0.3,12.5,'rgba(255,232,160,'+cmp+')','center',900)}}
    else{const u=((t-17)*0.12)%0.94,f=v=>straight(-0.45,v);
      trail(f,u,'rgba(255,226,140,.9)',3);beetle(f,u,roll);
      const up=sm(t,22,23.2);
      if(up>0){c.strokeStyle='rgba(190,215,255,'+(0.7*up)+')';c.lineWidth=2;c.setLineDash([3,7]);
        const p=f(u);c.beginPath();c.moveTo(p[0],p[1]-12);c.lineTo(W/2,H*0.2);c.stroke();c.setLineDash([])}}
    txt(c,'模式図',W-12,H*0.6,10,'rgba(225,238,250,.8)','right');
  }
});

// ─────────── 17年ゼミの死がいと森の土 ───────────
S.push({
  id:'cicada',pin:{t:11,text:'地下が動いた！'},hook:['17年ゼミの死がい、','森の肥料になる？'],tag:'地上と地下のつながり',dur:24,
  title:'セミの大発生は、土の中まで届く？',
  beats:[
    {t:0,text:'北米の<b>17年ゼミ</b>が大発生'},
    {t:4.6,text:'やがて<b>死がい</b>が地面へ'},
    {t:9.4,text:'土の<b>微生物</b>がふえる'},
    {t:14,text:'<b>窒素</b>も使いやすくなる'},
    {t:18.6,text:'森の草の<b>育ちや繁殖</b>にも'}
  ],
  more:'17年ごとに大発生する周期ゼミは、死ぬと大量の体が森の地面に落ちます。Yang(2004)は、この「一時的などっさりの栄養」が森の土の微生物の量と、植物が使える窒素をふやし、間接的に森の植物の成長や繁殖に影響することを示しました。地上の出来事が地下を通って、また地上へ戻るつながりです。',
  caveat:'原著は抄録だけを読んでいて、本文の条件や数値は確かめていません(そのため画面に数字はありません)。樹木への効果は研究で分かれます。Yang & Karban(2019)のスズカケノキの実験では出現の年に成長が増え、Setälä et al.(2022)の別のスズカケノキの実験では、土の生きものには影響があったものの、木の成長に有意な差はありませんでした。「森ぜんたいが肥える」とまでは言えません。画面は模式図です。',
  source:{short:'Yang 2004, Science',cite:'Yang, L.H. (2004). Periodical cicadas as resource pulses in North American forests. Science, 306, 1565–1567. / Yang, L.H. & Karban, R. (2019). Ecology. / Setälä, H. et al. (2022). Ecology, 103, e3773.',query:'Periodical cicadas as resource pulses in North American forests'},
  init(W,H){const r=rng(5601);
    return{cic:Array.from({length:46},()=>({x:14+r()*(W-28),d:r(),tx:r(),ty:r(),p:r()*6})),
      mic:Array.from({length:150},()=>({x:8+r()*(W-16),y:r(),s:1.4+r()*2,d:r(),p:r()*6})),
      n:Array.from({length:44},()=>({x:14+r()*(W-28),y:r(),d:r()*1.6,k:(r()*3)|0})),
      dirt:Array.from({length:130},()=>({x:r()*W,y:r(),s:1+r()*2}))}},
  draw(c,t,W,H,s){
    const gy=H*0.37;
    vgrad(c,0,0,W,gy,[[0,'#07131f'],[1,'#1d4038']]);
    vgrad(c,0,gy,W,H-gy,[[0,'#3a281b'],[0.4,'#22170f'],[1,'#0a0706']]);
    s.dirt.forEach(p=>{c.fillStyle='rgba(255,220,180,.09)';c.fillRect(p.x,gy+6+p.y*H*0.25,p.s,p.s)});
    // 木の幹と葉
    [34,W-30].forEach((x,i)=>{c.fillStyle='#2a211a';c.fillRect(x-7,H*0.19,14,gy-H*0.19);
      c.fillStyle='rgba(56,110,80,.85)';for(let k=0;k<5;k++){c.beginPath();c.arc(x+(k-2)*15*(i?-1:1),H*0.19+(k%2)*13,21,0,TAU);c.fill()}});
    c.fillStyle='#4d6b35';c.fillRect(0,gy-3,W,5);
    // 草(真ん中の3株): あとで育つ
    const grow=sm(t,16,20.5),bases=[108,180,252];
    bases.forEach((x,i)=>{
      const h=H*0.055*(1+0.75*grow*(i===1?1.15:1));
      // 根
      c.strokeStyle='rgba(240,225,190,.75)';c.lineWidth=1.4;
      [-1,0,1].forEach(k=>{c.beginPath();c.moveTo(x,gy);c.quadraticCurveTo(x+k*10,gy+H*0.04,x+k*24,gy+H*(0.09-Math.abs(k)*0.015));c.stroke()});
      c.strokeStyle='#7fca6a';c.lineWidth=2.6;c.beginPath();c.moveTo(x,gy);c.lineTo(x,gy-h);c.stroke();
      c.fillStyle='rgb('+Math.round(mix(110,140,grow))+','+Math.round(mix(160,230,grow))+',110)';
      for(let k=1;k<=3;k++){const y=gy-h*k/3.4,w=9+7*grow;
        [-1,1].forEach(d=>{c.beginPath();c.ellipse(x+d*w*0.8,y,w,w*0.38,-d*0.45,0,TAU);c.fill()})}
      const fl=sm(t,19.4,21);
      if(fl>0){for(let k=0;k<5;k++){const a=k*TAU/5+t*0.3;c.fillStyle='rgba(190,170,255,'+fl+')';
          c.beginPath();c.ellipse(x+Math.cos(a)*6,gy-h+Math.sin(a)*6,5,2.8,a,0,TAU);c.fill()}
        c.fillStyle='rgba(255,236,160,'+fl+')';c.beginPath();c.arc(x,gy-h,3,0,TAU);c.fill()}
    });
    // 微生物
    const boom=sm(t,9.6,12.4);
    c.globalCompositeOperation='lighter';
    s.mic.forEach((m,i)=>{
      const a=i<22?0.55:clamp(boom*2-m.d);
      if(a<=0)return;
      const x=m.x+Math.sin(t*1.7+m.p)*3,y=gy+10+m.y*H*0.2+Math.cos(t*1.3+m.p)*3;
      glow(c,x,y,m.s*3.6,'120,235,200',0.45*a);
      c.fillStyle='rgba(180,255,225,'+a+')';c.beginPath();c.arc(x,y,m.s,0,TAU);c.fill();
    });
    // 窒素の粒が根へ
    if(t>14){s.n.forEach(p=>{
      const u=clamp((t-14-p.d)/3.4);if(u<=0)return;
      const bx=bases[p.k],sy=gy+18+p.y*H*0.19;
      const go=sm(u,0.35,1),x=mix(p.x,bx,go),y=mix(sy,gy+4,go);
      const a=Math.min(1,u*4)*(1-sm(u,0.92,1));
      glow(c,x,y,9,'255,206,90',0.7*a);
      c.fillStyle='rgba(255,230,150,'+a+')';c.beginPath();c.arc(x,y,2.2,0,TAU);c.fill();
    })}
    c.globalCompositeOperation='source-over';
    // セミ
    const cicada=(x,y,a,alive,al)=>{c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(a);
      c.fillStyle='rgba(255,196,110,'+(alive?0.75:0.45)+')';
      [-1,1].forEach(d=>{c.beginPath();c.ellipse(-4,d*4,10,3.2,d*0.35,0,TAU);c.fill()});
      c.fillStyle=alive?'#181310':'#3b2d22';c.strokeStyle='rgba(255,210,150,.6)';c.lineWidth=0.8;
      c.beginPath();c.ellipse(0,0,8,4,0,0,TAU);c.fill();c.stroke();
      c.fillStyle='#ff5a3c';c.beginPath();c.arc(6,-2,1.6,0,TAU);c.arc(6,2,1.6,0,TAU);c.fill();
      c.restore()};
    const gone=sm(t,12,17.5);
    s.cic.forEach(m=>{
      const up=sm(t,0.1+m.d*1.8,1.6+m.d*2.2);
      const fx=m.x,fy=H*(0.18+m.ty*0.14);
      const fall=sm(t,4.8+m.d*2.4,6.4+m.d*2.6);
      const wob=(1-fall)*up;
      let x=fx+Math.sin(t*2.4+m.p)*9*wob,y=mix(gy+16+m.tx*20,fy,up)+Math.cos(t*3+m.p)*5*wob;
      y=mix(y,gy-3-m.tx*5,fall);
      const al=Math.min(1,up*3)*(1-gone*clamp(1.5-m.d*0.5));
      if(al>0.01)cicada(x,y,fall>0.5?m.p:-1.2+Math.sin(t*5+m.p)*0.4,fall<0.5,al);
    });
    // ラベル
    const lab=(str,a,col)=>{if(a>0)txt(c,str,W/2,H*0.155,14,'rgba('+col+','+a+')','center',900)};
    lab('17年ぶりの大発生',sm(t,0.8,1.6)*(1-sm(t,4.2,4.8)),'255,224,170');
    lab('死がいが地面に積もる',sm(t,5,5.8)*(1-sm(t,8.8,9.4)),'255,214,180');
    lab('土の微生物がふえる',sm(t,9.8,10.6)*(1-sm(t,13.5,14)),'180,255,225');
    lab('植物が使える窒素がふえる',sm(t,14.3,15.1)*(1-sm(t,18.2,18.7)),'255,230,150');
    lab('地上 → 地下 → また地上へ',sm(t,19,19.8),'230,245,255');
    const nl=sm(t,14.6,15.4)*(1-sm(t,18,18.8));
    if(nl>0)txt(c,'● 窒素',16,H*0.6,12,'rgba(255,230,150,'+nl+')','left',900);
    txt(c,'模式図',W-12,H*0.6,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'doggaze',pin:{t:11.6,text:'輪がつながった！'},hook:['犬と見つめ合うと、','何かが増える？'],tag:'犬と人のつながり',dur:25,
  title:'犬と人をつなぐ、視線の輪',
  beats:[
    {t:0,text:'犬が飼い主を<b>じっと見る</b>'},
    {t:4.4,text:'飼い主の<b>オキシトシン</b>がふえる'},
    {t:8,text:'ふれあいがふえ、<b>犬</b>でもふえる'},
    {t:12.6,text:'視線から始まる、<b>行って戻る輪</b>'},
    {t:15.6,text:'人に慣れた<b>オオカミ</b>では起きず'},
    {t:20,text:'ただし小さな研究で、<b>議論あり</b>'}
  ],
  more:'オキシトシンは、親子などの結びつきに関わるホルモンです。Nagasawa ら(2015)は、犬が飼い主を見つめると飼い主の尿のオキシトシンがふえ、飼い主のふれあいがふえて、犬のオキシトシンもふえたと報告しました。オオカミの視線では、同じことは起きませんでした。著者は、この輪が犬と人の絆を深め、ともに進化するのを助けたのかもしれないと考えています。',
  caveat:'原著は抄録の要約までしか読めず、本文の人数や数値は確かめていません(そのため画面に数字はありません)。2本の批判があります。Kekecs ら(2016)は、犬とオオカミの組で飼い主の男女の割合などが違い、解析し直すと2つの組の差ははっきりしないと指摘しました。Fiset と Plourde(2015)は、「ともに進化した」という結論はまだ早いと述べています。これらの批判の文章では、オキシトシンの増加は長く見つめた犬の組で見られたとされています。原著は、鼻からオキシトシンを与えると犬の見つめがふえる実験も報告していますが、後の論文によるとメス犬だけでした。画面は模式図です。',
  source:{short:'Nagasawa et al. 2015, Science',cite:'Nagasawa, M., Mitsui, S., En, S., Ohtani, N., Ohta, M., Sakuma, Y., Onaka, T., Mogi, K. & Kikusui, T. (2015). Oxytocin-gaze positive loop and the coevolution of human-dog bonds. Science, 348, 333–336. / Fiset, S. & Plourde, V. (2015). Front. Psychol., 6, 1845. / Kekecs, Z. et al. (2016). Front. Neurosci., 10, 155.',query:'Oxytocin-gaze positive loop and the coevolution of human-dog bonds'},
  init(W,H){const r=rng(5701);
    return{st:mkStars(50,W,H,5702),
      p:Array.from({length:26},()=>({a:r()*TAU,d:Math.sqrt(r()),o:r(),p:r()*6}))}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#0b1026'],[0.5,'#1c1a3c'],[0.75,'#140f24'],[1,'#07060d']]);
    stars(c,W,H,s.st,t,H*0.3);
    const wolfA=sm(t,15.2,16.2)*(1-sm(t,19.4,20.4));
    const hx=82,dx=W-82,y=H*0.355,R=44;
    // 人(横顔)
    c.fillStyle='#e8c7a8';
    c.beginPath();c.arc(hx,y,27,0,TAU);c.fill();
    c.beginPath();c.moveTo(hx+22,y-6);c.lineTo(hx+34,y+4);c.lineTo(hx+22,y+9);c.fill();
    c.fillStyle='#4a2f28';c.beginPath();c.arc(hx-3,y-5,28,Math.PI*0.75,Math.PI*1.82);c.fill();
    c.fillStyle='#e8c7a8';c.fillRect(hx-9,y+22,17,14);
    c.fillStyle='#4f6fb0';c.beginPath();c.ellipse(hx-3,y+54,34,22,0,Math.PI,TAU);c.fill();
    c.fillStyle='#1b1420';c.beginPath();c.arc(hx+13,y-3,3,0,TAU);c.fill();
    // 犬・オオカミ(左向き)
    const animal=(al,wolfy)=>{if(al<=0.01)return;c.save();c.globalAlpha=al;c.translate(dx,y);
      const fur=wolfy?'#8b93a3':'#d39a55',dark=wolfy?'#565d6e':'#8e5a2c';
      c.fillStyle=fur;c.beginPath();c.ellipse(6,52,32,22,0,Math.PI,TAU);c.fill();
      c.beginPath();c.arc(3,0,26,0,TAU);c.fill();
      c.beginPath();c.moveTo(-14,-4);c.quadraticCurveTo(-44,wolfy?0:-2,-42,12);c.quadraticCurveTo(-32,22,-10,18);c.fill();
      c.fillStyle=dark;
      if(wolfy){[[-8,-19,-6,-46,9,-24],[8,-24,25,-44,27,-14]].forEach(e=>{c.beginPath();c.moveTo(e[0],e[1]);c.lineTo(e[2],e[3]);c.lineTo(e[4],e[5]);c.fill()})}
      else{c.beginPath();c.ellipse(19,-4,10,23,-0.35,0,TAU);c.fill()}
      c.fillStyle='#1b1420';c.beginPath();c.arc(-41,8,4.5,0,TAU);c.arc(-9,-5,3.6,0,TAU);c.fill();
      c.fillStyle=wolfy?'#ffe27a':'#fff';c.beginPath();c.arc(-10,-6,1.2,0,TAU);c.fill();
      c.restore()};
    animal(1-wolfA,false);animal(wolfA,true);
    c.globalCompositeOperation='lighter';
    // 流れる光の道
    const bez=(u,p0,p1,p2)=>[(1-u)*(1-u)*p0[0]+2*u*(1-u)*p1[0]+u*u*p2[0],(1-u)*(1-u)*p0[1]+2*u*(1-u)*p1[1]+u*u*p2[1]];
    const top=[[dx-14,y-22],[W/2,H*0.165],[hx+20,y-26]],bot=[[hx+22,y+30],[W/2,H*0.505],[dx-18,y+30]];
    const path=(pts,grow,rgb,a)=>{if(grow<=0||a<=0)return;
      for(let k=0;k<=60;k++){const u=k/60;if(u>grow)break;const q=bez(u,...pts);glow(c,q[0],q[1],5,rgb,0.22*a)}
      for(let k=0;k<6;k++){const u=(t*0.42+k/6)%1;if(u>grow)continue;const q=bez(u,...pts);
        glow(c,q[0],q[1],12,rgb,0.85*a);c.fillStyle='rgba(255,255,255,'+a+')';c.beginPath();c.arc(q[0],q[1],2.2,0,TAU);c.fill()}};
    const main=1-wolfA;
    path(top,sm(t,1,3.8),'130,210,255',main);
    path(bot,sm(t,7.6,10.8),'255,170,120',main);
    path(top,sm(t,16.2,17.6),'130,210,255',wolfA*0.55);
    // オキシトシンの粒
    const oxy=(x,cy,amt,al)=>{if(al<=0)return;
      glow(c,x,cy,R+16,'255,120,200',0.26*amt*al);
      s.p.forEach(p=>{const a=clamp(amt*26-p.o*25)*al;if(a<=0)return;
        const an=p.a+t*0.5*(p.p>3?1:-1),rr=27+p.d*20;
        const px=x+Math.cos(an)*rr,py=cy+Math.sin(an)*rr;
        glow(c,px,py,7,'255,130,205',0.75*a);c.fillStyle='rgba(255,215,240,'+a+')';c.beginPath();c.arc(px,py,2,0,TAU);c.fill()})};
    const loop=sm(t,11.6,13);
    oxy(hx,y,0.18+0.62*sm(t,4.4,7)+0.2*loop,main);
    oxy(dx,y,0.18+0.62*sm(t,9.8,11.8)+0.2*loop,main);
    oxy(hx,y,0.18,wolfA);
    const burst=clamp((t-11.6)/1.4);
    if(burst>0&&burst<1){c.strokeStyle='rgba(255,210,240,'+(1-burst)+')';c.lineWidth=3;
      c.beginPath();c.ellipse(W/2,y,60+burst*120,30+burst*90,0,0,TAU);c.stroke()}
    c.globalCompositeOperation='source-over';
    const lab=(str,x,ly,a,col,size)=>{if(a>0)txt(c,str,x,ly,size||13,'rgba('+col+','+a+')','center',900)};
    lab('視線',W/2,H*0.225,sm(t,2,2.8)*(1-sm(t,15.2,15.8))+sm(t,16.6,17.2)*wolfA,'175,228,255');
    lab('ふれあい',W/2,H*0.41,sm(t,8.4,9.2)*(1-sm(t,15.2,15.8)),'255,200,165');
    lab('飼い主',hx,H*0.485,1,'225,235,250',12);
    lab('飼い犬',dx,H*0.485,main,'225,235,250',12);
    lab('オオカミ',dx,H*0.485,wolfA,'225,235,250',12);
    lab('同じようには増えなかった',W/2,H*0.6,sm(t,17.6,18.4)*wolfA,'215,225,245',14);
    lab('著者の考え：ともに進化した絆かも',W/2,H*0.6,sm(t,20.6,21.4),'255,220,240',14);
    txt(c,'● オキシトシン(尿で測定)',14,H*0.555,11,'rgba(255,190,228,'+sm(t,4.4,5.2)+')','left',900);
    txt(c,'模式図',W-12,H*0.555,10,'rgba(225,238,250,.8)','right');
  }
});

// ─────────── 粘菌と鉄道網 ───────────
S.push({
  id:'slime',pin:{t:12.2,text:'網になった！'},hook:['脳のない粘菌が、','鉄道網をつくる？'],tag:'脳のないネットワーク',dur:25,
  title:'脳のない生きものに、鉄道のような網ができる？',
  beats:[
    {t:0,text:'脳のない<b>粘菌</b>を、地図の上へ'},
    {t:4.4,text:'はじめは<b>一面に広がる</b>'},
    {t:8.8,text:'えさを結ぶ<b>管が太く残る</b>'},
    {t:14,text:'本物の<b>鉄道網</b>とくらべると…'},
    {t:16.8,text:'長さと<b>運びやすさ</b>は近い'},
    {t:20.4,text:'でも<b>切れにくさ</b>は鉄道が上'}
  ],
  more:'モジホコリという粘菌は、脳も神経もない単細胞の生きものです。Tero ら(2010)は、東京の位置に粘菌を置き、周りの町の位置にえさを置きました(えさの型は36か所)。粘菌は光を避けるので、海や山は光を当てて再現しました。粘菌はまず広がり、やがてえさを結ぶ管を残して細い部分を減らしました。できた網は、全体の長さ、移動の効率、切断への強さで、実際の鉄道網と似た特徴を示しました。中央で指図するものはありません。著者はこの仕組みを数式モデルにし、ネットワーク設計の手がかりにできると提案しています。',
  caveat:'「粘菌が鉄道を設計した」わけではなく、海岸線や山を光でまねた実験の網を、あとから鉄道網と数値でくらべた研究です。全体の長さ(最短の木の約1.75倍、鉄道は約1.8倍)と移動距離の指標(どちらも0.85)は近い一方、1本切れて一部が孤立する割合は、光を当てた粘菌の網が約14%、鉄道が約4%でした。できる形は実験ごとにばらつきます。後年の論文(2023年、arXiv)は、この系統の数式モデルが流体の体積の保存などの物理を満たさないと指摘しています。道路網でくらべた別の研究(Adamatzky ら、arXiv)では、似る度合いは国によって違いました。本文は公開されている写しで読みました。画面の地図・点・線は模式図で、実際の配置ではありません。',
  source:{short:'Tero et al. 2010, Science',cite:'Tero, A., Takagi, S., Saigusa, T., Ito, K., Bebber, D.P., Fricker, M.D., Yumiki, K., Kobayashi, R. & Nakagaki, T. (2010). Rules for biologically inspired adaptive network design. Science, 327, 439–442.',query:'Rules for biologically inspired adaptive network design'},
  init(W,H){const r=rng(5801);
    const top=Math.max(H*0.175,132),hh=H*0.39;
    const T={x:W*0.55,y:top+hh*0.56};
    const coast=x=>top+hh*(1.06-0.6*clamp((x-W*0.42)/(W*0.52)));
    const mts=[{x:W*0.17,y:top+hh*0.2,r:40},{x:W*0.34,y:top+hh*0.04,r:30},{x:W*0.11,y:top+hh*0.66,r:30}];
    const land=(x,y)=>y<coast(x)-9&&mts.every(m=>Math.hypot(x-m.x,y-m.y)>m.r+4);
    const scatter=(n,gap,first)=>{const a=first.slice();let k=0;
      while(a.length<n&&k++<9000){const x=16+r()*(W-32),y=top+r()*hh;
        if(land(x,y)&&a.every(q=>Math.hypot(q.x-x,q.y-y)>gap))a.push({x,y})}return a};
    const nodes=scatter(36,24,[T]);
    const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    // 最短の木 + 少しの回り道
    const tree=()=>{const inT=[0],E=[];while(inT.length<nodes.length){let best=null;
        inT.forEach(i=>nodes.forEach((n,j)=>{if(inT.includes(j))return;const v=d(nodes[i],n);if(!best||v<best[2])best=[i,j,v]}));
        inT.push(best[1]);E.push([best[0],best[1]])}return E};
    const extra=(E,n,from)=>{const c=[];nodes.forEach((a,i)=>nodes.forEach((b,j)=>{
        if(j>i&&d(a,b)<70&&!E.some(e=>(e[0]===i&&e[1]===j)||(e[0]===j&&e[1]===i)))c.push([i,j,r()])}));
      return c.sort((a,b)=>a[2]-b[2]).slice(from,from+n).map(e=>[e[0],e[1]])};
    const base=tree();
    const slime=base.concat(extra(base,8,0)).map(e=>({a:nodes[e[0]],b:nodes[e[1]],o:(r()-.5)*11,p:r()}));
    const rail=base.filter((e,i)=>i%5!==3).concat(extra(base,14,8)).map(e=>({a:nodes[e[0]],b:nodes[e[1]]}));
    const pts=scatter(230,12,nodes);
    const mesh=[];pts.forEach((a,i)=>pts.forEach((b,j)=>{if(j>i&&d(a,b)<23)mesh.push({a,b,o:(r()-.5)*9,d:d(T,{x:(a.x+b.x)/2,y:(a.y+b.y)/2}),p:r()})}));
    return{top,hh,T,coast,mts,nodes,slime,rail,mesh,far:Math.max(...mesh.map(m=>m.d))}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#0c100d'],[0.55,'#10150f'],[1,'#060807']]);
    const {top,hh}=s;
    // 海(光を当てた場所)
    c.beginPath();c.moveTo(0,s.coast(0));for(let x=0;x<=W;x+=8)c.lineTo(x,s.coast(x));
    c.lineTo(W,H);c.lineTo(0,H);c.closePath();
    const sea=c.createLinearGradient(0,top,0,H);sea.addColorStop(0,'rgba(60,120,180,.32)');sea.addColorStop(0.55,'rgba(60,120,180,.22)');sea.addColorStop(1,'rgba(60,120,180,0)');
    c.fillStyle=sea;c.fill();
    c.strokeStyle='rgba(160,210,255,.55)';c.lineWidth=1.5;c.beginPath();
    for(let x=0;x<=W;x+=8)x?c.lineTo(x,s.coast(x)):c.moveTo(x,s.coast(x));c.stroke();
    // 山(光)
    const lit=0.55+0.45*sm(t,3.4,4.4)*(1-sm(t,8,9));
    c.globalCompositeOperation='lighter';
    s.mts.forEach(m=>{glow(c,m.x,m.y,m.r*1.5,'255,244,200',0.22*lit)});
    c.globalCompositeOperation='source-over';
    const line=(e,w,col)=>{const mx=(e.a.x+e.b.x)/2,my=(e.a.y+e.b.y)/2,dx=e.b.x-e.a.x,dy=e.b.y-e.a.y,L=Math.hypot(dx,dy)||1,o=e.o||0;
      c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(e.a.x,e.a.y);
      c.quadraticCurveTo(mx-dy/L*o,my+dx/L*o,e.b.x,e.b.y);c.stroke()};
    // 一面に広がる
    const front=sm(t,3.6,8.4)*(s.far+20),thin=sm(t,8.8,12.2);
    s.mesh.forEach(m=>{const k=clamp((front-m.d)/20);if(k<=0)return;
      const a=k*(0.72*(1-clamp(thin*1.5-m.p*0.5)));
      if(a>0.02)line(m,2.1,'rgba(245,205,50,'+a+')')});
    // 残って太くなる管
    const grow=sm(t,9,12.4),cmp=sm(t,14,15.2),dimS=1-0.25*cmp*(1-sm(t,20.4,21.4));
    if(grow>0){
      s.slime.forEach(e=>line(e,1.6+3*grow,'rgba(255,210,45,'+(0.9*grow*dimS)+')'));
      c.globalCompositeOperation='lighter';
      s.slime.forEach(e=>{const u=(t*0.7+e.p)%1,mx=(e.a.x+e.b.x)/2,my=(e.a.y+e.b.y)/2,dx=e.b.x-e.a.x,dy=e.b.y-e.a.y,L=Math.hypot(dx,dy)||1;
        const cx=mx-dy/L*e.o,cy=my+dx/L*e.o;
        const x=(1-u)*(1-u)*e.a.x+2*u*(1-u)*cx+u*u*e.b.x,y=(1-u)*(1-u)*e.a.y+2*u*(1-u)*cy+u*u*e.b.y;
        glow(c,x,y,7,'255,236,140',0.8*grow*dimS)});
      c.globalCompositeOperation='source-over';
    }
    // 鉄道網(模式)
    if(cmp>0){c.setLineDash([5,4]);
      const n=Math.ceil(s.rail.length*sm(t,14,16.2));
      for(let i=0;i<n;i++)line(s.rail[i],2.2,'rgba(120,225,255,'+(0.95*cmp)+')');
      c.setLineDash([])}
    // えさ
    const food=sm(t,1.2,2.6);
    s.nodes.forEach((n,i)=>{if(!i)return;
      c.fillStyle='rgba(235,215,180,'+food+')';c.beginPath();c.ellipse(n.x,n.y,4.6,3.4,i,0,TAU);c.fill()});
    // 東京の粘菌
    const T=s.T;
    c.globalCompositeOperation='lighter';glow(c,T.x,T.y,26+4*Math.sin(t*3),'255,214,40',0.6);c.globalCompositeOperation='source-over';
    c.fillStyle='#ffd52e';c.beginPath();
    for(let k=0;k<=24;k++){const a=k/24*TAU,rr=9+2.5*Math.sin(a*5+t*2.4);k?c.lineTo(T.x+Math.cos(a)*rr,T.y+Math.sin(a)*rr):c.moveTo(T.x+rr,T.y)}c.fill();
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(5,8,6,'+(0.78*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    pill('東京',T.x,T.y-21,1,'255,230,130',12);
    pill('えさ＝周りの町',W*0.3,top+hh*0.43,sm(t,3.4,4)*(1-sm(t,8,8.6)),'240,225,195',12);
    pill('山や海は光で再現(粘菌は光が苦手)',W/2,Math.max(H*0.145,115),sm(t,3.6,4.4)*(1-sm(t,8.4,9)),'255,244,200',12);
    pill('指図する脳も中心もない',W/2,Math.max(H*0.145,115),sm(t,10,10.8)*(1-sm(t,13.6,14)),'255,230,130',13);
    pill('━ 粘菌',W*0.33,Math.max(H*0.145,115),cmp,'255,215,60',13);
    pill('┅ 鉄道網',W*0.67,Math.max(H*0.145,115),cmp,'140,230,255',13);
    // 数値の比較:1本切れて一部が孤立する割合
    const bar=sm(t,20.6,21.4);
    if(bar>0){
      c.fillStyle='rgba(4,7,6,'+(0.9*bar)+')';c.beginPath();c.roundRect(18,H*0.455,W-36,H*0.13,12);c.fill();
      txt(c,'1本切れて、一部が孤立する割合',W/2,H*0.48,13,'rgba(240,245,250,'+bar+')','center',900);
      const g=sm(t,21,22.4),x0=88,full=190;
      [['鉄道',4,'120,225,255',H*0.517],['粘菌',14,'255,212,50',H*0.557]].forEach(v=>{
        txt(c,v[0],x0-12,v[3],13,'rgba('+v[2]+','+bar+')','right',900);
        const w=full*v[1]/14*g;c.fillStyle='rgba('+v[2]+','+bar+')';c.beginPath();c.roundRect(x0,v[3]-7,w,14,4);c.fill();
        txt(c,'約'+v[1]+'%',x0+w+8,v[3],13,'rgba('+v[2]+','+(bar*g)+')','left',900)});
    }
    txt(c,'模式図',W-12,H*0.605,10,'rgba(225,238,250,.8)','right');
  }
});

// 59 ─────────── カバのふんと川の酸素 ───────────
S.push({
  id:'hippo',pin:{t:13.4,text:'酸素が急降下！'},hook:['カバのふんで、','魚が息できない？'],tag:'動物と川の酸素',dur:25,
  title:'カバのふんが、下流の川の酸素をうばう？',
  beats:[
    {t:0,text:'カバは川の<b>よどみ</b>に集まる'},
    {t:5.4,text:'ふんが沈み<b>底の酸素</b>が尽きる'},
    {t:9.6,text:'雨の増水で<b>一気に流れ出す</b>'},
    {t:13.4,text:'<b>魚の大量死</b>が起きた例も'},
    {t:17,text:'増水55回中<b>49回</b>で酸素低下'},
    {t:21,text:'昔は<b>自然な姿</b>？著者の推測'}
  ],
  more:'東アフリカのマラ川では、カバが集まるよどみに、ふんなどの有機物がたまります。分解で酸素が使われ、底の水は酸素がほとんどなくなります。雨で川が増水すると、この水とふんが下流へ押し流されます。Dutton ら(2018)は川の酸素を3年間測り、55回の増水のうち49回で酸素が下がり、13回は低酸素(1Lあたり2mg未満)になったと報告しました。実験とモデルでも、よどみの水が原因になりうることを確かめています。魚の大量死は5年間で9件記録されました。',
  caveat:'1つの川の研究で、酸素を測ったのは1地点です。増水のたびに魚が死ぬわけではありません。大量死の1件では殺虫剤の影響の可能性も残ります。どこまで下流に広がるかは調べられていません。カバが多かった昔には自然なことだった、というのは著者の考えです。同じ研究チームの2021年の研究でも、カバの利用が多いよどみは無酸素になりやすいと報告されています。別の研究者による追試は、今回の検索では見つけていません。画面のカバ・魚・川の形・酸素のメーターは模式図です。',
  source:{short:'Dutton et al. 2018, Nat. Commun.',cite:'Dutton, C.L., Subalusky, A.L., Hamilton, S.K., Rosi, E.J. & Post, D.M. (2018). Organic matter loading by hippopotami causes subsidy overload resulting in downstream hypoxia and fish kills. Nature Communications, 9, 1951.',query:'Organic matter loading by hippopotami causes subsidy overload resulting in downstream hypoxia and fish kills'},
  init(W,H){const r=rng(5901);
    const top=Math.max(H*0.175,132),hh=H*0.39,y0=top+hh*0.3;
    const bed=[[0,-8],[16,58],[46,118],[138,118],[176,48],[198,46],[226,96],[W,104]].map(p=>[p[0],y0+p[1]]);
    const bedY=x=>{for(let i=1;i<bed.length;i++)if(x<=bed[i][0]){const a=bed[i-1],b=bed[i];return mix(a[1],b[1],(x-a[0])/(b[0]-a[0]||1))}return bed[bed.length-1][1]};
    const dung=Array.from({length:70},()=>({x:30+r()*125,p:r(),v:.22+r()*.2,s:1.4+r()*2}));
    const oxyP=Array.from({length:22},()=>({x:28+r()*130,d:.45+r()*.5,p:r()*6,q:r()}));
    const oxyD=Array.from({length:34},()=>({x:200+r()*154,d:.15+r()*.8,p:r()*6,q:r()}));
    const fishes=Array.from({length:9},(_,i)=>({x:214+((i*53)%135)+r()*8,d:.3+r()*.55,p:r()*6,s:.95+r()*.35}));
    const plume=Array.from({length:120},()=>({u:r(),d:r(),s:1+r()*2.6,p:r()*6}));
    return{top,hh,y0,bed,bedY,dung,oxyP,oxyD,fishes,plume}},
  draw(c,t,W,H,s){
    const {top,y0,bed,bedY}=s;
    const rain=sm(t,9.4,10.4)*(1-sm(t,13.2,14.6));
    const front=mix(90,W+60,sm(t,10.6,14.2));
    const clear=sm(t,21,23.6);
    const flood=sm(t,9.8,11.4)*(1-sm(t,20.6,23));
    const wy=y0-16*flood;
    const bad=sm(t,10.8,13.4)*(1-clear);
    vgrad(c,0,0,W,H,[[0,lerpColor([34,48,66],[26,30,44],rain)],[0.34,lerpColor([150,112,82],[70,72,84],rain)],[0.62,'#0d1216'],[1,'#06080a']]);
    // 遠くの木
    c.fillStyle='rgba(18,30,22,.85)';
    [[22,.8],[64,1],[190,.7],[300,1.1],[338,.75]].forEach(a=>{const x=a[0],k=a[1];c.fillRect(x-1.5,y0-34*k,3,34*k);c.beginPath();c.ellipse(x,y0-36*k,24*k,7*k,0,0,TAU);c.fill()});
    // 水
    const waterPath=()=>{c.beginPath();c.moveTo(0,wy);for(let x=0;x<=W;x+=8)c.lineTo(x,wy+1.6*Math.sin(x*0.08+t*3));
      for(let i=bed.length-1;i>=0;i--)c.lineTo(bed[i][0],bed[i][1]);c.closePath()};
    waterPath();const wg=c.createLinearGradient(0,wy,0,y0+120);wg.addColorStop(0,'#2f7486');wg.addColorStop(1,'#123a4c');c.fillStyle=wg;c.fill();
    c.save();waterPath();c.clip();
    // よどみの底の酸素のない水
    const dark=sm(t,4.6,8.8)*(1-sm(t,10.8,13));
    if(dark>0){const g=c.createLinearGradient(0,y0+30,0,y0+112);g.addColorStop(0,'rgba(46,30,20,0)');g.addColorStop(1,'rgba(46,30,20,'+(0.92*dark)+')');
      c.fillStyle=g;c.fillRect(0,y0+30,180,100)}
    // 流れ出した黒い水(下流)
    if(bad>0){const g=c.createLinearGradient(front-150,0,front,0);g.addColorStop(0,'rgba(58,40,24,'+(0.78*bad)+')');g.addColorStop(0.7,'rgba(58,40,24,'+(0.72*bad)+')');g.addColorStop(1,'rgba(58,40,24,0)');
      c.fillStyle=g;c.fillRect(0,wy-4,Math.max(0,front),y0+130-wy)}
    s.plume.forEach(p=>{if(t<10.6||t>20)return;const x=front-p.u*190;if(x<20||x>W)return;
      const y=mix(wy+8,bedY(x)-4,p.d)+4*Math.sin(t*4+p.p);
      c.fillStyle='rgba(150,108,62,'+(0.85*(1-sm(t,17,20)))+')';c.beginPath();c.arc(x+5*Math.sin(t*3+p.p),y,p.s,0,TAU);c.fill()});
    c.restore();
    // 酸素の粒
    c.globalCompositeOperation='lighter';
    const dot=(x,y,a)=>{if(a<=0.02)return;glow(c,x,y,7,'110,235,255',0.55*a);c.fillStyle='rgba(215,250,255,'+a+')';c.beginPath();c.arc(x,y,1.8,0,TAU);c.fill()};
    s.oxyP.forEach(o=>{const y=mix(wy+10,bedY(o.x)-10,o.d)+3*Math.sin(t*1.6+o.p);
      dot(o.x+3*Math.sin(t+o.p),y,Math.max(1-sm(t,4.6+o.q*3,6+o.q*3),sm(t,13+o.q,14+o.q)))});
    s.oxyD.forEach(o=>{const x=o.x+3*Math.sin(t+o.p),y=mix(wy+9,bedY(o.x)-8,o.d)+3*Math.sin(t*1.6+o.p);
      const gone=sm(front-o.x,0,30)*(o.q<0.88?1:0);
      dot(x,y,Math.max(1-gone,sm(t,21+o.q*1.6,22+o.q*1.6)))});
    c.globalCompositeOperation='source-over';
    // 川底
    c.beginPath();c.moveTo(0,H);bed.forEach(p=>c.lineTo(p[0],p[1]));c.lineTo(W,H);c.closePath();
    const bg=c.createLinearGradient(0,y0,0,H);bg.addColorStop(0,'#4a3524');bg.addColorStop(0.35,'#22180f');bg.addColorStop(1,'#080605');c.fillStyle=bg;c.fill();
    // 底にたまるふん
    const pile=sm(t,4,9)*(1-0.85*sm(t,10.6,12.8));
    if(pile>0.02){c.fillStyle='#9a7440';c.beginPath();c.moveTo(34,y0+112);
      for(let x=40;x<=146;x+=8)c.lineTo(x,y0+118-pile*(15+4*Math.sin(x*0.17)));
      c.lineTo(154,y0+118);c.lineTo(46,y0+118);c.closePath();c.fill()}
    s.dung.forEach(d=>{if(t<1.2||t>10.4)return;const k=(t*d.v+d.p)%1,y=mix(wy+14,bedY(d.x)-6,k);
      c.fillStyle='rgba(188,146,82,'+(sm(t,1.2,2.4)*(1-sm(t,9.4,10.4)))+')';c.beginPath();c.ellipse(d.x+4*Math.sin(k*9+d.p*6),y,d.s*1.2,d.s,0,0,TAU);c.fill()});
    // カバ
    const hippo=(x,k,dir,ph)=>{const y=wy+2+1.8*Math.sin(t*1.4+ph);
      c.save();c.translate(x,y);c.scale(k*dir,k);
      c.fillStyle='rgba(96,74,86,.78)';c.beginPath();c.ellipse(-6,12,27,15,0,0,TAU);c.fill();
      [-22,-10,6].forEach(lx=>{c.beginPath();c.roundRect(lx,20,8,13,3);c.fill()});
      c.fillStyle='#9a7686';c.beginPath();c.ellipse(-8,2,25,14,0,Math.PI,TAU);c.fill();
      c.beginPath();c.ellipse(20,-4,12,10,0,0,TAU);c.fill();
      c.beginPath();c.roundRect(22,-6,20,11,5.5);c.fill();
      c.beginPath();c.arc(13,-14,3.6,0,TAU);c.arc(23,-14,3.2,0,TAU);c.fill();
      c.fillStyle='#1d1216';c.beginPath();c.arc(22,-7,1.8,0,TAU);c.arc(37,-4,1.4,0,TAU);c.fill();
      c.strokeStyle='rgba(255,220,200,.35)';c.lineWidth=1.2;c.beginPath();c.ellipse(-8,2,25,14,0,Math.PI*1.15,Math.PI*1.75);c.stroke();
      c.restore()};
    hippo(52,0.95,1,0);hippo(128,0.82,-1,2.4);hippo(92,1.12,1,4.1);
    // 魚
    s.fishes.forEach(f=>{const hit=f.x<front-20&&t>10.6;
      const th=10.6+(f.x-90)/(W-30)*3.6+0.3;
      const up=hit?sm(t,th,th+1.3):0,dead=hit?sm(t,th+1.1,th+1.9):0;
      const fade=sm(t,21.4,23);
      const x=f.x+(dead>0?0:11*Math.sin(t*1.3+f.p))+dead*Math.max(0,t-th-1.5)*2.6;
      const y=mix(mix(wy+14,bedY(f.x)-10,f.d)+3*Math.sin(t*2+f.p),wy+4+1.5*Math.sin(t*3+f.p),up);
      c.save();c.translate(x,y);c.scale(f.s,f.s*(dead>0.5?-1:1));if(up>0&&dead<0.5)c.rotate(-0.5*up);
      c.globalAlpha=1-fade;
      const col=dead>0.5?'#e8e6da':'#ffc766';
      const dir=Math.cos(t*1.3+f.p)>0||dead>0?1:-1;c.scale(dir,1);
      c.fillStyle=col;c.beginPath();c.ellipse(0,0,8,3.8,0,0,TAU);c.fill();
      c.beginPath();c.moveTo(-7,0);c.lineTo(-13,-4.5);c.lineTo(-13,4.5);c.closePath();c.fill();
      c.fillStyle='#1b1208';c.beginPath();c.arc(4,-0.8,1.1,0,TAU);c.fill();
      c.restore()});
    // 雨と増水
    if(rain>0){c.strokeStyle='rgba(190,220,255,'+(0.55*rain)+')';c.lineWidth=1.2;c.beginPath();
      for(let i=0;i<70;i++){const x=(i*47+t*40)%(W+40)-20,y=top-30+(i*83+t*330)%(y0-top+30);c.moveTo(x,y);c.lineTo(x-4,Math.min(y+13,wy))}c.stroke()}
    const arrow=sm(t,10.6,11.2)*(1-sm(t,13,13.6));
    if(arrow>0){const ax=150+((t*90)%60);c.strokeStyle='rgba(255,226,170,'+arrow+')';c.lineWidth=4;c.lineCap='round';c.lineJoin='round';
      c.beginPath();c.moveTo(ax,y0+74);c.lineTo(ax+40,y0+74);c.moveTo(ax+31,y0+66);c.lineTo(ax+41,y0+74);c.lineTo(ax+31,y0+82);c.stroke()}
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(5,8,10,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const cy=y0+142;
    pill('● 光る点＝水の中の酸素',W*0.5,cy,sm(t,3.4,4)*(1-sm(t,6.4,7)),'170,240,255',13);
    pill('底の水に酸素がほとんどない',W*0.34,cy,sm(t,7,7.6)*(1-sm(t,9.4,10)),'255,214,160',13);
    pill('ふんと酸欠の水が下流へ',W*0.5,cy,sm(t,11,11.6)*(1-sm(t,16.4,17)),'255,214,160',13);
    pill('酸素はやがて戻る',W*0.5,y0-70,sm(t,22,22.8),'170,240,255',13);
    pill('よどみ',92,y0-46,sm(t,3.4,4)*(1-sm(t,9,9.6)),'255,235,220',12);
    pill('下流',290,y0-46,sm(t,3.4,4)*(1-sm(t,9,9.6)),'200,235,255',12);
    // 下流の酸素メーター
    const m=sm(t,3.4,4),level=mix(mix(0.9,0.16,sm(t,11.4,13.6)),0.86,sm(t,21,23.4));
    if(m>0){const x=W-170,y=top-10;
      c.fillStyle='rgba(5,8,10,'+(0.72*m)+')';c.beginPath();c.roundRect(x,y-13,156,26,13);c.fill();
      txt(c,'下流の酸素',x+10,y+0.5,11,'rgba(225,240,250,'+m+')','left',900);
      c.fillStyle='rgba(255,255,255,'+(0.16*m)+')';c.beginPath();c.roundRect(x+80,y-5,66,10,5);c.fill();
      c.fillStyle=level<0.4?'rgba(255,105,85,'+m+')':'rgba(110,235,255,'+m+')';c.beginPath();c.roundRect(x+80,y-5,66*level,10,5);c.fill()}
    // 55回の増水
    const bar=sm(t,17,17.6)*(1-sm(t,20.6,21.2));
    if(bar>0){const by=Math.min(y0+130,H*0.69-105);
      c.fillStyle='rgba(4,7,9,'+(0.92*bar)+')';c.beginPath();c.roundRect(18,by,W-36,100,12);c.fill();
      txt(c,'増水55回で、下流の酸素は？',W/2,by+17,13,'rgba(240,245,250,'+bar+')','center',900);
      const n=Math.floor(55*sm(t,17.2,18.8));
      for(let i=0;i<55;i++){const x=W/2+((i%11)-5)*21,y=by+35+Math.floor(i/11)*9.5;
        c.fillStyle=i>=n?'rgba(255,255,255,'+(0.14*bar)+')':i<13?'rgba(255,105,85,'+bar+')':i<49?'rgba(255,196,110,'+bar+')':'rgba(110,235,255,'+bar+')';
        c.beginPath();c.arc(x,y,3.4,0,TAU);c.fill()}
      txt(c,'● 低酸素 13回',56,by+88,11,'rgba(255,125,105,'+bar+')','left',900);
      txt(c,'● 低下 36回',152,by+88,11,'rgba(255,200,120,'+bar+')','left',900);
      txt(c,'● 低下なし 6回',236,by+88,11,'rgba(130,235,255,'+bar+')','left',900)}
    txt(c,'模式図',14,Math.min(y0+243,H*0.7),10,'rgba(225,238,250,.8)','left');
  }
});

// 60 ─────────── 大絶滅のあとのシダ ───────────
S.push({
  id:'fern',pin:{t:17.4,text:'シダばかり！'},hook:['大絶滅のあと、','シダだらけになった？'],tag:'大絶滅と植物',dur:25,
  title:'大絶滅の直後、地層の胞子はシダばかりになった？',
  beats:[
    {t:0,text:'恐竜の時代の終わりの<b>森</b>'},
    {t:4.2,text:'空から<b>隕石</b>が落ちた'},
    {t:6.4,text:'森が<b>大きく失われた</b>とみられる'},
    {t:9.6,text:'地面に<b>シダ</b>が広がる'},
    {t:14.4,text:'地層の<b>花粉と胞子</b>を数えると…'},
    {t:17,text:'境界の上は<b>シダの胞子ばかり</b>'},
    {t:21.4,text:'木の花粉は<b>少しずつ戻る</b>'}
  ],
  more:'ニュージーランドの地層の花粉と胞子を調べた Vajda ら(2001)は、恐竜の時代の終わり(白亜紀と第三紀の境界)で、いろいろな植物でできていた花粉・胞子の記録が、少数のシダの胞子が大半を占めるものに急に入れかわると報告しました。この「シダの急増(fern spike)」は北米で知られていたもので、南半球でも見つかったことになります。境界にはイリジウムの多い層もあり、著者らは、衝突のあとの寒冷化か大規模な山火事で、広い範囲の森が失われた印だと解釈しています。',
  caveat:'画面の森・シダ・地層の点は模式図で、実際の量や厚さではありません。論文の記録の中心はニュージーランドで、「地球全体の森林の消失」は著者による解釈です。近年の総説は、シダの急増は北米(コロラド)にもある一方、パタゴニアではシダでなく別の植物の花粉が増えるなど、場所で違うと述べています。同じ著者らの続報(2004)は、ニュージーランドではシダが優勢な時期が約8000〜20000年つづいたと見積もり、木の回復が遅れた理由は光だけでは説明しきれないとしています。原著の本文は開けず、書誌と抄録の要約までの確認です。数字(割合)は画面に出していません。',
  source:{short:'Vajda et al. 2001, Science',cite:'Vajda, V., Raine, J.I. & Hollis, C.J. (2001). Indication of global deforestation at the Cretaceous-Tertiary boundary by New Zealand fern spike. Science, 294(5547), 1700–1702.',query:'Indication of global deforestation at the Cretaceous-Tertiary boundary by New Zealand fern spike'},
  init(W,H){const r=rng(6001);
    const top=Math.max(H*0.175,132),hh=H*0.5,gy=top+hh*0.8;
    const trees=Array.from({length:10},(_,i)=>({x:22+i*35+(r()-.5)*10,h:62+r()*36,p:r()}));
    const ferns=Array.from({length:44},(_,i)=>({x:10+r()*(W-20),p:r(),sz:.7+r()*.6,early:i<6,ph:r()*6}));
    const saps=Array.from({length:8},(_,i)=>({x:36+i*42+(r()-.5)*14,h:46+r()*16}));
    const dust=Array.from({length:26},()=>({x:r()*W,y:top+r()*hh*0.7,s:10+r()*22,p:r()*6}));
    const fr=[0.86,0,0.06,0.55];
    const rows=fr.map((f,k)=>Array.from({length:k===1?0:46},()=>({u:r(),v:r(),g:r()<f,p:r()})));
    return{top,hh,gy,trees,ferns,saps,dust,rows}},
  draw(c,t,W,H,s){
    const {top,hh,gy}=s;
    const dust=sm(t,5.4,7.4)*(1-sm(t,13,17));
    vgrad(c,0,0,W,H,[[0,lerpColor([22,34,58],[22,16,14],dust)],[0.4,lerpColor([66,104,120],[48,36,30],dust)],[0.62,'#0b100c'],[1,'#050706']]);
    // 地面
    const gg=c.createLinearGradient(0,gy,0,H);gg.addColorStop(0,'#2d241a');gg.addColorStop(0.35,'#14100b');gg.addColorStop(1,'#050403');
    c.fillStyle=gg;c.fillRect(0,gy,W,H-gy);
    // 隕石
    if(t>4&&t<5.2){const u=clamp((t-4.2)/0.8),x=mix(W*0.92,W*0.46,u),y=mix(top-30,gy,u);
      c.globalCompositeOperation='lighter';
      for(let k=0;k<9;k++)glow(c,x+k*7,y-k*8,16-k,'255,200,120',0.5*(1-k/9));
      glow(c,x,y,24,'255,240,200',0.9);
      c.globalCompositeOperation='source-over'}
    // 木
    const burnAt=i=>5.3+(i%3)*0.35;
    s.trees.forEach((tr,i)=>{
      const burn=sm(t,burnAt(i),burnAt(i)+1.2),col=lerpColor([40,150,120],[34,24,20],burn);
      const fall=sm(t,6.8+(i%4)*0.3,8.6+(i%4)*0.3),h=tr.h*(1-0.88*fall);
      c.fillStyle=lerpColor([80,60,42],[30,22,18],burn);c.fillRect(tr.x-2,gy-Math.max(h*0.5,7),4,Math.max(h*0.5,7));
      if(fall<0.97){const k=1-fall;c.fillStyle=col;
        for(let j=0;j<3;j++){const by=gy-h*0.3-j*h*0.22,w=(15-j*3.6)*k;
          c.beginPath();c.moveTo(tr.x-w,by);c.lineTo(tr.x,by-h*0.34);c.lineTo(tr.x+w,by);c.closePath();c.fill()}}
      const fl=sm(t,5.4+(i%3)*0.35,6.1+(i%3)*0.35)*(1-sm(t,7.6,8.8));
      if(fl>0.02){c.globalCompositeOperation='lighter';
        glow(c,tr.x,gy-h*0.55,22+5*Math.sin(t*9+i*2),'255,140,40',0.7*fl);
        glow(c,tr.x,gy-h*0.8,12,'255,210,100',0.6*fl);
        c.globalCompositeOperation='source-over'}});
    // 若い木(のちに戻る)
    s.saps.forEach((p,i)=>{const g=sm(t,20.5+(i%4)*0.3,24.4);if(g<=0.02)return;const h=p.h*0.7*g;
      c.fillStyle='rgba(40,150,120,'+(0.55+0.4*g)+')';
      for(let j=0;j<2;j++){const by=gy-h*0.15-j*h*0.35,w=(10-j*3)*g;c.beginPath();c.moveTo(p.x-w,by);c.lineTo(p.x,by-h*0.5);c.lineTo(p.x+w,by);c.closePath();c.fill()}});
    // ちり
    if(dust>0.02)s.dust.forEach(d=>{const x=(d.x+t*6)%(W+40)-20,y=d.y+4*Math.sin(t*0.8+d.p);
      c.fillStyle='rgba(90,76,66,'+(0.2*dust)+')';c.beginPath();c.arc(x,y,d.s,0,TAU);c.fill()});
    // シダ
    s.ferns.forEach(f=>{
      const g=f.early?mix(0.3,1,sm(t,9.4+f.p*3.6,11.4+f.p*3.6))*(1-sm(t,5.6,6.6)*(t<9?0.8:0)):sm(t,9.4+f.p*3.6,11.6+f.p*3.6);
      if(g<=0.03)return;
      const L=23*f.sz*g;c.strokeStyle='rgba(190,235,70,'+(0.5+0.5*g)+')';c.lineWidth=1.3;c.lineCap='round';
      for(let a=-2;a<=2;a++){const ang=-Math.PI/2+a*0.42+0.05*Math.sin(t*1.5+f.ph+a),ex=f.x+Math.cos(ang)*L,ey=gy-Math.sin(-ang)*L*0.0+Math.sin(ang)*L;
        c.beginPath();c.moveTo(f.x,gy);c.quadraticCurveTo(f.x+Math.cos(ang)*L*0.4+a*2,gy+Math.sin(ang)*L*0.75,ex,ey);c.stroke();
        for(let q=1;q<=3;q++){const px=mix(f.x,ex,q/4),py=mix(gy,ey,q/4);c.beginPath();c.moveTo(px-3*g,py+1.5*g);c.lineTo(px+3*g,py-1.5*g);c.stroke()}}});
    // 衝突の光
    const fa=sm(t,4.9,5.1)*(1-sm(t,5.1,6.3));
    if(fa>0.01){c.fillStyle='rgba(255,246,225,'+(0.85*fa)+')';c.fillRect(0,0,W,H)}
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(5,8,8,'+(0.78*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('恐竜の時代の終わりの森',W/2,py0,sm(t,1,1.8)*(1-sm(t,3.6,4.2)),'200,240,220',13);
    pill('衝突のあと、森は大きく失われたとみられる',W/2,py0,sm(t,7.2,8)*(1-sm(t,9,9.6)),'255,214,160',12);
    pill('最初に広がったのはシダ',W/2,py0,sm(t,10.4,11.2)*(1-sm(t,13.4,14)),'210,245,110',13);
    // 地層のパネル
    const pn=sm(t,14.2,14.9)*(1-sm(t,24.2,24.8)*0);
    if(pn>0){
      const pw=W-36,ph=172,px=18,pyy=top+hh*0.2,yb=pyy+ph-26;
      c.fillStyle='rgba(4,7,7,'+(0.9*pn)+')';c.beginPath();c.roundRect(px,pyy,pw,ph,12);c.fill();
      txt(c,'地層の花粉・胞子(下が古い)',W/2,pyy+15,12,'rgba(235,245,240,'+pn+')','center',900);
            const geo=[{y:yb-22,a:sm(t,14.8,15.8),lab:'まえ'},{y:yb-58,a:sm(t,16.8,18.2),lab:'直後'},{y:yb-84,a:sm(t,21,22.6),lab:'のち'}];
      const rowOf=[0,2,3],ys=[yb-28,yb-72,yb-116];
      rowOf.forEach((ri,k)=>{const a=geo[k].a;if(a<=0.02)return;
        txt(c,geo[k].lab,px+10,ys[k]+14,11,'rgba(215,230,225,'+(a*pn)+')','left',900);
        s.rows[ri].forEach(d=>{if(d.u>a*1.05)return;const x=px+54+d.u*(pw-72),y=ys[k]+3+d.v*22;
          const col=d.g?'60,185,150':'200,240,80';
          c.fillStyle='rgba('+col+','+(0.95*pn)+')';c.beginPath();c.arc(x,y,2.6,0,TAU);c.fill()})});
      const la=sm(t,16,16.8)*pn;
      if(la>0.02){c.fillStyle='rgba(255,130,170,'+la+')';c.fillRect(px+54,yb-37.5,pw-72-112,3);
        const ia=sm(t,18.6,19.4)*pn;
        if(ia>0.02){txt(c,'イリジウムの多い層',W-px-12,yb-36,10,'rgba(255,160,190,'+ia+')','right',900)}}
      txt(c,'● 木の花粉',px+54,yb+16,11,'rgba(80,205,170,'+pn+')','left',900);
      txt(c,'● シダの胞子',px+140,yb+16,11,'rgba(210,245,90,'+pn+')','left',900);
    }
    pill('ニュージーランドの地層の記録',W/2,py0,sm(t,22.4,23.2),'235,245,240',12);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'whalefall',pin:{t:15.4,text:'骨が食卓に！'},hook:['沈んだクジラは、','海底の町になる？'],tag:'深海と鯨骨',dur:25,
  title:'沈んだクジラの上に、生きものの町ができる？',
  beats:[
    {t:0,text:'光の届かない<b>深海の底</b>'},
    {t:3.2,text:'死んだ<b>クジラ</b>がゆっくり沈む'},
    {t:7,text:'まず<b>大型の生きもの</b>が肉を食べる'},
    {t:11,text:'つぎに<b>小さな生きもの</b>が骨へ'},
    {t:15,text:'最後は<b>細菌と貝</b>の町ができる'},
    {t:20,text:'この段階は<b>数十年</b>つづく'}
  ],
  more:'Smith と Baco(2003)の総説は、深海の海底に沈んだクジラの死骸(鯨骨)に起きる変化を、大きく3つの段階にまとめています。まず大きな掃除屋(サメやヌタウナギなど)が肉を食べる段階、つぎに骨や周りの堆積物に小さな生きものが集まる段階、そして最後に、骨を分解する細菌がつくる硫化物をたよりにする生きものの、数十年つづく段階です。最後の段階には種の多い群集ができ、熱水噴出孔や冷湧水にいる生きものと同じ種もいるといいます。',
  caveat:'画面のクジラ・サメ・虫・貝の数や大きさ、時間の長さは模式図で、実際の量や縮尺ではありません。私が開けたのは書誌と抄録の要約までで、章の本文(有料)は未入手のため、各段階の長さや種の数は画面に出していません。「鯨骨にしかいない種(特産種)がいるか」は、著者らも「いるかもしれない」という書き方で、決着していません。また、研究の多くは北東太平洋(カリフォルニア沖)の少数の鯨骨にもとづいており、すべての海の鯨骨で同じ順に進むとは限りません。',
  source:{short:'Smith & Baco 2003, Oceanogr Mar Biol Annu Rev',cite:'Smith, C.R. & Baco, A.R. (2003). Ecology of whale falls at the deep-sea floor. In: Gibson, R.N. & Atkinson, R.J.A. (eds), Oceanography and Marine Biology: An Annual Review, 41, 311–354. London: Taylor & Francis.',query:'Ecology of whale falls at the deep-sea floor Smith Baco 2003'},
  init(W,H){const r=rng(7001);
    const top=Math.max(H*0.175,132),hh=H*0.5,gy=top+hh*0.8;
    const snow=Array.from({length:40},()=>({x:r()*W,y:top+r()*hh,s:.6+r()*1.2,v:6+r()*10,p:r()*6}));
    const worms=Array.from({length:46},()=>({u:r(),side:r()<.5?-1:1,d:3+r()*14,p:r(),a:r()*6}));
    const clams=Array.from({length:30},()=>({u:r(),d:5+r()*26,side:r()<.5?-1:1,p:r(),sz:2.2+r()*2.2}));
    const wisps=Array.from({length:18},()=>({u:r(),p:r()*8,s:.5+r()*.8}));
    const sharks=[0,1,2].map(i=>({ph:i*2.1,rx:70+i*18,ry:22+i*8,sp:.8+i*.15}));
    return{top,hh,gy,snow,worms,clams,wisps,sharks}},
  draw(c,t,W,H,s){
    const {top,hh,gy}=s;
    vgrad(c,0,0,W,H,[[0,'#02070d'],[0.35,'#04101b'],[0.62,'#050c12'],[1,'#030507']]);
    // 海底
    const gg=c.createLinearGradient(0,gy,0,H);gg.addColorStop(0,'#1d2a2e');gg.addColorStop(0.3,'#0c1416');gg.addColorStop(1,'#030506');
    c.fillStyle=gg;c.fillRect(0,gy,W,H-gy);
    // マリンスノー
    s.snow.forEach(p=>{const y=top+((p.y-top+t*p.v)%hh);c.fillStyle='rgba(200,225,240,'+(0.18+0.14*Math.sin(t+p.p))+')';c.beginPath();c.arc(p.x+3*Math.sin(t*.6+p.p),y,p.s,0,TAU);c.fill()});
    // クジラ(沈む→着底)
    const sink=sm(t,2.8,6.2),cx=W/2,L=210,x0=cx-L/2;
    const wy=mix(top-50,gy-16,sink)+(1-sink)*4*Math.sin(t*1.2),flesh=1-sm(t,7.5,11.5);
    const bodyY=u=>{const e=Math.sin(Math.PI*clamp(u*0.92+0.04));return 5+22*Math.pow(e,0.8)};
    const sway=(1-sink)*0.06*Math.sin(t*1.4);
    c.save();c.globalAlpha=sm(t,2.6,3.6);c.translate(cx,wy);c.rotate(-0.12*(1-sink)+sway);c.translate(-cx,-wy);
    // 肉
    if(flesh>0.02){
      c.fillStyle='rgba(54,70,86,'+flesh+')';c.beginPath();
      c.moveTo(x0,wy);
      for(let i=0;i<=24;i++){const u=i/24;c.lineTo(x0+u*L,wy-bodyY(u))}
      c.lineTo(x0+L+26,wy-14);c.lineTo(x0+L+30,wy-4);c.lineTo(x0+L+22,wy-8);c.lineTo(x0+L+26,wy+8);c.lineTo(x0+L,wy);
      for(let i=24;i>=0;i--){const u=i/24;c.lineTo(x0+u*L,wy+bodyY(u)*0.6)}
      c.closePath();c.fill();
      c.fillStyle='rgba(120,150,170,'+(0.18*flesh)+')';c.beginPath();c.ellipse(cx-20,wy-8,70,6,0,0,TAU);c.fill()}
    // 骨(背骨とあばら)
    const bone=0.55+0.45*(1-flesh);
    c.strokeStyle='rgba(225,230,215,'+bone+')';c.lineWidth=2.2;c.lineCap='round';
    c.beginPath();c.moveTo(x0+10,wy);c.lineTo(x0+L+14,wy);c.stroke();
    c.lineWidth=1.5;
    for(let i=0;i<9;i++){const u=0.12+i*0.095,bx=x0+u*L,h=bodyY(u)*0.75;
      c.beginPath();c.moveTo(bx,wy);c.quadraticCurveTo(bx-3,wy-h*0.9,bx+4,wy-h);c.stroke();
      c.beginPath();c.moveTo(bx,wy);c.quadraticCurveTo(bx-3,wy+h*0.5,bx+4,wy+h*0.55);c.stroke()}
    c.beginPath();c.ellipse(x0+6,wy,10,6,0,0,TAU);c.stroke();
    c.restore();
    const on=(u,side,d)=>{const bx=x0+u*L,h=bodyY(u)*0.75;return[bx+4*side*0.3,wy+side*(h*0.4+d*0.5)]};
    // 段階1: 大きな掃除屋
    const sa=sm(t,6.2,7.2)*(1-sm(t,10.4,11.6));
    if(sa>0.02)s.sharks.forEach((k,i)=>{
      const a=t*k.sp+k.ph,x=cx+Math.cos(a)*k.rx,y=wy-6+Math.sin(a)*k.ry,dx=-Math.sin(a)*k.rx*k.sp,dy=Math.cos(a)*k.ry*k.sp,ang=Math.atan2(dy,dx);
      c.save();c.translate(x,y);c.rotate(ang);c.globalAlpha=sa;
      c.fillStyle='#8aa0ad';c.beginPath();c.ellipse(0,0,15,4.2,0,0,TAU);c.fill();
      c.beginPath();c.moveTo(-13,0);c.lineTo(-22,-6);c.lineTo(-20,0);c.lineTo(-22,6);c.closePath();c.fill();
      c.beginPath();c.moveTo(-2,-3);c.lineTo(-6,-9);c.lineTo(3,-3);c.closePath();c.fill();
      c.globalAlpha=1;c.restore()});
    if(sa>0.02){ // ヌタウナギ風の小さな影
      for(let i=0;i<6;i++){const u=.2+i*.12,p=on(u,i%2?1:-1,6);c.strokeStyle='rgba(180,150,160,'+(0.7*sa)+')';c.lineWidth=2;c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[0]+4,p[1]+3*Math.sin(t*5+i),p[0]+9,p[1]+1);c.stroke()}}
    // 段階2: 小さな生きもの
    s.worms.forEach(w=>{const g=sm(t,10.6+w.p*3,12+w.p*3)*(1-0.55*sm(t,15,18));if(g<=0.03)return;
      const p=on(w.u,w.side,w.d);c.strokeStyle='rgba(255,170,150,'+(0.85*g)+')';c.lineWidth=1.4;
      c.beginPath();c.moveTo(p[0],p[1]);c.quadraticCurveTo(p[0]+3,p[1]+w.side*3*Math.sin(t*3+w.a),p[0]+6,p[1]+w.side*5);c.stroke()});
    // 段階3: 硫化物と貝
    const sul=sm(t,14,16.5);
    if(sul>0.02){c.globalCompositeOperation='lighter';
      s.wisps.forEach(w=>{const u=(t*0.18*w.s+w.p)%1,p=on(w.u,-1,0),y=p[1]-u*38,x=p[0]+6*Math.sin(t+w.p*3);
        glow(c,x,y,10+8*u,'255,230,120',0.22*sul*(1-u))});
      s.clams.forEach(m=>{const g=sm(t,14.6+m.p*3,16.6+m.p*3);if(g<=0.03)return;
        const p=on(m.u,m.side,m.d);glow(c,p[0],p[1],7+m.sz,'110,255,200',0.35*g);});
      c.globalCompositeOperation='source-over';
      s.clams.forEach(m=>{const g=sm(t,14.6+m.p*3,16.6+m.p*3);if(g<=0.03)return;
        const p=on(m.u,m.side,m.d);c.fillStyle='rgba(120,235,200,'+(0.9*g)+')';c.beginPath();c.ellipse(p[0],p[1],m.sz*1.3*g,m.sz*g,0,0,TAU);c.fill()})}
    // 字幕ピル
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(5,8,8,'+(0.78*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('光の届かない深海の底',W/2,py0,sm(t,.8,1.6)*(1-sm(t,2.8,3.4)),'170,215,240',13);
    pill('死んだクジラが沈んでいく',W/2,py0,sm(t,3.4,4.2)*(1-sm(t,6,6.6)),'200,225,245',13);
    pill('① 大きな生きもの(サメなど)が肉を食べる',W/2,py0,sm(t,7,7.8)*(1-sm(t,10.2,10.8)),'255,214,170',11.5);
    pill('② 小さな生きものが骨にむらがる',W/2,py0,sm(t,11,11.8)*(1-sm(t,14,14.6)),'255,190,175',12);
    pill('③ 骨のまわりに細菌と貝の町',W/2,py0,sm(t,15,15.8)*(1-sm(t,19.4,20)),'150,255,215',12.5);
    pill('③ は数十年つづくとされる',W/2,py0,sm(t,20.2,21),'255,235,150',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'earthworm',pin:{t:12.6,text:'落ち葉が消えた！'},hook:['ミミズが入ると、','森の床が変わる？'],tag:'外来ミミズと森',dur:25,
  title:'ミミズのいなかった森に、ミミズが入ると？',
  beats:[
    {t:0,text:'北米の北の<b>森の地面</b>'},
    {t:3.2,text:'もともと<b>ミミズはいない</b>地域がある'},
    {t:7,text:'外から来た<b>ミミズ</b>が入りこむ'},
    {t:11.5,text:'<b>落ち葉の層</b>がうすくなる'},
    {t:17,text:'林床の<b>草花</b>が減る森もある'},
    {t:21.5,text:'ミミズのせい<b>だけ</b>？'}
  ],
  more:'Bohlen らの総説(2004)は、ヨーロッパやアジア原産の外来ミミズが、もともとミミズのいない北米の北の森に入りこんでいることを取りあげています。この森では、落ち葉が長い時間をかけて積もり、分厚い層になっていました。ミミズが入ると、この層や土のつくりが変わり、炭素や窒素の流れ、土の中の生きものの顔ぶれ、林床の植物にも影響が出ると整理しています。別の総説(Frelich ら 2006)も、落ち葉の層がうすくなることと、いくつかの林床植物が侵入中に減ることを報告しています。',
  caveat:'画面のミミズの数・落ち葉の厚さ・草花の数は模式図で、実際の量や速さではありません。影響はミミズの種類や場所で大きく違い、窒素の循環への影響は一定しないとされます。植物が減る原因を、ミミズだけに決められるとは限りません(シカの食べ方など、ほかの要因との組み合わせも指摘されています)。私が開けたのは Bohlen らの抄録の要約と、Frelich らの抄録の要約までで、どちらも本文は未入手です。巻号は記録によって表記が違うため、画面には出していません。',
  source:{short:'Bohlen et al. 2004, Front Ecol Environ',cite:'Bohlen, P.J., Scheu, S., Hale, C.M., McLean, M.A., Migge, S., Groffman, P.M. & Parkinson, D. (2004). Non-native invasive earthworms as agents of change in northern temperate forests. Frontiers in Ecology and the Environment, 427–435. 補足: Frelich, L.E. et al. (2006). Biological Invasions 8(6):1235–1245. doi:10.1007/s10530-006-9019-3',query:'Non-native invasive earthworms as agents of change in northern temperate forests'},
  init(W,H){const r=rng(7101);
    const top=Math.max(H*0.175,132),hh=H*0.5,gy=top+hh*0.52;
    const leaves=Array.from({length:150},()=>({x:r()*W,d:r(),w:5+r()*6,a:(r()-.5)*1.2,c:r()}));
    const flowers=Array.from({length:15},(_,i)=>({x:14+(i+.2+r()*.6)*(W-28)/15,h:9+r()*9,p:r(),hue:r()<.5?0:1}));
    const worms=Array.from({length:16},()=>({y:r(),off:(r()-.5)*60,ph:r()*6,len:11+r()*8}));
    const dots=Array.from({length:70},()=>({x:r()*W,y:r(),s:.6+r()*1.2}));
    return{top,hh,gy,leaves,flowers,worms,dots}},
  draw(c,t,W,H,s){
    const {top,hh,gy}=s;
    vgrad(c,0,0,W,H,[[0,'#07120d'],[0.4,'#0b1a12'],[0.7,'#0d1510'],[1,'#050806']]);
    // 木の幹(森の背景)
    [[24,9],[96,6],[262,7],[334,10]].forEach(k=>{c.fillStyle='rgba(30,44,32,.85)';c.fillRect(k[0]-k[1]/2,top-30,k[1],gy-top+30)});
    glow(c,W/2,top+20,150,'120,200,140',0.07);
    // 土
    const sg=c.createLinearGradient(0,gy,0,gy+hh*0.48);sg.addColorStop(0,'#2a2018');sg.addColorStop(1,'#120d0a');
    c.fillStyle=sg;c.fillRect(0,gy,W,H-gy);
    s.dots.forEach(d=>{const y=gy+4+d.y*(hh*0.46);c.fillStyle='rgba(120,95,70,.25)';c.fillRect(d.x,y,d.s,d.s)});
    // ミミズの前線(左→右)
    const f0=sm(t,7.6,17.6),front=mix(-30,W+40,f0);
    const thick=x=>mix(5,24,clamp((x-front)/46));
    // 落ち葉の層
    c.beginPath();c.moveTo(0,gy+3);
    for(let x=0;x<=W;x+=6)c.lineTo(x,gy-thick(x)+1.5*Math.sin(x*.21));
    c.lineTo(W,gy+3);c.closePath();
    const lg=c.createLinearGradient(0,gy-26,0,gy+3);lg.addColorStop(0,'#8a5a22');lg.addColorStop(1,'#4a2f14');c.fillStyle=lg;c.fill();
    s.leaves.forEach(l=>{const th=thick(l.x);const y=gy-th*(0.1+0.9*l.d);if(y>gy)return;
      c.save();c.translate(l.x,y);c.rotate(l.a);c.fillStyle=l.c<.5?'rgba(205,140,50,.55)':'rgba(150,90,35,.55)';c.beginPath();c.ellipse(0,0,l.w*0.5,1.8,0,0,TAU);c.fill();c.restore()});
    // 草花(前線が過ぎると、時間差で減る)
    s.flowers.forEach(fl=>{
      const th=thick(fl.x);
      const gone=clamp((front-fl.x-10)/60)*sm(t,13,20);
      const k=1-gone*(0.45+0.55*fl.p);
      if(k<=0.03)return;
      const base=gy-th,h=fl.h*k;
      c.strokeStyle='rgba(110,200,120,'+(0.9*k)+')';c.lineWidth=1.3;c.beginPath();c.moveTo(fl.x,base);c.lineTo(fl.x+1.5*Math.sin(t*1.3+fl.p*6),base-h);c.stroke();
      c.fillStyle='rgba(110,200,120,'+(0.8*k)+')';c.beginPath();c.ellipse(fl.x-3,base-h*0.45,3.2*k,1.4*k,-0.5,0,TAU);c.fill();c.beginPath();c.ellipse(fl.x+3,base-h*0.45,3.2*k,1.4*k,0.5,0,TAU);c.fill();
      c.globalCompositeOperation='lighter';glow(c,fl.x,base-h-1,6+3*k,fl.hue?'255,150,200':'255,240,170',0.55*k);c.globalCompositeOperation='source-over';
      c.fillStyle=fl.hue?'rgba(255,175,215,'+k+')':'rgba(255,245,200,'+k+')';c.beginPath();c.arc(fl.x,base-h-1,2.1*k,0,TAU);c.fill();
    });
    // ミミズ(土の中、前線のまわり)
    const wa=sm(t,7.2,8.4);
    if(wa>0.02)s.worms.forEach(w=>{
      const x=front+w.off*0.6-8,y=gy+6+w.y*(hh*0.4);
      if(x<-20||x>W+20)return;
      const L=w.len*1.5;c.strokeStyle='rgba(235,150,140,'+(0.9*wa)+')';c.lineWidth=3.2;c.lineCap='round';c.beginPath();
      for(let i=0;i<=10;i++){const u=i/10;const px=x-u*L,py=y+3*Math.sin(t*5+w.ph+u*5);if(i===0)c.moveTo(px,py);else c.lineTo(px,py)}
      c.stroke()});
    // 字幕ピル
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(5,8,6,'+(0.78*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('北米の北の森の地面',W/2,py0,sm(t,.8,1.6)*(1-sm(t,2.8,3.4)),'170,230,185',13);
    pill('もともとミミズがいない地域がある',W/2,py0,sm(t,3.4,4.2)*(1-sm(t,6.4,7)),'200,235,205',12);
    pill('外から来たミミズが入りこむ',W/2,py0,sm(t,7.2,8)*(1-sm(t,11,11.5)),'255,190,180',12.5);
    pill('落ち葉の層がうすくなる',W/2,py0,sm(t,11.5,12.2)*(1-sm(t,16.6,17.2)),'255,205,140',12.5);
    pill('林床の草花が減る森もある',W/2,py0,sm(t,17.4,18.2)*(1-sm(t,21,21.6)),'255,175,215',12.5);
    pill('ミミズのせいだけ？',W/2,py0,sm(t,21.8,22.6),'255,235,150',13);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'starling',pin:{t:11.6,text:'たった6〜7羽！'},hook:['ムクドリの大群は、','何羽を見て飛ぶ？'],tag:'群れと鳥の目',dur:26,
  title:'何百羽もの群れで、1羽は何羽に合わせている？',
  beats:[
    {t:0,text:'夕暮れの<b>ムクドリの大群</b>'},
    {t:3.6,text:'ぶつからず、<b>ばらけない</b>'},
    {t:7.4,text:'群れの中の<b>1羽</b>に注目'},
    {t:11.2,text:'相手は平均<b>6〜7羽</b>と推定'},
    {t:14.6,text:'広がっても<b>距離より数</b>'},
    {t:19,text:'敵にも<b>ばらけにくい</b>(計算)'},
    {t:23,text:'別の鳥では<b>ちがう結果</b>も'}
  ],
  more:'Ballerini らはローマで、ムクドリの群れを複数のカメラで撮り、1羽ずつの位置を立体的に復元しました。となりの鳥の並び方の偏りを手がかりに調べると、1羽が影響し合う相手は「決まった距離の中の全員」ではなく「近いほうから平均6〜7羽」と考えるのが合っていました。コンピューターの模擬実験では、この決め方のほうが、敵のような乱れを受けても群れがまとまりやすくなりました。',
  caveat:'画面の鳥の数・動き・タカは模式図です。6〜7羽は平均の推定値で、鳥が実際にどこを見ているかを直接測ったものではありません。まとまりやすさは2次元の計算の結果で、野外でタカに襲わせた実験ではありません。調べたのはムクドリ1種・1か所のねぐらです。チムニーアマツバメでは「決まった距離の中の鳥に合わせる」ほうが合うという報告があります(Evangelista et al. 2017)。',
  source:{short:'Ballerini et al. 2008, PNAS',cite:'Ballerini, M., Cabibbo, N., Candelier, R., Cavagna, A., Cisbani, E., Giardina, I., Lecomte, V., Orlandi, A., Parisi, G., Procaccini, A., Viale, M. & Zdravkovic, V. (2008). Interaction ruling animal collective behavior depends on topological rather than metric distance: Evidence from a field study. PNAS 105(4):1232–1237. doi:10.1073/pnas.0711437105. 反対の結果(別の鳥): Evangelista, D.J. et al. (2017). Proc. R. Soc. B. doi:10.1098/rspb.2016.2602',query:'Interaction ruling animal collective behavior depends on topological rather than metric distance'},
  init(W,H){const r=rng(5420);
    const birds=Array.from({length:520},()=>{const a=r()*TAU,d=Math.pow(r(),0.55);return{u:Math.cos(a)*d,v:Math.sin(a)*d,p:r()*TAU,q:r()*TAU,f:.7+r()*.6}});
    let focal=0,best=9;birds.forEach((b,i)=>{const d=Math.hypot(b.u-.05,b.v);if(d<best){best=d;focal=i}});
    const sky=Array.from({length:14},(_,i)=>({x:i*W/13-14,w:22+r()*22,h:14+r()*30}));
    return{birds,focal,sky,cy:Math.max(H*0.36,250)}},
  draw(c,t,W,H,s){
    const cy=s.cy,gy=Math.max(H*0.56,cy+130);
    vgrad(c,0,0,W,gy,[[0,'#10122c'],[0.45,'#3a2b58'],[0.78,'#9a5567'],[1,'#e89a62']]);
    c.fillStyle='#0b0910';c.fillRect(0,gy,W,H-gy);
    glow(c,W*0.72,gy-6,110,'255,200,130',0.45);
    // 街の影(丸屋根と家並み)
    c.fillStyle='#0b0910';s.sky.forEach(k=>c.fillRect(k.x,gy-k.h,k.w+2,k.h+1));
    c.beginPath();c.arc(W*0.22,gy-34,22,Math.PI,0);c.fill();c.fillRect(W*0.22-22,gy-35,44,36);c.fillRect(W*0.22-2,gy-66,4,12);
    // 群れの位置(時刻だけで決まる)
    const ex=1+0.8*sm(t,14.4,16.6)-0.8*sm(t,18.4,19.6);
    const hawkU=clamp((t-19.6)/3.2),hx=mix(W+40,-50,hawkU),hy=cy-30+64*Math.sin(hawkU*Math.PI);
    const hawkOn=sm(t,19.6,20.2)*(1-sm(t,22.6,23.2));
    const fx=W/2+14*Math.sin(t*.55),fy=cy+10*Math.sin(t*.8);
    const posAt=(b,tt,k)=>{
      const rx=146*(1+0.14*Math.sin(tt*.6)),ry=78*(1+0.2*Math.sin(tt*.9+1));
      let x=b.u*rx*k,y=b.v*ry*k+14*k*Math.sin(b.u*2.6+tt*1.5)-b.u*14*Math.sin(tt*.45);
      x+=1.6*Math.sin(tt*2.1*b.f+b.p);y+=1.6*Math.cos(tt*1.8*b.f+b.q);
      return[fx+x,fy+y]};
    const P=s.birds.map(b=>{const p=posAt(b,t,ex);
      if(hawkOn>0){const dx=p[0]-hx,dy=p[1]-hy,d=Math.hypot(dx,dy)+.01,push=38*Math.exp(-d*d/2400)*hawkOn;p[0]+=dx/d*push;p[1]+=dy/d*push}
      return p});
    const F=P[s.focal];
    const za=sm(t,7.2,10)*(1-sm(t,18.2,19.6)),z=mix(1,3.6,za);
    const camx=mix(W/2,F[0],za),camy=mix(cy,F[1],za);
    const lift=72*za*(1-sm(t,13.8,14.8)); // スタンプに線が隠れないよう上へ
    const Q=p=>[W/2+(p[0]-camx)*z,cy-lift+(p[1]-camy)*z];
    const near=P.map((p,i)=>[Math.hypot(p[0]-F[0],p[1]-F[1]),i]).filter(e=>e[1]!==s.focal).sort((a,b)=>a[0]-b[0]).slice(0,7);
    const isNear={};near.forEach(e=>isNear[e[1]]=1);
    const hi=sm(t,7.8,8.8)*(1-sm(t,18,18.8)),ln=sm(t,10.4,11.6)*(1-sm(t,18,18.8));
    const bird=(x,y,sz,ang,flap,col,lw)=>{const w=sz*(0.35+0.65*Math.abs(Math.sin(flap)));
      c.save();c.translate(x,y);c.rotate(ang);c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';
      c.beginPath();c.moveTo(-sz*.5,-w);c.lineTo(sz*.45,0);c.lineTo(-sz*.5,w);c.stroke();c.restore()};
    const size=3.2*Math.sqrt(z),ang=Math.PI+0.16*Math.sin(t*.45);
    // 影響し合う相手への線
    if(ln>0){const f=Q(F);near.forEach((e,k)=>{const g=sm(t,10.4+k*.16,11+k*.16);if(g<=0)return;const q=Q(P[e[1]]);
      c.strokeStyle='rgba(150,245,255,'+(0.95*ln)+')';c.lineWidth=1.6;c.beginPath();c.moveTo(f[0],f[1]);c.lineTo(mix(f[0],q[0],g),mix(f[1],q[1],g));c.stroke()})}
    s.birds.forEach((b,i)=>{const q=Q(P[i]);if(q[0]<-12||q[0]>W+12||q[1]<-12||q[1]>gy+10)return;
      if(i===s.focal||(isNear[i]&&ln>.3))return;
      bird(q[0],q[1],size,ang+0.12*Math.sin(b.p+t),t*11*b.f+b.p,'rgba(12,8,20,'+(0.92-0.3*hi)+')',1.25*Math.sqrt(z))});
    if(ln>.3)near.forEach(e=>{const q=Q(P[e[1]]),b=s.birds[e[1]];glow(c,q[0],q[1],14,'120,240,255',0.7*ln);bird(q[0],q[1],size*1.15,ang,t*11*b.f+b.p,'#c9fbff',2.4)});
    {const q=Q(F);if(hi>0)glow(c,q[0],q[1],22,'255,230,120',0.85*hi);
      bird(q[0],q[1],size*(1+.3*hi),ang,t*11,hi>.3?'#ffe680':'#0c0814',(1.25+1.2*hi)*Math.sqrt(z)*(hi>.3?.7:1))}
    // 「同じ距離」の円(広がる前の7羽目までの距離)
    const ra=sm(t,14.2,14.8)*(1-sm(t,18,18.6));
    if(ra>0){const base=s.birds.map(b=>posAt(b,t,1)),o=base[s.focal];
      const R=base.map(p=>Math.hypot(p[0]-o[0],p[1]-o[1])).sort((a,b)=>a-b)[7];
      const f=Q(F);c.setLineDash([5,5]);c.strokeStyle='rgba(255,225,140,'+(0.95*ra)+')';c.lineWidth=1.8;c.beginPath();c.arc(f[0],f[1],R*z,0,TAU);c.stroke();c.setLineDash([])}
    // タカ
    if(hawkOn>0){c.save();c.translate(hx,hy);c.globalAlpha=hawkOn;const w=9*Math.sin(t*9);
      c.fillStyle='#1a0806';c.shadowColor='#ff7a50';c.shadowBlur=14;
      c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(-3,-5,2,-21-w);c.quadraticCurveTo(7,-6,12,-3);c.lineTo(20,-5);c.lineTo(17,0);c.lineTo(20,5);c.lineTo(12,3);c.quadraticCurveTo(7,6,2,21+w);c.quadraticCurveTo(-3,5,-17,0);c.fill();c.restore()}
    // 字幕ピル
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(8,6,16,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('ローマの夕空のムクドリ',W/2,py0,sm(t,.8,1.6)*(1-sm(t,3.2,3.8)),'255,215,180',13);
    pill('何百羽もがまとまって動く',W/2,py0,sm(t,4,4.8)*(1-sm(t,7,7.5)),'240,225,250',12.5);
    pill('この1羽は、どれに合わせる？',W/2,py0,sm(t,8,8.8)*(1-sm(t,10.6,11.1)),'255,230,130',12.5);
    pill('近いほうから6〜7羽(並びから推定)',W/2,py0,sm(t,11.6,12.3)*(1-sm(t,14,14.5)),'170,245,255',12.5);
    pill('群れが広がっても、相手は6〜7羽',W/2,py0,sm(t,14.8,15.5)*(1-sm(t,18,18.6)),'170,245,255',12.5);
    pill('点線＝広がる前の距離',W/2,py0+28,sm(t,16,16.8)*(1-sm(t,18,18.6)),'255,225,140',11.5);
    pill('計算では、敵が来てもまとまりやすい',W/2,py0,sm(t,19.4,20.2)*(1-sm(t,22.6,23.2)),'255,190,170',12);
    pill('どの鳥も同じとは限らない',W/2,py0,sm(t,23.2,24),'255,235,150',13);
    txt(c,'模式図',W-12,gy+14,10,'rgba(225,238,250,.8)','right');
  }
});

S.push({
  id:'asgard',pin:{t:13,text:'長い突起！'},hook:['12年かけて育てた','古細菌に、触手？'],tag:'深海の泥と古細菌',dur:25,
  title:'深海の泥から育てた古細菌は、どんな姿？',
  beats:[
    {t:0,text:'深海の<b>泥</b>(水深2,533 m)'},
    {t:3.6,text:'研究は約<b>12年</b>がかり'},
    {t:7.6,text:'<b>ゆっくり</b>育つ。倍になるのに14〜25日'},
    {t:11.6,text:'小さな細胞に<b>長い突起</b>'},
    {t:16.2,text:'相手と<b>水素・ギ酸</b>を交換'},
    {t:20.4,text:'<b>真核生物の起源</b>の仮説も提案'},
    {t:23.4,text:'ただし<b>仮説</b>の段階'}
  ],
  more:'Imachi らは、日本の南海トラフ(熊野沖)の水深2,533 mの深海の泥から、アスガルド古細菌の仲間(ロキ古細菌に近い)を取り出して培養しました。生物反応器で2,000日以上かけて集積するなど、約12年の研究でした。この古細菌(Prometheoarchaeum syntrophicum、MK-D1株)は、酸素のない場所で、倍になるのに約14〜25日という、とてもゆっくりした育ち方をします。細胞は直径300〜750 nm(平均550 nm)ほどの小さな球で、長くて枝分かれすることもある突起を持ちます。アミノ酸を分解し、水素やギ酸をやりとりして、メタンをつくる古細菌などと一緒に育ちました。著者らはこれらをもとに、真核生物のでき方についての仮説(からめて・包みこみ・取りこむ、E3モデル)を提案しています。',
  caveat:'画面の細胞の形・数・動き・E3モデルの流れは模式図です。E3モデルは著者ら自身が「仮説」とするもので、証明された真核生物の起源ではありません。真核生物の共通の祖先が現れたのは、この古細菌の時代から約20億年あとと考えられ、包みこみの仕組みにはさらに証拠が必要と著者らは述べています。調べたのは1つの株(MK-D1)で、アスガルド古細菌すべてが同じとは限りません。私が開けたのは PMC の本文と Nature のページの抄録・要約までで、図や補足資料は直接見ていません。',
  source:{short:'Imachi et al. 2020, Nature',cite:'Imachi, H., Nobu, M.K., Nakahara, N. et al. (2020). Isolation of an archaeon at the prokaryote–eukaryote interface. Nature 577(7791):519–525. doi:10.1038/s41586-019-1916-6',query:'Isolation of an archaeon at the prokaryote–eukaryote interface'},
  init(W,H){const r=rng(8811);
    const top=Math.max(H*0.175,132),hh=H*0.5,cy=top+hh*0.5;
    const snow=Array.from({length:60},()=>({x:r()*W,y:r(),s:.6+r()*1.4,v:.2+r()*.5}));
    const grains=Array.from({length:140},()=>({x:r()*W,y:r(),s:.6+r()*1.6,c:r()}));
    const prot=Array.from({length:7},(_,i)=>({a:-2.6+i*0.85+(r()-.5)*.3,L:26+r()*34,b:(r()-.5)*1.4,ph:r()*6,br:r()<.6}));
    const dots=Array.from({length:18},()=>({p:r(),k:r()<.5?0:1}));
    return{top,hh,cy,snow,grains,prot,dots}},
  draw(c,t,W,H,s){
    const {top,hh,cy}=s;
    vgrad(c,0,0,W,H,[[0,'#020812'],[0.45,'#061428'],[0.8,'#0a1a26'],[1,'#03070c']]);
    s.snow.forEach(p=>{const y=top-40+((p.y*(hh+120)+t*p.v*14)%(hh+120));c.fillStyle='rgba(170,200,230,.25)';c.fillRect(p.x,y,p.s,p.s)});
    const aS=1-sm(t,6.6,7.4);          // 泥・瓶の場面
    const aC=sm(t,7.2,8.2);            // 細胞の場面
    // ---- 場面A1: 海底の泥 ----
    const a1=sm(t,.2,.9)*(1-sm(t,3.2,3.8));
    if(a1>0){
      const sy=top+hh*0.46;
      c.globalAlpha=a1;
      const g=c.createLinearGradient(0,sy,0,top+hh);g.addColorStop(0,'#3a3328');g.addColorStop(1,'#14100c');c.fillStyle=g;c.fillRect(0,sy,W,hh*0.54+20);
      s.grains.forEach(p=>{c.fillStyle=p.c<.5?'rgba(150,130,100,.35)':'rgba(90,75,60,.4)';c.fillRect(p.x,sy+4+p.y*(hh*0.5),p.s,p.s)});
      // 水深の目盛り
      c.strokeStyle='rgba(160,210,255,.6)';c.lineWidth=1.2;c.setLineDash([3,3]);c.beginPath();c.moveTo(34,top-6);c.lineTo(34,sy);c.stroke();c.setLineDash([]);
      c.beginPath();c.moveTo(29,sy-5);c.lineTo(34,sy);c.lineTo(39,sy-5);c.stroke();
      txt(c,'水深 2,533 m',46,top+hh*0.2,12,'rgba(190,225,255,.95)','left',900);
      txt(c,'南海トラフ(熊野沖)',46,top+hh*0.2+18,10.5,'rgba(190,225,255,.8)','left',700);
      // 泥から採るコア(管)が刺さる
      const d=sm(t,1.4,2.8);
      c.fillStyle='rgba(200,225,245,.35)';c.fillRect(W*0.62,sy-26-(1-d)*40,16,52+0);
      c.strokeStyle='rgba(210,235,255,.8)';c.lineWidth=1.5;c.strokeRect(W*0.62,sy-26-(1-d)*40,16,52);
      glow(c,W*0.62+8,sy+14,28,'255,200,120',0.25*d);
      c.globalAlpha=1;
    }
    // ---- 場面A2: 培養びんと年数 ----
    const a2=sm(t,3.6,4.3)*(1-sm(t,6.6,7.3));
    if(a2>0){
      c.globalAlpha=a2;
      const bx=W/2,by=top+hh*0.5,bw=84,bh=118;
      c.fillStyle='rgba(120,100,70,.45)';c.beginPath();c.roundRect(bx-bw/2+4,by-bh/2+30,bw-8,bh-34,8);c.fill();
      c.strokeStyle='rgba(205,230,250,.85)';c.lineWidth=2;c.beginPath();c.roundRect(bx-bw/2,by-bh/2,bw,bh,12);c.stroke();
      c.strokeRect(bx-14,by-bh/2-12,28,12);
      for(let i=0;i<9;i++){const bt=(t*.5+i*.37)%1;c.fillStyle='rgba(220,235,250,.5)';c.beginPath();c.arc(bx-24+((i*17)%48),by+bh/2-12-bt*(bh-46),1.6,0,TAU);c.fill()}
      const yr=Math.round(12*sm(t,3.9,6.6));
      txt(c,yr+'年',bx,by-bh/2-34,26,'rgba(255,230,140,'+a2+')','center',900);
      txt(c,'集積に2,000日以上',bx,by+bh/2+20,11.5,'rgba(200,225,250,'+(0.9*a2)+')','center',700);
      c.globalAlpha=1;
    }
    // ---- 場面B〜F: 細胞 ----
    if(aC>0){
      c.globalAlpha=aC;
      const cx=W/2-(t>16?mix(0,36,sm(t,16.2,17.4)):0),R=mix(40,32,sm(t,11,12.2));
      const split=sm(t,9.4,10.6)*(1-sm(t,10.6,11.4)); // 分裂ぎわ
      // 細胞
      const cell=(x,y,r,al)=>{
        const g=c.createRadialGradient(x-r*.3,y-r*.3,1,x,y,r);g.addColorStop(0,'rgba(255,215,150,'+al+')');g.addColorStop(1,'rgba(200,110,70,'+al+')');
        c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
        c.strokeStyle='rgba(255,235,190,'+al+')';c.lineWidth=1.5;c.stroke()};
      // 時計(倍になるまで)
      const clk=sm(t,7.8,10)*(1-sm(t,10.8,11.4));
      if(clk>0){const rr=R+14;c.strokeStyle='rgba(255,255,255,'+(0.2*clk)+')';c.lineWidth=3;c.beginPath();c.arc(cx,cy,rr,0,TAU);c.stroke();
        c.strokeStyle='rgba(255,230,130,'+clk+')';c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(cx,cy,rr,-Math.PI/2,-Math.PI/2+TAU*sm(t,8,10));c.stroke()}
      if(t<9.6||t>11){
        if(t>=11&&t<11.6){cell(cx,cy,R,1)}else cell(cx,cy,R,1);
      }else{
        const d=mix(0,R*0.9,sm(t,9.6,10.6));cell(cx-d,cy,R*0.82,1);cell(cx+d,cy,R*0.82,1);
      }
      // 突起
      const pg=sm(t,11.6,14.2)*(1-0.0);
      if(pg>0)s.prot.forEach((p,i)=>{
        const L=p.L*pg*(1+0.35*sm(t,16,20)),n=12;
        c.strokeStyle='rgba(255,200,130,0.9)';c.lineWidth=2.2-0.4*(i%2);c.lineCap='round';c.beginPath();
        let x=cx+Math.cos(p.a)*R,y=cy+Math.sin(p.a)*R,ang=p.a;c.moveTo(x,y);
        const pts=[];
        for(let k=1;k<=n;k++){ang+=p.b*0.09+0.06*Math.sin(t*.8+p.ph+k*.7);x+=Math.cos(ang)*L/n;y+=Math.sin(ang)*L/n;c.lineTo(x,y);pts.push([x,y,ang,k])}
        c.stroke();
        if(p.br&&pg>.6){const q=pts[7];c.beginPath();c.moveTo(q[0],q[1]);
          let bx=q[0],by=q[1],ba=q[2]+0.7;for(let k=0;k<4;k++){ba+=0.05*Math.sin(t+k);bx+=Math.cos(ba)*L*.07;by+=Math.sin(ba)*L*.07;c.lineTo(bx,by)}c.stroke()}
      });
      // 大きさ
      const sc=sm(t,12,13)*(1-sm(t,15.6,16.4));
      if(sc>0){c.strokeStyle='rgba(255,255,255,'+(0.9*sc)+')';c.lineWidth=1.6;const y=cy+R+54;c.beginPath();c.moveTo(cx-R,y);c.lineTo(cx+R,y);c.moveTo(cx-R,y-4);c.lineTo(cx-R,y+4);c.moveTo(cx+R,y-4);c.lineTo(cx+R,y+4);c.stroke();
        txt(c,'細胞は約0.55 μm(平均)',cx,y+14,11,'rgba(255,255,255,'+(0.9*sc)+')','center',700)}
      // 相手の微生物とやりとり
      const pa=sm(t,16.2,17.2);
      if(pa>0){
        const px=W/2+86,py=cy+8,pr=18;
        const g=c.createRadialGradient(px-4,py-4,1,px,py,pr);g.addColorStop(0,'rgba(190,240,215,'+pa+')');g.addColorStop(1,'rgba(70,160,130,'+pa+')');
        const ent=sm(t,20.6,22.6);
        c.globalAlpha=aC;c.fillStyle=g;c.beginPath();c.ellipse(mix(px,cx+R*0.35,ent*0.55),py,pr*1.1,pr*.85,0,0,TAU);c.fill();
        // 水素・ギ酸の粒(アミノ酸は細胞へ、水素やギ酸は相手へ)
        const fl=sm(t,17.4,18.2)*(1-sm(t,20.2,20.8));
        if(fl>0)s.dots.forEach((d,i)=>{
          const u=(t*.35+d.p)%1;
          if(d.k===0){const x=mix(cx+R+10,px-pr-4,u),y=mix(cy-6,py,u)+6*Math.sin(u*TAU);
            glow(c,x,y,7,'150,240,255',0.8*fl);c.fillStyle='rgba(210,250,255,'+fl+')';c.beginPath();c.arc(x,y,1.8,0,TAU);c.fill()}
          else{const x=mix(cx-R-34,cx-R,u),y=cy-24+i*3.2-30+ (i%5)*8;
            if(i%3===0){c.fillStyle='rgba(255,215,130,'+(0.9*fl*(1-u*.2))+')';c.fillRect(x,y,2.4,2.4)}}
        });
      }
      c.globalAlpha=1;
    }
    // 字幕ピル
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(2,8,16,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('深海の泥から取り出す',W/2,py0,sm(t,.6,1.4)*(1-sm(t,3,3.6)),'190,225,255',13);
    pill('培養の研究は約12年',W/2,py0,sm(t,3.8,4.6)*(1-sm(t,6.8,7.4)),'255,230,140',13);
    pill('倍になるのに14〜25日',W/2,py0,sm(t,7.6,8.4)*(1-sm(t,11,11.6)),'255,230,140',12.5);
    pill('小さな細胞から長い突起',W/2,py0,sm(t,11.8,12.6)*(1-sm(t,15.6,16.2)),'255,205,150',12.5);
    pill('アミノ酸を分解、水素・ギ酸を渡す',W/2,py0,sm(t,16.6,17.4)*(1-sm(t,20,20.6)),'170,245,255',12);
    pill('仮説: 突起で相手をからめ、包みこむ？',W/2,py0,sm(t,20.8,21.6)*(1-sm(t,23.2,23.7)),'255,190,170',11.5);
    pill('真核生物の起源は、まだ仮説',W/2,py0,sm(t,23.6,24.3),'255,235,150',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,238,250,.8)','right');
  }
});

function yawnFace(c,x,y,r,m,fur,look,al){
  c.save();c.globalAlpha=al;
  c.fillStyle=fur;
  c.beginPath();c.arc(x-r*1.02,y-r*0.1,r*0.34,0,TAU);c.fill();
  c.beginPath();c.arc(x+r*1.02,y-r*0.1,r*0.34,0,TAU);c.fill();
  c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  c.fillStyle='rgba(222,184,150,.95)';
  c.beginPath();c.ellipse(x,y+r*0.34,r*0.66,r*0.56,0,0,TAU);c.fill();
  c.beginPath();c.ellipse(x,y-r*0.12,r*0.72,r*0.34,0,0,TAU);c.fill();
  const sq=clamp(m*1.6);
  c.fillStyle='#120a06';
  if(sq>0.5){c.fillRect(x-r*0.4,y-r*0.1,r*0.22,2);c.fillRect(x+r*0.18,y-r*0.1,r*0.22,2)}
  else{c.beginPath();c.arc(x-r*0.28+look*r*0.07,y-r*0.12,r*0.09,0,TAU);c.arc(x+r*0.28+look*r*0.07,y-r*0.12,r*0.09,0,TAU);c.fill()}
  c.fillRect(x-r*0.16,y+r*0.16,r*0.06,r*0.07);c.fillRect(x+r*0.1,y+r*0.16,r*0.06,r*0.07);
  if(m>0.04){c.fillStyle='#2a0d0b';c.beginPath();c.ellipse(x,y+r*0.54,r*0.3,r*(0.05+0.3*m),0,0,TAU);c.fill();
    c.fillStyle='rgba(235,140,130,.85)';c.beginPath();c.ellipse(x,y+r*(0.54+0.1*m),r*0.18,r*0.1*m,0,0,TAU);c.fill()}
  else{c.strokeStyle='#2a0d0b';c.lineWidth=Math.max(1,r*0.05);c.beginPath();c.moveTo(x-r*0.22,y+r*0.54);c.lineTo(x+r*0.22,y+r*0.54);c.stroke()}
  c.restore();
}
S.push({
  id:'yawn',pin:{t:12.6,text:'差が出た！'},hook:['あくびは、仲間ほど','うつる？'],tag:'あくびとチンパンジー',dur:26,
  title:'チンパンジーは、だれのあくびにつられる？',
  beats:[
    {t:0,text:'<b>チンパンジー23頭</b>に映像を見せた'},
    {t:3.6,text:'同じ群れの<b>仲間</b>のあくび映像'},
    {t:6.6,text:'つられて<b>あくび</b>が出る'},
    {t:9,text:'<b>他の群れ</b>の個体だと…'},
    {t:12.6,text:'仲間のほうが<b>多くあくび</b>した'},
    {t:17.8,text:'著者は<b>共感</b>との関連を主張'},
    {t:22,text:'ただし<b>議論中</b>'}
  ],
  more:'Campbell と de Waal は、アメリカの研究施設(エモリー大学のヤーキス国立霊長類研究センター)で、2つの群れで暮らすチンパンジー23頭に、約9秒の映像を見せました。映像は、同じ群れの個体と、別の群れの個体の、あくびと、静止した顔(対照)です。同じ群れの仲間のあくびを見たときは、対照の映像や、別の群れの個体のあくびを見たときより、多くあくびをしました。別の群れの個体のあくびでは、対照との差がはっきりしませんでした。著者らは、あくびのうつりやすさが共感の目安になるという考えの支持だと述べています。',
  caveat:'画面のチンパンジー・映像・棒の長さは模式図で、実際のあくびの回数ではありません。著者ら自身が、23頭は多いほうでも少なすぎるかもしれないこと、映像を見せた順番の影響を完全には除けないこと、「見知らぬ個体」と「別の群れ」を分けられていないことを述べています。同じ著者らの2014年の研究(Proc R Soc B)では、見知らぬ人間にもあくびがうつり、見知らぬチンパンジーにはあまりうつりませんでした。また Massen と Gallup の2017年の総説は、あくびと共感の結びつきを示す証拠は一貫せず、まだ言い切れないとしています。ヒトの話は、この研究では確かめていません。',
  source:{short:'Campbell & de Waal 2011, PLoS ONE',cite:'Campbell, M.W. & de Waal, F.B.M. (2011). Ingroup-outgroup bias in contagious yawning by chimpanzees supports link to empathy. PLoS ONE 6(4):e18283. doi:10.1371/journal.pone.0018283 / 反論・総説: Massen, J.J.M. & Gallup, A.C. (2017). Why contagious yawning does not (yet) equate to empathy. Neurosci Biobehav Rev 80:573–585.',query:'Ingroup-outgroup bias in contagious yawning by chimpanzees supports link to empathy'},
  init(W,H){const r=rng(5521);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const dust=Array.from({length:50},()=>({x:r()*W,y:r(),s:.6+r()*1.4,v:.3+r()*.6,p:r()*6}));
    return{top,hh,dust}},
  draw(c,t,W,H,s){
    const {top,hh}=s;
    vgrad(c,0,0,W,H,[[0,'#0b110d'],[0.5,'#121a12'],[1,'#050806']]);
    s.dust.forEach(p=>{const y=top-30+((p.y*(hh+60)+t*p.v*6)%(hh+60));c.fillStyle='rgba(190,220,170,'+(0.1+0.12*Math.sin(t*.8+p.p)**2)+')';c.fillRect(p.x,y,p.s,p.s)});
    const bump=(a,b)=>sm(t,a,a+(b-a)*.3)*(1-sm(t,b-(b-a)*.3,b));
    const cx=W/2,sw=138,sh=84,sy=top+hh*0.02,vy=top+hh*0.78,vr=32;
    const aF=sm(t,.2,.9)*(1-sm(t,13,13.8));
    if(aF>0){
      c.globalAlpha=aF;
      const mode=t<3.5?0:(t<8.7?1:2);
      const col=mode===1?'110,225,190':(mode===2?'255,170,100':'200,210,200');
      const fur=mode===1?'#5a4636':(mode===2?'#3a3a42':'#4d4a42');
      const ms=mode===1?bump(4.4,6.4):(mode===2?bump(9.8,11.8):0);
      // 画面
      c.fillStyle='rgba(8,14,12,.95)';c.beginPath();c.roundRect(cx-sw/2,sy,sw,sh,10);c.fill();
      c.strokeStyle='rgba('+col+',.9)';c.lineWidth=2.4;c.beginPath();c.roundRect(cx-sw/2,sy,sw,sh,10);c.stroke();
      c.save();c.beginPath();c.roundRect(cx-sw/2+3,sy+3,sw-6,sh-6,8);c.clip();
      yawnFace(c,cx,sy+sh*0.5,25,ms,fur,0,1);c.restore();
      txt(c,mode===1?'同じ群れの仲間':(mode===2?'別の群れの個体':'静止した顔(対照)'),cx,sy+sh+14,11.5,'rgba('+col+',.95)','center',900);
      // うつる波
      const rp=bump(5.6,7.6);
      if(mode===1&&rp>0)for(let i=0;i<3;i++){const u=((t-5.6)*0.5+i/3)%1;const y=mix(sy+sh+26,vy-vr-6,u);
        c.strokeStyle='rgba(110,225,190,'+(0.5*rp*(1-u))+')';c.lineWidth=2;c.beginPath();c.ellipse(cx,y,mix(10,34,u),mix(3,9,u),0,0,TAU);c.stroke()}
      // 見ているチンパンジー
      const mv=bump(6.5,8.4);
      if(mv>0.2)glow(c,cx,vy,70,'110,225,190',0.22*mv);
      const look=mode===2?Math.sin(t*1.6)*1.2:0;
      yawnFace(c,cx,vy,vr,mv,'#6a4d36',look,1);
      if(t>=11.4&&t<13){const a=sm(t,11.4,12)*(1-sm(t,12.6,13));txt(c,'…',cx+vr+16,vy-vr*0.8,20,'rgba(255,200,140,'+a+')','center',900)}
      txt(c,'見ている個体',cx,vy+vr+22,10.5,'rgba(220,235,220,.75)','center',700);
      c.globalAlpha=1;
    }
    // ---- 模式図の棒 ----
    const aB=sm(t,13.2,14.2);
    if(aB>0){
      c.globalAlpha=aB;
      const x0=34,maxL=W-34-34;
      const rows=[
        {y:top+hh*0.16,l:'静止した顔(対照)',v:0.24,col:'200,210,200',a:14.2},
        {y:top+hh*0.42,l:'別の群れの個体のあくび',v:0.3,col:'255,170,100',a:15.2},
        {y:top+hh*0.68,l:'同じ群れの仲間のあくび',v:0.74,col:'110,225,190',a:16.2}];
      rows.forEach(r=>{
        txt(c,r.l,x0,r.y-16,12,'rgba('+r.col+',.95)','left',900);
        c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.roundRect(x0,r.y-6,maxL,16,8);c.fill();
        const L=maxL*r.v*sm(t,r.a,r.a+1.6);
        if(L>2){c.fillStyle='rgba('+r.col+',.9)';c.beginPath();c.roundRect(x0,r.y-6,L,16,8);c.fill();glow(c,x0+L,r.y+2,16,r.col,0.35)}
      });
      txt(c,'見た個体が出したあくびの量(イメージ)',x0,top+hh*0.68+34,10.5,'rgba(220,235,220,.75)','left',700);
      c.globalAlpha=1;
    }
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(4,10,6,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('9秒の映像を見せる',W/2,py0,sm(t,.6,1.4)*(1-sm(t,3.2,3.7)),'210,225,210',13);
    pill('同じ群れの仲間のあくび',W/2,py0,sm(t,3.8,4.5)*(1-sm(t,8.4,8.9)),'110,225,190',13);
    pill('別の群れの個体のあくび',W/2,py0,sm(t,9,9.7)*(1-sm(t,12.4,12.9)),'255,185,120',13);
    pill('仲間のあくびのほうが、うつった',W/2,py0,sm(t,13,13.8)*(1-sm(t,17.4,17.9)),'255,235,150',12.5);
    pill('著者: 共感とつながる、という解釈',W/2,py0,sm(t,18,18.7)*(1-sm(t,21.6,22.1)),'190,235,255',12);
    pill('共感と言い切れるかは、議論中',W/2,py0,sm(t,22.2,22.9),'255,200,160',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,238,225,.8)','right');
  }
});

S.push({
  id:'citrate',pin:{t:12,text:'クエン酸を食べた！'},hook:['3万世代めの大腸菌、','新しいえさを食べた？'],tag:'大腸菌の長期進化実験',dur:26,
  title:'12の大腸菌集団のうち、1つだけが変わった',
  beats:[
    {t:0,text:'同じ大腸菌から<b>12集団</b>をスタート(1988年)'},
    {t:3.6,text:'毎日えさを替えて<b>3万世代</b>'},
    {t:8,text:'えさには<b>クエン酸</b>もあるのに、食べられない'},
    {t:12,text:'1集団だけが<b>クエン酸を食べた</b>'},
    {t:15.2,text:'過去のクローンから<b>やり直し</b>てみると…'},
    {t:19,text:'後のクローンほど<b>出やすい</b>'},
    {t:23,text:'<b>履歴</b>が、変化のしやすさを左右した'}
  ],
  more:'Blount・Borland・Lenski は、1988年に同じ1つの大腸菌から始めた12の集団を、毎日えさを替えながら育て続けました。えさにはブドウ糖が少しと、クエン酸が多く入っていますが、大腸菌はこの条件ではクエン酸を使えません。3万世代以上の間、使えるようになった集団はなく、31,500世代ごろまでに、1つの集団(Ara-3)で使える変異体が現れました。著者らは、冷凍保存したその集団の過去のクローンから進化をやり直し、後の世代のクローンほど、使える変異体が出やすいことを示しました。そこから、20,000世代ごろまでに「出やすくなる下地」となる変異が起きていた、と結論しています。',
  caveat:'画面のフラスコ・菌・棒や点は模式図で、実際の数や位置ではありません。論文が示したのは、1集団での出来事と、その過去のクローンのやり直し実験です。下地になった変異が何かは、この論文では特定されていません(20,000世代ごろまでに起きたという推定)。',
  source:{short:'Blount et al. 2008, PNAS',cite:'Blount, Z.D., Borland, C.Z. & Lenski, R.E. (2008). Historical contingency and the evolution of a key innovation in an experimental population of Escherichia coli. PNAS 105(23):7899–7906. doi:10.1073/pnas.0803151105',query:'Historical contingency and the evolution of a key innovation in an experimental population of Escherichia coli'},
  init(W,H){const r=rng(8801);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const fl=Array.from({length:12},(_,k)=>({
      bac:Array.from({length:7},()=>({a:r()*TAU,d:r()*13,v:.4+r()*.8,p:r()*6})),
      cit:Array.from({length:6},()=>({a:r()*TAU,d:4+r()*16,p:r()*6}))}));
    return{top,hh,fl}},
  draw(c,t,W,H,s){
    const {top,hh,fl}=s;
    vgrad(c,0,0,W,H,[[0,'#0c0d14'],[0.5,'#12111a'],[1,'#06060a']]);
    const aF=sm(t,.2,1)*(1-sm(t,13.6,14.4));
    const gx0=W/2-120,gy0=top+hh*0.06;
    if(aF>0){
      c.globalAlpha=aF;
      const bloom=sm(t,11.4,13);
      fl.forEach((f,k)=>{
        const col=k%4,row=(k/4)|0,x=gx0+col*80,y=gy0+26+row*66,R=24,star=(k===5);
        c.fillStyle='rgba(40,46,70,.55)';c.beginPath();c.arc(x,y,R,0,TAU);c.fill();
        c.strokeStyle=star&&bloom>0?'rgba(255,200,90,'+(0.5+0.5*bloom)+')':'rgba(150,165,210,.55)';c.lineWidth=star?2.2:1.6;c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();
        f.cit.forEach(q=>{const eat=star?bloom:0;const a=0.55*(1-eat*0.85);
          c.fillStyle='rgba(255,196,80,'+a+')';const px=x+Math.cos(q.a+t*.2+q.p)*q.d*0.9,py=y+Math.sin(q.a+t*.23+q.p)*q.d*0.9;
          c.beginPath();c.arc(px,py,2.1,0,TAU);c.fill()});
        const nb=star?7+Math.round(bloom*14):7;
        for(let i=0;i<nb;i++){const q=f.bac[i%7];const off=i>=7?(i-7)*.7:0;
          const px=x+Math.cos(q.a+t*.5*q.v+off)*(q.d+off*1.3)*0.95,py=y+Math.sin(q.a*1.3+t*.45*q.v+off)*(q.d+off*1.3)*0.95;
          c.fillStyle=star&&bloom>0?'rgba(255,225,150,.95)':'rgba(130,230,200,.9)';
          c.beginPath();c.ellipse(px,py,3.2,1.7,q.a+t*.6,0,TAU);c.fill()}
        if(star&&bloom>0)glow(c,x,y,46,'255,200,90',0.3*bloom);
        if(star&&t>10.4)txt(c,'Ara-3',x,y+R+13,10.5,'rgba(255,215,140,'+sm(t,10.4,11)+')','center',900);
      });
      const gen=Math.round(mix(0,31500,sm(t,1.6,11)));
      txt(c,'世代: '+gen.toLocaleString('en-US'),W/2,gy0+26+2*66+58,17,'rgba(235,240,255,.95)','center',900);
      const ly=gy0+26+2*66+88;
      c.fillStyle='rgba(255,196,80,.85)';c.beginPath();c.arc(W/2-92,ly-4,3,0,TAU);c.fill();
      txt(c,'クエン酸(たくさん)',W/2-84,ly,10.5,'rgba(255,215,150,.95)','left',700);
      c.fillStyle='rgba(130,230,200,.95)';c.beginPath();c.ellipse(W/2+34,ly-4,4,2.2,0,0,TAU);c.fill();
      txt(c,'大腸菌',W/2+43,ly,10.5,'rgba(170,240,220,.95)','left',700);
      c.globalAlpha=1;
    }
    // ---- やり直し実験の模式図 ----
    const aT=sm(t,14.4,15.4);
    if(aT>0){
      c.globalAlpha=aT;
      const x0=34,x1=W-34,by=top+hh*0.5,mx=g=>mix(x0,x1,g/33000);
      c.strokeStyle='rgba(180,190,230,.6)';c.lineWidth=2;c.beginPath();c.moveTo(x0,by);c.lineTo(x1,by);c.stroke();
      txt(c,'世代',x1,by+38,10,'rgba(200,210,240,.8)','right',700);
      [0,10000,20000,30000].forEach(g=>{c.strokeStyle='rgba(180,190,230,.6)';c.beginPath();c.moveTo(mx(g),by-4);c.lineTo(mx(g),by+4);c.stroke();
        txt(c,g?(g/1000)+'千':'0',mx(g),by+20,10,'rgba(200,210,240,.85)','center',700)});
      const rs=[[2500,0],[5000,0],[10000,0],[15000,0],[20000,1],[25000,1],[27000,1],[30000,1],[31500,1]];
      rs.forEach(([g,ok],i)=>{
        const a0=15.6+i*.35,a=sm(t,a0,a0+.6);if(a<=0)return;
        const x=mx(g),y=by-26-(ok?0:0);
        c.fillStyle='rgba(120,135,190,'+(0.8*a)+')';c.beginPath();c.arc(x,by,4,0,TAU);c.fill();
        const b=sm(t,a0+.9,a0+1.6);
        if(!ok&&b>0){txt(c,'×',x,y,15,'rgba(150,160,200,'+(0.9*b)+')','center',900)}
        if(ok&&b>0){glow(c,x,y-4,18,'255,200,90',0.5*b);c.fillStyle='rgba(255,215,120,'+b+')';c.beginPath();c.arc(x,y-4,5.5,0,TAU);c.fill()}
      });
      const pot=sm(t,19,20);
      if(pot>0){c.strokeStyle='rgba(255,200,90,'+(0.8*pot)+')';c.setLineDash([4,4]);c.lineWidth=1.6;c.beginPath();c.moveTo(mx(20000),by-60);c.lineTo(mx(20000),by+8);c.stroke();c.setLineDash([]);
        txt(c,'ここまでに下地?',mx(20000),by-70,11,'rgba(255,215,140,'+pot+')','center',900)}
      txt(c,'×: 出なかった   ●: 使える変異体が出た',x0,by+56,10.5,'rgba(200,210,240,.85)','left',700);
      c.globalAlpha=1;
    }
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(6,6,14,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('12の同じ集団を毎日育てる(1988〜)',W/2,py0,sm(t,.6,1.4)*(1-sm(t,7.6,8.1)),'210,225,255',12.5);
    pill('3万世代、だれもクエン酸を使えない',W/2,py0,sm(t,8.2,8.9)*(1-sm(t,11.4,11.9)),'255,215,150',12.5);
    pill('1集団だけ、クエン酸を使えた',W/2,py0,sm(t,12,12.7)*(1-sm(t,14,14.6)),'255,235,150',12.5);
    pill('冷凍クローンから、やり直す',W/2,py0,sm(t,14.6,15.3)*(1-sm(t,18.4,18.9)),'190,215,255',12.5);
    pill('後のクローンほど、出やすい',W/2,py0,sm(t,19,19.7)*(1-sm(t,22.4,22.9)),'255,235,150',12.5);
    pill('どの変異が下地かは、未特定',W/2,py0,sm(t,23,23.7),'255,200,160',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,230,245,.8)','right');
  }
});

S.push({
  id:'crust',pin:{t:12,text:'ふみ割った！'},hook:['砂漠の地面は、','生きた膜？'],tag:'砂漠の生物土壌クラスト',dur:24,
  title:'砂漠の地面を、目に見えにくい膜がおおっている',
  beats:[
    {t:0,text:'砂漠の地面には<b>生きた膜</b>がある'},
    {t:3.6,text:'<b>シアノバクテリア</b>などの細い糸の集まり'},
    {t:6.6,text:'風が吹くと、膜のない側は<b>削られる</b>'},
    {t:9.2,text:'膜は<b>ちり</b>をとらえ、<b>窒素</b>を足す'},
    {t:12,text:'車や家畜に<b>ふまれると…</b>'},
    {t:16,text:'こわれた所から<b>土が流れ出す</b>'},
    {t:20,text:'<b>栄養</b>も、いっしょに失われる'}
  ],
  more:'Belnap は、砂漠の地面の表面をおおう「生物土壌クラスト」を総説しました。主な部分は、シアノバクテリアとシアノ地衣類で、ほとんどの砂漠の地表で目立ちます。クラストは、もとの岩石をくだき、栄養をふくむちりをとらえ、新しく固定した炭素と窒素を足すことで、土の肥えかたを高めます。また、水や風による土の侵食を抑え、糸の働きで栄養が植物の使える形にとどまるのを助けます。車や家畜などでこわれると、土砂の流出が大きく増え、肥えかたも失われます。',
  caveat:'画面の断面、砂つぶ、糸、車の動きは模式図で、実際の量や速さではありません。「膜のある側」と「ない側」の比較も、働きを見せるための単純化です。この動画は総説の要旨(抄録)までで照合しており、数値や、場所・クラストの種類による違いは本文では確かめていないため、出していません。',
  source:{short:'Belnap 2003, Algological Studies',cite:'Belnap, J. (2003). Biological soil crusts in deserts: A short review of their role in soil fertility, stabilization, and water relations. Algological Studies 109(1):113–126. doi:10.1127/1864-1318/2003/0109-0113',query:'Biological soil crusts in deserts: A short review of their role in soil fertility, stabilization, and water relations'},
  init(W,H){const r=rng(9101);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const spk=Array.from({length:230},()=>({x:r()*W,y:r(),s:.6+r()*1.1,c:r()}));
    const fil=Array.from({length:80},()=>({x:r()*W*0.52,a:r()*TAU,l:6+r()*10,p:r()*6}));
    const sand=Array.from({length:210},()=>({x:r()*W,u:r(),v:.18+r()*.2,h:10+r()*34,d:60+r()*90,s:.8+r()*1.2}));
    const dust=Array.from({length:16},()=>({x:8+r()*W*0.5,t0:8.6+r()*3.4,s:1+r()*.8}));
    const nit=Array.from({length:22},()=>({x:6+r()*W*0.5,p:r(),v:.2+r()*.15}));
    return{top,hh,spk,fil,sand,dust,nit}},
  draw(c,t,W,H,s){
    const {top,hh,spk,fil,sand,dust,nit}=s;
    const sy=top+hh*0.34,by=top+hh*0.98,divx=W*0.52;
    const wheelX=t<11?-30:mix(-30,divx-6,clamp((t-11)/6.5));
    const brk=x=>t<11?0:clamp((wheelX-x)/14)*sm(t,11.6,12.4);
    const left=x=>x<divx-2;
    const crustA=x=>left(x)?(1-brk(x))*sm(t,.6,3.2):0;
    const blow=x=>{if(!left(x))return sm(t,5.2,6.6);return brk(x)*sm(t,12.4,14)};
    const eros=x=>{if(!left(x))return sm(t,5.4,20);return brk(x)*sm(t,12.6,22)};
    vgrad(c,0,0,W,H,[[0,'#171019'],[0.45,'#241a17'],[1,'#0a0707']]);
    const g=c.createLinearGradient(0,top,0,sy);g.addColorStop(0,'rgba(255,170,110,0)');g.addColorStop(1,'rgba(255,170,110,.10)');c.fillStyle=g;c.fillRect(0,top,W,sy-top);
    // 地面
    const top_y=x=>sy+9*eros(x);
    c.beginPath();c.moveTo(0,by);for(let x=0;x<=W;x+=4)c.lineTo(x,top_y(x));c.lineTo(W,by);c.closePath();
    const gg=c.createLinearGradient(0,sy,0,by);gg.addColorStop(0,'#8a6a45');gg.addColorStop(1,'#3a2a1d');c.fillStyle=gg;c.fill();
    c.save();c.clip();
    spk.forEach(p=>{const y=sy+p.y*(by-sy);c.fillStyle='rgba('+(p.c<.5?'205,170,120':'110,80,52')+',.55)';c.beginPath();c.arc(p.x,y,p.s,0,TAU);c.fill()});
    c.restore();
    // 膜(クラスト)
    for(let x=0;x<divx;x+=3){const a=crustA(x);if(a<=0)continue;
      c.fillStyle='rgba(54,110,96,'+(0.9*a)+')';c.fillRect(x,top_y(x)-6,3.4,9);
      c.fillStyle='rgba(120,215,180,'+(0.55*a)+')';c.fillRect(x,top_y(x)-6,3.4,2)}
    fil.forEach(f=>{const a=crustA(f.x);if(a<=0)return;const y=top_y(f.x)-1+Math.sin(f.p)*1.5;
      c.strokeStyle='rgba(150,240,200,'+(0.7*a)+')';c.lineWidth=1;c.beginPath();
      c.moveTo(f.x,y);c.quadraticCurveTo(f.x+Math.cos(f.a)*f.l*.5,y-3-Math.sin(f.p+t*.6)*1.2,f.x+Math.cos(f.a)*f.l,y+Math.sin(f.a)*3);c.stroke()});
    if(crustA(W*0.3)>0.5)glow(c,W*0.26,sy-2,70,'110,230,180',0.10*sm(t,2.5,4)*crustA(W*0.3));
    // ちり(とらえられる)と窒素(足される)
    dust.forEach(d=>{const a=sm(t,d.t0,d.t0+.6);if(a<=0||!left(d.x))return;
      const k=clamp((t-d.t0)/1.8);const y=mix(sy-60,top_y(d.x)-5,k);const ca=crustA(d.x);
      if(ca<=0&&k>=1)return;
      c.fillStyle='rgba(225,200,160,'+(0.9*a*(k<1?1:ca))+')';c.beginPath();c.arc(d.x,y,d.s,0,TAU);c.fill()});
    const na=sm(t,9.4,10.6);
    if(na>0)nit.forEach(n=>{const ca=crustA(n.x)*na;if(ca<=0)return;const u=(t*n.v+n.p)%1;
      const y=mix(top_y(n.x)-1,top_y(n.x)+46,u);c.fillStyle='rgba(255,214,110,'+(0.9*ca*Math.sin(u*Math.PI))+')';
      c.beginPath();c.arc(n.x+Math.sin(t+n.p*9)*2,y,1.9,0,TAU);c.fill();glow(c,n.x,y,7,'255,210,100',0.35*ca*Math.sin(u*Math.PI))});
    // 風と飛ぶ砂
    const wa=sm(t,4.6,5.8);
    if(wa>0){for(let i=0;i<5;i++){const y=sy-30-i*16,u=((t*.28+i*.23)%1);const x=mix(-40,W+20,u);
      c.strokeStyle='rgba(235,225,205,'+(0.20*wa*Math.sin(u*Math.PI))+')';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+46,y);c.stroke()}}
    sand.forEach(p=>{const k=blow(p.x);if(k<=0)return;const u=(t*p.v+p.u)%1;
      const x=p.x+u*p.d,y=top_y(p.x)-Math.sin(u*Math.PI)*p.h-2;
      c.fillStyle='rgba(225,190,140,'+(0.85*k*Math.sin(u*Math.PI))+')';c.beginPath();c.arc(x,y,p.s,0,TAU);c.fill()});
    // 車輪
    const wa2=sm(t,10.4,11.2)*(1-sm(t,17.2,18.2));
    if(wa2>0){const R=22,wx=wheelX,wy=top_y(Math.max(wx,0))-R-3;c.globalAlpha=wa2;
      c.fillStyle='#16161c';c.beginPath();c.arc(wx,wy,R,0,TAU);c.fill();
      c.strokeStyle='rgba(180,185,205,.7)';c.lineWidth=2;c.beginPath();c.arc(wx,wy,R,0,TAU);c.stroke();
      const rot=wx/R;for(let i=0;i<4;i++){const a=rot+i*Math.PI/2;c.beginPath();c.moveTo(wx,wy);c.lineTo(wx+Math.cos(a)*R*.9,wy+Math.sin(a)*R*.9);c.stroke()}
      c.globalAlpha=1}
    // 区画ラベル
    const la=sm(t,3.2,4);
    txt(c,'膜あり',divx/2,by-8,11,'rgba(170,240,210,'+(0.9*la)+')','center',900);
    txt(c,'膜なし',(divx+W)/2,by-8,11,'rgba(240,215,170,'+(0.9*la)+')','center',900);
    c.strokeStyle='rgba(255,255,255,'+(0.25*la)+')';c.setLineDash([3,4]);c.lineWidth=1;c.beginPath();c.moveTo(divx,sy-26);c.lineTo(divx,by);c.stroke();c.setLineDash([]);
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(6,6,14,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('砂漠の地面の断面',W/2,py0,sm(t,.4,1.2)*(1-sm(t,3.4,4)),'235,225,205',12.5);
    pill('糸の集まりが、砂をつなぐ',W/2,py0,sm(t,4,4.7)*(1-sm(t,6.4,6.9)),'170,240,210',12.5);
    pill('膜のない側は、砂が飛ぶ',W/2,py0,sm(t,6.9,7.6)*(1-sm(t,9,9.5)),'255,220,170',12.5);
    pill('ちりをとらえ、窒素を足す',W/2,py0,sm(t,9.5,10.2)*(1-sm(t,11.6,12)),'255,225,140',12.5);
    pill('ふまれて、膜がこわれる',W/2,py0,sm(t,12.2,12.9)*(1-sm(t,15.6,16.1)),'255,200,170',12.5);
    pill('こわれた所から、砂が飛ぶ',W/2,py0,sm(t,16.2,16.9)*(1-sm(t,19.6,20.1)),'255,220,170',12.5);
    pill('土の栄養も、失われる',W/2,py0,sm(t,20.2,20.9),'255,225,140',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,230,245,.8)','right');
  }
});

S.push({
  id:'suez',pin:{t:12,text:'わたった！'},hook:['海をつなぐと、','生きものも渡る？'],tag:'スエズ運河と外来種',dur:24,
  title:'運河ひとつで、ふたつの海の生きものがつながる',
  beats:[
    {t:0,text:'ふたつの海は、<b>陸</b>でへだてられていた'},
    {t:3.6,text:'<b>1869年</b>、スエズ運河がひらく'},
    {t:8,text:'運河を通って<b>北へ</b>…'},
    {t:12.4,text:'<b>地中海</b>に入ってきた'},
    {t:16,text:'東の地中海は<b>運河</b>経由が多い'},
    {t:20,text:'しかも、多くは<b>暖かい海</b>の種'}
  ],
  more:'Galil は、1800年代末からの2,200本をこえる文献を調べ、地中海には558種の外来の動物(後生動物)がいると整理しました。東の地中海では、外来種の多くがスエズ運河を通って入りました。外来種の大半は暖かい海を好む種です。ふたつの海を人がつなぐと、生きものの行き来が変わる、という話です。',
  caveat:'画面の地図の形、運河の位置、点の数と動きは模式図で、実際の量や経路ではありません。558種は運河以外(船・養殖など)の経路もふくむ外来動物の合計で、運河から来た数ではありません。数え方は研究や年で変わり、のちの論文では数がふえています。この動画は2008年の総説の抄録までで照合しており、本文の内訳は確かめていません。',
  source:{short:'Galil 2008, Hydrobiologia',cite:'Galil, B. S. (2008). Alien species in the Mediterranean Sea—which, when, where, why? Hydrobiologia 606:105–116. doi:10.1007/s10750-008-9342-z',query:'Alien species in the Mediterranean Sea which, when, where, why Galil 2008'},
  init(W,H){const r=rng(5203);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const cx=W*0.64;
    const dots=Array.from({length:46},(_,i)=>{
      const east=r()<0.72;
      return{rx:W*0.42+r()*W*0.52,ry:r(),ph:r()*6,d0:i*0.11+r()*0.4,
        stay:i%3===2,tx:east?cx-30+r()*(W-cx+20):12+r()*(cx-50),ty:0.1+r()*0.8,sp:.55+r()*.5,c:r()}});
    const bg=Array.from({length:70},()=>({x:r()*W,y:r(),p:r()*6,s:.5+r()}));
    return{top,hh,cx,dots,bg}},
  draw(c,t,W,H,s){
    const {top,hh,cx,dots,bg}=s;
    const medT=top,medB=top+hh*0.34,redT=top+hh*0.66,redB=top+hh;
    const open=sm(t,4.4,8.2);
    vgrad(c,0,0,W,H,[[0,'#0b1220'],[0.5,'#0e1a26'],[1,'#05080e']]);
    // 地中海
    const gm=c.createLinearGradient(0,medT,0,medB);gm.addColorStop(0,'#1c4f7a');gm.addColorStop(1,'#2a7396');
    c.fillStyle=gm;c.fillRect(0,medT,W,medB-medT);
    // 紅海(左下は陸)
    const gr=c.createLinearGradient(0,redT,0,redB);gr.addColorStop(0,'#2f6f8f');gr.addColorStop(1,'#1c4a6a');
    c.fillStyle=gr;c.beginPath();c.moveTo(W*0.38,redT);c.lineTo(W,redT);c.lineTo(W,redB);c.lineTo(W*0.3,redB);c.closePath();c.fill();
    bg.forEach(p=>{const y=medT+p.y*(redB-medT);const inMed=y<medB,inRed=y>redT&&p.x>W*0.36;if(!inMed&&!inRed)return;
      c.fillStyle='rgba(190,230,255,'+(0.10+0.10*Math.sin(t*.8+p.p))+')';c.fillRect(p.x,y,p.s*2,1)});
    // 陸(帯)
    const gl=c.createLinearGradient(0,medB,0,redT);gl.addColorStop(0,'#7a6240');gl.addColorStop(1,'#5b4630');
    c.fillStyle=gl;c.fillRect(0,medB,W,redT-medB);
    c.fillStyle='#5b4630';c.beginPath();c.moveTo(0,redT);c.lineTo(W*0.38,redT);c.lineTo(W*0.3,redB);c.lineTo(0,redB);c.closePath();c.fill();
    // 運河(水が上へ流れて開く)
    const cw=9;
    if(open>0){const yy=mix(redT,medB,open);
      const gc=c.createLinearGradient(0,yy,0,redT);gc.addColorStop(0,'#3a86a8');gc.addColorStop(1,'#2f6f8f');
      c.fillStyle=gc;c.fillRect(cx-cw/2,yy-1,cw,redT-yy+1);
      glow(c,cx,yy,18,'160,225,255',0.35*(1-sm(t,8.2,9)))}
    // ラベル
    const la=sm(t,.6,1.6);
    txt(c,'地中海',14,medT+14,12,'rgba(210,235,255,'+(0.95*la)+')','left',900);
    txt(c,'紅海',W-14,redT+14,12,'rgba(210,235,255,'+(0.95*la)+')','right',900);
    txt(c,'東',W-10,medT+hh*0.17,11,'rgba(210,235,255,'+(0.6*la)+')','right',700);
    const la2=sm(t,8.4,9.4);
    txt(c,'スエズ運河',cx+12,(medB+redT)/2,10.5,'rgba(255,240,200,'+(0.95*la2)+')','left',900);
    // 生きもの(点)
    dots.forEach(d=>{
      const home=[d.rx+Math.sin(t*.7+d.ph)*5,redT+22+d.ry*(redB-redT-34)+Math.cos(t*.6+d.ph)*3];
      const go=d.stay?0:sm(t,8.2+d.d0,9.2+d.d0);
      let x,y,a=1;
      if(go<=0){x=home[0];y=home[1]}
      else{
        const u=clamp((t-(8.4+d.d0))/(3.6+d.d0*0.25));
        // 紅海→運河の入口→運河の出口→地中海のなか
        const p0=home,p1=[cx,redT+8],p2=[cx,medB-2],p3=[mix(cx,d.tx,0.6),medB-6],p4=[d.tx,medT+(medB-medT)*d.ty];
        const spread=clamp((t-(12+d.d0*0.9))/(7+d.d0));
        if(u<1){const q=polyAt([p0,p1,p2],u);x=q[0];y=q[1]}
        else{const q=polyAt([p2,p3,p4],spread);x=q[0]+Math.sin(t*.9+d.ph)*3*spread;y=q[1]+Math.cos(t*.8+d.ph)*2*spread}
      }
      const warm=d.c<.5?'255,170,120':'255,205,120';
      c.fillStyle='rgba('+warm+',0.95)';c.beginPath();c.arc(x,y,2.1,0,TAU);c.fill();
      glow(c,x,y,8,warm,0.35);
    });
    // 地中海に入った点がふえる様子をそえる輪
    const ring=sm(t,12,13)*(1-sm(t,14.4,15.4));
    if(ring>0){c.strokeStyle='rgba(255,220,150,'+(0.6*ring)+')';c.lineWidth=1.5;c.beginPath();c.arc(cx,medB-2,10+ring*0+ (t-12)*8,0,TAU);c.stroke()}
    // 暖かい海の印(右側に温度のグラデーション帯)
    const wa=sm(t,19.6,20.8);
    if(wa>0){const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(120,180,255,0)');g.addColorStop(1,'rgba(255,160,90,'+(0.22*wa)+')');
      c.fillStyle=g;c.fillRect(0,medT,W,medB-medT)}
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(6,6,14,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('ふたつの海は、陸でへだてられていた',W/2,py0,sm(t,.4,1.2)*(1-sm(t,3.4,4)),'225,235,250',12.5);
    pill('1869年、運河がひらく',W/2,py0,sm(t,4,4.7)*(1-sm(t,8,8.6)),'255,240,200',12.5);
    pill('運河を通って、北へ',W/2,py0,sm(t,8.6,9.3)*(1-sm(t,11.8,12.3)),'255,220,170',12.5);
    pill('地中海に、入ってきた',W/2,py0,sm(t,12.4,13.1)*(1-sm(t,15.6,16.1)),'255,225,150',12.5);
    pill('東の地中海は、運河経由が多い',W/2,py0,sm(t,16.2,16.9)*(1-sm(t,19.6,20.1)),'255,220,170',12.5);
    pill('暖かい海の種が、ほとんど',W/2,py0,sm(t,20.2,20.9),'255,190,130',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,230,245,.8)','right');
  }
});

S.push({
  id:'vent',pin:{t:12,text:'いた！'},hook:['光のない海底で、','虫の体にいたのは？'],tag:'熱水噴出孔と共生',dur:24,
  title:'深海のチューブワームの体に、細菌がいた',
  beats:[
    {t:0,text:'光のとどかない<b>深海</b>の底'},
    {t:3.6,text:'<b>噴出孔</b>に、チューブワーム'},
    {t:8,text:'組織を<b>顕微鏡</b>で見ると…'},
    {t:12.4,text:'組織の中に<b>細菌</b>の細胞がいた'},
    {t:16,text:'<b>硫黄</b>を使う細菌らしい'},
    {t:20,text:'虫と細菌は<b>共生</b>？'}
  ],
  more:'Cavanaugh らは、熱水噴出孔にすむチューブワーム(Riftia pachyptila)の組織を調べ、組織の構造(組織学)から、体の中に原核生物(細菌)の細胞があることを示しました。さらに酵素の証拠から、これらは硫黄を酸化して栄養をつくる化学合成の細菌で、虫と共生しているのではないかと提案しました。',
  caveat:'画面の虫・細菌・熱水の形と動きは模式図です。確認できたのは書誌と抄録の要旨(1文)までで、本文は未確認のため、細菌の数や場所、酵素の名前は出していません。論文の題名どおり「共生者かもしれない」という提案で、その後の研究で確かめられた話とは分けて読んでください。',
  source:{short:'Cavanaugh et al. 1981, Science',cite:'Cavanaugh, C. M., Gardiner, S. L., Jones, M. L., Jannasch, H. W., & Waterbury, J. B. (1981). Prokaryotic cells in the hydrothermal vent tube worm Riftia pachyptila Jones: possible chemoautotrophic symbionts. Science 213(4505):340. doi:10.1126/science.213.4505.340',query:'Prokaryotic cells in the hydrothermal vent tube worm Riftia pachyptila Jones: possible chemoautotrophic symbionts'},
  init(W,H){const r=rng(8127);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const snow=Array.from({length:60},()=>({x:r()*W,y:r(),sp:.01+r()*.02,p:r()*6,s:.6+r()*1.2}));
    const smoke=Array.from({length:22},(_,i)=>({ph:i/22,sx:(r()-.5)*26,sp:.07+r()*.05,s:3+r()*4}));
    const worms=Array.from({length:7},(_,i)=>({dx:-34+i*11+(r()-.5)*4,h:hh*(0.2+r()*0.22),p:r()*6,d:i*.15}));
    const cells=Array.from({length:22},()=>{const a=r()*TAU,d=Math.sqrt(r())*0.9;return{x:Math.cos(a)*d,y:Math.sin(a)*d,r:.2+r()*.1}});
    const bact=Array.from({length:14},(_,i)=>{const a=r()*TAU,d=Math.sqrt(r())*0.78;return{x:Math.cos(a)*d,y:Math.sin(a)*d,a:r()*TAU,d0:i*.14,p:r()*6}});
    const sulf=Array.from({length:12},(_,i)=>({d0:i*.32,sp:.5+r()*.2,off:(r()-.5)*14}));
    return{top,hh,snow,smoke,worms,cells,bact,sulf}},
  draw(c,t,W,H,s){
    const {top,hh,snow,smoke,worms,cells,bact,sulf}=s;
    const base=top+hh,cx=W*0.2,chTop=top+hh*0.5;
    const lx=W*0.68,ly=top+hh*0.44,R=Math.min(66,W*0.19);
    vgrad(c,0,0,W,H,[[0,'#02050b'],[0.5,'#040a14'],[1,'#010204']]);
    // 海底
    const gs=c.createLinearGradient(0,base-8,0,base+14);gs.addColorStop(0,'#14161c');gs.addColorStop(1,'#07080b');
    c.fillStyle=gs;c.beginPath();c.moveTo(0,base+2);
    for(let x=0;x<=W;x+=24)c.lineTo(x,base+2+Math.sin(x*.07)*3);
    c.lineTo(W,base+16);c.lineTo(0,base+16);c.closePath();c.fill();
    // マリンスノー
    snow.forEach(p=>{const y=top-30+((p.y+t*p.sp)%1)*(hh+40);
      c.fillStyle='rgba(200,215,235,'+(0.12+0.12*Math.sin(t+p.p)**2)+')';c.fillRect(p.x+Math.sin(t*.5+p.p)*4,y,p.s,p.s)});
    // 噴出孔の煙突
    const vent=sm(t,2.6,4.2);
    c.fillStyle='#1b1a1f';c.beginPath();c.moveTo(cx-22,base+2);c.lineTo(cx-10,chTop+10);c.lineTo(cx-7,chTop);c.lineTo(cx+7,chTop+2);c.lineTo(cx+12,chTop+12);c.lineTo(cx+26,base+2);c.closePath();c.fill();
    c.strokeStyle='rgba(120,100,90,.35)';c.lineWidth=1;c.beginPath();c.moveTo(cx-8,chTop+4);c.lineTo(cx-14,base);c.moveTo(cx+6,chTop+6);c.lineTo(cx+14,base);c.stroke();
    if(vent>0){
      glow(c,cx,chTop,46,'255,140,60',0.38*vent);
      smoke.forEach(p=>{const u=(p.ph+t*p.sp)%1;const y=chTop-u*hh*0.42,x=cx+p.sx*u+Math.sin(t*1.2+p.ph*9)*5*u;
        c.fillStyle='rgba(70,70,82,'+(0.5*(1-u)*vent)+')';c.beginPath();c.arc(x,y,p.s*(0.6+u*1.2),0,TAU);c.fill()});
    }
    // チューブワーム
    worms.forEach((w,i)=>{
      const g=sm(t,3.4+w.d,5.2+w.d);if(g<=0)return;
      const sw=Math.sin(t*.9+w.p)*3;
      const x0=cx+w.dx+(w.dx<0?-18:18),h=w.h*g,x1=x0+(w.dx<0?-6:6)+sw,y1=base-h;
      c.lineCap='round';c.strokeStyle='rgba(235,232,222,.92)';c.lineWidth=4.2;
      c.beginPath();c.moveTo(x0,base);c.quadraticCurveTo(x0+(x1-x0)*.2,base-h*.55,x1,y1);c.stroke();
      c.strokeStyle='rgba(255,70,80,'+(0.95*g)+')';c.lineWidth=2.2;
      c.beginPath();c.moveTo(x1,y1-1);c.lineTo(x1+sw*.3,y1-8*g);c.stroke();
      glow(c,x1,y1-4,8,'255,70,80',0.3*g);
    });
    // 顕微鏡の円
    const L=sm(t,7.6,8.8);
    if(L>0){
      const rr=R*L;
      // 虫から円へのつなぎ線
      const wi=worms[3],wx=cx+wi.dx+(wi.dx<0?-18:18)+(wi.dx<0?-6:6),wy=base-wi.h;
      c.strokeStyle='rgba(180,220,255,'+(0.35*L)+')';c.lineWidth=1;c.setLineDash([3,4]);
      c.beginPath();c.moveTo(wx,wy+6);c.lineTo(lx-rr*0.8,ly+rr*0.5);c.stroke();c.setLineDash([]);
      c.save();c.beginPath();c.arc(lx,ly,rr,0,TAU);c.clip();
      const gt=c.createRadialGradient(lx,ly,0,lx,ly,rr);gt.addColorStop(0,'#4a2236');gt.addColorStop(1,'#2a1224');
      c.fillStyle=gt;c.fillRect(lx-rr,ly-rr,rr*2,rr*2);
      cells.forEach(k=>{c.strokeStyle='rgba(255,170,190,.30)';c.lineWidth=1;c.beginPath();c.arc(lx+k.x*rr,ly+k.y*rr,k.r*rr,0,TAU);c.stroke()});
      const sBoost=1+0.6*sm(t,16.4,18);
      bact.forEach(b=>{
        const a=sm(t,12+b.d0,12.6+b.d0);if(a<=0)return;
        const bx=lx+b.x*rr,by=ly+b.y*rr,pulse=0.75+0.25*Math.sin(t*3+b.p);
        glow(c,bx,by,10*sBoost,'170,255,140',0.5*a*pulse*sBoost);
        c.save();c.translate(bx,by);c.rotate(b.a+Math.sin(t+b.p)*.2);
        c.fillStyle='rgba(190,255,160,'+(0.95*a)+')';c.beginPath();c.roundRect(-4.5,-1.6,9,3.2,1.6);c.fill();c.restore();
      });
      c.restore();
      c.strokeStyle='rgba(200,225,255,'+(0.7*L)+')';c.lineWidth=2;c.beginPath();c.arc(lx,ly,rr,0,TAU);c.stroke();
      // 見つけた瞬間の輪
      const ring=sm(t,12,12.4)*(1-sm(t,13.4,14.2));
      if(ring>0){c.strokeStyle='rgba(190,255,160,'+(0.6*ring)+')';c.lineWidth=1.5;c.beginPath();c.arc(lx,ly,R+4+(t-12)*14,0,TAU);c.stroke()}
    }
    // 硫黄(噴出孔から円の中の細菌へ)
    const sa=sm(t,15.8,16.6)*(1-sm(t,22.6,23.6));
    if(sa>0){
      sulf.forEach(p=>{const u=((t-15.8)*p.sp*0.45+p.d0)%1;if(u<0)return;
        const q=polyAt([[cx+8,chTop-6],[(cx+lx)/2,chTop-hh*0.16+p.off],[lx-R*0.7,ly+R*0.1]],u);
        const a=sa*Math.sin(u*Math.PI);
        c.fillStyle='rgba(255,226,110,'+(0.95*a)+')';c.beginPath();c.arc(q[0],q[1],2,0,TAU);c.fill();
        glow(c,q[0],q[1],7,'255,220,100',0.35*a)});
    }
    // 共生の印(虫と円を結ぶ光)
    const sy=sm(t,20.2,21.2);
    if(sy>0){const wi=worms[3],wx=cx+wi.dx+(wi.dx<0?-18:18)+(wi.dx<0?-6:6),wy=base-wi.h;
      c.strokeStyle='rgba(190,255,160,'+(0.55*sy*(0.7+0.3*Math.sin(t*3)))+')';c.lineWidth=1.6;
      c.beginPath();c.moveTo(wx,wy+6);c.lineTo(lx-R*0.8,ly+R*0.5);c.stroke()}
    // ラベル
    const la=sm(t,.8,1.8);
    txt(c,'深海',14,top+12,12,'rgba(190,215,245,'+(0.9*la)+')','left',900);
    const lb=sm(t,4.6,5.6);
    txt(c,'熱水噴出孔',cx,base+14,10.5,'rgba(255,200,150,'+(0.9*lb)+')','center',900);
    const lc=sm(t,12.6,13.4);
    txt(c,'細菌',lx,ly+R+14,11,'rgba(190,255,160,'+(0.95*lc)+')','center',900);
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(6,6,14,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('光のとどかない、深海の底',W/2,py0,sm(t,.4,1.2)*(1-sm(t,3.2,3.8)),'200,220,245',12.5);
    pill('噴出孔のそばに、チューブワーム',W/2,py0,sm(t,3.8,4.5)*(1-sm(t,7.4,8)),'255,215,180',12.5);
    pill('体の組織を、顕微鏡で見ると…',W/2,py0,sm(t,8,8.7)*(1-sm(t,11.8,12.3)),'205,225,255',12.5);
    pill('組織の中に、細菌がいた',W/2,py0,sm(t,12.4,13.1)*(1-sm(t,15.6,16.1)),'190,255,160',12.5);
    pill('硫黄を使う細菌らしい',W/2,py0,sm(t,16.2,16.9)*(1-sm(t,19.6,20.1)),'255,226,120',12.5);
    pill('共生している、かもしれない',W/2,py0,sm(t,20.2,20.9),'190,255,160',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,230,245,.8)','right');
  }
});

S.push({
  id:'lice',pin:{t:12,text:'分かれた？'},hook:['服を着はじめた時期を、','シラミが知っている？'],tag:'シラミと服の起源',dur:24,
  title:'シラミのDNAから、服を着はじめた時期をさぐる',
  beats:[
    {t:0,text:'人にすむ<b>シラミ</b>'},
    {t:4,text:'頭には<b>アタマジラミ</b>'},
    {t:8,text:'服には<b>コロモジラミ</b>'},
    {t:12.4,text:'DNAで<b>分かれた時期</b>をはかると…'},
    {t:16.4,text:'最大でも約<b>7万年前</b>(幅±4万年)'},
    {t:20.4,text:'服の歴史と<b>重なる</b>？'}
  ],
  more:'Kittler らは、世界各地の人のシラミ40匹から、ミトコンドリアと核のDNAを4か所読みました。アフリカのシラミのほうが遺伝的な違いが大きく、人のシラミはアフリカで生まれたと考えられます。分子時計という方法で、コロモジラミが生まれたのは最大でも約7万2千年前(±4万2千年)と推定し、服が日常的に使われはじめたのは人類の歴史の中では比較的あとだと提案しました。',
  caveat:'画面の人・シラミ・服の形と動きは模式図です。確認できたのは書誌と抄録の要旨までで、本文は未確認です。年代は分子時計による推定で幅が広く(±約4万年)、「コロモジラミの出現=服を着はじめた時期」という前提も、この論文自体に直接の考古学的証拠はありません。さらに Reed ら(2004, PLoS Biology)は、アタマジラミとコロモジラミは遺伝的にはっきり分かれた集団ではなく、Kittler らの年代は若すぎるとして、より古い推定を示しました。服の起源は決着していません。',
  source:{short:'Kittler et al. 2003, Current Biology',cite:'Kittler, R., Kayser, M., & Stoneking, M. (2003). Molecular evolution of Pediculus humanus and the origin of clothing. Current Biology, 13(16), 1414–1417. / 反論: Reed, D. L., Smith, V. S., Hammond, S. L., Rogers, A. R., & Clayton, D. H. (2004). Genetic analysis of lice supports direct contact between modern and archaic humans. PLoS Biology, 2(11), e340.',query:'Molecular evolution of Pediculus humanus and the origin of clothing'},
  init(W,H){const r=rng(6931);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const lice=Array.from({length:14},(_,i)=>({
      home:i<7?0:1,                    // 0=頭 1=体
      a:r()*TAU,d:Math.sqrt(r()),p:r()*6,sp:.6+r()*.8,
      mv:i>=7&&i<11?1:0,               // 頭から体へ移るもの
      d0:8.4+(i%4)*.55}));
    return{top,hh,lice}},
  draw(c,t,W,H,s){
    const {top,hh,lice}=s;
    vgrad(c,0,0,W,H,[[0,'#06080f'],[0.55,'#0a0f1c'],[1,'#030408']]);
    const cx=W*0.5,hy=top+30,hr=17,by0=hy+hr+3,by1=top+hh*0.62;
    const pa=sm(t,0,1.2);
    // 人のシルエット
    c.save();c.globalAlpha=pa;
    c.strokeStyle='rgba(205,220,245,.85)';c.fillStyle='rgba(60,75,110,.55)';c.lineWidth=1.6;
    c.beginPath();c.arc(cx,hy,hr,0,TAU);c.fill();c.stroke();
    c.beginPath();c.moveTo(cx-24,by0);c.lineTo(cx+24,by0);c.lineTo(cx+19,by1);c.lineTo(cx-19,by1);c.closePath();c.fill();c.stroke();
    c.beginPath();c.moveTo(cx-24,by0+2);c.lineTo(cx-36,by1-12);c.moveTo(cx+24,by0+2);c.lineTo(cx+36,by1-12);c.stroke();
    c.beginPath();c.moveTo(cx-12,by1);c.lineTo(cx-14,by1+34);c.moveTo(cx+12,by1);c.lineTo(cx+14,by1+34);c.stroke();
    c.restore();
    // 髪
    const ha=sm(t,3.2,4.4);
    if(ha>0){c.strokeStyle='rgba(235,205,150,'+(0.8*ha)+')';c.lineWidth=1.3;
      for(let i=0;i<9;i++){const x=cx-13+i*3.3;c.beginPath();c.moveTo(x,hy-hr+3);c.lineTo(x+(i-4)*0.9,hy-hr-5);c.stroke()}}
    // 服
    const ca=sm(t,7.6,9.4);
    if(ca>0){c.fillStyle='rgba(90,150,235,'+(0.38*ca)+')';c.strokeStyle='rgba(150,200,255,'+(0.8*ca)+')';c.lineWidth=1.4;
      c.beginPath();c.moveTo(cx-24,by0);c.lineTo(cx+24,by0);c.lineTo(cx+20,by1+6);c.lineTo(cx-20,by1+6);c.closePath();c.fill();c.stroke();
      c.beginPath();c.moveTo(cx-24,by0);c.lineTo(cx-38,by1-8);c.lineTo(cx-31,by1-5);c.lineTo(cx-21,by0+14);c.moveTo(cx+24,by0);c.lineTo(cx+38,by1-8);c.lineTo(cx+31,by1-5);c.lineTo(cx+21,by0+14);c.stroke()}
    // シラミ
    const split=sm(t,12,12.8);
    const lightsOn=sm(t,.8,1.8);
    lice.forEach(l=>{
      let x,y;
      const hx=cx+Math.cos(l.a)*l.d*11,hyy=hy-2+Math.sin(l.a)*l.d*10;
      const bx=cx+(Math.cos(l.a)*0.8)*l.d*15,byy=mix(by0+8,by1-6,(Math.sin(l.a*1.3)+1)/2)+Math.sin(t*l.sp+l.p)*1.5;
      const wob=Math.sin(t*3*l.sp+l.p)*1.4;
      if(l.home===0&&!l.mv){x=hx+wob;y=hyy+Math.cos(t*2*l.sp+l.p)}
      else if(l.home===0){x=hx+wob;y=hyy}
      else{x=bx+wob;y=byy}
      if(l.mv){const u=sm(t,l.d0,l.d0+2.6);const px=cx+(l.p%2<1?-12:12);
        const ax=mix(hx,px,u),ay=mix(hyy,mix(by0+10,by1-8,(l.p/6)),u);
        x=ax+Math.sin(u*TAU)*3*(1-u*0.3);y=ay}
      const isBody=(l.home===1)||(l.mv&&t>l.d0+2.4);
      const col=isBody?mix3([235,235,245],[110,235,205],split):mix3([235,235,245],[255,200,95],split);
      const rgb=col.map(Math.round).join(',');
      glow(c,x,y,8,rgb,0.35*lightsOn);
      c.fillStyle='rgba('+rgb+','+(0.95*lightsOn)+')';c.beginPath();c.ellipse(x,y,2.8,1.8,l.a,0,TAU);c.fill();
      c.strokeStyle='rgba('+rgb+','+(0.7*lightsOn)+')';c.lineWidth=.7;
      for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(x+k*1.4,y-1.6);c.lineTo(x+k*2.2,y-3.4);c.moveTo(x+k*1.4,y+1.6);c.lineTo(x+k*2.2,y+3.4);c.stroke()}
    });
    function mix3(a,b,u){return [mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)]}
    // ラベル
    const la=sm(t,4.4,5.2)*(1-sm(t,7.6,8));
    txt(c,'アタマジラミ',cx+30,hy-8,11,'rgba(255,205,110,'+(0.95*la)+')','left',900);
    const lb=sm(t,9.4,10.2)+0;
    txt(c,'コロモジラミ',cx+44,(by0+by1)/2,11,'rgba(130,240,215,'+(0.95*lb*split)+')','left',900);
    if(t>4.4&&t<12.6){const lh=sm(t,4.4,5.2);txt(c,'アタマジラミ',cx+30,hy-8,11,'rgba(255,205,110,'+(0.0*lh)+')','left',900)}
    // 年代のものさし
    const tl=sm(t,12.6,13.8),ty=top+hh*0.88,x0=24,x1=W-24;
    if(tl>0){
      c.strokeStyle='rgba(215,225,245,'+(0.8*tl)+')';c.lineWidth=1.5;
      c.beginPath();c.moveTo(x0,ty);c.lineTo(mix(x0,x1,tl),ty);c.stroke();
      txt(c,'いま',x0,ty+13,10,'rgba(215,225,245,'+tl+')','left',700);
      txt(c,'12万年前',x1,ty+13,10,'rgba(215,225,245,'+tl+')','right',700);
      const xa=v=>mix(x0,x1,v/120);
      const ba=sm(t,16,17.4);
      if(ba>0){c.fillStyle='rgba(255,215,110,'+(0.22*ba)+')';c.fillRect(xa(30),ty-9,(xa(114)-xa(30))*ba,18);
        c.strokeStyle='rgba(255,215,110,'+(0.8*ba)+')';c.lineWidth=1;c.strokeRect(xa(30),ty-9,(xa(114)-xa(30))*ba,18);
        const m=sm(t,16.6,17.6);glow(c,xa(72),ty,18,'255,225,120',0.5*m);
        c.fillStyle='rgba(255,235,150,'+m+')';c.beginPath();c.arc(xa(72),ty,4,0,TAU);c.fill();
        txt(c,'約7万2千年前',xa(72),ty-20,11.5,'rgba(255,235,150,'+m+')','center',900);
        txt(c,'幅 ±4万2千年',xa(72),ty+27,10,'rgba(255,225,130,'+(0.9*m)+')','center',700)}
    }
    // スタンプ前後の説明ピル
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(6,6,14,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('人にすむシラミ',W/2,py0,sm(t,.4,1.2)*(1-sm(t,3.4,4)),'215,225,245',12.5);
    pill('頭にいる',W/2,py0,sm(t,4,4.7)*(1-sm(t,7.4,8)),'255,210,120',12.5);
    pill('服にもいる',W/2,py0,sm(t,8,8.7)*(1-sm(t,11.8,12.3)),'140,240,220',12.5);
    pill('DNAの違いから年代をはかる',W/2,py0,sm(t,12.4,13.1)*(1-sm(t,16,16.5)),'205,225,255',12.5);
    pill('分子時計の推定(幅が広い)',W/2,py0,sm(t,16.4,17.1)*(1-sm(t,20,20.5)),'255,226,120',12.5);
    pill('服を着はじめた時期と重なる？',W/2,py0,sm(t,20.4,21.1),'190,255,200',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,230,245,.8)','right');
  }
});

S.push({
  id:'shark',pin:{t:12,text:'エイが増えた？'},hook:['大きなサメが減ると、','ホタテが消える？'],tag:'サメ・エイ・ホタテ',dur:24,
  title:'大きなサメが減ると、貝の漁まで消えた？',
  beats:[
    {t:0,text:'アメリカ東岸の<b>沿岸の海</b>'},
    {t:4.4,text:'約35年で<b>大きなサメ</b>が減った'},
    {t:8.4,text:'食べられていた<b>エイ</b>は…'},
    {t:12.4,text:'エイが<b>増えた</b>と推定'},
    {t:16.4,text:'ホタテが減り、<b>漁が終了</b>'},
    {t:20.4,text:'本当に<b>サメのせい</b>？'}
  ],
  more:'Myers らは、北米大西洋岸で約35年のあいだに、ほかのサメやエイを食べる大型のサメが減り、その獲物の14種のうち12種が増えたと報告しました。とくにアメリカアカエイ類のカウノーズ・レイが大きく増え、ノースカロライナのホタテ漁(100年つづいた)は2004年に終わりました。著者らは、頂点の捕食者の仲間がまるごと減ると、下の生きものに連鎖が起きると考えました。',
  caveat:'画面のサメ・エイ・ホタテの数と動きは模式図です。確認できたのは原著の本文までです。サメの減少は調査が少ない種もあり、貝の減少には乱獲・病気・生息地の破壊なども関わると著者自身が述べています。さらに Grubbs ら(2016, Scientific Reports)は、サメの減少とエイの増加、エイの増加と貝の減少の時期が合わず、エイの増え方も著者の見積もりより小さいとして、この連鎖に反論しました。決着していません。',
  source:{short:'Myers et al. 2007, Science',cite:'Myers, R. A., Baum, J. K., Shepherd, T. D., Powers, S. P., & Peterson, C. H. (2007). Cascading effects of the loss of apex predatory sharks from a coastal ocean. Science, 315(5820), 1846–1849. / 反論: Grubbs, R. D., et al. (2016). Critical assessment and ramifications of a purported marine trophic cascade. Scientific Reports, 6, 20970.',query:'Cascading effects of the loss of apex predatory sharks from a coastal ocean'},
  init(W,H){const r=rng(7771);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const sharks=Array.from({length:7},(_,i)=>({p:r()*6,sp:.35+r()*.3,y:.12+r()*.16,out:i<2?99:4.6+(i-2)*.7,amp:.3+r()*.1}));
    const rays=Array.from({length:14},(_,i)=>({p:r()*6,sp:.4+r()*.4,y:.42+r()*.18,on:i<3?1.6:12.2+(i-3)*.42,amp:.28+r()*.12,sz:.9+r()*.3,k:r()}));
    const sc=Array.from({length:16},(_,i)=>({x:.07+.86*(i+.5*r())/16,off:r()*.5,gone:16.6+r()*3}));
    return{top,hh,sharks,rays,sc}},
  draw(c,t,W,H,s){
    const {top,hh,sharks,rays,sc}=s;
    vgrad(c,0,0,W,H,[[0,'#050912'],[0.5,'#08202e'],[1,'#030609']]);
    // 海の領域
    vgrad(c,0,top,W,hh,[[0,'rgba(40,120,160,.35)'],[1,'rgba(8,40,70,.55)']]);
    c.strokeStyle='rgba(160,215,240,.35)';c.lineWidth=1;c.beginPath();c.moveTo(0,top);c.lineTo(W,top);c.stroke();
    const sea=top+hh*0.9;
    c.fillStyle='rgba(120,100,70,.45)';c.fillRect(0,sea,W,top+hh-sea);
    const fin=sm(t,.2,1.2);
    // サメ
    sharks.forEach(o=>{
      const a=fin*(1-sm(t,o.out,o.out+.9));if(a<=0.01)return;
      const ph=t*o.sp+o.p,x=W/2+Math.sin(ph)*W*(0.36+o.amp*0.2),y=top+hh*o.y+Math.sin(ph*1.7)*4,d=Math.cos(ph)>0?1:-1;
      c.save();c.translate(x,y);c.scale(d,1);c.globalAlpha=a;
      glow(c,0,0,26,'150,190,230',.25);
      c.fillStyle='rgba(150,175,205,.95)';c.beginPath();c.ellipse(0,0,17,5,0,0,TAU);c.fill();
      c.beginPath();c.moveTo(-4,-4);c.lineTo(2,-13);c.lineTo(5,-4);c.closePath();c.fill();
      c.beginPath();c.moveTo(-15,0);c.lineTo(-24,-8+Math.sin(t*5+o.p)*2);c.lineTo(-22,0);c.lineTo(-24,8+Math.sin(t*5+o.p)*2);c.closePath();c.fill();
      c.fillStyle='rgba(10,20,35,.9)';c.beginPath();c.arc(11,-1,1,0,TAU);c.fill();
      c.restore()});
    // エイ
    rays.forEach(o=>{
      const a=sm(t,o.on,o.on+.9);if(a<=0.01)return;
      const ph=t*o.sp+o.p,dive=sm(t,17,19.5);
      const x=W/2+Math.sin(ph)*W*o.amp*1.3,y=mix(top+hh*o.y+Math.sin(ph*1.6)*4,sea-9,dive*0.9),d=Math.cos(ph)>0?1:-1;
      const fl=Math.sin(t*4+o.p)*3;
      c.save();c.translate(x,y);c.scale(d*o.sz,o.sz);c.globalAlpha=a;
      glow(c,0,0,22,'255,200,120',.18);
      c.fillStyle='rgba(255,196,120,.92)';c.beginPath();c.moveTo(11,0);c.lineTo(-2,-8-fl);c.lineTo(-11,-1);c.lineTo(-2,8+fl);c.closePath();c.fill();
      c.strokeStyle='rgba(255,210,150,.9)';c.lineWidth=1;c.beginPath();c.moveTo(-11,0);c.lineTo(-22,2+Math.sin(t*3+o.p)*2);c.stroke();
      c.restore()});
    // ホタテ
    const sa=sm(t,1.4,2.4);
    sc.forEach(o=>{
      const a=sa*(1-sm(t,o.gone,o.gone+.7));if(a<=0.01)return;
      const x=o.x*W,y=sea+3;
      c.fillStyle='rgba(255,170,190,'+(0.9*a)+')';c.strokeStyle='rgba(255,215,225,'+a+')';c.lineWidth=.8;
      c.beginPath();c.arc(x,y,6,Math.PI,TAU);c.closePath();c.fill();c.stroke();
      for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(x,y);c.lineTo(x+k*2.2,y-5.5);c.stroke()}
      const e=sm(t,o.gone-.5,o.gone)*(1-sm(t,o.gone,o.gone+.7));if(e>0)glow(c,x,y-3,14,'255,230,170',.5*e)});
    // 漁が終わった印
    const en=sm(t,19,20);
    if(en>0){txt(c,'ホタテ漁 終了',W/2,sea+(top+hh-sea)*0.55,11,'rgba(255,225,170,'+en+')','center',900)}
    // 説明ピル
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(6,6,14,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('沿岸の海の食べる・食べられる',W/2,py0,sm(t,.4,1.2)*(1-sm(t,4,4.5)),'215,225,245',12.5);
    pill('大きなサメが減っていく',W/2,py0,sm(t,4.6,5.3)*(1-sm(t,8,8.4)),'190,210,240',12.5);
    pill('食べていたエイは？',W/2,py0,sm(t,8.5,9.2)*(1-sm(t,12,12.3)),'255,210,150',12.5);
    pill('エイが増えたと推定',W/2,py0,sm(t,12.4,13.1)*(1-sm(t,16,16.4)),'255,200,130',12.5);
    pill('ホタテがへり、漁が終わった',W/2,py0,sm(t,16.4,17.1)*(1-sm(t,20,20.4)),'255,200,215',12.5);
    pill('原因は本当にサメ？(反論あり)',W/2,py0,sm(t,20.4,21.1),'190,255,200',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,230,245,.8)','right');
  }
});

S.push({
  id:'dog',pin:{t:12.4,text:'分解が得意！'},hook:['犬の体は、人の','ごはんに合わせた？'],tag:'犬・オオカミ・ゲノム',dur:24,
  title:'犬の遺伝子に、デンプンの跡が残っている？',
  beats:[
    {t:0,text:'<b>オオカミ</b>と<b>犬</b>を比べた'},
    {t:4.4,text:'<b>36か所</b>に、選ばれた跡'},
    {t:8.4,text:'<b>10個</b>は消化・代謝の遺伝子'},
    {t:12.4,text:'犬は<b>デンプンを分解</b>しやすい'},
    {t:16.4,text:'<b>人のごはん</b>を食べはじめた？'},
    {t:20.4,text:'でも<b>農耕のあと</b>かも？'}
  ],
  more:'Axelsson らは、犬とオオカミのゲノムを読み比べて、約380万か所の違いから、家畜化のあいだに選ばれたらしい36の領域を見つけました。そのうち19の領域には脳の働きに関わる遺伝子があり、さらにデンプンの消化や脂肪の代謝に関わる遺伝子が10個ありました。著者らは、犬のほうがデンプンを消化しやすいことを示す機能の証拠も挙げ、肉食のオオカミと違って、デンプンの多い食事への適応が、犬の家畜化の早い段階の大事な一歩だったと考えました。',
  caveat:'画面の動物・遺伝子の位置・デンプンの粒は模式図です。確認できたのは原著の抄録までで、本文の数値(コピー数や酵素の活性)は確かめていないので出していません。デンプンへの適応がいつ起きたかは議論があります。Ollivier ら(2016, Royal Society Open Science)は、古代の犬13頭のDNAから、アミラーゼ遺伝子のコピーが増えたのは、少なくとも約7000年前(新石器時代の南東ヨーロッパ)からで、地域によって差があると報告しました。Arendt ら(2016, Heredity)は、この遺伝子の数が農耕の広がりと重なると述べ、家畜化の最初ではなく農耕と結びつく可能性を示しています。',
  source:{short:'Axelsson et al. 2013, Nature',cite:'Axelsson, E., Ratnakumar, A., Arendt, M.-L., et al. (2013). The genomic signature of dog domestication reveals adaptation to a starch-rich diet. Nature, 495, 360–364. / 関連: Ollivier, M., et al. (2016). Amy2B copy number variation reveals starch diet adaptations in ancient European dogs. Royal Society Open Science, 3(11), 160449. / Arendt, M., et al. (2016). Diet adaptation in dog reflects spread of prehistoric agriculture. Heredity, 117(5), 301–306.',query:'The genomic signature of dog domestication reveals adaptation to a starch-rich diet'},
  init(W,H){const r=rng(8801);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const n=36;const ticks=Array.from({length:n},(_,i)=>({x:.06+.88*(i+.15+r()*.7)/n,h:10+r()*8}));
    const idx=ticks.map((_,i)=>i);for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}
    idx.slice(0,10).forEach((v,k)=>{ticks[v].k=k+1});
    const grains=Array.from({length:22},()=>({x:.2+r()*.6,p:r()*4,sp:.22+r()*.12,sz:1.6+r()*1.4,side:r()<.5?-1:1}));
    return{top,hh,ticks,grains}},
  draw(c,t,W,H,s){
    const {top,hh,ticks,grains}=s;
    vgrad(c,0,0,W,H,[[0,'#07100f'],[0.55,'#0e2018'],[1,'#050a08']]);
    vgrad(c,0,top,W,hh,[[0,'rgba(60,110,90,.18)'],[1,'rgba(30,60,45,.3)']]);
    const gy=top+hh*0.9;
    c.strokeStyle='rgba(200,225,200,.22)';c.lineWidth=1;c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke();
    // ゲノム(模式図)
    const by=top+hh*0.2,bx0=16,bw=W-32;
    const ba=sm(t,.4,1.2);
    c.globalAlpha=ba;c.fillStyle='rgba(150,180,225,.4)';c.beginPath();c.roundRect(bx0,by,bw,8,4);c.fill();c.globalAlpha=1;
    ticks.forEach((o,i)=>{
      const a=sm(t,4.4+i*0.09,4.4+i*0.09+.4);if(a<=0.01)return;
      const x=bx0+o.x*bw;
      let e=0;if(o.k){e=sm(t,8.6+o.k*.25,8.6+o.k*.25+.5)}
      const col=e>0.5?'255,185,90':'150,205,255';
      c.strokeStyle='rgba('+col+','+(0.9*a)+')';c.lineWidth=e>0.5?2.2:1.4;c.beginPath();c.moveTo(x,by+4);c.lineTo(x,by-o.h*(1+e*.5));c.stroke();
      if(e>0.01)glow(c,x,by-o.h*.8,13,'255,185,90',.5*e)});
    // 動物
    const aa=sm(t,.2,1);
    const wx=W*0.24,dx=W*0.76,sc=2.5;
    c.globalAlpha=aa;
    const wph=t*2.2,dph=t*2.2+1;
    wolf(c,wx,gy,sc,1,Math.sin(t*.9)*0.3,'rgba(170,190,220,.95)');
    // 犬(垂れ耳・巻いたしっぽ)
    c.save();c.translate(dx,gy);c.scale(-sc,sc);
    const dc='rgba(255,196,120,.97)';
    c.strokeStyle=dc;c.fillStyle=dc;c.lineWidth=1.8;c.lineCap='round';c.shadowColor=dc;c.shadowBlur=9;
    c.beginPath();c.ellipse(0,-10,11,4.8,0,0,TAU);c.fill();
    [[-7,0],[-3,2],[5,3.5],[9,5.5]].forEach(l=>{const sw=Math.sin(t*.9+l[1])*1.5;c.beginPath();c.moveTo(l[0],-7);c.lineTo(l[0]+sw,0);c.stroke()});
    const wag=Math.sin(t*6)*2;
    c.beginPath();c.moveTo(-11,-11);c.quadraticCurveTo(-15,-17,-13+wag*.4,-21);c.stroke();
    c.beginPath();c.ellipse(13,-14,4.4,3.6,0,0,TAU);c.fill();
    c.beginPath();c.moveTo(16,-15);c.lineTo(21,-13);c.lineTo(16,-12);c.fill();
    c.beginPath();c.ellipse(11,-16,1.8,3.2,.5,0,TAU);c.fill();
    c.shadowBlur=0;c.fillStyle='#2a1a0a';c.beginPath();c.arc(15,-14.8,1,0,TAU);c.fill();
    c.restore();
    c.globalAlpha=1;
    txt(c,'オオカミ',wx,gy+13,10.5,'rgba(190,205,230,'+aa+')','center',900);
    txt(c,'犬',dx,gy+13,10.5,'rgba(255,215,160,'+aa+')','center',900);
    // デンプンの粒
    const ga=sm(t,12.4,13.2)*(1-sm(t,19.6,20.4));
    if(ga>0.01){
      const gt0=top+hh*0.36,gt1=gy-4;
      grains.forEach(o=>{
        const u=((t*o.sp+o.p)%1);
        const x=W*(0.5+o.side*(0.1+(o.x-.2)*.45*(0.3+u*.7)));
        const y=mix(gt0,gt1,u);
        const side=o.side>0?'dog':'wolf';
        const near=u>0.75;
        let a=ga;
        if(side==='wolf'&&near)a*=Math.max(0,1-(u-.75)*3);
        c.fillStyle='rgba(245,225,170,'+(0.9*a)+')';c.beginPath();c.arc(x,y,o.sz,0,TAU);c.fill();
        if(side==='dog'&&u>.8){const e=sm(u,.8,.9)*(1-sm(u,.95,1));glow(c,x,y,12,'255,190,90',.7*e*ga)}
      });
      // 犬のまわりの光
      const dg=ga*(0.6+0.25*Math.sin(t*3));
      glow(c,dx,gy-24,52,'255,190,90',.28*dg);
    }
    // 人(16.4〜)
    const ha=sm(t,16.4,17.3)*(1-sm(t,19.6,20.4));
    if(ha>0.01){
      const hx=W/2,hy=top+hh*0.33;
      c.globalAlpha=ha;
      glow(c,hx,hy+4,34,'255,150,80',.3);
      c.fillStyle='rgba(235,225,205,.95)';c.beginPath();c.arc(hx,hy-12,5,0,TAU);c.fill();
      c.beginPath();c.moveTo(hx-7,hy+14);c.quadraticCurveTo(hx,hy-8,hx+7,hy+14);c.closePath();c.fill();
      c.strokeStyle='rgba(235,225,205,.9)';c.lineWidth=2;c.beginPath();c.moveTo(hx+4,hy);c.lineTo(hx+14,hy+8);c.stroke();
      c.globalAlpha=1;
    }
    // いつ？ の時間軸(20.4〜)
    const ta=sm(t,20.4,21.2);
    if(ta>0.01){
      const ty=top+hh*0.55,x0=26,x1=W-26;
      c.globalAlpha=ta;
      c.strokeStyle='rgba(200,225,200,.6)';c.lineWidth=2;c.beginPath();c.moveTo(x0,ty);c.lineTo(x1,ty);c.stroke();
      const mk=(x,label,col)=>{c.fillStyle='rgba('+col+',1)';c.beginPath();c.arc(x,ty,5,0,TAU);c.fill();txt(c,label,x,ty-16,11,'rgba('+col+',1)','center',900)};
      mk(x0+8,'家畜化','190,215,255');mk(x1-8,'農耕','255,215,150');
      const q=0.6+0.4*Math.sin(t*4);
      txt(c,'どちら？',W/2,ty+22,14,'rgba(190,255,200,'+q+')','center',900);
      c.globalAlpha=1;
    }
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(6,6,14,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('オオカミと犬のゲノム',W/2,py0,sm(t,.4,1.2)*(1-sm(t,4,4.5)),'215,230,245',12.5);
    pill('選ばれた跡が36か所',W/2,py0,sm(t,4.6,5.3)*(1-sm(t,8,8.4)),'170,210,255',12.5);
    pill('10個はデンプン・脂肪の遺伝子',W/2,py0,sm(t,8.5,9.2)*(1-sm(t,12,12.3)),'255,200,130',12.5);
    pill('犬はデンプンを分解しやすい',W/2,py0,sm(t,12.4,13.1)*(1-sm(t,16,16.4)),'255,205,140',12.5);
    pill('人のごはんに合わせた？',W/2,py0,sm(t,16.4,17.1)*(1-sm(t,20,20.4)),'255,215,170',12.5);
    pill('いつ？ 反論あり',W/2,py0,sm(t,20.4,21.1),'190,255,200',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,230,245,.8)','right');
  }
});

S.push({
  id:'anole',pin:{t:12.4,text:'島ごとに別々！'},hook:['島を4回やり直すと、','同じ姿になる？'],tag:'島・トカゲ・収斂進化',dur:24,
  title:'4つの島で、同じ姿のトカゲが生まれた？',
  beats:[
    {t:0,text:'カリブの<b>4つの島</b>に、アノール'},
    {t:4.4,text:'<b>同じ6タイプ</b>が、島ごとにいる'},
    {t:8.4,text:'<b>家系図</b>を調べてみた'},
    {t:12.4,text:'同じタイプは<b>近い親戚じゃない</b>'},
    {t:16.4,text:'タイプの変化は<b>17回以上</b>'},
    {t:20.4,text:'進化は<b>くり返せる</b>？'}
  ],
  more:'Losos らは、キューバ・ヒスパニョーラ・ジャマイカ・プエルトリコの4つの島のアノールトカゲを調べました。樹冠の大型・草や低木・幹・幹から樹冠・幹から地面・小枝という6つの暮らし方(エコモルフ)のタイプが、ほぼどの島にもいます。ミトコンドリアDNAの家系図では、同じタイプどうしは、ほとんどの場合近い親戚ではなく、島ごとに別々に進化したと分かりました。タイプの間の乗りかえは少なくとも17回で、1回だけ生まれて広がったなら5回のはずなので、その考えは成り立ちません。著者らは、似た環境では歴史の偶然を超えて、よく似た結果になると述べています。',
  caveat:'画面のトカゲ・島の形・家系図は模式図で、6タイプは全部の島にそろった形で描いています。実際はジャマイカとプエルトリコには、いないタイプがあります。島ごとの進化の順序や家系図の形はちがい、「似ているが、細部まで同じではない」結果です。同じタイプが同じ島で2回生まれたのはごくまれで、著者は先にすんでいる種との競争が理由と考えています。確認できたのは原著の本文PDF(Smithsonian リポジトリの写し)の取得ツールによる要約までです。追って、Mahler ら(2013, Science 341:292)は、体の形の進化の「地形」が4つの島で非常によく似ていたと報告しています(抄録の要旨のみ確認)。',
  source:{short:'Losos et al. 1998, Science',cite:'Losos, J. B., Jackman, T. R., Larson, A., de Queiroz, K., & Rodríguez-Schettino, L. (1998). Contingency and determinism in replicated adaptive radiations of island lizards. Science, 279(5359), 2115–2118. / 関連: Mahler, D. L., Ingram, T., Revell, L. J., & Losos, J. B. (2013). Exceptional convergence on the macroevolutionary landscape in island lizard radiations. Science, 341(6143), 292–295.',query:'Contingency and determinism in replicated adaptive radiations of island lizards'},
  init(W,H){const r=rng(7312);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const isl=[{n:'キューバ',cx:78,cy:.28,rx:62,ry:15},{n:'ヒスパニョーラ',cx:212,cy:.3,rx:40,ry:19},{n:'ジャマイカ',cx:112,cy:.74,rx:30,ry:10},{n:'プエルトリコ',cx:292,cy:.7,rx:30,ry:10}];
    isl.forEach(o=>{o.liz=Array.from({length:6},(_,k)=>({k,a:r()*TAU,rr:.25+r()*.55,sp:.25+r()*.3,p:r()*6}))});
    const cols=['255,209,102','123,216,143','255,138,92','255,111,181','155,140,255','95,211,255'];
    const names=['樹冠','草','幹','幹〜樹冠','幹〜地面','小枝'];
    return{top,hh,isl,cols,names}},
  draw(c,t,W,H,s){
    const {top,hh,isl,cols,names}=s;
    vgrad(c,0,0,W,H,[[0,'#06101a'],[0.55,'#0a2230'],[1,'#040a10']]);
    vgrad(c,0,top-6,W,hh+16,[[0,'rgba(40,110,140,.16)'],[1,'rgba(20,60,80,.28)']]);
    const ih=hh*0.46;
    // 島
    isl.forEach((o,i)=>{
      const a=sm(t,.2+i*.25,1+i*.25);if(a<=0.01)return;
      const cx=o.cx,cy=top+hh*o.cy*0.7+6;
      c.globalAlpha=a;
      c.fillStyle='rgba(80,150,110,.38)';c.strokeStyle='rgba(150,225,170,.6)';c.lineWidth=1.3;
      c.beginPath();c.ellipse(cx,cy,o.rx,o.ry,i===0?-.08:.1,0,TAU);c.fill();c.stroke();
      const lab=sm(t,1.4+i*.2,2.2+i*.2);
      txt(c,o.n,cx,cy+o.ry+9,9.5,'rgba(210,235,225,'+(0.95*lab*a)+')','center',900);
      // トカゲ
      const col=sm(t,4.4+i*.3,5.4+i*.3);
      o.liz.forEach(l=>{
        const wob=t*l.sp+l.p;
        const lx=cx+Math.cos(l.a+wob*.3)*o.rx*l.rr*.9,ly=cy+Math.sin(l.a+wob*.3)*o.ry*l.rr*.9;
        const rgb=col>0.5?cols[l.k]:'205,215,205';
        const dir=Math.cos(l.a+wob*.3+Math.PI/2)>=0?1:-1;
        c.save();c.translate(lx,ly);c.scale(dir,1);
        c.fillStyle='rgba('+rgb+',.97)';c.strokeStyle='rgba('+rgb+',.97)';c.lineWidth=1.1;c.lineCap='round';
        c.beginPath();c.ellipse(0,0,3.2,1.5,0,0,TAU);c.fill();
        c.beginPath();c.arc(3.6,0,1.4,0,TAU);c.fill();
        c.beginPath();c.moveTo(-3,0);c.quadraticCurveTo(-6,-1.6+Math.sin(t*3+l.p),-8.5,0);c.stroke();
        c.restore();
        if(col>0.5)glow(c,lx,ly,8,rgb,.22*col*a);
      });
      c.globalAlpha=1;
    });
    // 凡例(4.4〜)
    const la=sm(t,5.2,6.2)*(1-sm(t,8.2,8.8));
    if(la>0.01){
      const ly=top+hh*0.62;
      names.forEach((n,k)=>{
        const x=W*(0.1+0.16*k)+6;
        c.fillStyle='rgba('+cols[k]+','+la+')';c.beginPath();c.arc(x-12,ly,3.4,0,TAU);c.fill();
        txt(c,n,x-6,ly,k>=3?8.5:9.5,'rgba(225,235,235,'+la+')','left',700);
      });
    }
    // 家系図(8.4〜)
    const ta=sm(t,8.4,9.4);
    if(ta>0.01){
      const ry=top+hh*0.64,by=top+hh*0.78,ty=top+hh*0.94;
      const cxs=[54,138,222,306];
      c.globalAlpha=ta;
      c.strokeStyle='rgba(215,230,240,.65)';c.lineWidth=1.6;
      c.beginPath();c.moveTo(cxs[0],ry);c.lineTo(cxs[3],ry);c.stroke();
      c.beginPath();c.moveTo(W/2,ry);c.lineTo(W/2,ry-8);c.stroke();
      const tips=[];
      cxs.forEach((cx,i)=>{
        c.beginPath();c.moveTo(cx,ry);c.lineTo(cx,by);c.stroke();
        for(let k=0;k<6;k++){
          const x=cx-30+k*12,y=ty;
          c.strokeStyle='rgba(215,230,240,.55)';c.lineWidth=1.1;
          c.beginPath();c.moveTo(cx,by);c.lineTo(x,y);c.stroke();
          const e=sm(t,9.8+i*.25+k*.05,10.6+i*.25+k*.05);
          const rgb=e>0.5?cols[k]:'200,210,215';
          c.fillStyle='rgba('+rgb+',1)';c.beginPath();c.arc(x,y,3.2,0,TAU);c.fill();
          if(e>0.5)glow(c,x,y,9,rgb,.35*ta);
          tips.push({x,y,k,i});
        }
        txt(c,['キューバ','ヒスパニョーラ','ジャマイカ','プエルトリコ'][i],cx,ty+14,8.5,'rgba(190,215,215,.9)','center',700);
      });
      // 同じ色をむすぶ点線(12.4〜): 近い親戚じゃない
      const da=sm(t,12.4,13.4)*(1-sm(t,19.6,20.4));
      if(da>0.01){
        c.setLineDash([3,3]);c.lineWidth=1;
        for(let k=0;k<6;k++){
          c.strokeStyle='rgba('+cols[k]+','+(0.75*da)+')';
          c.beginPath();
          const a0=tips.filter(p=>p.k===k);
          a0.forEach((p,j)=>{j?c.lineTo(p.x,p.y-9-k*2):c.moveTo(p.x,p.y-9-k*2)});
          c.stroke();
        }
        c.setLineDash([]);
      }
      // 17回(16.4〜)
      const ca=sm(t,16.4,17.2)*(1-sm(t,19.6,20.4));
      if(ca>0.01){
        for(let n=0;n<17;n++){
          const u=(t*0.9+n/17)%1;
          const i=n%4;const cx=cxs[i];
          const ox=cx+((n*37)%50)-25,oy=by+((n*13)%14);
          const rr=3+u*10;
          c.strokeStyle='rgba(255,230,140,'+(0.85*(1-u)*ca)+')';c.lineWidth=1.4;
          c.beginPath();c.arc(ox,oy,rr,0,TAU);c.stroke();
        }
      }
      c.globalAlpha=1;
    }
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(6,6,14,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    pill('カリブの4つの島',W/2,py0,sm(t,.4,1.2)*(1-sm(t,4,4.5)),'215,235,245',12.5);
    pill('同じ6タイプのトカゲ',W/2,py0,sm(t,4.6,5.3)*(1-sm(t,8,8.4)),'255,215,130',12.5);
    pill('島ごとの家系図',W/2,py0,sm(t,8.5,9.2)*(1-sm(t,12,12.3)),'170,215,255',12.5);
    pill('同じ色は、近い親戚じゃない',W/2,py0,sm(t,12.4,13.1)*(1-sm(t,16,16.4)),'255,210,150',12.5);
    pill('タイプの変化は17回以上',W/2,py0,sm(t,16.4,17.1)*(1-sm(t,20,20.4)),'255,230,150',12.5);
    pill('くり返せる？ 細部はちがう',W/2,py0,sm(t,20.4,21.1),'190,255,200',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,230,245,.8)','right');
  }
});

S.push({
  id:'taxi',pin:{t:12.4,text:'後ろが大きい！'},hook:['道を覚えた人の脳は、','形が変わる？'],tag:'脳・海馬・経験',dur:24,
  title:'ロンドンのタクシー運転手は、海馬の後ろが大きい？',
  beats:[
    {t:0,text:'入り組んだ街を覚える<b>タクシー運転手</b>'},
    {t:4.2,text:'運転手16人の脳を<b>MRI</b>で撮った'},
    {t:8.4,text:'<b>海馬</b>を、対照の人と比べた'},
    {t:12.4,text:'海馬の<b>後ろ側</b>が大きかった'},
    {t:16.4,text:'運転歴が長いほど<b>後ろが大きい</b>'},
    {t:20.4,text:'追跡で、<b>合格者</b>だけ増えた'}
  ],
  more:'Maguire らは、ロンドンの免許をもつタクシー運転手16人(男性・平均44歳・運転歴は平均14.3年)と、運転手でない男性50人の脳をMRIで比べました。海馬全体の大きさは両グループでほぼ同じでしたが、運転手は後ろ側(後部)の灰白質が両側で多く、前側は対照群のほうが大きめでした。右の後部は運転歴が長いほど大きい傾向もありました。著者は、海馬の後部が街の空間の記憶をたくわえ、必要に応じて変わるのだと考えています。のちの Woollett & Maguire (2011) は、訓練生79人を3〜4年追い、免許に合格した人だけ両側の後部海馬の灰白質が増えたと報告しています。',
  caveat:'画面の脳・海馬・散布図・棒は模式図で、実際の値や形ではありません。2000年の研究は、ある時点で運転手と対照群を比べた観察で、運転歴との関係は相関です(前側の差は補正すると確かめられず、運転歴が極端に長い1人は相関から除外)。「経験が脳を変えた」と言い切れるのは追跡研究を合わせた場合ですが、これも小さな男性だけの研究で、もともと変わりやすい人が合格した可能性を著者も残しています。合格者は、図形の遅延再生では対照群より成績が低く、記憶のトレードオフかもしれないとも述べられています。細胞で何が起きたかは、MRIでは分かりません。',
  source:{short:'Maguire et al. 2000, PNAS',cite:'Maguire, E. A., Gadian, D. G., Johnsrude, I. S., Good, C. D., Ashburner, J., Frackowiak, R. S. J., & Frith, C. D. (2000). Navigation-related structural change in the hippocampi of taxi drivers. Proceedings of the National Academy of Sciences, 97(8), 4398–4403. https://doi.org/10.1073/pnas.070039597 / 追跡: Woollett, K., & Maguire, E. A. (2011). Acquiring "the Knowledge" of London\'s layout drives structural brain changes. Current Biology, 21(24), 2109–2114.',query:'Navigation-related structural change in the hippocampi of taxi drivers'},
  init(W,H){const r=rng(5521);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const nodes=Array.from({length:26},()=>({x:18+r()*(W-36),y:top+14+r()*(hh-40)}));
    const edges=[];
    nodes.forEach((a,i)=>{const d=nodes.map((b,j)=>({j,d:Math.hypot(a.x-b.x,a.y-b.y)})).filter(o=>o.j!==i).sort((p,q)=>p.d-q.d).slice(0,3);d.forEach(o=>{if(i<o.j||r()<.5)edges.push([i,o.j])})});
    const route=[3,7,12,5,18,9,22,14].map(k=>k%nodes.length).map(k=>[nodes[k].x,nodes[k].y]);
    const pts=Array.from({length:14},(_,i)=>{const u=i/13;return{x:u*0.92+0.04+(r()-.5)*.05,y:0.2+u*0.55+(r()-.5)*0.3}});
    return{top,hh,nodes,edges,route,pts}},
  draw(c,t,W,H,s){
    const {top,hh,nodes,edges,route,pts}=s;
    vgrad(c,0,0,W,H,[[0,'#0a0d1c'],[0.55,'#14122a'],[1,'#07060f']]);
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(6,6,14,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    // A: 街の道(0〜4.2)。以後は薄く
    const ca=sm(t,.1,1)*(1-0.92*sm(t,4.2,5));
    if(ca>0.01){
      c.lineWidth=1;c.strokeStyle='rgba(150,170,230,'+(0.35*ca)+')';
      edges.forEach(e=>{c.beginPath();c.moveTo(nodes[e[0]].x,nodes[e[0]].y);c.lineTo(nodes[e[1]].x,nodes[e[1]].y);c.stroke()});
      nodes.forEach(n=>{c.fillStyle='rgba(190,205,255,'+(0.5*ca)+')';c.beginPath();c.arc(n.x,n.y,1.8,0,TAU);c.fill()});
      const u=clamp((t-0.8)/3.2);
      if(u>0){
        c.strokeStyle='rgba(255,215,110,'+(0.85*ca)+')';c.lineWidth=2;c.beginPath();
        const N=40;for(let i=0;i<=N*u;i++){const p=polyAt(route,i/N);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke();
        const q=polyAt(route,u);glow(c,q[0],q[1],16,'255,215,110',0.7*ca);c.fillStyle='rgba(255,240,180,'+ca+')';c.beginPath();c.arc(q[0],q[1],3.4,0,TAU);c.fill();
      }
    }
    // B〜D: 脳と海馬の比較(4.2〜16.4)
    const ba=sm(t,4.2,5.2)*(1-sm(t,16,16.6));
    if(ba>0.01){
      const g=sm(t,8.6,12.2);
      const cy=top+hh*0.4;
      const panels=[{cx:88,drv:true,lab:'運転手 16人'},{cx:272,drv:false,lab:'運転手でない人'}];
      panels.forEach(p=>{
        c.globalAlpha=ba;
        c.strokeStyle='rgba(190,175,240,.55)';c.lineWidth=1.4;c.beginPath();c.ellipse(p.cx,cy,60,42,0,0,TAU);c.stroke();
        c.strokeStyle='rgba(190,175,240,.25)';c.lineWidth=1;
        c.beginPath();c.arc(p.cx-14,cy-16,14,3.4,5.6);c.stroke();c.beginPath();c.arc(p.cx+18,cy-14,12,3.6,5.9);c.stroke();c.beginPath();c.arc(p.cx+2,cy-24,10,3.5,5.7);c.stroke();
        // 海馬
        for(let i=0;i<=28;i++){
          const u=i/28;const x=p.cx-36+u*72,y=cy+12-Math.sin(u*Math.PI)*12+(u>.6?(u-.6)*14:0);
          const post=clamp(1-u/0.55),ant=clamp((u-0.45)/0.55);
          const w=p.drv?6+g*(4.4*post-2.2*ant):6+g*(1.6*ant);
          const col=lerpColor([90,230,210],[255,190,100],u);
          c.fillStyle=col;c.globalAlpha=ba*0.95;c.beginPath();c.arc(x,y,w*0.5+0.5,0,TAU);c.fill();
        }
        c.globalAlpha=ba;
        txt(c,p.lab,p.cx,cy+58,11,'rgba(225,230,245,'+ba+')','center',900);
        txt(c,'後ろ',p.cx-36,cy+34,9,'rgba(110,235,215,'+(0.9*ba)+')','center',700);
        txt(c,'前',p.cx+36,cy+34,9,'rgba(255,200,120,'+(0.9*ba)+')','center',700);
        c.globalAlpha=1;
      });
      // 後部の光(12.4〜)
      const pu=sm(t,12.4,13.2)*(1-sm(t,16,16.5));
      if(pu>0.01){const q=0.6+0.4*Math.sin(t*5);glow(c,88-28,cy+10,34,'110,245,220',0.55*pu*q)}
    }
    // E: 運転歴と後部の大きさ(16.4〜20.4)
    const ea=sm(t,16.4,17.2)*(1-sm(t,20,20.6));
    if(ea>0.01){
      const x0=46,x1=W-28,y0=top+hh-22,y1=top+18;
      c.strokeStyle='rgba(200,210,240,'+(0.6*ea)+')';c.lineWidth=1.2;c.beginPath();c.moveTo(x0,y1);c.lineTo(x0,y0);c.lineTo(x1,y0);c.stroke();
      txt(c,'運転歴 →',x1,y0+13,10,'rgba(225,230,245,'+ea+')','right',700);
      txt(c,'右の後ろ側',x0-6,y1-8,10,'rgba(110,235,215,'+ea+')','left',700);
      const n=Math.floor(pts.length*sm(t,17,19.4)+0.001);
      pts.forEach((p,i)=>{if(i>=n)return;const x=mix(x0,x1,p.x),y=mix(y0,y1,p.y);
        glow(c,x,y,9,'110,245,220',0.3*ea);c.fillStyle='rgba(150,255,235,'+ea+')';c.beginPath();c.arc(x,y,3,0,TAU);c.fill()});
      const la=sm(t,19,19.8);
      if(la>0){c.strokeStyle='rgba(255,215,110,'+(0.9*la*ea)+')';c.lineWidth=2;c.setLineDash([5,4]);c.beginPath();c.moveTo(x0+6,mix(y0,y1,0.22));c.lineTo(x1-4,mix(y0,y1,0.72));c.stroke();c.setLineDash([])}
    }
    // F: 追跡(20.4〜24)
    const fa=sm(t,20.4,21.2);
    if(fa>0.01){
      const y0=top+hh-26,yh=hh*0.5;
      const G=[{n:'合格',k:'39人',cx:70,up:.3,col:'110,245,220'},{n:'不合格',k:'20人',cx:180,up:0,col:'200,200,225'},{n:'対照',k:'31人',cx:290,up:0,col:'200,200,225'}];
      const m=sm(t,21.6,23.2);
      G.forEach(o=>{
        const yA=y0-yh*0.42,yB=yA-yh*o.up*m;
        c.strokeStyle='rgba('+o.col+','+(0.55*fa)+')';c.lineWidth=2;c.beginPath();c.moveTo(o.cx,yA);c.lineTo(o.cx,yB);c.stroke();
        c.strokeStyle='rgba('+o.col+','+(0.8*fa)+')';c.beginPath();c.arc(o.cx,yA,5,0,TAU);c.stroke();
        if(o.up>0)glow(c,o.cx,yB,22,o.col,0.6*fa*m);
        c.fillStyle='rgba('+o.col+','+fa+')';c.beginPath();c.arc(o.cx,yB,5,0,TAU);c.fill();
        txt(c,o.n+' '+o.k,o.cx,y0+14,11,'rgba(225,230,245,'+fa+')','center',900);
      });
      txt(c,'○ 始め → ● 3〜4年後',W/2,top+6,10,'rgba(225,230,245,'+(0.85*fa)+')','center',700);
    }
    pill('入り組んだ街の道',W/2,py0,sm(t,.4,1.2)*(1-sm(t,4,4.5)),'215,225,255',12.5);
    pill('MRIで脳の形を見る',W/2,py0,sm(t,4.6,5.3)*(1-sm(t,8,8.4)),'200,185,255',12.5);
    pill('海馬(場所の記憶)',W/2,py0,sm(t,8.5,9.2)*(1-sm(t,12,12.3)),'160,245,230',12.5);
    pill('後ろ側だけ大きい',W/2,py0,sm(t,12.4,13.1)*(1-sm(t,14.2,14.6)),'130,250,225',12.5);
    pill('海馬ぜんたいは同じ',W/2,py0,sm(t,14.6,15.2)*(1-sm(t,16,16.4)),'255,215,140',12.5);
    pill('長いほど大きい(相関)',W/2,py0,sm(t,16.6,17.3)*(1-sm(t,20,20.4)),'255,225,150',12.5);
    pill('訓練生79人を追跡',W/2,py0,sm(t,20.4,21.1)*(1-sm(t,22.6,23)),'215,225,255',12.5);
    pill('経験で育つ？',W/2,py0,sm(t,23,23.5),'190,255,200',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,230,245,.8)','right');
  }
});

S.push({
  id:'epas1',pin:{t:12.4,text:'デニソワ人と同じ！'},hook:['高地で生きる遺伝子は、','別の人類の贈り物？'],tag:'進化・混血・高地',dur:24,
  title:'チベット人の高地の遺伝子は、デニソワ人に近い？',
  beats:[
    {t:0,text:'空気のうすい<b>高地</b>で暮らす人びと'},
    {t:4.2,text:'低酸素の遺伝子<b>EPAS1</b>を40人ずつ読んだ'},
    {t:8.4,text:'チベット人の型は、<b>漢民族の40人には無かった</b>'},
    {t:12.4,text:'絶滅した<b>デニソワ人</b>と同じ型だった'},
    {t:16.4,text:'近いのは、現代人より<b>デニソワ人</b>'},
    {t:20.4,text:'混血で受けついだ？ ほかの説明も<b>残る</b>'}
  ],
  more:'Huerta-Sánchez らは、低酸素への反応にかかわる遺伝子 EPAS1 のまわりを、チベット人40人と漢民族40人で詳しく読みました。EPAS1 は、すでにチベット人で強い自然選択を受けたと知られていた遺伝子です。チベット人に多い型の一部(5つの変異の並び)は、漢民族の40人には見つからず、絶滅した人類デニソワ人の型と同じでした。特に違いが大きい20か所のうち15か所がデニソワ人の型と一致し、型どうしの近さを調べると、チベット人の型は現代人のどの型よりデニソワ人の型に近いという結果でした。著者らは、ふつうの新しい突然変異よりも、デニソワ人か、その近い仲間からの混血(遺伝子の流入)でこの型が入ったと考えるのが合うと述べています。',
  caveat:'画面の遺伝子の並び・ネットワークは模式図で、実際の塩基配列ではありません。論文は「デニソワ人そのもの」ではなく「デニソワ人に似た(Denisovan-like)」DNAと書き、ゲノム全体ではデニソワ人の混血の増えは明確に出ていません。推定には突然変異率などの仮定が入り、サンプルも小さいため、著者自身も、別の説明(未知の集団からの混血など)の余地を残しています。この論文は、この型が高地で有利に働く仕組みまでは測っていません。',
  source:{short:'Huerta-Sánchez et al. 2014, Nature',cite:'Huerta-Sánchez, E., Jin, X., Asan, Bianba, Z., Peter, B. M., Vinckenbosch, N., … Nielsen, R. (2014). Altitude adaptation in Tibetans caused by introgression of Denisovan-like DNA. Nature, 512(7513), 194–197. https://doi.org/10.1038/nature13408',query:'Altitude adaptation in Tibetans caused by introgression of Denisovan-like DNA'},
  init(W,H){const r=rng(7741);
    const top=Math.max(H*0.175,132),hh=H*0.5;
    const dust=Array.from({length:16},()=>({x:r()*W,y:top+r()*hh,v:4+r()*8,p:r()*6}));
    const ridge=[[0,.78],[.12,.62],[.24,.7],[.38,.34],[.5,.18],[.62,.4],[.76,.3],[.88,.56],[1,.66]];
    const hum=Array.from({length:8},(_,i)=>({x:34+(i%4)*26+(r()-.5)*8,y:0.3+Math.floor(i/4)*0.32+(r()-.5)*0.1}));
    return{top,hh,dust,ridge,hum}},
  draw(c,t,W,H,s){
    const {top,hh,dust,ridge,hum}=s;
    vgrad(c,0,0,W,H,[[0,'#0b1024'],[0.55,'#14122a'],[1,'#07060f']]);
    const pill=(str,x,y,a,col,size)=>{if(a<=0)return;c.font='900 '+size+'px "Noto Sans JP",sans-serif';const w=c.measureText(str).width+16;
      c.fillStyle='rgba(6,6,14,'+(0.8*a)+')';c.beginPath();c.roundRect(x-w/2,y-size*0.85,w,size*1.7,size*0.85);c.fill();
      txt(c,str,x,y+0.5,size,'rgba('+col+','+a+')','center',900)};
    const py0=Math.max(H*0.145,115);
    const base=top+hh-8;
    // A: 高い山とうすい空気(0〜4.2)
    const ca=sm(t,.1,1)*(1-0.92*sm(t,4.2,5));
    if(ca>0.01){
      c.fillStyle='rgba(120,140,210,'+(0.22*ca)+')';c.beginPath();c.moveTo(0,base);
      ridge.forEach(p=>c.lineTo(p[0]*W,top+p[1]*hh));c.lineTo(W,base);c.closePath();c.fill();
      c.strokeStyle='rgba(190,205,255,'+(0.6*ca)+')';c.lineWidth=1.6;c.beginPath();
      ridge.forEach((p,i)=>i?c.lineTo(p[0]*W,top+p[1]*hh):c.moveTo(p[0]*W,top+p[1]*hh));c.stroke();
      dust.forEach(d=>{const y=top+((d.y-top-d.v*t)%hh+hh)%hh;c.fillStyle='rgba(200,215,255,'+(0.35*ca)+')';c.beginPath();c.arc(d.x+Math.sin(t+d.p)*6,y,1.3,0,TAU);c.fill()});
    }
    // B〜D: 遺伝子の型の比較(4.2〜16.4)
    const ba=sm(t,4.2,5.2)*(1-sm(t,16,16.6));
    if(ba>0.01){
      const x0=100,x1=W-18,ys=[top+hh*0.2,top+hh*0.44,top+hh*0.68];
      const rows=[{y:ys[0],lab:'漢民族 40人',t0:8.4,mine:false},{y:ys[1],lab:'チベット人 40人',t0:4.6,mine:true},{y:ys[2],lab:'デニソワ人',t0:12.4,mine:true}];
      txt(c,'EPAS1 のまわり',(x0+x1)/2,top+2,10,'rgba(225,230,245,'+(0.8*ba)+')','center',700);
      const dx=i=>x0+28+i*((x1-x0-56)/4);
      rows.forEach((o,ri)=>{
        const a=sm(t,o.t0,o.t0+0.8)*ba;if(a<=0.01)return;
        txt(c,o.lab,10,o.y+4,11,'rgba(225,230,245,'+a+')','left',900);
        c.strokeStyle='rgba(170,185,235,'+(0.5*a)+')';c.lineWidth=2;c.beginPath();c.moveTo(x0,o.y);c.lineTo(x1,o.y);c.stroke();
        for(let i=0;i<5;i++){
          const x=dx(i);
          if(o.mine){
            const den=ri===2;const col=den?'255,170,90':'255,215,110';
            glow(c,x,o.y,13,col,0.45*a);c.fillStyle='rgba('+col+','+a+')';c.beginPath();c.arc(x,o.y,5,0,TAU);c.fill();
          }else{
            c.strokeStyle='rgba(170,180,210,'+(0.75*a)+')';c.lineWidth=1.4;c.beginPath();c.arc(x,o.y,4.6,0,TAU);c.stroke();
          }
        }
      });
      // 一致の線(12.4〜)
      const la=sm(t,12.6,13.6)*ba;
      if(la>0.01){
        for(let i=0;i<5;i++){
          const x=dx(i);c.strokeStyle='rgba(255,200,110,'+(0.8*la)+')';c.lineWidth=1.6;c.setLineDash([3,3]);
          c.beginPath();c.moveTo(x,ys[1]+7);c.lineTo(x,ys[2]-7);c.stroke();c.setLineDash([]);
        }
        const q=0.7+0.3*Math.sin(t*5);glow(c,(x0+x1)/2,ys[1]+(ys[2]-ys[1])/2,60,'255,190,100',0.3*la*q);
        txt(c,'5つの変異の並びが同じ',(x0+x1)/2,ys[2]+26,11,'rgba(255,225,160,'+la+')','center',900);
      }
      if(t>=8.4){const na=sm(t,9.4,10.2)*ba;txt(c,'漢民族には無かった',x1,ys[0]-14,10,'rgba(200,210,235,'+na+')','right',700)}
    }
    // E: 型の近さ(16.4〜20.4)
    const ea=sm(t,16.4,17.2)*(1-sm(t,20,20.6));
    if(ea>0.01){
      const cy=top+hh*0.45;const tib={x:212,y:cy},den={x:306,y:cy};
      hum.forEach(h=>{const x=h.x,y=top+h.y*hh+hh*0.1;
        c.strokeStyle='rgba(150,165,205,'+(0.35*ea)+')';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+12,cy);c.stroke();
        c.fillStyle='rgba(175,185,215,'+(0.85*ea)+')';c.beginPath();c.arc(x,y,3.2,0,TAU);c.fill()});
      txt(c,'現代人の型',76,top+hh*0.1-6,10,'rgba(200,210,235,'+ea+')','center',700);
      c.strokeStyle='rgba(150,165,205,'+(0.6*ea)+')';c.lineWidth=1.6;c.setLineDash([5,4]);c.beginPath();c.moveTo(110,cy);c.lineTo(tib.x-8,cy);c.stroke();c.setLineDash([]);
      txt(c,'遠い',160,cy-9,10,'rgba(200,210,235,'+ea+')','center',700);
      const u=sm(t,17.4,18.6);
      c.strokeStyle='rgba(255,200,110,'+(0.95*ea)+')';c.lineWidth=2.4;c.beginPath();c.moveTo(tib.x+8,cy);c.lineTo(tib.x+8+(den.x-tib.x-16)*u,cy);c.stroke();
      glow(c,tib.x,cy,22,'255,215,110',0.55*ea);c.fillStyle='rgba(255,225,130,'+ea+')';c.beginPath();c.arc(tib.x,cy,6,0,TAU);c.fill();
      glow(c,den.x,cy,26,'255,170,90',0.55*ea*u);c.fillStyle='rgba(255,180,100,'+ea+')';c.beginPath();c.arc(den.x,cy,6,0,TAU);c.fill();
      txt(c,'チベット人',tib.x,cy+24,10,'rgba(255,230,160,'+ea+')','center',900);
      txt(c,'デニソワ人',den.x,cy+24,10,'rgba(255,200,140,'+ea+')','center',900);
      txt(c,'近い',(tib.x+den.x)/2,cy-10,10,'rgba(255,225,160,'+(ea*u)+')','center',900);
      const ka=sm(t,18.8,19.6)*ea;
      txt(c,'目立って違う20か所のうち 15か所が一致',W/2,cy+hh*0.36,11,'rgba(255,235,190,'+ka+')','center',900);
    }
    // F: 混血?(20.4〜24)
    const fa=sm(t,20.4,21.2);
    if(fa>0.01){
      const cy=top+hh*0.42;const den={x:80,y:cy},tib={x:280,y:cy};
      const m=sm(t,21,22.6);
      glow(c,den.x,cy,26,'255,170,90',0.5*fa);c.fillStyle='rgba(255,180,100,'+fa+')';c.beginPath();c.arc(den.x,cy,7,0,TAU);c.fill();
      glow(c,tib.x,cy,26,'255,215,110',0.5*fa);c.fillStyle='rgba(255,225,130,'+fa+')';c.beginPath();c.arc(tib.x,cy,7,0,TAU);c.fill();
      txt(c,'デニソワ人',den.x,cy+26,11,'rgba(255,205,150,'+fa+')','center',900);
      txt(c,'チベット人',tib.x,cy+26,11,'rgba(255,230,160,'+fa+')','center',900);
      c.strokeStyle='rgba(255,210,130,'+(0.9*fa)+')';c.lineWidth=2.2;c.setLineDash([6,5]);c.beginPath();c.moveTo(den.x+12,cy);c.lineTo(den.x+12+(tib.x-den.x-24)*m,cy);c.stroke();c.setLineDash([]);
      for(let i=0;i<5;i++){const v=(t*0.35+i/5)%1;if(m<0.95)break;const x=mix(den.x+14,tib.x-14,v);glow(c,x,cy,8,'255,215,130',0.6*fa);}
      txt(c,'?',(den.x+tib.x)/2,cy-12,22,'rgba(255,240,190,'+(fa*m)+')','center',900);
      const oa=sm(t,22.4,23.2);
      txt(c,'ほかの説明も、まだ残る',W/2,cy+hh*0.36,12,'rgba(225,230,245,'+oa+')','center',900);
    }
    pill('空気のうすい高地',W/2,py0,sm(t,.4,1.2)*(1-sm(t,4,4.5)),'215,225,255',12.5);
    pill('EPAS1(低酸素の遺伝子)',W/2,py0,sm(t,4.6,5.3)*(1-sm(t,8,8.4)),'255,225,150',12.5);
    pill('漢民族と比べる',W/2,py0,sm(t,8.5,9.2)*(1-sm(t,12,12.3)),'200,210,240',12.5);
    pill('絶滅した人類と同じ型',W/2,py0,sm(t,12.4,13.1)*(1-sm(t,16,16.4)),'255,200,130',12.5);
    pill('型の近さ(ネットワーク)',W/2,py0,sm(t,16.6,17.3)*(1-sm(t,20,20.4)),'255,225,150',12.5);
    pill('混血で入った?',W/2,py0,sm(t,20.4,21.1)*(1-sm(t,22.6,23)),'255,215,140',12.5);
    pill('仮説。決着ではない',W/2,py0,sm(t,23,23.5),'190,255,200',12.5);
    txt(c,'模式図',W-12,top+hh+10,10,'rgba(225,230,245,.8)','right');
  }
});

window.SCENES=[S[74],S[73],S[72],S[71],S[70],S[69],S[68],S[67],S[66],S[65],S[64],S[63],S[62],S[61],S[60],S[59],S[58],S[57],S[56],S[55],S[54],S[53],S[52],S[51],S[50],S[49],S[48],S[47],S[46],S[45],S[44],S[43],S[42],S[41],S[40],S[39],S[38],S[37],S[36],S[35],S[34],S[33],S[32],S[31],S[30],S[29],S[28],S[27],S[26],S[25],S[24],S[23],S[22],S[21],S[20],S[19],S[18],S[17],S[16],S[15],S[14],S[13],S[12],S[10],S[0],S[1],S[2],S[3],S[4],S[5],S[6],S[7],S[8],S[11],S[9]];
})();
