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
      glow(c,x,y,12,'255,140,70',0.4*a);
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
    txt(c,n,180,H*0.645,19,'rgba(200,255,225,'+(0.95*(1-sm(t,12,14)))+')','center',900);
    txt(c,'個の腸内細菌',180,H*0.645+20,10,'rgba(200,255,225,'+(0.7*(1-sm(t,12,14)))+')','center');
    if(t>16)txt(c,'腸でつくられる化学物質(セロトニンなど)',180,H*0.645,11,'rgba(225,175,255,'+sm(t,16,18)+')','center');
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
    const bx=292,by=H*0.645;
    c.strokeStyle='rgba(210,170,255,.5)';c.lineWidth=1.2;c.beginPath();c.ellipse(bx,by,34,22,0,0,TAU);c.stroke();
    const n=Math.round(4+22*sm(t,10.5,14));
    c.globalCompositeOperation='lighter';
    s.rec.slice(0,n).forEach(r=>glow(c,bx+Math.cos(r.a)*r.d*1.3,by+Math.sin(r.a)*r.d*.8,5,'200,140,255',0.6+0.4*Math.sin(t*3+r.p)));
    c.globalCompositeOperation='source-over';
    txt(c,'脳の受容体',bx,by+34,9,'rgba(220,190,255,.85)','center');
    txt(c,t<10.5?'ふつうのオス':'遺伝子を足したオス',20,H*0.645,11,t<10.5?'rgba(190,200,255,.85)':'rgba(255,170,215,.95)','left');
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
    const ly=H*0.645;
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
  id:'otter',pin:{t:14,text:'海の森が消えた！'},hook:['ラッコがいない島の','海の森はどうなる？'],tag:'海のつながり',dur:24,
  title:'ラッコのいる島といない島で、海の中は違う？',
  beats:[
    {t:0,text:'アリューシャンの<b>2つの島</b>の海中'},
    {t:5,text:'左は<b>ラッコがいる</b>島'},
    {t:9,text:'右は<b>いない</b>島。ウニが多い'},
    {t:14,text:'ウニが<b>海藻を食べつくす</b>'},
    {t:19,text:'ラッコが<b>ウニを抑える</b>、と報告'}
  ],
  more:'アリューシャン列島西部で、ラッコがいる島といない島の浅い海を比べた研究です。ラッコはウニなどの草食の無脊椎動物を食べて数を抑えます。ラッコがいない島ではウニが増え、海藻の林(ケルプ)が食べ尽くされていました。海藻の林は魚や島の動物のエサの土台なので、ラッコの有無が海辺の生き物全体に響く、と論文は述べています。',
  caveat:'これは模式図です。ウニの数や時間の流れは実際の数字ではありません。論文は「ラッコのいる島といない島を比べた」観察で、同じ島を前後で追った実験ではありません(私が確認できたのは抄録までで、本文は未確認)。のちの研究(Estes ら 1998)では、アラスカ西部でラッコが急減し、シャチの捕食が原因の可能性が示され、ウニ増加と海藻の林の減少が起きたとされています。',
  source:{short:'Estes & Palmisano 1974, Science',cite:'Estes, J.A. & Palmisano, J.F. (1974). Sea otters: their role in structuring nearshore communities. Science, 185(4156), 1058–1060. doi:10.1126/science.185.4156.1058',query:'Sea otters: their role in structuring nearshore communities Estes Palmisano 1974'},
  init(W,H){const r=rng(31);
    return{
      kelpL:Array.from({length:7},(_,i)=>({x:10+i*24+r()*8,h:70+r()*40,p:r()*6})),
      kelpR:Array.from({length:7},(_,i)=>({x:192+i*24+r()*8,h:70+r()*40,p:r()*6,te:9.5+i*0.7})),
      urL:Array.from({length:4},(_,i)=>({x:20+i*40+r()*14,p:r()*6})),
      urR:Array.from({length:22},(_,i)=>({x:190+r()*160,p:r()*6,t0:6+i*0.45}))
    }},
  draw(c,t,W,H,s){
    const top=H*0.17,fl=H*0.55;
    vgrad(c,0,0,W,H,[[0,'#0a3a55'],[0.6,'#04162a'],[1,'#020a14']]);
    c.globalCompositeOperation='lighter';glow(c,W/2,top,W*0.6,'120,200,230',0.12);c.globalCompositeOperation='source-over';
    // 海底
    vgrad(c,0,fl-6,W,H*0.06,[[0,'#2b2a22'],[1,'#0a0906']]);
    // 区切り
    c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1;c.setLineDash([4,4]);c.beginPath();c.moveTo(W/2,top);c.lineTo(W/2,fl+12);c.stroke();c.setLineDash([]);
    txt(c,'ラッコがいる島',W/4,top+10,11,'rgba(180,240,255,.95)','center');
    txt(c,'ラッコがいない島',W*3/4,top+10,11,'rgba(255,200,170,.95)','center');
    const kelp=(k,h,col)=>{
      if(h<2)return;
      c.strokeStyle=col;c.lineWidth=2.4;c.lineCap='round';
      c.beginPath();c.moveTo(k.x,fl-4);
      const n=6;
      for(let i=1;i<=n;i++){const u=i/n;c.lineTo(k.x+Math.sin(t*1.2+k.p+u*3)*5*u,fl-4-h*u)}
      c.stroke();
    };
    s.kelpL.forEach(k=>kelp(k,k.h*(1),'hsl(120,45%,38%)'));
    s.kelpR.forEach(k=>kelp(k,k.h*(1-sm(t,k.te,k.te+4)),'hsl(100,40%,34%)'));
    const urchin=(x,y,sc)=>{
      c.fillStyle='#8a3fb0';c.beginPath();c.arc(x,y,4*sc,0,TAU);c.fill();
      c.strokeStyle='#b070d8';c.lineWidth=1;
      for(let a=0;a<8;a++){const an=-Math.PI+a*Math.PI/7;c.beginPath();c.moveTo(x+Math.cos(an)*4*sc,y+Math.sin(an)*4*sc);c.lineTo(x+Math.cos(an)*7*sc,y+Math.sin(an)*7*sc);c.stroke()}
    };
    s.urL.forEach(u=>urchin(u.x,fl+2,1));
    s.urR.forEach(u=>{if(t<u.t0)return;const e=sm(t,u.t0,u.t0+1.5);urchin(u.x,fl+2-(1-e)*6,e)});
    // ラッコ(左)
    if(t>=4){
      const e=sm(t,4,6),ox=mix(-20,W/4,e)+Math.sin(t*0.8)*6,oy=top+34+Math.sin(t*1.3)*3;
      c.fillStyle='#b58a5a';c.beginPath();c.ellipse(ox,oy,16,6,0,0,TAU);c.fill();
      c.beginPath();c.arc(ox+14,oy-3,5,0,TAU);c.fill();
      c.fillStyle='#e9d3b0';c.beginPath();c.arc(ox+15,oy-4,3,0,TAU);c.fill();
    }
    // 数表示
    const nR=s.urR.filter(u=>t>=u.t0).length;
    txt(c,'ウニ(模式)',W*3/4,fl+H*0.06,10,'rgba(210,170,240,.9)','center');
    if(t>=14){const a=sm(t,14,16);txt(c,'海藻がほとんどない',W*3/4,(top+fl)/2,13,'rgba(255,210,170,'+a+')','center')}
    if(t>=5){const a=sm(t,5,7);txt(c,'海藻の林が残る',W/4,(top+fl)/2+20,12,'rgba(180,250,200,'+a+')','center')}
  }
});

S.push({
  id:'bat',pin:{t:14,text:'お返しした！'},hook:['血を分けてくれた','相手を覚えている？'],tag:'仲間のつながり',dur:24,
  title:'吸血コウモリは、血を分け合う相手を選ぶ？',
  beats:[
    {t:0,text:'木のうろの<b>ねぐら</b>、夜のおわり'},
    {t:5,text:'満腹の1匹が、空腹の仲間に<b>血を分ける</b>'},
    {t:10,text:'べつの晩、<b>立場が逆</b>に'},
    {t:14,text:'今度は、<b>もらった側が分ける</b>'},
    {t:19,text:'血縁と<b>お返し</b>が効く、と報告'}
  ],
  more:'中米コスタリカで野生の吸血コウモリを観察した研究です。吸血コウモリは、吸った血を吐き戻して仲間に分けることがあります。分け合いは、血縁の近さと、お返しをする機会の多さの両方に、それぞれ同じくらい左右されていたと報告されました。血縁でない個体どうしでも、飼育下では血を交換し合いました。',
  caveat:'これは模式図です。コウモリの数や時間の流れは実際のものではありません。論文は、野生の観察と飼育下の実験からの報告で、小さなデータです(私が確認できたのは抄録までで、本文は未確認)。のちの Carter & Wilkinson 2013 では、飼育コウモリ20匹で、過去に受けた分け与えが血縁の近さよりもよく分け与えを予測すると報告されました。',
  source:{short:'Wilkinson 1984, Nature',cite:'Wilkinson, G.S. (1984). Reciprocal food sharing in the vampire bat. Nature, 308(5955), 181–184. doi:10.1038/308181a0',query:'Reciprocal food sharing in the vampire bat Wilkinson 1984'},
  init(W,H){return{}},
  draw(c,t,W,H,s){
    const top=H*0.16,ty=top+34;
    vgrad(c,0,0,W,H,[[0,'#1a1220'],[1,'#07050c']]);
    const night=sm(t,10,11)*(1-sm(t,13,14));
    c.fillStyle='rgba(0,0,10,'+(0.35*night)+')';c.fillRect(0,0,W,H);
    // 天井の枝
    c.fillStyle='#2b2018';c.fillRect(0,top,W,8);
    const xs=[90,180,270];
    const lv=[
      t<5?1:t<6?1:t<9?mix(1,0.6,sm(t,6,9)):t<11?0.6:t<14?mix(0.6,0.1,sm(t,11,12)):mix(0.1,0.6,sm(t,14.5,17)),
      t<6?0.1:mix(0.1,0.6,sm(t,6,9))*(t<11?1:1)+(t<11?0:0),
      0.7
    ];
    lv[1]=t<6?0.1:t<11?mix(0.1,0.6,sm(t,6,9)):t<14?mix(0.6,1,sm(t,11,12)):mix(1,0.65,sm(t,14.5,17));
    const names=['A','B','C'];
    xs.forEach((x,i)=>{
      const sw=Math.sin(t*0.9+i*2)*1.5;
      // 足
      c.strokeStyle='#4a3a30';c.lineWidth=2;c.beginPath();c.moveTo(x-4,top+8);c.lineTo(x-3,ty-10);c.moveTo(x+4,top+8);c.lineTo(x+3,ty-10);c.stroke();
      // 体(逆さ)
      c.fillStyle='#3a2f3a';c.beginPath();c.ellipse(x+sw,ty+6,12,17,0,0,TAU);c.fill();
      c.beginPath();c.arc(x+sw,ty+26,7,0,TAU);c.fill();
      c.beginPath();c.moveTo(x+sw-6,ty+22);c.lineTo(x+sw-8,ty+32);c.lineTo(x+sw-2,ty+25);c.fill();
      c.beginPath();c.moveTo(x+sw+6,ty+22);c.lineTo(x+sw+8,ty+32);c.lineTo(x+sw+2,ty+25);c.fill();
      c.fillStyle='#ff6a6a';c.fillRect(x+sw-2.5,ty+25,2,2);c.fillRect(x+sw+1,ty+25,2,2);
      // 満腹ゲージ
      const gx=x-20,gy=ty+52;
      c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1;c.strokeRect(gx,gy,40,6);
      const v=lv[i];
      c.fillStyle=v<0.3?'#e05050':'#d03a5a';c.fillRect(gx+1,gy+1,38*v,4);
    });
    txt(c,'おなかの血',W/2,ty+90,10,'rgba(255,200,210,.8)','center');
    // 分け合い: 血のしずく
    const give=(x0,x1,ta,tb)=>{
      if(t<ta||t>tb)return;
      const u=(t-ta)/(tb-ta);
      c.globalCompositeOperation='lighter';
      for(let k=0;k<5;k++){
        const p=clamp(u*1.3-k*0.12);
        if(p<=0||p>=1)continue;
        const x=mix(x0,x1,p),y=ty+27+Math.sin(p*Math.PI)*-14;
        glow(c,x,y,12,'255,60,80',0.9);
      }
      c.globalCompositeOperation='source-over';
    };
    give(xs[0],xs[1],6,9.5);
    give(xs[1],xs[0],14.5,18);
    // 時刻ラベル
    const lab=t<10?'ある晩':t<14?'べつの晩':'べつの晩';
    txt(c,lab,12,ty+72,11,'rgba(240,215,200,.9)','left');
    if(t>=1)txt(c,t<10?'A:満腹  B:空腹':t<14?'A:空腹  B:満腹':'B が A に分ける',W-12,ty+72,11,'rgba(255,200,210,.9)','right');
    const f=sm(t,14,16);
    if(f>0)txt(c,'もらった側が、お返し',W/2,ty+235,13,'rgba(255,225,190,'+f+')','center');
  }
});

S.push({
  id:'milk',pin:{t:14,text:'菌のエサだった！'},hook:['母乳の糖の多くは、','消化されない？'],tag:'からだと菌のつながり',dur:24,
  title:'母乳の糖は、赤ちゃんの腸でどうなる？',
  beats:[
    {t:0,text:'母乳には<b>特別な糖</b>が入っている'},
    {t:5,text:'ふつうの糖は<b>小腸で吸収</b>'},
    {t:10,text:'母乳の糖は<b>消化されず</b>大腸へ'},
    {t:14,text:'<b>ビフィズス菌</b>のエサに'},
    {t:19,text:'働きの多くは<b>動物や試験管</b>の研究'}
  ],
  more:'母乳には、ヒト母乳オリゴ糖(HMO)という糖が、種類も量も豊富に入っています。この糖は、赤ちゃんの胃酸や消化酵素では分解されにくく、多くが消化されないまま大腸に届くと、総説は述べています。そこで特定のビフィズス菌のエサになり、腸内細菌のバランスに関わると考えられています。病原菌が腸にくっつくのを邪魔する働きも提案されています。',
  caveat:'これは模式図です。粒の数や時間は実際の数字ではありません。論文は総説で、HMO の働きの多くは試験管・動物・観察研究にもとづき、人での介入試験は足りないと著者自身が述べています。ビフィズス菌のうち育つのは一部の種類だけです。私が読めたのは抄録と本文の前半までで、本文の後半は未確認です。',
  source:{short:'Bode 2012, Glycobiology',cite:'Bode, L. (2012). Human milk oligosaccharides: Every baby needs a sugar mama. Glycobiology, 22(9), 1147–1162. doi:10.1093/glycob/cws074',query:'Human milk oligosaccharides: Every baby needs a sugar mama Bode 2012'},
  init(W,H){const r=rng(52);
    return{
      hmo:Array.from({length:12},(_,i)=>({t0:1+i*0.55,tx:215+r()*105,ty:(r()-0.5)*22,tc:14.5+i*0.4,p:r()*6})),
      lac:Array.from({length:12},(_,i)=>({t0:1+i*0.55,tx:90+r()*60,p:r()*6})),
      bac:Array.from({length:9},(_,i)=>({x:205+(i%3)*45+r()*14,y:(Math.floor(i/3)-1)*13+r()*4,p:r()*6}))
    }},
  draw(c,t,W,H,s){
    const gy=H*0.3,th=44;
    vgrad(c,0,0,W,H,[[0,'#150f1c'],[1,'#07050c']]);
    // 腸
    c.fillStyle='rgba(200,120,130,.22)';c.fillRect(14,gy-th/2,W-28,th);
    c.strokeStyle='rgba(240,160,170,.5)';c.lineWidth=2;c.strokeRect(14,gy-th/2,W-28,th);
    c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1;c.setLineDash([4,4]);c.beginPath();c.moveTo(188,gy-th/2-12);c.lineTo(188,gy+th/2+12);c.stroke();c.setLineDash([]);
    txt(c,'小腸',100,gy-th/2-10,11,'rgba(255,215,220,.9)','center');
    txt(c,'大腸',265,gy-th/2-10,11,'rgba(255,215,220,.9)','center');
    // ふつうの糖(乳糖など):小腸で吸収
    s.lac.forEach(l=>{
      if(t<l.t0)return;
      const u=sm(t,l.t0,l.t0+4);
      const x=mix(24,l.tx,u);
      const ab=sm(t,l.t0+3.5,l.t0+6);
      const y=gy+ab*(th/2+22);
      const a=1-ab*0.9;
      if(a<0.05)return;
      c.fillStyle='rgba(235,235,245,'+a+')';c.beginPath();c.arc(x,y,3.2,0,TAU);c.fill();
    });
    // 母乳の糖(HMO)
    let alive=0;
    s.hmo.forEach(h=>{
      if(t<h.t0)return;
      const u=sm(t,h.t0,h.t0+9);
      const x=mix(24,h.tx,u),y=gy+h.ty*sm(t,h.t0+6,h.t0+9)+Math.sin(t*2+h.p)*1.5;
      const eat=sm(t,h.tc,h.tc+1.2);
      const r=4.2*(1-eat);
      if(r<0.3)return;alive++;
      c.globalCompositeOperation='lighter';glow(c,x,y,r*3.2,'255,200,80',0.55);c.globalCompositeOperation='source-over';
      c.fillStyle='#ffc95a';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
    });
    // ビフィズス菌
    const grow=sm(t,14,19);
    s.bac.forEach((b,i)=>{
      const e=sm(t,8+i*0.25,10+i*0.25);
      if(e<=0)return;
      const x=b.x,y=gy+b.y,rr=(3+3*grow)*e;
      c.fillStyle='hsl(135,50%,'+(38+14*grow)+'%)';
      c.beginPath();c.ellipse(x,y,rr*1.5,rr,Math.sin(t+b.p)*0.4,0,TAU);c.fill();
      if(grow>0.3){c.globalCompositeOperation='lighter';glow(c,x,y,rr*3,'110,230,140',0.25*grow);c.globalCompositeOperation='source-over'}
    });
    if(t>=9)txt(c,'ビフィズス菌(模式)',265,gy+th/2+16,10,'rgba(170,240,185,'+sm(t,9,10.5)+')','center');
    // 凡例
    c.fillStyle='#ffc95a';c.beginPath();c.arc(22,gy-th/2-36,3.6,0,TAU);c.fill();
    txt(c,'母乳の糖(HMO)',32,gy-th/2-32,10,'rgba(255,225,160,.95)','left');
    c.fillStyle='#ebebf5';c.beginPath();c.arc(150,gy-th/2-36,3,0,TAU);c.fill();
    txt(c,'ふつうの糖',159,gy-th/2-32,10,'rgba(235,235,245,.9)','left');
    if(t>=10&&t<14)txt(c,'そのまま大腸へ',W/2,gy+th/2+44,13,'rgba(255,220,150,'+sm(t,10,12)+')','center');
    if(t>=15)txt(c,'菌が増える',W/2,gy+th/2+44,13,'rgba(170,240,185,'+sm(t,15,17)+')','center');
  }
});

S.push({
  id:'window',pin:{t:14,text:'景色で差が出た！'},hook:['窓から木が見えると、','回復が早い？'],tag:'からだと自然のつながり',dur:24,
  title:'窓の外が木か壁かで、入院はどう違った？',
  beats:[
    {t:0,text:'同じ<b>胆のうの手術</b>を受けた患者を比べた'},
    {t:5,text:'窓の外は<b>木</b>と<b>壁</b>'},
    {t:10,text:'木の部屋は<b>入院が短め</b>だった'},
    {t:16,text:'<b>痛み止め</b>も少なめだった'},
    {t:20,text:'ただし<b>観察</b>の比較。原因は断定できない'}
  ],
  more:'1972〜81年の米国ペンシルベニア州の病院の記録から、胆のう摘出手術を受けた患者を比べた研究です。窓から自然の景色が見える部屋の23人と、レンガの壁が見える似た部屋の、条件をそろえた23人を比べると、木が見える側は術後の入院が短く、看護記録の否定的な記述が少なく、強い痛み止めの使用も少なかったと、抄録は述べています。',
  caveat:'これは模式図です。日数や人数の描き方は実際の数字ではありません。研究は記録をさかのぼって調べた観察で、くじ引きで部屋を決めた実験ではなく、人数も23組と小さいため、景色が原因とまでは言えません。私が確認できたのは抄録までで、本文は未確認です。後の追試や総説は確認できていません。',
  source:{short:'Ulrich 1984, Science',cite:'Ulrich, R. S. (1984). View through a window may influence recovery from surgery. Science, 224(4647), 420–421. doi:10.1126/science.6143402',query:'View through a window may influence recovery from surgery Ulrich 1984'},
  init(W,H){const r=rng(61);
    return{
      tr:Array.from({length:6},(_,i)=>({x:12+i*22+r()*6,h:26+r()*18,p:r()*6}))
    }},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#0f1a17'],[1,'#060a09']]);
    const ry=H*0.16,rh=H*0.2,rw=158;
    const rooms=[{x:10,tree:true,n:8,col:'120,230,150'},{x:W-10-rw,tree:false,n:9,col:'200,170,150'}];
    rooms.forEach((R,k)=>{
      const x=R.x,a=sm(t,0,1.2);
      c.globalAlpha=a;
      c.fillStyle='rgba(255,255,255,.05)';c.fillRect(x,ry,rw,rh);
      c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.5;c.strokeRect(x,ry,rw,rh);
      // 窓
      const wx=x+14,wy=ry+10,ww=rw-28,wh=rh*0.5;
      c.save();c.beginPath();c.rect(wx,wy,ww,wh);c.clip();
      if(R.tree){
        vgrad(c,wx,wy,ww,wh,[[0,'#6fb8e8'],[1,'#bfe6f5']]);
        s.tr.forEach(q=>{
          const sw=Math.sin(t*1.3+q.p)*1.6,bx=wx+q.x*(ww/150),by=wy+wh;
          c.fillStyle='#5a4028';c.fillRect(bx-1.5,by-q.h*0.55,3,q.h*0.55);
          c.fillStyle='#3f9a4c';c.beginPath();c.arc(bx+sw,by-q.h*0.7,q.h*0.38,0,TAU);c.fill();
          c.fillStyle='#57b862';c.beginPath();c.arc(bx+sw-3,by-q.h*0.8,q.h*0.26,0,TAU);c.fill();
        });
      }else{
        c.fillStyle='#8a4a3a';c.fillRect(wx,wy,ww,wh);
        c.strokeStyle='rgba(30,12,8,.55)';c.lineWidth=1;
        for(let yy=0;yy<wh;yy+=8){c.beginPath();c.moveTo(wx,wy+yy);c.lineTo(wx+ww,wy+yy);c.stroke();
          for(let xx=((yy/8)%2)*10;xx<ww;xx+=20){c.beginPath();c.moveTo(wx+xx,wy+yy);c.lineTo(wx+xx,wy+yy+8);c.stroke()}}
      }
      c.restore();
      c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.strokeRect(wx,wy,ww,wh);
      // ベッドと患者
      const by=ry+rh-14,left=t>=(k?15:13.5);
      c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x+16,by,rw-32,6);
      if(!left){
        c.fillStyle='#e9c9a8';c.beginPath();c.arc(x+34,by-8,6,0,TAU);c.fill();
        c.fillStyle='#7fa7d6';c.beginPath();c.ellipse(x+rw/2+4,by-3,rw/2-30,6,0,0,TAU);c.fill();
      }else{
        const u=sm(t,k?15:13.5,k?16.5:15);
        c.fillStyle='rgba(120,230,150,'+(1-u)+')';c.font='700 11px "Noto Sans JP",sans-serif';c.textAlign='center';c.fillText('退院',x+rw/2,by-12-u*10);
      }
      c.globalAlpha=1;
      txt(c,R.tree?'木が見える部屋':'壁が見える部屋',x+rw/2,ry-10,11,'rgba('+R.col+',.95)','center');
      // 入院日数(模式)
      const dy=ry+rh+22;
      for(let i=0;i<R.n;i++){
        const e=sm(t,5+i*1.0,5.6+i*1.0);if(e<=0)continue;
        const dx=x+8+i*16;
        c.fillStyle='rgba('+R.col+','+(0.25+0.65*e)+')';c.fillRect(dx,dy,12,12);
      }
    });
    if(t>=5)txt(c,'入院した日数(模式)',W/2,ry+rh+14-1,10,'rgba(255,255,255,'+sm(t,5,6.5)*0.7+')','center');
    if(t>=10&&t<16)txt(c,'木の部屋が先に退院',W/2,ry+rh+58,13,'rgba(170,240,185,'+sm(t,10,12)+')','center');
    if(t>=16)txt(c,'痛み止めも少なめ(報告)',W/2,ry+rh+58,13,'rgba(170,240,185,'+sm(t,16,18)+')','center');
  }
});

S.push({
  id:'zombie',pin:{t:14,text:'正午にかんだ！'},hook:['ゾンビになるアリは、','菌に操られている？'],tag:'寄生のつながり',dur:24,
  title:'菌に感染したアリは、どこで最期を迎える？',
  beats:[
    {t:0,text:'タイの森。<b>菌に感染</b>したアリ'},
    {t:5,text:'巣を離れて、木を<b>おりていく</b>'},
    {t:10,text:'ふらふら歩き、<b>低い葉</b>へ'},
    {t:14,text:'<b>正午ごろ</b>、葉脈にかみつく'},
    {t:19,text:'死後、菌が<b>体から伸びる</b>'}
  ],
  more:'タイの熱帯雨林で、Ophiocordyceps という菌に感染したオオアリの一種(Camponotus leonardi)を調べた研究です。感染したアリは樹上の巣を離れ、低い植物の葉の裏の葉脈にかみついて死にます。かみつく動きは正午ごろにそろって起こり、あごの筋肉は縮んで、死んだあとも葉にしがみついたままになる、と抄録は述べています。',
  caveat:'これは模式図です。高さや時間の流れは実際の数字ではありません。論文が示したのは、どこでいつ死ぬかという行動と、あごの筋肉の変化です。菌が脳を直接操るとは示していません。のちの研究(Fredericksen ら 2017)では、菌は筋肉に入り込む一方、脳の中には見つからなかったと報告されていますが、これは検索結果の要約で確認したもので、論文は未確認です。私が確認できたのは Hughes 2011 の抄録までで、本文は未確認です。',
  source:{short:'Hughes et al. 2011, BMC Ecol',cite:'Hughes, D.P., Andersen, S.B., Hywel-Jones, N.L., Himaman, W., Billen, J. & Boomsma, J.J. (2011). Behavioral mechanisms and morphological symptoms of zombie ants dying from fungal infection. BMC Ecology, 11, 13. doi:10.1186/1472-6785-11-13',query:'Behavioral mechanisms and morphological symptoms of zombie ants dying from fungal infection Hughes 2011'},
  init(W,H){const r=rng(71);
    return{
      lv:Array.from({length:9},(_,i)=>({x:10+r()*340,y:r(),a:r()*6,l:16+r()*10})),
      sp:Array.from({length:14},(_,i)=>({a:r()*TAU,v:6+r()*10,t0:20+r()*2}))
    }},
  draw(c,t,W,H,s){
    const top=H*0.12,fl=H*0.64,tx=70,lx=205,ly=top+(fl-top)*0.72;
    vgrad(c,0,0,W,H,[[0,'#0c2a1b'],[0.7,'#06140d'],[1,'#030905']]);
    // 太陽(正午に最高点)
    const su=clamp((t-6)/16),sx=mix(250,340,su),sy=top+6+Math.sin(clamp((t-6)/16)*Math.PI)*-1*0+ (1-Math.sin(su*Math.PI))*26;
    c.globalCompositeOperation='lighter';glow(c,sx,sy,26,'255,230,150',0.35+0.25*sm(t,12,14)*(1-sm(t,15,17)));c.globalCompositeOperation='source-over';
    c.fillStyle='#ffe08a';c.beginPath();c.arc(sx,sy,5,0,TAU);c.fill();
    if(t>=12)txt(c,'正午ごろ',sx-6,sy+16,10,'rgba(255,230,150,'+sm(t,12,13.5)*(1-sm(t,17,19)*0.5)+')','center');
    // 地面と枝・幹
    vgrad(c,0,fl,W,H*0.05,[[0,'#2a2a1c'],[1,'#0a0a06']]);
    c.strokeStyle='#5b432a';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(tx,top-6);c.lineTo(tx,fl);c.stroke();
    s.lv.forEach(q=>{c.fillStyle='rgba(60,140,80,.35)';c.beginPath();c.ellipse(q.x,top+q.y*(fl-top)*0.3,q.l,q.l*0.4,Math.sin(t*0.8+q.a)*0.2,0,TAU);c.fill()});
    txt(c,'樹上の巣',tx+14,top+34,10,'rgba(200,230,200,.8)','left');
    // 低い葉
    c.strokeStyle='#3d6a3a';c.lineWidth=2;c.beginPath();c.moveTo(tx+4,ly+14);c.quadraticCurveTo(tx+60,ly+22,lx-30,ly+4);c.stroke();
    c.fillStyle='#3f9a4c';c.beginPath();c.ellipse(lx,ly,46,13,-0.08,0,TAU);c.fill();
    c.strokeStyle='#8fd49a';c.lineWidth=1.5;c.beginPath();c.moveTo(lx-44,ly+1);c.lineTo(lx+44,ly-2);c.stroke();
    if(t>=10)txt(c,'低い葉(地上近く)',lx,ly+30,10,'rgba(170,240,185,'+sm(t,10,12)+')','center');
    // アリ
    let ax,ay,ang=0;
    if(t<5){ax=tx;ay=top+12+t*3;ang=Math.PI/2}
    else if(t<10){const u=sm(t,5,10);ax=tx+Math.sin(t*3)*5*(t-5)/5;ay=mix(top+27,ly-8,u);ang=Math.PI/2+Math.sin(t*4)*0.5}
    else if(t<14){const u=sm(t,10,14);ax=mix(tx+8,lx-28,u)+Math.sin(t*5)*3;ay=mix(ly+8,ly-12,u)+Math.sin(t*6)*2;ang=0+Math.sin(t*5)*0.4}
    else{ax=lx-28;ay=ly-12;ang=0}
    const dead=t>=14.6;
    c.save();c.translate(ax,ay);c.rotate(ang);c.scale(1.9,1.9);
    c.fillStyle=dead?'#2b1c14':'#4a2b1c';
    c.beginPath();c.ellipse(-8,0,6,3.6,0,0,TAU);c.fill();c.beginPath();c.ellipse(0,0,3,2.4,0,0,TAU);c.fill();
    c.beginPath();c.arc(6,0,3.2,0,TAU);c.fill();
    if(!dead){c.strokeStyle='#4a2b1c';c.lineWidth=1;for(let k=-1;k<=1;k++){const w=Math.sin(t*14+k)*2;c.beginPath();c.moveTo(-2+k*3,2);c.lineTo(-2+k*3+w,6);c.moveTo(-2+k*3,-2);c.lineTo(-2+k*3-w,-6);c.stroke()}}
    c.restore();
    // 感染のしるし
    if(t<14.6){c.globalCompositeOperation='lighter';glow(c,ax,ay,12,'255,90,70',0.28+0.1*Math.sin(t*5));c.globalCompositeOperation='source-over'}
    // かみつく瞬間
    if(t>=14&&t<16){const e=sm(t,14,14.6)*(1-sm(t,15.2,16));c.strokeStyle='rgba(255,230,150,'+e+')';c.lineWidth=1.5;c.beginPath();c.arc(ax+8,ay+3,6+8*e,0,TAU);c.stroke()}
    // 菌の柄
    if(t>=16){
      const g=sm(t,16,21),L=44*g;
      c.strokeStyle='#d9d2b4';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(ax+8,ay-4);c.quadraticCurveTo(ax+14,ay-L*0.5,ax+4+Math.sin(t)*2,ay-L);c.stroke();
      if(g>0.9){c.fillStyle='#e8a05a';c.beginPath();c.ellipse(ax+4,ay-L,3,5,0,0,TAU);c.fill()}
      if(t>=20){
        s.sp.forEach(p=>{if(t<p.t0)return;const u=t-p.t0;c.fillStyle='rgba(255,220,160,'+Math.max(0,0.8-u*0.15)+')';
          c.beginPath();c.arc(ax+4+Math.cos(p.a)*p.v*u*0.8,ay-L+Math.sin(p.a)*p.v*u*0.5+u*5,1.4,0,TAU);c.fill()});
      }
      if(t>=17)txt(c,'菌の柄(胞子を飛ばす)',ax+30,ay-L-10,10,'rgba(255,225,170,'+sm(t,17,19)+')','left');
    }
    if(t>=2&&t<10)txt(c,'感染したアリ',ax+22,ay,10,'rgba(255,170,150,'+sm(t,2,3.5)+')','left');
  }
});

S.push({
  id:'elephant',pin:{t:14,text:'最長57km先へ！'},hook:['ゾウのフンが、','森の木を運んでいる？'],tag:'種を運ぶつながり',dur:24,
  title:'大きな木の種は、どうやって遠くへ行く？',
  beats:[
    {t:0,text:'アフリカの森。ゾウが<b>大きな果実</b>を食べる'},
    {t:5,text:'種は体を<b>通り抜ける</b>'},
    {t:10,text:'何時間も歩き、<b>遠く</b>でフンに'},
    {t:14,text:'記録では、最長<b>57km</b>'},
    {t:19,text:'<b>フンの中</b>から芽が出る'}
  ],
  more:'ゾウは地球で最大の果実食の動物です。なかでもアフリカのマルミミゾウは、大型の脊椎動物のなかで、いちばん多くの種類の種を食べているかもしれない、と総説は述べています。種はそのままフンに混ざって、遠くへ運ばれます。ゾウが減ると、一部の植物や森の群集に悪い影響が出ると、著者らは考えています。',
  caveat:'これは模式図です。地形や時間の流れは実際の数字ではありません。57kmは、コンゴの森で首輪をつけた4頭のゾウから推定された最長の記録で、総説が Blake ら 2009 の結果として紹介したものです(元の論文は未確認)。論文は文献をまとめた総説で、影響の大きさは種や場所によって違うとしています。私が確認できたのは総説の本文までで、引用された元の論文は未確認です。',
  source:{short:'Campos-Arceiz & Blake 2011, Acta Oecol',cite:'Campos-Arceiz, A. & Blake, S. (2011). Megagardeners of the forest – the role of elephants in seed dispersal. Acta Oecologica, 37(6), 542–553. doi:10.1016/j.actao.2011.01.014',query:'Megagardeners of the forest the role of elephants in seed dispersal Campos-Arceiz Blake 2011'},
  init(W,H){const r=rng(88);
    return{
      tr:Array.from({length:7},(_,i)=>({x:18+i*52+r()*14,h:50+r()*34,p:r()*6})),
      sp:Array.from({length:8},(_,i)=>({a:r()*TAU,v:3+r()*5}))
    }},
  draw(c,t,W,H,s){
    const gy=H*0.6,ex0=40,ex1=300;
    vgrad(c,0,0,W,H,[[0,'#0c2a1b'],[0.6,'#06140d'],[1,'#030905']]);
    vgrad(c,0,gy,W,H-gy,[[0,'#2a2616'],[1,'#0a0905']]);
    // 森(奥)
    s.tr.forEach(q=>{const sw=Math.sin(t*0.9+q.p)*1.5;
      c.fillStyle='#4a3622';c.fillRect(q.x-2,gy-q.h*0.55,4,q.h*0.55);
      c.fillStyle='rgba(50,150,80,.55)';c.beginPath();c.arc(q.x+sw,gy-q.h*0.7,q.h*0.36,0,TAU);c.fill();
      c.fillStyle='rgba(80,190,100,.4)';c.beginPath();c.arc(q.x+sw-4,gy-q.h*0.85,q.h*0.24,0,TAU);c.fill()});
    // 母樹(左の大きな木と果実)
    c.fillStyle='#5b432a';c.fillRect(20,gy-110,10,110);
    c.fillStyle='#2f8a46';c.beginPath();c.arc(25,gy-120,34,0,TAU);c.fill();
    if(t<5){c.fillStyle='#ffd070';[[10,-122],[30,-112],[22,-134]].forEach(f=>{c.beginPath();c.arc(25+f[0]-5,gy+f[1],4,0,TAU);c.fill()})}
    txt(c,'果実のなる木',32,gy+16,10,'rgba(200,230,200,.8)','center');
    // ゾウの位置
    const u=sm(t,3,14.5);
    const ex=mix(ex0,ex1,u)+sm(t,15,19)*130,ey=gy-4;
    // 影と体
    const mv=(u>0&&u<1)||(t>15&&t<19),bob=Math.sin(t*5)*(mv?1.4:0);
    c.save();c.translate(ex,ey+bob);
    c.fillStyle='#8a8f92';
    c.beginPath();c.ellipse(0,-22,30,19,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(26,-30,13,12,0,0,TAU);c.fill();
    c.fillRect(34,-30,5,24); // 鼻
    c.fillStyle='#777c7f';c.beginPath();c.ellipse(22,-26,9,12,0.3,0,TAU);c.fill();
    c.fillStyle='#8a8f92';
    const lg=Math.sin(t*5)*(mv?3:0);
    c.fillRect(-20+lg,-6,8,12);c.fillRect(-4-lg,-6,8,12);c.fillRect(8+lg,-6,8,12);c.fillRect(18-lg,-6,8,12);
    c.fillStyle='#fff';c.fillRect(32,-24,3,9);
    c.restore();
    if(t<3){c.fillStyle='#ffd070';c.beginPath();c.arc(ex+36,gy-14,3.5,0,TAU);c.fill()}
    // 体の中を通る種(光る点)
    if(t>=4.5&&t<14.5){
      const k=sm(t,4.5,8),px=ex-14+k*-6;
      c.globalCompositeOperation='lighter';glow(c,px,ey-24,10,'255,200,90',0.5);c.globalCompositeOperation='source-over';
      c.fillStyle='#ffd070';c.beginPath();c.arc(px,ey-24,3,0,TAU);c.fill();
    }
    if(t>=5&&t<10)txt(c,'種は体を通り抜ける',ex,ey-62,11,'rgba(255,215,140,'+sm(t,5,6.5)+')','center');
    // 距離の物差し
    const ry=gy+36;
    if(t>=8){const a=sm(t,8,10);
      c.strokeStyle='rgba(255,255,255,'+0.5*a+')';c.lineWidth=1.5;c.beginPath();c.moveTo(ex0,ry);c.lineTo(Math.min(ex,ex1),ry);c.stroke();
      c.beginPath();c.moveTo(ex0,ry-4);c.lineTo(ex0,ry+4);c.moveTo(Math.min(ex,ex1),ry-4);c.lineTo(Math.min(ex,ex1),ry+4);c.stroke();
      if(t>=10&&t<14)txt(c,'何時間も歩く',(ex0+Math.min(ex,ex1))/2,ry+14,11,'rgba(255,255,255,'+sm(t,10,11.5)+')','center')}
    // フンと種
    if(t>=14){
      const a=sm(t,14,15);
      c.fillStyle='rgba(90,60,30,'+a+')';
      c.beginPath();c.ellipse(ex1+2,gy+6,12,6,0,0,TAU);c.fill();
      c.beginPath();c.ellipse(ex1+10,gy+9,8,4,0,0,TAU);c.fill();
      c.globalCompositeOperation='lighter';glow(c,ex1+4,gy+4,22,'255,210,120',0.4*a*(1-sm(t,16,18)*0.6));c.globalCompositeOperation='source-over';
      if(t<16.5){const e=sm(t,14,14.6)*(1-sm(t,15.4,16.5));
        c.strokeStyle='rgba(255,220,140,'+e+')';c.lineWidth=1.5;c.beginPath();c.arc(ex1+4,gy+4,8+24*sm(t,14,15.6),0,TAU);c.stroke()}
      txt(c,'最長57km(記録)',(ex0+ex1)/2,ry+14,12,'rgba(255,225,150,'+sm(t,14,15.5)+')','center');
      c.strokeStyle='rgba(255,225,150,'+0.7*a+')';c.lineWidth=1.5;c.beginPath();c.moveTo(ex0,ry);c.lineTo(ex1,ry);c.stroke();
      c.beginPath();c.moveTo(ex1,ry-4);c.lineTo(ex1,ry+4);c.stroke();
    }
    // 芽(フンから)
    if(t>=19){
      const g=sm(t,19,23);
      c.strokeStyle='#6fd07f';c.lineWidth=2.4;c.lineCap='round';
      c.beginPath();c.moveTo(ex1+4,gy+3);c.quadraticCurveTo(ex1+4+Math.sin(t*1.5)*2,gy-12*g,ex1+4,gy-26*g);c.stroke();
      c.fillStyle='#57c46a';c.beginPath();c.ellipse(ex1-2,gy-24*g,7*g,3.5*g,-0.5,0,TAU);c.fill();
      c.beginPath();c.ellipse(ex1+10,gy-28*g,7*g,3.5*g,0.5,0,TAU);c.fill();
      txt(c,'新しい木',ex1+4,gy-46,11,'rgba(170,240,185,'+sm(t,20,22)+')','center');
    }
  }
});

S.push({
  id:'toxo',pin:{t:14,text:'猫のにおいへ！'},hook:['感染したネズミは、','猫を怖がらない？'],tag:'寄生のつながり',dur:24,
  title:'猫のにおいがする場所に、ネズミはどう動く？',
  beats:[
    {t:0,text:'ネズミの広場に、<b>猫のにおい</b>の場所'},
    {t:5,text:'ふつうのネズミは、<b>近づかない</b>'},
    {t:10,text:'寄生虫に<b>感染</b>したネズミは？'},
    {t:14,text:'<b>猫のにおい</b>の場所へ、近づいた'},
    {t:19,text:'ほかの行動は、<b>ふつうのまま</b>'}
  ],
  more:'トキソプラズマという寄生虫は、ネズミの体から猫に食べられることで、最後に猫の体で増えます。オックスフォードの研究チームは、感染したネズミと感染していないネズミを広い囲いに入れ、猫の気配のある場所にどう動くかを比べました。ふつうのネズミは猫の気配を避けますが、感染したネズミは、場合によってはその場所に引きつけられた、と抄録は述べています。ほかの行動や健康はそのままだったとのことです。',
  caveat:'これは模式図です。動きや位置は、実際のデータではありません。論文は、猫の気配を避ける習性が感染で変わる場合がある、と報告したものです。「脳を直接操る」ことまでは示していません。のちの研究(Vyas ら 2007 など)でも似た結果が報じられていますが、検索結果の要約で見たもので、論文は未確認です。ヒトへの当てはめは、この研究では確かめられていません。私が確認できたのは Berdoy 2000 の抄録までで、本文は未確認です。',
  source:{short:'Berdoy et al. 2000, Proc R Soc B',cite:'Berdoy, M., Webster, J.P. & Macdonald, D.W. (2000). Fatal attraction in rats infected with Toxoplasma gondii. Proceedings of the Royal Society B, 267(1452), 1591–1594. doi:10.1098/rspb.2000.1182',query:'Fatal attraction in rats infected with Toxoplasma gondii Berdoy 2000'},
  init(W,H){const r=rng(53);
    return{dust:Array.from({length:16},()=>({x:r(),y:r(),p:r()*6,s:0.5+r()}))}},
  draw(c,t,W,H,s){
    const ay=H*0.17,ah=H*0.34,aw=152,xs=[20,188];
    vgrad(c,0,0,W,H,[[0,'#10202e'],[0.65,'#08121b'],[1,'#03070b']]);
    const rat=(x,y,ang,inf,tt)=>{
      c.save();c.translate(x,y);c.rotate(ang);c.scale(1.5,1.5);
      c.strokeStyle=inf?'#c98a7a':'#9aa7b3';c.lineWidth=1.2;c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(-15,Math.sin(tt*6)*3,-20,Math.sin(tt*6+1)*4);c.stroke();
      c.fillStyle=inf?'#a9695c':'#8d99a5';
      c.beginPath();c.ellipse(-2,0,8,4.6,0,0,TAU);c.fill();c.beginPath();c.ellipse(7,0,4.4,3.2,0,0,TAU);c.fill();
      c.beginPath();c.arc(4,-3.4,1.9,0,TAU);c.fill();c.beginPath();c.arc(4,3.4,1.9,0,TAU);c.fill();
      c.fillStyle='#111';c.beginPath();c.arc(9,-1.2,0.8,0,TAU);c.fill();
      c.restore();
      if(inf){c.globalCompositeOperation='lighter';glow(c,x,y,15,'255,90,70',0.22+0.08*Math.sin(tt*5));c.globalCompositeOperation='source-over'}
    };
    const cat=(x,y,a)=>{
      c.fillStyle='rgba(255,210,120,'+(0.9*a)+')';
      c.beginPath();c.arc(x,y,6,0,TAU);c.fill();
      c.beginPath();c.moveTo(x-6,y-2);c.lineTo(x-5,y-10);c.lineTo(x-1,y-5);c.fill();
      c.beginPath();c.moveTo(x+6,y-2);c.lineTo(x+5,y-10);c.lineTo(x+1,y-5);c.fill();
    };
    [0,1].forEach(i=>{
      const inf=i===1,x0=xs[i],cx=x0+aw/2,py=ay+34,by=ay+ah-16;
      const a=sm(t,0,1.2);
      // 囲い
      c.fillStyle='rgba(30,55,75,'+0.55*a+')';c.fillRect(x0,ay,aw,ah);
      c.strokeStyle='rgba(150,190,220,'+0.5*a+')';c.lineWidth=1.5;c.strokeRect(x0,ay,aw,ah);
      // 猫のにおいの場所
      c.globalCompositeOperation='lighter';
      const pul=0.28+0.1*Math.sin(t*2.4);
      glow(c,cx,py,36,'255,190,90',pul*a);c.globalCompositeOperation='source-over';
      c.strokeStyle='rgba(255,210,120,'+0.7*a+')';c.lineWidth=1.2;c.setLineDash([3,3]);c.beginPath();c.arc(cx,py,24,0,TAU);c.stroke();c.setLineDash([]);
      cat(cx,py,a);
      // におい
      s.dust.forEach(d=>{const u=(t*0.3*d.s+d.p)%1;c.fillStyle='rgba(255,215,140,'+0.5*(1-u)*a+')';c.beginPath();c.arc(cx+(d.x-0.5)*60+Math.sin(t+d.p)*4,py+16-u*30,1.2,0,TAU);c.fill()});
      // ネズミの動き
      let rx,ry,ang;
      const wob=Math.sin(t*2.2+i)*0.2;
      if(t<4){rx=cx+Math.sin(t*1.3)*14;ry=by+Math.sin(t*1.7)*4;ang=-Math.PI/2+wob}
      else if(!inf){
        if(t<8.5){const u=sm(t,4,8.5);rx=cx;ry=mix(by,py+44,u);ang=-Math.PI/2+wob*0.5}
        else if(t<12){const u=sm(t,8.5,12);rx=mix(cx,x0+22,u);ry=mix(py+44,by,u);ang=Math.PI*0.75}
        else{rx=x0+22+Math.sin(t*1.5)*3;ry=by+Math.sin(t*1.9)*2;ang=Math.PI*0.5+Math.sin(t)*0.3}
      }else{
        if(t<14){const u=sm(t,4,14);rx=cx+Math.sin(t*1.1)*6*(1-u);ry=mix(by,py+6,u);ang=-Math.PI/2+wob*0.5}
        else{rx=cx+Math.sin(t*1.4)*5;ry=py+6+Math.sin(t*1.8)*3;ang=-Math.PI/2+Math.sin(t*1.2)*0.5}
      }
      rat(rx,ry,ang,inf,t);
      // 見出し
      txt(c,inf?'感染したネズミ':'ふつうのネズミ',cx,ay-14,12,inf?'rgba(255,170,150,'+a+')':'rgba(190,215,235,'+a+')','center');
      if(!inf&&t>=8.5&&t<14)txt(c,'引き返す',cx,ay+ah+14,11,'rgba(190,215,235,'+sm(t,8.5,10)+')','center');
    });
    // 近づいた瞬間
    if(t>=14&&t<16.5){const e=sm(t,14,14.6)*(1-sm(t,15.4,16.5)),cx=xs[1]+aw/2,py=ay+34;
      c.strokeStyle='rgba(255,230,150,'+e+')';c.lineWidth=1.6;c.beginPath();c.arc(cx,py+6,12+22*sm(t,14,15.6),0,TAU);c.stroke()}
    if(t>=14)txt(c,'猫のにおいへ近づく',xs[1]+aw/2,ay+ah+14,11,'rgba(255,225,150,'+sm(t,14,15.5)+')','center');
    if(t>=19)txt(c,'ほかの行動・健康は、ふつうのまま(報告)',W/2,ay+ah+44,11,'rgba(200,230,215,'+sm(t,19,21)+')','center');
  }
});

S.push({
  id:'cook',pin:{t:14,text:'余裕が出た！'},hook:['火を通した食べ物が、','脳を育てた？'],tag:'食と脳のつながり',dur:24,
  title:'1日分のカロリーを、どれだけ早く食べ終えられる？',
  beats:[
    {t:0,text:'大きな脳は、<b>たくさんのエネルギー</b>を使う'},
    {t:5,text:'生のままだと、食べ続ける時間が<b>長くかかる</b>'},
    {t:9,text:'火を通すと、<b>短い時間</b>で食べ終わる'},
    {t:14,text:'空いた時間と余裕が、<b>脳の分</b>に回った？'},
    {t:19,text:'これは<b>仮説</b>。確かめきれてはいない'}
  ],
  more:'ブラジルの神経科学者 Herculano-Houzel は、細胞を数える方法で、ヒトの脳には約860億個の神経細胞があると報告しました。神経細胞が増えるほど、脳が使うエネルギーも増えます。論文では、脳全体で1日あたり約516kcal(体全体の約4分の1)と見積もっています。そのうえで、生の食事のままでは、食べる時間が足りなくなる。火を通した食事なら、1日分のカロリーを短い時間でとれる。そのおかげで、神経細胞の数が増えられたのかもしれない、と提案しています。',
  caveat:'これは模式図です。棒の長さや時間は、実際のデータではありません。「火を通した食事が脳を育てた」は、論文が提案した仮説で、証明された結論ではありません。「線形に大きくなった霊長類の脳」という見方にも、脳の構造の比較から異論があります(Smaers & Soligo 2013 など。検索結果の要約で見たもので論文は未確認)。私が確認できたのは PMC に載った本文の主要部分までで、末尾の約1割は未確認です。',
  source:{short:'Herculano-Houzel 2012, PNAS',cite:'Herculano-Houzel, S. (2012). The remarkable, yet not extraordinary, human brain as a scaled-up primate brain and its associated cost. Proceedings of the National Academy of Sciences, 109(Suppl 1), 10661–10668. doi:10.1073/pnas.1201895109',query:'The remarkable, yet not extraordinary, human brain as a scaled-up primate brain and its associated cost'},
  init(W,H){const r=rng(71);
    return{sp:Array.from({length:60},()=>({a:r()*TAU,d:r(),p:r()*6}))}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#1d1410'],[0.6,'#100b08'],[1,'#060403']]);
    const rows=[{y:H*0.28,name:'生のまま',cook:false},{y:H*0.42,name:'火を通す',cook:true}];
    const bx=24,bw=W-48,bh=16;
    const a=sm(t,0,1.2);
    rows.forEach(rw=>{
      const y=rw.y;
      txt(c,rw.name,bx,y-18,13,rw.cook?'rgba(255,190,110,'+a+')':'rgba(200,210,220,'+a+')','left');
      c.fillStyle='rgba(255,255,255,'+0.08*a+')';c.fillRect(bx,y,bw,bh);
      c.strokeStyle='rgba(255,255,255,'+0.3*a+')';c.lineWidth=1;c.strokeRect(bx,y,bw,bh);
      // 1日分のカロリーをとる進み具合
      const u=rw.cook?sm(t,4,9):sm(t,4,24)*0.62;
      c.fillStyle=rw.cook?'rgba(255,170,70,0.9)':'rgba(150,170,190,0.85)';
      c.fillRect(bx,y,bw*u,bh);
      if(rw.cook){c.globalCompositeOperation='lighter';glow(c,bx+bw*u,y+bh/2,22,'255,150,50',0.35*a);c.globalCompositeOperation='source-over'}
      if(rw.cook&&t>=9)txt(c,'1日分、完了',bx+bw-4,y-18,12,'rgba(255,215,150,'+sm(t,9,10.5)+')','right');
      if(!rw.cook&&t>=9)txt(c,'まだ食べ続ける…',bx+bw-4,y-18,12,'rgba(190,205,220,'+sm(t,9,10.5)+')','right');
    });
    txt(c,'1日分のカロリーをとるまで',W/2,H*0.19,12,'rgba(230,220,200,'+a*0.8+')','center');
    // 炎
    if(t>=4){const fx=W-34,fy=rows[1].y-30,f=sm(t,4,5)*(1-sm(t,9.5,11)*0.6);
      c.globalCompositeOperation='lighter';glow(c,fx,fy,18,'255,140,40',0.5*f);c.globalCompositeOperation='source-over';
      c.fillStyle='rgba(255,170,60,'+f+')';c.beginPath();c.moveTo(fx,fy-12-Math.sin(t*9)*2);c.quadraticCurveTo(fx+8,fy+2,fx,fy+8);c.quadraticCurveTo(fx-8,fy+2,fx,fy-12);c.fill()}
    // 脳(神経細胞の粒)
    const bcx=W/2,bcy=H*0.6,grow=sm(t,9,14.5);
    const R=22+26*grow;
    if(t>=9){
      const al=sm(t,9,11);
      c.globalCompositeOperation='lighter';glow(c,bcx,bcy,R*1.8,'255,200,120',(0.12+0.3*sm(t,14,15.5))*al);
      s.sp.forEach((p,i)=>{if(i/60>0.35+0.65*grow)return;
        const rr=Math.sqrt(p.d)*R;c.fillStyle='rgba(255,225,170,'+(0.35+0.4*Math.sin(t*3+p.p)**2)*al+')';
        c.beginPath();c.arc(bcx+Math.cos(p.a)*rr*1.2,bcy+Math.sin(p.a)*rr*0.9,1.5,0,TAU);c.fill()});
      c.globalCompositeOperation='source-over';
      txt(c,'脳の神経細胞(模式)',bcx,bcy+R*1.1+14,11,'rgba(255,225,170,'+al+')','center');
    }
    if(t>=14){const e=sm(t,14,14.6)*(1-sm(t,15.4,16.8));
      c.strokeStyle='rgba(255,230,160,'+e+')';c.lineWidth=1.6;c.beginPath();c.arc(bcx,bcy,R+6+20*sm(t,14,15.8),0,TAU);c.stroke()}
    if(t>=19)txt(c,'提案された仮説(証明ではない)',W/2,H*0.6+92,12,'rgba(255,225,170,'+sm(t,19,21)+')','center');
  }
});

S.push({
  id:'avpr',pin:{t:14,text:'およそ2倍！'},hook:['人間にも、一途に','なる遺伝子が？'],tag:'遺伝子と行動のつながり',dur:24,
  title:'ある遺伝子の型と、夫婦の「危機」の報告率',
  beats:[
    {t:0,text:'スウェーデンの<b>夫婦</b>を、遺伝子の型で2組に分けた'},
    {t:5,text:'<b>男性</b>で、型A(334なし)は15%が危機を報告'},
    {t:10,text:'型B(334が2つ)は、<b>34%</b>'},
    {t:14,text:'<b>およそ2倍</b>の差が、見えた'},
    {t:19,text:'ただし<b>男性だけ</b>、効果は小さく、因果は不明'}
  ],
  more:'ハタネズミでは、バソプレシン受容体の遺伝子が、つがいの絆に関わると言われています。スウェーデンの研究チームは、ヒトでも同じ遺伝子(AVPR1A)の型を調べ、パートナーとの絆の尺度と比べました。男性では、RS3の「334」という型を持つほど、絆の尺度の点が低く、過去1年に結婚の危機や離婚の話が出た人の割合が、334なしで15%、334が2つで34%でした。女性では関連は見られませんでした。',
  caveat:'これは模式図です。点の並びは実際のデータではなく、割合だけを表しています。論文が示したのは「相関」で、遺伝子が原因とは言えません。効果は小さく(d=0.27〜0.38)、著者自身が「個人の行動は予測できない」と述べています。絆の尺度は新しく作られたもので、自己申告です。2025年の新婚夫婦70組の追試(Makhanova ら)では支持されず、逆向きの傾向も出ました(検索結果の要約で見たもので、論文は未確認)。私が確認できたのは PMC の本文の要約までで、本文の全文は未確認です。',
  source:{short:'Walum et al. 2008, PNAS',cite:'Walum, H., Westberg, L., Henningsson, S., Neiderhiser, J.M., Reiss, D., Igl, W., Ganiban, J.M., Spotts, E.L., Pedersen, N.L., Eriksson, E. & Lichtenstein, P. (2008). Genetic variation in the vasopressin receptor 1a gene (AVPR1A) associates with pair-bonding behavior in humans. Proceedings of the National Academy of Sciences, 105(37), 14153–14156. doi:10.1073/pnas.0803081105',query:'Genetic variation in the vasopressin receptor 1a gene (AVPR1A) associates with pair-bonding behavior in humans'},
  init(W,H){const r=rng(97);
    const order=Array.from({length:100},(_,i)=>i);
    for(let i=99;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
    return{rank:order.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#241420'],[0.6,'#140b12'],[1,'#07040a']]);
    const a=sm(t,0,1.2),gy=H*0.25,xs=[24,196],sp=13,n=10;
    const panels=[{x:xs[0],name:'型A(334なし)',pct:15,t0:5,t1:9,col:'255,150,120'},
                  {x:xs[1],name:'型B(334が2つ)',pct:34,t0:10,t1:14,col:'255,90,110'}];
    txt(c,'男性の、結婚の危機の報告(過去1年)',W/2,H*0.19,12,'rgba(240,215,225,'+a*0.85+')','center');
    panels.forEach(p=>{
      txt(c,p.name,p.x+(n-1)*sp/2,gy-8,12,'rgba(235,205,220,'+a+')','center');
      const k=Math.round(p.pct*sm(t,p.t0,p.t1));
      for(let i=0;i<100;i++){
        const cx=p.x+(i%n)*sp,cy=gy+14+Math.floor(i/n)*sp;
        const on=s.rank[i]<k;
        const ap=sm(t,0.05+i*0.02,0.5+i*0.02);
        if(on){c.globalCompositeOperation='lighter';glow(c,cx,cy,9,p.col,0.55*ap);c.globalCompositeOperation='source-over';c.fillStyle='rgba('+p.col+','+ap+')'}
        else c.fillStyle='rgba(190,170,200,'+0.4*ap+')';
        c.beginPath();c.arc(cx,cy,on?3.6:2.8,0,TAU);c.fill();
      }
      if(t>=p.t0)txt(c,k+'%',p.x+(n-1)*sp/2,gy+14+n*sp+12,22,'rgba('+p.col+','+sm(t,p.t0,p.t0+1)+')','center',800);
    });
    if(t>=14){const e=sm(t,14,14.6)*(1-sm(t,15.4,16.8));
      c.strokeStyle='rgba(255,200,215,'+e+')';c.lineWidth=1.6;
      const px=xs[1]+(n-1)*sp/2,py=gy+14+(n-1)*sp/2;
      c.beginPath();c.arc(px,py,60+30*sm(t,14,15.8),0,TAU);c.stroke()}
    if(t>=14)txt(c,'差はおよそ2倍',W/2,H*0.64,14,'rgba(255,215,225,'+sm(t,14,15.5)+')','center');
    if(t>=19){const b=sm(t,19,21);
      txt(c,'女性では関連なし。相関であって原因ではない',W/2,H*0.64+30,11,'rgba(220,200,215,'+b+')','center');
      txt(c,'追試で支持されなかった例もある',W/2,H*0.64+50,11,'rgba(220,200,215,'+b+')','center')}
  }
});

S.push({
  id:'whale',pin:{t:14,text:'海面に届いた！'},hook:['クジラのフンが、','海を育てる？'],tag:'クジラと海のつながり',dur:24,
  title:'深い所で食べたものは、どこで海に戻る？',
  beats:[
    {t:0,text:'クジラは、<b>深い所</b>でエサを食べる'},
    {t:5,text:'エサの<b>窒素</b>を体に入れ、浮上'},
    {t:10,text:'息つぎのため、<b>海面近く</b>へ'},
    {t:14,text:'<b>海面</b>で、フンが窒素を放つ'},
    {t:19,text:'メイン湾で<b>川の合計より多い</b>と推定'}
  ],
  more:'植物プランクトンが育つには、窒素などの栄養が、光の届く海面近くに必要です。クジラは深い所でエサを食べ、息つぎのために海面へ戻り、そこでフンをします。アメリカのメイン湾での研究では、ザトウクジラのフンの跡から、アンモニウムが周りの海水より大幅に多く検出されました。さらに、クジラやアザラシが海面近くに戻す窒素は、年に約2万3千トンと見積もられ、これは湾に流れ込む川すべての合計より多い、と報告しています。',
  caveat:'これは模式図です。クジラの動き、粒の数、色は実際のデータではありません。窒素の量は、フンの採取(16サンプル)と、個体数・食べる量などの仮定を使った計算による「見積もり」で、論文自身がフンの採取は定量的でないなどの限界を述べています。大気からの窒素は、現在はこれより多いとも書かれています。捕鯨の前はクジラの寄与がさらに大きかったと推定していますが、これも仮定に基づきます。私が確認できたのは PMC に載った本文の要点までで、全文の細部は未確認です。',
  source:{short:'Roman & McCarthy 2010, PLoS ONE',cite:'Roman, J. & McCarthy, J.J. (2010). The whale pump: marine mammals enhance primary productivity in a coastal basin. PLoS ONE, 5(10), e13255. doi:10.1371/journal.pone.0013255',query:'The whale pump: marine mammals enhance primary productivity in a coastal basin'},
  init(W,H){const r=rng(131);
    return{krill:Array.from({length:26},()=>({x:20+r()*(W-40),y:0.50+r()*0.12,p:r()*6})),
           plume:Array.from({length:40},()=>({a:r()*TAU,d:r(),v:0.4+r()*0.6})),
           phy:Array.from({length:34},()=>({x:10+r()*(W-20),y:0.215+r()*0.09,p:r()*6}))}},
  draw(c,t,W,H,s){
    const top=H*0.18,bot=H*0.66;
    vgrad(c,0,0,W,H,[[0,'#0a2a3a'],[0.35,'#082033'],[1,'#030a14']]);
    // 光の帯
    c.globalCompositeOperation='lighter';
    const lg=c.createLinearGradient(0,top,0,top+H*0.2);lg.addColorStop(0,'rgba(120,220,200,0.16)');lg.addColorStop(1,'rgba(120,220,200,0)');
    c.fillStyle=lg;c.fillRect(0,top,W,H*0.2);c.globalCompositeOperation='source-over';
    // 海面
    c.strokeStyle='rgba(170,235,230,0.55)';c.lineWidth=1.5;c.beginPath();
    for(let x=0;x<=W;x+=6){const y=top+Math.sin(x*0.05+t*1.5)*1.6;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    const a=sm(t,0,1.2);
    txt(c,'光が届く海面近く',8,top+14,10,'rgba(190,240,230,'+a*0.8+')','left');
    txt(c,'深い所(エサがある)',8,bot+6,10,'rgba(160,190,215,'+a*0.8+')','left');
    // 植物プランクトン
    const bloom=sm(t,15,20);
    s.phy.forEach((p,i)=>{const on=i/34<0.2+0.8*bloom;const al=on?(0.35+0.45*Math.sin(t*2+p.p)**2):0.18;
      const col=on&&bloom>0?'120,255,150':'110,150,130';
      c.globalCompositeOperation='lighter';if(on&&bloom>0)glow(c,p.x,H*p.y+top*0.3,7,'120,255,150',0.4*bloom);c.globalCompositeOperation='source-over';
      c.fillStyle='rgba('+col+','+al+')';c.beginPath();c.arc(p.x,H*p.y+top*0.3,1.8+1.2*(on?bloom:0),0,TAU);c.fill()});
    // クジラの位置: 0-5 深い所で採食 / 5-12 浮上 / 12- 海面近く
    const dive=sm(t,0,2),rise=sm(t,5,12);
    const wx=W*0.5+Math.sin(t*0.5)*14,wy=mix(H*0.30,H*0.56,dive)-(H*0.56-H*0.28)*rise+(1-dive)*0;
    const yy=t<5?mix(H*0.30,H*0.56,dive):mix(H*0.56,H*0.28,rise);
    // 小さなエサ
    s.krill.forEach(k=>{const eaten=t>3&&t<6&&Math.abs(k.x-wx)<60;if(t>=5&&k.x>0&&Math.abs(k.x-wx)<70)return;
      const al=eaten?0.2:0.6;c.fillStyle='rgba(255,190,140,'+al*a+')';c.fillRect(k.x+Math.sin(t*2+k.p)*2,H*k.y+Math.cos(t*1.7+k.p)*2,2,2)});
    // クジラ
    c.save();c.translate(wx,yy);c.fillStyle='#5a7fa0';c.strokeStyle='rgba(180,220,255,0.5)';c.lineWidth=1;
    c.beginPath();c.ellipse(0,0,46,15,-0.12*rise,0,TAU);c.fill();c.stroke();
    c.beginPath();c.moveTo(42,-3);c.quadraticCurveTo(62,-8-Math.sin(t*2)*3,66,-16);c.quadraticCurveTo(58,-2,66,12);c.quadraticCurveTo(58,6,42,3);c.fill();
    c.fillStyle='#0a1a28';c.beginPath();c.arc(-30,-3,1.6,0,TAU);c.fill();
    c.restore();
    // 窒素のしるし
    if(t>=4&&t<12){const k=sm(t,4,6)*(1-sm(t,10,12)*0);txt(c,'N 窒素を体に',wx,yy+26,11,'rgba(255,215,150,'+k+')','center')}
    // フンの雲(12〜)
    if(t>=12){const e=sm(t,12,14);const px=wx-30,py=yy+16;
      c.globalCompositeOperation='lighter';
      s.plume.forEach(p=>{const u=sm(t,12.5,19)*p.v;const rr=u*70*Math.sqrt(p.d);const x=px+Math.cos(p.a)*rr*1.3,y=py+Math.sin(p.a)*rr*0.6-u*10;
        c.fillStyle='rgba(150,255,170,'+0.55*e*(1-u*0.5)+')';c.beginPath();c.arc(x,y,2,0,TAU);c.fill();glow(c,x,y,8,'120,255,150',0.2*e)});
      c.globalCompositeOperation='source-over'}
    if(t>=14){const e=sm(t,14,14.6)*(1-sm(t,15.4,16.8));
      c.strokeStyle='rgba(170,255,190,'+e+')';c.lineWidth=1.6;c.beginPath();c.arc(wx-30,yy+16,20+40*sm(t,14,15.8),0,TAU);c.stroke()}
    if(t>=19){const b=sm(t,19,21);
      txt(c,'栄養が戻り、プランクトンが育つ(模式)',W/2,H*0.74,12,'rgba(190,245,205,'+b+')','center');
      txt(c,'窒素の量は、仮定を使った見積もり',W/2,H*0.74+22,11,'rgba(200,215,225,'+b+')','center')}
  }
});

S.push({
  id:'seastar',pin:{t:14,text:'貝が広がった！'},hook:['ヒトデを取り除くと、','岩場はどうなる？'],tag:'岩場の生き物のつながり',dur:24,
  title:'捕食者を外すと、岩の表面はどうなる？',
  beats:[
    {t:0,text:'岩の表面に、<b>15種</b>ほどがすむ'},
    {t:5,text:'<b>ヒトデ</b>が、貝(イガイ)を食べる'},
    {t:8,text:'ヒトデを、<b>岩から取り除く</b>'},
    {t:12,text:'<b>貝</b>が広がり、岩をおおう'},
    {t:18,text:'岩の表面の種は<b>15→8種</b>'}
  ],
  more:'アメリカ西海岸の岩場で、ヒトデ(Pisaster)は貝(カリフォルニアイガイ)をよく食べます。研究者は、幅約8mの岩場からヒトデを取り除き、何が起きるかを観察しました。すると、貝がどんどん広がって岩を占め、岩に直接つく生き物は15種から8種に減りました。ヒトデは、ひとつの種が場所を独占するのを防いでいたのだ、と考えられました。のちにこの考え方は「キーストーン種」の元になりました。',
  caveat:'これは模式図です。マスの数・色・広がり方は実際のデータではありません。論文の記述は、1つの区画での予備的な観察で、数えたのは岩に直接つく生き物(15→8種)です。のちの再検討(Lafferty & Suchanek 2016)は、貝の層そのものが300種以上の住みかになるため、岩の表面以外も含めた全体の種数は、ヒトデがいないほうが増えると指摘しています。私が確認できたのは、この再検討論文の本文までで、1966年の原論文そのものは開けず未確認です。',
  source:{short:'Paine 1966, Am Nat',cite:'Paine, R.T. (1966). Food web complexity and species diversity. The American Naturalist, 100(910), 65-75. doi:10.1086/282400 / 再検討: Lafferty, K.D. & Suchanek, T.H. (2016). Am Nat 188(4):365-378. doi:10.1086/688045',query:'Food web complexity and species diversity Paine 1966'},
  init(W,H){const r=rng(66);
    const cols=12,rows=6,n=cols*rows;
    const sp=Array.from({length:n},(_,i)=>i%15);
    for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[sp[i],sp[j]]=[sp[j],sp[i]]}
    const seen={};
    const cells=sp.map((k,i)=>{const row=Math.floor(i/cols)+1,col=i%cols;
      let keep=false;if(k<8&&!seen[k]){seen[k]=1;keep=true}
      const cv=keep?999:(k<8?10.5+row*1.1+r()*3.5:10+row*0.8+r()*3);
      return{k,row,col,cv,jx:(r()-0.5)*2,jy:(r()-0.5)*2}});
    return{cols,rows,cells}},
  draw(c,t,W,H,s){
    const gx=12,gw=W-24,cw=gw/s.cols,gy=H*0.27,ch=Math.min(30,(H*0.62-gy)/(s.rows+1));
    vgrad(c,0,0,W,H,[[0,'#101820'],[1,'#05080c']]);
    c.fillStyle='#2a2622';c.fillRect(gx-4,gy-ch-4,gw+8,ch*(s.rows+1)+8);
    const hue=k=>'hsl('+(k*24+10)+',70%,'+(55+(k%3)*5)+'%)';
    // 上の帯: 貝
    const mussel=(x,y,w,h,a)=>{c.fillStyle='rgba(30,40,85,'+a+')';c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
      c.strokeStyle='rgba(150,170,230,'+0.5*a+')';c.lineWidth=0.8;c.stroke()};
    for(let i=0;i<s.cols;i++)mussel(gx+cw*(i+0.5),gy-ch*0.5,cw*0.46,ch*0.4,1);
    // 岩の表面の生き物
    const alive={};let n=0;
    s.cells.forEach(e=>{const x=gx+cw*(e.col+0.5),y=gy+ch*(e.row-0.5);
      const m=sm(t,e.cv,e.cv+1.3);
      if(m<0.5){if(!alive[e.k]){alive[e.k]=1;n++}}
      const base=Math.min(cw,ch)*0.42*(1-m);
      if(base>0.4){c.fillStyle=hue(e.k);c.beginPath();c.arc(x+e.jx,y+e.jy,base,0,TAU);c.fill()}
      if(m>0)mussel(x,y,cw*0.5*m,ch*0.46*m,0.95)});
    // 種数
    txt(c,'岩の表面にすむ種: '+n,W/2,gy-ch-22,13,'rgba(255,235,200,'+sm(t,0,1)+')','center');
    // ヒトデ
    const star=(x,y,R,rot,a)=>{c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(rot);c.fillStyle='#ff8a3d';c.strokeStyle='#ffd0a0';c.lineWidth=1;
      c.beginPath();for(let i=0;i<10;i++){const rr=i%2?R*0.42:R,an=-Math.PI/2+i*Math.PI/5;i?c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr):c.moveTo(Math.cos(an)*rr,Math.sin(an)*rr)}
      c.closePath();c.fill();c.stroke();c.restore()};
    if(t<10.5){const lift=sm(t,8,10.2);
      const sx=W*0.5+Math.sin(t*0.7)*W*0.34*(1-lift*0.8),sy=gy+ch*0.5-lift*70;
      c.globalCompositeOperation='lighter';glow(c,sx,sy,26,'255,140,60',0.25*(1-lift));c.globalCompositeOperation='source-over';
      star(sx,sy,15,t*0.4+lift*3,1-sm(t,9.4,10.5));
      if(t<8)txt(c,'ヒトデ',sx,sy+26,11,'rgba(255,200,150,'+sm(t,1,2)+')','center')}
    if(t>=8&&t<12){const a=sm(t,8,8.8)*(1-sm(t,11,12));txt(c,'ヒトデを取り除く',W/2,gy+ch*(s.rows+1)+18,13,'rgba(255,215,170,'+a+')','center')}
    if(t>=10&&t<18){const a=sm(t,10,11)*(1-sm(t,17,18));txt(c,'貝(イガイ)が広がる',W/2,gy+ch*(s.rows+1)+18,13,'rgba(170,190,255,'+a+')','center')}
    if(t>=19){const b=sm(t,19,21);
      txt(c,'岩に直接つく種が、15から8に(模式)',W/2,gy+ch*(s.rows+1)+18,12,'rgba(230,235,245,'+b+')','center');
      txt(c,'貝の層の中の生き物は、数えていない',W/2,gy+ch*(s.rows+1)+38,11,'rgba(190,200,215,'+b+')','center')}
  }
});

S.push({
  id:'interchange',pin:{t:12,text:'陸がつながった！'},hook:['大陸がつながると、','動物は入れ替わる？'],tag:'大陸と動物のつながり',dur:24,
  title:'海で離れていた2つの大陸が、陸でつながると？',
  beats:[
    {t:0,text:'北米と南米は、<b>海</b>で離れていた'},
    {t:5,text:'南米は長く<b>孤立</b>し、独自の哺乳類が進化'},
    {t:10,text:'2つの大陸の間に、<b>陸の橋</b>ができる'},
    {t:15,text:'動物が、<b>両方向</b>に渡りはじめた'},
    {t:19,text:'<b>北米由来</b>の哺乳類が南米で広がった'}
  ],
  more:'南米大陸は長いあいだ他の大陸から離れ、独自の哺乳類が進化していました。やがて中央アメリカに陸の橋ができると、北米と南米の動物が行き来するようになります。これを「アメリカ大陸間大交差」と呼びます。南米の化石を調べた研究では、渡りは約1000万〜700万年前に始まり、約500万年前ごろから渡ってきた種が急に増え、更新世まで増え続けたとされます。とくに更新世には、北米由来の哺乳類が南米で急速に多様化しました。',
  caveat:'これは模式図です。陸の形、動物の数、動きは実際のデータではありません。陸の橋ができた時期は今も議論中で、約300万年前とする説と、もっと早いとする説があり、始まりの時期も研究で食い違います。化石は高緯度や新しい地層に偏っているため、時期や場所の読み取りには限界があると論文も述べています。「北米由来が勝った」理由が競争かどうかは、厳密には確かめられていません。私が確認できたのは Frontiers in Genetics の論文の本文の大部分(約100,000字まで)で、残りと原典の細部は未確認です。',
  source:{short:'Carrillo et al. 2015, Front Genet',cite:'Carrillo, J.D., Forasiepi, A., Jaramillo, C. & Sánchez-Villagra, M.R. (2015). Neotropical mammal diversity and the Great American Biotic Interchange: spatial and temporal variation in South America\'s fossil record. Frontiers in Genetics, 5, 451. doi:10.3389/fgene.2014.00451',query:'Neotropical mammal diversity and the Great American Biotic Interchange'},
  init(W,H){const r=rng(77);
    const mk=(n,y0,y1,sx)=>Array.from({length:n},()=>({x:W*(0.28+r()*0.44),y:H*(y0+r()*(y1-y0)),p:r()*6,go:r(),tx:W*(0.42+r()*0.16),sp:0.6+r()*0.8}));
    return{north:mk(12,0.15,0.27),south:mk(12,0.43,0.56)}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#0b2238'],[1,'#040a14']]);
    const a=sm(t,0,1);
    const land=(y0,y1,col,edge)=>{c.fillStyle=col;c.strokeStyle=edge;c.lineWidth=1.2;c.beginPath();
      c.moveTo(W*0.18,y1);c.quadraticCurveTo(W*0.12,(y0+y1)/2,W*0.26,y0);c.lineTo(W*0.74,y0);c.quadraticCurveTo(W*0.88,(y0+y1)/2,W*0.82,y1);c.closePath();c.fill();c.stroke()};
    const ny0=H*0.12,ny1=H*0.31,sy0=H*0.41,sy1=H*0.60;
    // 橋(10〜13で伸びる)
    const br=sm(t,10,13);
    if(br>0){const bx=W*0.5,bw=16;const hh=(sy0-ny1+4)*br;
      c.fillStyle='#3d5a3a';c.fillRect(bx-bw/2,ny1-2,bw,hh);
      c.strokeStyle='rgba(170,230,160,0.6)';c.lineWidth=1;c.strokeRect(bx-bw/2,ny1-2,bw,hh)}
    land(ny0,ny1,'#34503a','rgba(170,230,160,0.5)');land(sy0,sy1,'#5a4a30','rgba(240,200,140,0.5)');
    txt(c,'北米',W*0.5,ny0+12,11,'rgba(200,235,200,'+a+')','center');
    txt(c,'南米',W*0.5,sy1-6,11,'rgba(245,220,170,'+a+')','center');
    // 動物の点: 北=青、南=橙
    const dot=(x,y,col,al)=>{c.globalCompositeOperation='lighter';glow(c,x,y,7,col,0.4*al);c.globalCompositeOperation='source-over';
      c.fillStyle='rgba('+col+','+al+')';c.beginPath();c.arc(x,y,2.6,0,TAU);c.fill()};
    s.north.forEach((d,i)=>{let x=d.x+Math.sin(t*d.sp+d.p)*6,y=d.y+Math.cos(t*d.sp*0.8+d.p)*3;
      if(t>=13.5+d.go*2&&i%3!==2){const u=sm(t,13.5+d.go*2,19+d.go*2);
        x=mix(x,d.tx,Math.min(1,u*1.6));y=mix(y,sy0+(sy1-sy0)*(0.2+d.go*0.7),u)}
      dot(x,y,'110,190,255',a)});
    s.south.forEach((d,i)=>{let x=d.x+Math.sin(t*d.sp+d.p)*6,y=d.y+Math.cos(t*d.sp*0.8+d.p)*3;
      if(t>=14+d.go*2&&i%4===0){const u=sm(t,14+d.go*2,19+d.go*2);
        x=mix(x,d.tx,Math.min(1,u*1.6));y=mix(y,ny0+(ny1-ny0)*(0.2+d.go*0.7),u)}
      dot(x,y,'255,170,80',a)});
    if(t>=12){const e=sm(t,12,12.6)*(1-sm(t,13.4,14.8));
      c.strokeStyle='rgba(200,255,200,'+e+')';c.lineWidth=1.6;
      c.beginPath();c.arc(W*0.5,(ny1+sy0)/2,24+40*sm(t,12,13.8),0,TAU);c.stroke()}
    txt(c,'●北米の動物',W*0.18,H*0.655,11,'rgba(130,200,255,'+a+')','left');
    txt(c,'●南米の動物',W*0.58,H*0.655,11,'rgba(255,185,110,'+a+')','left');
    if(t>=19){const b=sm(t,19,21);
      txt(c,'渡りの始まりは約1000万〜700万年前(模式)',W/2,H*0.71,11,'rgba(215,230,245,'+b+')','center');
      txt(c,'橋ができた時期は、今も議論中',W/2,H*0.71+20,11,'rgba(200,215,230,'+b+')','center')}
  }
});

S.push({
  id:'germfree',pin:{t:12,text:'脳まで違った！'},hook:['腸の菌がいないと、','脳も変わる？'],tag:'腸と脳のつながり',dur:24,
  title:'腸に菌がいないマウスは、行動も脳も違った',
  beats:[
    {t:0,text:'腸に菌が<b>いない</b>マウスと、<b>いる</b>マウス'},
    {t:5,text:'菌なしのマウスは、<b>よく動き回った</b>'},
    {t:9,text:'不安そうな行動は、<b>少なかった</b>'},
    {t:14,text:'脳の遺伝子や<b>シナプスのたんぱく質</b>も違った'},
    {t:19,text:'幼いうちに菌を入れると、<b>近づいた</b>'}
  ],
  more:'腸内細菌がまったくいない「無菌マウス」と、ふつうの菌がいるマウスを比べた研究です。無菌マウスは運動量が多く、不安に関わる行動が少ないという結果でした。脳の運動や不安に関わる領域では、遺伝子の働きや、シナプスに関わるたんぱく質の量も違っていました。生まれてすぐのうちに菌を入れると、こうした違いの一部が、ふつうのマウスに近づいたとされています。',
  caveat:'これは模式図で、動きや点の数は実際のデータではありません。結果はマウスの研究で、ヒトに当てはまるかは別の話です。無菌マウスの行動は、系統や実験条件によって、不安が増えたという報告や差がないという報告もあり、結論は割れています(レビューの検索要約で確認)。私が確認できたのは論文の抄録までで、本文は未確認です。',
  source:{short:'Diaz Heijtz et al. 2011, PNAS',cite:'Diaz Heijtz, R., Wang, S., Anuar, F., Qian, Y., Björkholm, B., Samuelsson, A., Hibberd, M.L., Forssberg, H. & Pettersson, S. (2011). Normal gut microbiota modulates brain development and behavior. Proceedings of the National Academy of Sciences, 108(7), 3047-3052. doi:10.1073/pnas.1010529108',query:'Normal gut microbiota modulates brain development and behavior'},
  init(W,H){const r=rng(31);
    return{bac:Array.from({length:22},()=>({a:r()*TAU,d:r(),p:r()*6})),syn:Array.from({length:26},()=>({a:r()*TAU,d:Math.sqrt(r()),p:r()*6,k:r()}))}},
  draw(c,t,W,H,s){
    vgrad(c,0,0,W,H,[[0,'#101a2e'],[1,'#05080f']]);
    const a=sm(t,0,1);
    const cols=[{x:W*0.26,gf:true,rgb:'150,170,210'},{x:W*0.74,gf:false,rgb:'120,230,160'}];
    cols.forEach(col=>{
      const cx=col.x,ay=H*0.24,ar=52;
      // 箱(オープンフィールド)
      c.strokeStyle='rgba(180,200,230,'+0.35*a+')';c.lineWidth=1.2;c.beginPath();c.arc(cx,ay,ar,0,TAU);c.stroke();
      // マウス: 菌なしは大きく動く
      const amp=col.gf?(t<5?8:42):(t<5?8:16);
      const tt=t*(col.gf?1.7:0.9);
      const mx=cx+Math.sin(tt*1.3)*amp*Math.cos(tt*0.5+1);
      const my=ay+Math.cos(tt*1.1)*amp*0.9;
      if(t>=5){for(let i=1;i<=14;i++){const u=tt-i*0.07;const px=cx+Math.sin(u*1.3)*amp*Math.cos(u*0.5+1),py=ay+Math.cos(u*1.1)*amp*0.9;
        c.fillStyle='rgba('+col.rgb+','+0.25*(1-i/14)*sm(t,5,6)+')';c.beginPath();c.arc(px,py,2.2,0,TAU);c.fill()}}
      c.globalCompositeOperation='lighter';glow(c,mx,my,12,col.rgb,0.45*a);c.globalCompositeOperation='source-over';
      c.fillStyle='rgba(240,245,255,'+a+')';c.beginPath();c.arc(mx,my,4,0,TAU);c.fill();
      // 腸(菌)
      const gy=H*0.395;
      c.strokeStyle='rgba(200,210,230,'+0.5*a+')';c.lineWidth=1.2;c.beginPath();c.ellipse(cx,gy,38,12,0,0,TAU);c.stroke();
      if(!col.gf){s.bac.forEach(b=>{const u=sm(t,1,4);const x=cx+Math.cos(b.a)*b.d*30*u+Math.sin(t*1.5+b.p)*1.5,y=gy+Math.sin(b.a)*b.d*7*u+Math.cos(t*1.3+b.p)*1;
        c.globalCompositeOperation='lighter';glow(c,x,y,5,col.rgb,0.5*u);c.globalCompositeOperation='source-over';
        c.fillStyle='rgba('+col.rgb+','+u+')';c.beginPath();c.arc(x,y,1.6,0,TAU);c.fill()})}
      txt(c,col.gf?'菌なし':'菌あり',cx,H*0.455,12,'rgba('+col.rgb+','+a+')','center');
      // 脳とシナプス
      const by=H*0.545,br=sm(t,10,12);
      c.strokeStyle='rgba(200,210,235,'+0.5*br+')';c.lineWidth=1.2;c.beginPath();c.ellipse(cx,by,40,22,0,0,TAU);c.stroke();
      const n=col.gf?26:(t>=19?26:15);
      s.syn.forEach((d,i)=>{if(i>=n)return;const x=cx+Math.cos(d.a)*d.d*34,y=by+Math.sin(d.a)*d.d*17;
        let al=br*(0.55+0.4*Math.sin(t*2+d.p)**2);
        let rgb=col.rgb;
        if(!col.gf&&t>=19&&i>=15)al*=sm(t,19,21);
        c.globalCompositeOperation='lighter';glow(c,x,y,6,rgb,0.4*al);c.globalCompositeOperation='source-over';
        c.fillStyle='rgba('+rgb+','+al+')';c.beginPath();c.arc(x,y,1.8,0,TAU);c.fill()});
    });
    // センターピンの輪
    if(t>=12){const e=sm(t,12,12.6)*(1-sm(t,13.4,14.8));
      c.strokeStyle='rgba(255,230,150,'+e+')';c.lineWidth=1.6;c.beginPath();c.arc(W/2,H*0.545,30+60*sm(t,12,13.8),0,TAU);c.stroke()}
    txt(c,'●動き(模式)',W*0.5,H*0.12,10,'rgba(200,215,235,'+0.7*a+')','center');
    if(t>=19){const b=sm(t,19,21);
      txt(c,'幼いうちに菌を入れると、違いが近づいた(模式)',W/2,H*0.64,11,'rgba(215,230,245,'+b+')','center');
      txt(c,'マウスの結果。ヒトは別の話',W/2,H*0.64+20,11,'rgba(200,215,230,'+b+')','center')}
  }
});

S.push({
  id:'acacia',pin:{t:14,text:'協力が崩れた！'},hook:['ゾウやキリンを除くと、','アカシアとアリは？'],tag:'木とアリのつながり',dur:24,
  title:'大型の草食動物を柵で外すと、木とアリの関係は？',
  beats:[
    {t:0,text:'アカシアは、アリに<b>家と蜜</b>をあげる'},
    {t:5,text:'<b>ゾウやキリン</b>が、葉を食べる'},
    {t:8,text:'柵で囲い、<b>10年</b>入れない'},
    {t:12,text:'木が、アリへの<b>家と蜜を減らす</b>'},
    {t:18,text:'乗っ取るアリの木は、<b>死ぬ率が約2倍</b>'}
  ],
  more:'ケニアのサバンナでは、アカシアの木が、ふくらんだトゲ(アリの家)と蜜をアリに与え、アリは木を守っています。研究者は、1995年から、ゾウやキリンなど大型の草食動物を柵で入れない区画をつくりました。10年たつと、木がアリに与える家と蜜が減り、協力的なアリの群れは小さくなって、木を守る力も落ちました。代わりに、家も蜜にも頼らない別のアリが増え、そのアリの木では、木をかじる甲虫が増えて、成長が遅く、枯れる率がおよそ2倍になりました。',
  caveat:'これは模式図です。アリの数・位置・木の形は実際のデータではありません。論文の「死ぬ率が2倍」は、柵の中の木と外の木の比較ではなく、「乗っ取るアリ(C. sjostedti)がいる木」と「ほかの3種のアリがいる木」の比較です(8年間の観察)。柵の中でそのアリの木が約2倍に増えた、という報告です。木の反応は、動物に食べられなくなったことへの「可塑的な反応」と著者は推測しており、1つの調査地での結果です。私が確認できたのは論文の本文(PDF)までで、補足資料は未確認です。',
  source:{short:'Palmer et al. 2008, Science',cite:'Palmer, T.M., Stanton, M.L., Young, T.P., Goheen, J.R., Pringle, R.M. & Karban, R. (2008). Breakdown of an ant-plant mutualism follows the loss of large herbivores from an African savanna. Science, 319(5860), 192-195. doi:10.1126/science.1151579',query:'Breakdown of an ant-plant mutualism follows the loss of large herbivores from an African savanna'},
  init(W,H){const r=rng(88);
    const pts=[[-62,-58],[-34,-94],[6,-112],[46,-86],[70,-52],[-8,-64]];
    const ants=[];
    for(let i=0;i<14;i++)ants.push({k:'b',i,ph:r()*TAU,p:i%6,sp:1+r()*0.8,die:i<7?999:12+(i-7)*0.45});
    for(let j=0;j<8;j++)ants.push({k:'r',i:j,ph:r()*TAU,p:j%6,sp:1+r()*0.8,born:j<3?-1:14+(j-3)*0.5});
    const leaves=Array.from({length:40},()=>{const q=pts[Math.floor(r()*pts.length)];return{x:q[0]+(r()-0.5)*44,y:q[1]+(r()-0.5)*34,s:3+r()*3}});
    return{pts,ants,leaves}},
  draw(c,t,W,H,s){
    const cx=W/2,by=H*0.52;
    vgrad(c,0,0,W,H,[[0,'#2a1d14'],[0.5,'#1a120c'],[1,'#07050a']]);
    c.fillStyle='#3a2a1a';c.fillRect(0,by,W,H-by);
    c.save();c.translate(cx,by);c.scale(1.5,1.5);c.translate(-cx,-by);
    // 柵
    const fa=sm(t,8,9.2);
    if(fa>0){c.strokeStyle='rgba(220,220,230,'+0.8*fa+')';c.lineWidth=1.5;c.setLineDash([]);
      const fx0=cx-96,fx1=cx+96,fy=by+6;
      for(let x=fx0;x<=fx1;x+=24){c.beginPath();c.moveTo(x,fy);c.lineTo(x,fy-30);c.stroke()}
      c.beginPath();c.moveTo(fx0,fy-22);c.lineTo(fx1,fy-22);c.moveTo(fx0,fy-10);c.lineTo(fx1,fy-10);c.stroke()}
    // 木
    const dead=sm(t,17,20);
    c.strokeStyle='rgb(110,82,56)';c.lineWidth=4;c.beginPath();c.moveTo(cx,by);c.lineTo(cx,by-62);c.stroke();
    c.lineWidth=2;s.pts.forEach(p=>{c.beginPath();c.moveTo(cx,by-48);c.lineTo(cx+p[0]*0.9,by+p[1]);c.stroke()});
    s.leaves.forEach(l=>{c.fillStyle='hsl('+mix(110,70,dead)+','+mix(45,20,dead)+'%,'+mix(34,26,dead)+'%)';c.beginPath();c.arc(cx+l.x,by+l.y,l.s,0,TAU);c.fill()});
    // 蜜とトゲの家
    const lose=sm(t,11,14);
    s.pts.forEach((p,i)=>{const x=cx+p[0],y=by+p[1];
      const k=i<3?1:1-lose;
      if(k>0.02){c.fillStyle='#e8e0c8';c.beginPath();c.ellipse(x+4,y+5,5.5*k,4*k,0.4,0,TAU);c.fill()}
      const na=1-0.75*lose;
      c.globalCompositeOperation='lighter';glow(c,x-5,y-4,9,'255,205,80',0.55*na);c.globalCompositeOperation='source-over'});
    // 甲虫の穴
    if(dead>0){c.fillStyle='rgba(30,16,8,'+dead+')';[[-2,-14],[2,-26],[-1,-38],[3,-48],[-3,-20]].forEach(q=>{c.beginPath();c.arc(cx+q[0],by+q[1],1.8,0,TAU);c.fill()})}
    // 動物
    const anim=(x,y,tall)=>{c.save();c.strokeStyle='#8a7a68';c.fillStyle='#8a7a68';c.lineWidth=3;c.lineCap='round';
      c.beginPath();c.ellipse(x,y-20,16,8,0,0,TAU);c.fill();
      [-10,-4,6,12].forEach(l=>{c.beginPath();c.moveTo(x+l,y-14);c.lineTo(x+l,y);c.stroke()});
      if(tall){const bob=Math.sin(t*3)*2;c.lineWidth=4;c.beginPath();c.moveTo(x+12,y-24);c.lineTo(x+22,y-70+bob);c.stroke();c.beginPath();c.ellipse(x+25,y-72+bob,5,3,0.3,0,TAU);c.fill()}
      else{c.lineWidth=5;c.beginPath();c.moveTo(x+16,y-22);c.quadraticCurveTo(x+30,y-14,x+26,y-2);c.stroke();c.beginPath();c.arc(x+17,y-26,7,0,TAU);c.fill()}
      c.restore()};
    if(t>=4&&t<10.6){const a=sm(t,4,5)*(1-sm(t,9.8,10.6));c.globalAlpha=a;
      const out=sm(t,8.5,10.4);
      anim(mix(cx-70,cx-150,out),by+8,true);
      anim(mix(cx+84,cx+170,out),by+8,false);c.globalAlpha=1}
    // アリ
    s.ants.forEach(a=>{let vis=1;
      if(a.k==='b')vis=1-sm(t,a.die,a.die+1);else vis=a.born<0?1:sm(t,a.born,a.born+1);
      if(vis<=0.02)return;
      const p=s.pts[a.p],ang=t*a.sp*1.6+a.ph,rad=a.k==='b'?9:11;
      const x=cx+(a.k==='b'?p[0]:p[0]*0.45)+Math.cos(ang)*rad,y=by+(a.k==='b'?p[1]:p[1]*0.6-6)+Math.sin(ang)*rad*0.6;
      c.fillStyle=a.k==='b'?'rgba(110,170,255,'+vis+')':'rgba(255,90,80,'+vis+')';
      c.beginPath();c.arc(x,y,2.4,0,TAU);c.fill()});
    c.restore();
    // 凡例
    const la=sm(t,1,2);
    c.fillStyle='rgba(110,170,255,'+la+')';c.beginPath();c.arc(W*0.2,by+66,3.2,0,TAU);c.fill();
    txt(c,'協力するアリ',W*0.2+8,by+66,11,'rgba(200,220,255,'+la+')');
    c.fillStyle='rgba(255,90,80,'+la+')';c.beginPath();c.arc(W*0.58,by+66,3.2,0,TAU);c.fill();
    txt(c,'乗っ取るアリ',W*0.58+8,by+66,11,'rgba(255,200,195,'+la+')');
    // 字幕(絵の中)
    const cap=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,by+30,12,'rgba(255,235,205,'+q+')','center')};
    cap(5,8,'ゾウ・キリンが木の葉を食べる');
    cap(8,11.5,'柵で10年、大型の草食動物を外す');
    cap(11.5,14.5,'木が、家と蜜を減らす');
    cap(14.5,18,'協力するアリが減り、乗っ取るアリが増える');
    if(t>=18){const b=sm(t,18,19.5);
      txt(c,'乗っ取るアリの木は、成長が遅く死ぬ率が約2倍',W/2,by+30,11.5,'rgba(255,225,200,'+b+')','center');
      txt(c,'アリの数や木の形は模式',W/2,by+48,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'beaver',pin:{t:12,text:'池ができた！'},hook:['ビーバーがダムをつくると、','岸の草はどうなる？'],tag:'環境をつくり変える動物',dur:24,
  title:'ビーバーのダムは、まわりの草の種類をふやすのか？',
  beats:[
    {t:0,text:'小川の岸に、<b>ふつうの草</b>が生える'},
    {t:5,text:'ビーバーが、枝で<b>ダム</b>をつくる'},
    {t:10,text:'水がたまり、<b>池と湿った草地</b>ができる'},
    {t:15,text:'ほかの岸にない<b>草</b>が育つ'},
    {t:19,text:'岸の草は、<b>3分の1以上</b>種類がふえた'}
  ],
  more:'アメリカ北東部のアディロンダック山地で、研究者がビーバーのつくった湿った草地を調べました。ビーバーがダムで水をためると、まわりの岸には見られない草が育つ場所ができます。岸の草の種類を、ビーバーの手が入った場所と入っていない場所をあわせた広さで数えると、ビーバーのいる場所は、いない場合より33%以上多くなっていました。環境そのものをつくり変える動物が、まわりの生きものの種類をふやすことがある、という話です。',
  caveat:'これは模式図です。草の色・数・川の形は実際のデータではありません。論文が示したのは、ニューヨーク州の1つの地域での、草(草本)の種類の数です。ほかの動物や、別の地域・別の植物にそのまま当てはまるとは言えません。「33%以上」は、ビーバーの池と、手の入っていない岸をあわせた広さでの増え方です。私が確認できたのは抄録までで、本文は未確認です。',
  source:{short:'Wright et al. 2002, Oecologia',cite:'Wright, J.P., Jones, C.G. & Flecker, A.S. (2002). An ecosystem engineer, the beaver, increases species richness at the landscape scale. Oecologia, 132(1), 96-101. doi:10.1007/s00442-002-0929-1',query:'An ecosystem engineer, the beaver, increases species richness at the landscape scale'},
  init(W,H){const r=rng(271);
    const old=Array.from({length:22},(_,i)=>({x:(i<11?-1:1)*(40+r()*130),k:Math.floor(r()*3),h:6+r()*8}));
    const nw=Array.from({length:26},(_,i)=>{const a=r()*TAU,rr=0.45+r()*0.55;return{a,rr,k:3+Math.floor(r()*3),h:6+r()*8,t0:14+i*0.18}});
    const parts=Array.from({length:30},()=>({x:r()*W,y:r(),sp:30+r()*30}));
    return{old,nw,parts}},
  draw(c,t,W,H,s){
    const cx=W/2,by=H*0.5;
    vgrad(c,0,0,W,H,[[0,'#16222a'],[0.5,'#0e1a18'],[1,'#05080a']]);
    c.fillStyle='#2e2a1e';c.fillRect(0,by-10,W,H-by+10);
    const pond=sm(t,9,13);
    // 小川 → 池
    const sw=mix(26,150,pond),sh=mix(14,52,pond);
    c.fillStyle='rgb(40,92,140)';
    c.beginPath();c.rect(0,by-8,W,14);c.fill();
    if(pond>0){c.fillStyle='rgba(56,120,175,'+(0.35+0.5*pond)+')';c.beginPath();c.ellipse(cx-30*pond,by-1,sw,sh,0,0,TAU);c.fill()}
    // 流れ
    c.fillStyle='rgba(180,220,255,0.5)';
    s.parts.forEach(p=>{const x=(p.x+t*p.sp*(1-0.8*pond))%W,y=by-6+p.y*10;c.fillRect(x,y,3,1)});
    // ふつうの草(岸の2色まで)
    const cols=['#7fc060','#5aa050','#a8c868','#e8b0d0','#f0d060','#b090e0'];
    s.old.forEach(o=>{const x=cx+o.x,y=by+14+((o.x*7)%5);
      if(pond>0.3&&Math.abs(o.x)<70)return;
      c.fillStyle=cols[o.k];c.fillRect(x-1,y-o.h,2,o.h);c.beginPath();c.arc(x,y-o.h,2.4,0,TAU);c.fill()});
    // ダム
    const dm=sm(t,5,10);
    if(dm>0){c.strokeStyle='#8a6038';c.lineWidth=3;c.lineCap='round';
      const n=Math.floor(dm*9);for(let i=0;i<n;i++){const x=cx+50+(i%3)*4,y=by-14+i*3.5;c.beginPath();c.moveTo(x-12,y);c.lineTo(x+12,y-3+(i%2)*3);c.stroke()}}
    // ビーバー
    if(t>=3&&t<11){const a=sm(t,3,4.5)*(1-sm(t,10,11));const bx=mix(cx+130,cx+62,sm(t,3,7))+Math.sin(t*4)*2,by2=by-2;
      c.globalAlpha=a;c.fillStyle='#8a5a30';c.beginPath();c.ellipse(bx,by2,13,7,0,0,TAU);c.fill();
      c.beginPath();c.arc(bx-11,by2-3,5.5,0,TAU);c.fill();
      c.fillStyle='#3a2a18';c.beginPath();c.ellipse(bx+14,by2+1,7,2.6,0,0,TAU);c.fill();c.globalAlpha=1}
    // 新しい草(池のまわり)
    s.nw.forEach(n=>{const g=sm(t,n.t0,n.t0+1.2);if(g<=0.02)return;
      const x=cx-30*pond+Math.cos(n.a)*(sw*(0.9+n.rr*0.45)),y=by-1+Math.sin(n.a)*(sh+8+n.rr*22)*0.9+10;
      const yy=Math.max(y,by+10);
      c.globalAlpha=g;c.fillStyle=cols[n.k];c.fillRect(x-1,yy-n.h*g,2,n.h*g);c.beginPath();c.arc(x,yy-n.h*g,3,0,TAU);c.fill();
      c.globalCompositeOperation='lighter';glow(c,x,yy-n.h*g,8,'255,230,160',0.25*g);c.globalCompositeOperation='source-over';c.globalAlpha=1});
    // 凡例
    const la=sm(t,1,2);
    c.fillStyle='rgba(127,192,96,'+la+')';c.beginPath();c.arc(W*0.14,by+112,3.2,0,TAU);c.fill();
    txt(c,'ふつうの岸の草',W*0.14+8,by+112,11,'rgba(210,235,200,'+la+')');
    const lb=sm(t,14,15.5);
    c.fillStyle='rgba(240,208,96,'+lb+')';c.beginPath();c.arc(W*0.6,by+112,3.2,0,TAU);c.fill();
    txt(c,'池のまわりの草',W*0.6+8,by+112,11,'rgba(255,240,200,'+lb+')');
    // 絵の中の字幕
    const cap=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,by+80,12,'rgba(235,245,255,'+q+')','center')};
    cap(0,5,'小川の岸には、ふつうの草');
    cap(5,10,'ビーバーが枝でダムをつくる');
    cap(10,14.5,'水がたまって、池ができる');
    cap(14.5,19,'まわりに、ほかの岸にない草が育つ');
    if(t>=19){const b=sm(t,19,20.5);
      txt(c,'草の種類は、33%以上ふえた',W/2,by+80,12.5,'rgba(255,240,200,'+b+')','center');
      txt(c,'草の色や数は模式',W/2,by+96,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'attine',pin:{t:12,text:'寄生菌を抑えた！'},hook:['アリの畑を守る、','見えない味方は？'],tag:'共生・寄生',dur:24,
  title:'キノコを育てるアリは、体に「薬を作る細菌」を飼っているのか？',
  beats:[
    {t:0,text:'アリは、<b>キノコの畑</b>を育てている'},
    {t:5,text:'畑には、<b>寄生する菌</b>が忍びよる'},
    {t:9,text:'アリの体の<b>白い粉</b>は、細菌のかたまり'},
    {t:13,text:'細菌の<b>薬</b>が、寄生菌だけを抑える'},
    {t:19,text:'試験管で、寄生菌の伸びを<b>約74%</b>抑えた'}
  ],
  more:'ハキリアリなどのアリは、葉を運んでキノコを育て、それを食べています。この畑には、キノコを枯らす寄生菌(エスコボプシス)が入りこみます。1999年の論文は、アリの体の表面にある白い粉が、実は細菌のかたまりだと示しました。この細菌は、ふつうのカビには効かず、畑の寄生菌だけを強く抑える物質を出し、親から子の巣へ受けつがれていました。アリ・キノコ・寄生菌に加えて、第三の協力者がいた、という話です。',
  caveat:'これは模式図です。アリ・細菌・寄生菌の大きさや数は実際のデータではありません。論文が調べたのは、おもに試験管の中の実験(抑えた割合は平均73.9%、一部は胞子の発芽を完全に止めた)で、巣の中でどれだけ働くかを直接測ったものではありません。論文はこの細菌をストレプトミセス属としましたが、その後の研究で、アリの体の細菌はおもにシュードノカルディア属と考えられています。私が確認できたのは論文本文(PDF)までで、その後の研究は検索結果の要約のみです。',
  source:{short:'Currie et al. 1999, Nature',cite:'Currie, C.R., Scott, J.A., Summerbell, R.C. & Malloch, D. (1999). Fungus-growing ants use antibiotic-producing bacteria to control garden parasites. Nature, 398(6729), 701-704. doi:10.1038/19519',query:'Fungus-growing ants use antibiotic-producing bacteria to control garden parasites'},
  init(W,H){const r=rng(512);
    const para=Array.from({length:18},(_,i)=>({a:-0.9+r()*1.8,d:150+r()*90,t0:4+i*0.3,sp:0.8+r()*0.5,ph:r()*TAU}));
    const bact=Array.from({length:26},(_,i)=>({a:r()*TAU,d:r(),ph:r()*TAU}));
    const gard=Array.from({length:34},()=>{const a=r()*TAU,d=Math.sqrt(r());return{x:Math.cos(a)*d*46,y:-Math.abs(Math.sin(a))*d*30,s:2+r()*2.5}});
    return{para,bact,gard}},
  draw(c,t,W,H,s){
    const cx=W/2,by=H*0.5;
    vgrad(c,0,0,W,H,[[0,'#1b1a12'],[0.5,'#12120c'],[1,'#060605']]);
    c.fillStyle='#2e2416';c.fillRect(0,by+10,W,H-by);
    c.save();c.translate(cx,by);c.scale(1.4,1.4);c.translate(-cx,-by);
    const wc=sm(t,12,14);          // 薬が効く
    const gx=cx+10,gy=by+8;
    // 畑(キノコ)
    const dim=sm(t,6,12)*(1-wc)*0.35;
    s.gard.forEach(g=>{c.fillStyle='rgba('+Math.round(225-dim*90)+','+Math.round(220-dim*140)+','+Math.round(190-dim*100)+',0.92)';
      c.beginPath();c.arc(gx+g.x,gy+g.y,g.s,0,TAU);c.fill()});
    c.globalCompositeOperation='lighter';glow(c,gx,gy-14,50,'200,230,170',0.1+0.18*wc);c.globalCompositeOperation='source-over';
    // アリ(左)
    const ax=cx-92,ay=by-6+Math.sin(t*3)*1.2;
    c.fillStyle='#4a2c1c';
    c.beginPath();c.ellipse(ax,ay,9,6,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(ax+14,ay-1,6,4.5,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(ax+26,ay-2,5,4,0,0,TAU);c.fill();
    c.strokeStyle='#4a2c1c';c.lineWidth=1.3;
    [-4,4,12].forEach(l=>{c.beginPath();c.moveTo(ax+l,ay+3);c.lineTo(ax+l-3,ay+12);c.stroke()});
    // 体の白い粉(細菌)
    const wa=sm(t,8,10);
    if(wa>0){s.bact.forEach(b=>{const x=ax+13+Math.cos(b.a)*b.d*8,y=ay-2+Math.sin(b.a)*b.d*4;
      c.fillStyle='rgba(245,245,235,'+0.9*wa+')';c.beginPath();c.arc(x,y,1.3,0,TAU);c.fill()});
      c.globalCompositeOperation='lighter';glow(c,ax+13,ay-2,16,'240,245,255',0.35*wa);c.globalCompositeOperation='source-over'}
    // 薬の輪(畑のまわり)
    if(wc>0){const R=mix(30,78,wc);
      c.strokeStyle='rgba(180,235,255,'+0.6*wc+')';c.lineWidth=2;c.setLineDash([4,5]);
      c.beginPath();c.ellipse(gx,gy-10,R,R*0.7,0,0,TAU);c.stroke();c.setLineDash([]);
      c.globalCompositeOperation='lighter';glow(c,gx,gy-10,R*1.1,'140,215,255',0.16*wc);c.globalCompositeOperation='source-over';
      // アリから輪へ流れる細菌の粒
      for(let i=0;i<8;i++){const u=((t*0.5+i/8)%1);const x=mix(ax+14,gx-R*0.8,u),y=mix(ay-2,gy-10,u)-Math.sin(u*Math.PI)*10;
        c.fillStyle='rgba(245,250,255,'+0.7*wc*(1-u)+')';c.beginPath();c.arc(x,y,1.5,0,TAU);c.fill()}}
    // 寄生菌(赤)
    s.para.forEach(p=>{if(t<p.t0)return;
      const a=sm(t,p.t0,p.t0+1);
      const reach=sm(t,p.t0,p.t0+6)*p.sp;
      let d=mix(p.d,36,Math.min(reach,1));
      const push=wc*Math.min(1,Math.max(0,(80-d)/50));
      d=d+push*70;
      const px=gx+Math.cos(p.a*0.9)*d+Math.sin(t*2+p.ph)*2,py=gy-10-Math.sin(p.a*0.9+0.2)*d*0.55+Math.cos(t*2+p.ph)*2;
      const fade=1-wc*sm(t,13,18);
      c.fillStyle='rgba(255,80,70,'+0.9*a*fade+')';c.beginPath();c.arc(px,py,2.6,0,TAU);c.fill();
      c.globalCompositeOperation='lighter';glow(c,px,py,7,'255,90,70',0.3*a*fade);c.globalCompositeOperation='source-over'});
    c.restore();
    // 凡例
    const la=sm(t,1,2);
    c.fillStyle='rgba(225,220,190,'+la+')';c.beginPath();c.arc(W*0.12,by+112,3.2,0,TAU);c.fill();
    txt(c,'キノコの畑',W*0.12+8,by+112,11,'rgba(235,230,205,'+la+')');
    const lb=sm(t,5,6);
    c.fillStyle='rgba(255,80,70,'+lb+')';c.beginPath();c.arc(W*0.42,by+112,3.2,0,TAU);c.fill();
    txt(c,'寄生菌',W*0.42+8,by+112,11,'rgba(255,200,195,'+lb+')');
    const lc=sm(t,9,10);
    c.fillStyle='rgba(245,245,235,'+lc+')';c.beginPath();c.arc(W*0.64,by+112,3.2,0,TAU);c.fill();
    txt(c,'アリの細菌',W*0.64+8,by+112,11,'rgba(240,245,250,'+lc+')');
    // 絵の中の字幕
    const cap=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,by+80,12,'rgba(245,240,215,'+q+')','center')};
    cap(0,5,'アリはキノコの畑を育てる');
    cap(5,9,'畑に、寄生する菌が近づく');
    cap(9,13,'アリの体の白い粉は、細菌');
    cap(13,19,'細菌の薬が、寄生菌を遠ざける');
    if(t>=19){const b=sm(t,19,20.5);
      txt(c,'試験管で、寄生菌の伸びを約74%抑えた',W/2,by+80,12,'rgba(235,248,255,'+b+')','center');
      txt(c,'アリ・細菌・寄生菌の大きさや数は模式',W/2,by+96,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'dust',pin:{t:12,text:'森に降りそそいだ！'},hook:['砂漠の砂が、海を越えて','森を育てている？'],tag:'地球×生物',dur:24,
  title:'サハラの砂は、海を渡ってアマゾンの森の土に届いているのか？',
  beats:[
    {t:0,text:'サハラ砂漠の<b>砂ぼこり</b>が、風に乗る'},
    {t:5,text:'大西洋を、<b>数千km</b>わたっていく'},
    {t:9,text:'アマゾンの<b>森</b>に降りそそぐ'},
    {t:13,text:'砂にふくまれる<b>リン</b>が、土の栄養になる'},
    {t:19,text:'衛星の観測で、砂は年に<b>約2800万トン</b>'}
  ],
  more:'アマゾンの土は、雨や洪水でリンという栄養を少しずつ失っています。2015年の論文は、NASAの衛星CALIPSOのレーザー観測(2007〜2013年)から、アフリカの砂ぼこりが大西洋を渡ってアマゾン盆地に降る量を見積もりました。平均で年に約2800万トン(8〜48百万トンの幅)。そこに含まれるリンは年に約2.2万トンで、雨や洪水で失われる量とほぼ同じ規模でした。砂漠と熱帯雨林が、風でつながっている、という話です。',
  caveat:'これは模式図です。砂の粒の動きや量は実際のデータではありません。数字は衛星観測にもとづく見積もりで、年ごとに大きく変わります。論文が示したのは「砂が運ぶリンの量が、失われる量と同じくらい」という点で、「森がこの砂で育っている」ことまで直接確かめたものではありません(論文自身も、森の生産を保つのに必要な量は分からないとしています)。砂のリンのすべてが植物に使える形とは限りません。私が確認できたのは書誌と抄録までで、本文は未確認です。',
  source:{short:'Yu et al. 2015, Geophys Res Lett',cite:'Yu, H., Chin, M., Yuan, T., Bian, H., Remer, L.A., Prospero, J.M., Omar, A., Winker, D., Yang, Y., Zhang, Y., Zhang, Z. & Zhao, C. (2015). The fertilizing role of African dust in the Amazon rainforest: A first multiyear assessment based on data from Cloud-Aerosol Lidar and Infrared Pathfinder Satellite Observations. Geophysical Research Letters, 42(6), 1984-1991. doi:10.1002/2015GL063040',query:'The fertilizing role of African dust in the Amazon rainforest CALIPSO'},
  init(W,H){const r=rng(777);
    const dust=Array.from({length:90},()=>({u0:r(),sp:0.05+r()*0.03,off:(r()-0.5)*40,sz:1+r()*1.4,fall:r()<0.6,ph:r()*TAU}));
    const tr=Array.from({length:16},()=>({x:r()*70-35,s:3+r()*3,ph:r()*TAU}));
    return{dust,tr}},
  draw(c,t,W,H,s){
    const by=H*0.5;
    vgrad(c,0,0,W,H,[[0,'#0b1a2e'],[0.5,'#12263a'],[1,'#050a12']]);
    // 海
    c.fillStyle='#0d2a44';c.fillRect(0,by+14,W,H-by);
    c.strokeStyle='rgba(120,180,230,0.12)';c.lineWidth=1;
    for(let i=0;i<5;i++){const y=by+30+i*16;c.beginPath();for(let x=0;x<=W;x+=8){const yy=y+Math.sin(x*0.05+t*1.5+i)*1.5;x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()}
    // アフリカ(左)・南米(右)
    c.fillStyle='#b58a4a';c.beginPath();c.moveTo(0,by-20);c.lineTo(52,by-12);c.lineTo(64,by+14);c.lineTo(0,by+14);c.closePath();c.fill();
    const gw=sm(t,12,16);
    c.fillStyle=lerpColor([40,95,50],[70,170,80],gw);
    c.beginPath();c.moveTo(W,by-24);c.lineTo(W-70,by-14);c.lineTo(W-58,by+14);c.lineTo(W,by+14);c.closePath();c.fill();
    s.tr.forEach(q=>{const x=W-34+q.x*0.8,y=by-6+Math.sin(q.ph)*3;
      c.fillStyle='rgba(30,90,40,0.95)';c.beginPath();c.arc(x,y-q.s*0.4,q.s,0,TAU);c.fill()});
    txt(c,'サハラ',26,by+30,11,'rgba(240,215,160,'+sm(t,0.3,1)+')','center');
    txt(c,'アマゾン',W-30,by+30,11,'rgba(190,240,190,'+sm(t,8,9)+')','center');
    // 砂ぼこり
    const x0=44,x1=W-34,ya=by-60;
    const sp=Math.min(1,sm(t,0,3));
    s.dust.forEach(d=>{
      const u=((t*d.sp*2.2+d.u0)%1);
      if(t<0.5)return;
      const x=mix(x0,x1,u)+Math.sin(t*2+d.ph)*2;
      let y=ya+Math.sin(u*Math.PI)*-28+d.off*0.5+u*20;
      if(d.fall&&u>0.82)y+= (u-0.82)*260;
      const a=sp*(d.fall&&u>0.82?Math.max(0,1-(u-0.82)*5):1);
      c.fillStyle='rgba(235,190,110,'+0.85*a+')';c.beginPath();c.arc(x,y,d.sz,0,TAU);c.fill()});
    c.globalCompositeOperation='lighter';
    glow(c,60,by-30,38,'230,180,100',0.18*sp);
    // 森に届いた光
    if(gw>0){glow(c,W-34,by-8,50,'140,240,140',0.3*gw*(0.8+0.2*Math.sin(t*4)))}
    c.globalCompositeOperation='source-over';
    // リンの粒(緑)
    if(t>=13){const pa=sm(t,13,15);
      for(let i=0;i<10;i++){const u=((t*0.4+i/10)%1);
        const x=W-34+Math.sin(i*2.3)*22,y=by-30+u*34;
        c.fillStyle='rgba(180,255,170,'+0.8*pa*(1-u)+')';c.beginPath();c.arc(x,y,1.6,0,TAU);c.fill()}
      txt(c,'リン',W-34,by-40,11,'rgba(200,255,190,'+pa+')','center')}
    // 距離の目安
    const ra=sm(t,5,6)*(1-sm(t,9,10));
    if(ra>0)txt(c,'数千km',W/2,by-20,11,'rgba(200,220,240,'+ra+')','center');
    // 字幕
    const cap=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,by+80,12,'rgba(240,235,215,'+q+')','center')};
    cap(0,5,'サハラの砂ぼこりが、風に乗る');
    cap(5,9,'大西洋をわたっていく');
    cap(9,13,'アマゾンの森に降りそそぐ');
    cap(13,19,'砂にふくまれるリンが、土の栄養に');
    if(t>=19){const b=sm(t,19,20.5);
      txt(c,'衛星の見積もり: 砂は年に約2800万トン',W/2,by+80,12,'rgba(240,248,255,'+b+')','center');
      txt(c,'砂の動きや量は模式',W/2,by+96,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'seabird',pin:{t:12,text:'760倍の差！'},hook:['ネズミのいる島では、','サンゴ礁まで変わる？'],tag:'連鎖×島',dur:24,
  title:'島にネズミがいるかどうかで、まわりのサンゴ礁の魚まで変わるのか？',
  beats:[
    {t:0,text:'ネズミのいない島に、<b>海鳥</b>が集まる'},
    {t:5,text:'鳥のふんの<b>窒素</b>が、海にしみ出す'},
    {t:9,text:'ネズミのいる島には、<b>海鳥がほとんどいない</b>'},
    {t:13,text:'海鳥の密度は<b>760倍</b>、窒素は<b>251倍</b>ちがう'},
    {t:19,text:'まわりの礁の魚は、<b>約48%</b>多かった'}
  ],
  more:'インド洋のチャゴス諸島には、ネズミのいる島と、いない島があります。2018年の論文は、似た条件の6島ずつを比べました。ネズミのいない島は、海鳥の密度が760倍、鳥のふんが運ぶ窒素が251倍。その窒素の目印(15N)が、島の土や草だけでなく、まわりの礁の藻やスポンジ、魚にも見つかりました。礁の魚の量は約48%多く、藻を食べる働きは3.2倍でした。陸の鳥が、海の中までつながっている、という話です。',
  caveat:'これは模式図です。鳥や魚の数・動きは実際のデータではありません。論文は、ネズミのいる島といない島を比べた「自然の実験」で、ネズミを取り除いて変化を追った実験ではありません。島ごとの違いが完全に消えたとは言えません(論文は、大きさや場所などが似た島を選んだとしています)。窒素の量は、鳥の数やふんの量から計算した見積もりです。ネズミの駆除で礁が回復するかは、この論文では確かめていません。私が確認できたのは論文本文(PDF)までで、その後の研究は未確認です。',
  source:{short:'Graham et al. 2018, Nature',cite:'Graham, N.A.J., Wilson, S.K., Carr, P., Hoey, A.S., Jennings, S. & MacNeil, M.A. (2018). Seabirds enhance coral reef productivity and functioning in the absence of invasive rats. Nature, 559, 250-253. doi:10.1038/s41586-018-0202-3',query:'Seabirds enhance coral reef productivity and functioning in the absence of invasive rats'},
  init(W,H){const r=rng(2018);
    const birds=Array.from({length:22},()=>({u0:r(),sp:0.07+r()*0.05,y:r(),ph:r()*TAU,keep:r()<0.04}));
    const fishA=Array.from({length:15},()=>({x:r(),y:r(),ph:r()*TAU,sz:1+r()*0.8}));
    return{birds,fishA}},
  draw(c,t,W,H,s){
    const by=H*0.46;
    vgrad(c,0,0,W,H,[[0,'#0c2a4a'],[0.5,'#17466a'],[1,'#06121e']]);
    c.fillStyle='#0b3350';c.fillRect(0,by+16,W,H-by);
    c.strokeStyle='rgba(140,200,240,0.12)';c.lineWidth=1;
    for(let i=0;i<4;i++){const y=by+26+i*14;c.beginPath();for(let x=0;x<=W;x+=8){const yy=y+Math.sin(x*0.05+t*1.5+i)*1.4;x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()}
    const xa=W*0.26,xb=W*0.74;
    const rb=sm(t,8,10);               // ネズミの島が見える
    const island=(x,a,col)=>{c.globalAlpha=a;c.fillStyle=col;
      c.beginPath();c.moveTo(x-52,by+16);c.quadraticCurveTo(x,by-34,x+52,by+16);c.closePath();c.fill();
      c.fillStyle='#2f7a3c';c.beginPath();c.ellipse(x,by-6,22,7,0,0,TAU);c.fill();c.globalAlpha=1};
    island(xa,sm(t,0,1),'#caa86a');
    island(xb,rb,'#caa86a');
    // 海鳥(左: たくさん / 右: ほぼいない)
    const a0=sm(t,0.3,1.5);
    s.birds.forEach((b,i)=>{
      const u=(t*b.sp+b.u0)%1;
      const x=xa-80+u*160,y=by-70+b.y*40-Math.sin(u*Math.PI)*10;
      const fl=Math.sin(t*9+b.ph)*3;
      c.strokeStyle='rgba(250,250,250,'+0.9*a0+')';c.lineWidth=1.4;
      c.beginPath();c.moveTo(x-5,y+fl);c.lineTo(x,y);c.lineTo(x+5,y+fl);c.stroke();
      if(b.keep&&rb>0){const x2=xb-60+u*120;
        c.strokeStyle='rgba(250,250,250,'+0.9*rb+')';c.beginPath();c.moveTo(x2-5,y+fl);c.lineTo(x2,y);c.lineTo(x2+5,y+fl);c.stroke()}});
    // 窒素の粒(左: 島→海 / 右: ほぼなし)
    const na=sm(t,5,7);
    if(na>0){for(let i=0;i<22;i++){const u=((t*0.45+i/22)%1);
      const x=xa+Math.sin(i*2.1)*40*(0.4+u),y=by-4+u*70;
      c.fillStyle='rgba(170,255,160,'+0.85*na*(1-u*0.6)+')';c.beginPath();c.arc(x,y,1.8,0,TAU);c.fill()}
      c.globalCompositeOperation='lighter';glow(c,xa,by+40,60,'140,240,140',0.16*na);c.globalCompositeOperation='source-over';
      txt(c,'窒素',xa,by+92,11,'rgba(200,255,190,'+na+')','center')}
    if(rb>0&&t>=9){const nb=rb*sm(t,10,12);
      for(let i=0;i<2;i++){const u=((t*0.3+i/2)%1);
        c.fillStyle='rgba(170,255,160,'+0.8*nb*(1-u)+')';c.beginPath();c.arc(xb+i*10-5,by-4+u*70,1.8,0,TAU);c.fill()}}
    // ネズミ(右の島)
    if(rb>0){for(let i=0;i<4;i++){const x=xb-18+i*12+Math.sin(t*3+i)*3,y=by-2+(i%2)*5;
      c.fillStyle='rgba(255,90,80,'+rb+')';c.beginPath();c.ellipse(x,y,3.6,2.2,0,0,TAU);c.fill();
      c.beginPath();c.arc(x+4,y-0.5,1.4,0,TAU);c.fill()}}
    // サンゴ礁の魚(16秒から: 左が多く大きい / 右が少ない)
    const fa=sm(t,15.5,17.5);
    if(fa>0){
      s.fishA.forEach((f,i)=>{const x=xa-46+f.x*92+Math.sin(t*1.3+f.ph)*5,y=by+100+f.y*34;
        c.fillStyle='rgba(255,200,90,'+0.9*fa+')';c.beginPath();c.ellipse(x,y,4.2*f.sz,2.2*f.sz,0,0,TAU);c.fill();
        c.beginPath();c.moveTo(x-4*f.sz,y);c.lineTo(x-7*f.sz,y-2.4);c.lineTo(x-7*f.sz,y+2.4);c.fill()});
      s.fishA.slice(0,10).forEach((f,i)=>{const x=xb-46+f.x*92+Math.sin(t*1.3+f.ph)*5,y=by+100+f.y*34;
        c.fillStyle='rgba(255,200,90,'+0.9*fa+')';c.beginPath();c.ellipse(x,y,3.6*f.sz,1.9*f.sz,0,0,TAU);c.fill();
        c.beginPath();c.moveTo(x-3.6*f.sz,y);c.lineTo(x-6.2*f.sz,y-2.1);c.lineTo(x-6.2*f.sz,y+2.1);c.fill()})}
    // ラベル
    const la=sm(t,1,2);
    txt(c,'ネズミなし',xa,by+52+(t<5?0:0),11.5,'rgba(230,245,255,'+la+')','center');
    txt(c,'ネズミあり',xb,by+52,11.5,'rgba(255,200,195,'+rb+')','center');
    // 数字
    const ba=sm(t,13,14.5)*(1-sm(t,18,19));
    if(ba>0){txt(c,'海鳥 760倍',xa,by-96,12,'rgba(255,255,255,'+ba+')','center');
      txt(c,'窒素 251倍',xa,by-80,12,'rgba(200,255,190,'+ba+')','center')}
    // 字幕
    const cap=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,by+176,12,'rgba(240,248,255,'+q+')','center')};
    cap(0,5,'海鳥が、島に集まる');
    cap(5,9,'ふんの窒素が、海にしみ出す');
    cap(9,13,'ネズミの島には、海鳥が少ない');
    cap(13,19,'海鳥の密度は760倍ちがう');
    if(t>=19){const b=sm(t,19,20.5);
      txt(c,'礁の魚の量は、約48%多かった',W/2,by+176,12,'rgba(255,235,190,'+b+')','center');
      txt(c,'鳥や魚の数・動きは模式',W/2,by+192,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'janzen',pin:{t:12,text:'近いほど枯れた！'},hook:['親の木のそばでは、','なぜ芽が育たない？'],tag:'連鎖×森',dur:24,
  title:'親の木の足もとでは、なぜ子の木が育ちにくいのか？',
  beats:[
    {t:0,text:'親の木から、<b>種</b>が落ちる'},
    {t:5,text:'芽が出る。<b>近くにも、遠くにも</b>'},
    {t:9,text:'その木を好む<b>虫や病原菌</b>が、親の足もとに多い'},
    {t:13,text:'<b>近い芽ほど</b>、生き残りにくかった'},
    {t:19,text:'遠くの芽は残り、<b>森にいろいろな木</b>が混ざる？'}
  ],
  more:'「ジャンツェン・コンネル仮説」は、親の木の近くや同じ種が密集した所では、その種を狙う虫や病原菌のせいで種や芽が死にやすく、結果として一種だけが森を占めず、多様な木が共存できる、という考えです。2014年の論文は、この仮説を調べた過去40年あまりの実験を集めて統合しました。結果は、同じ種の近くや密度の高い所で、種や芽の生存が低いという傾向を支持するものでした。効果は、芽の段階のほうが種の段階より強かったそうです。',
  caveat:'これは模式図です。木・虫・芽の数や動きは実際のデータではありません。論文が示したのは「近くや密集した所で生存が低い」という傾向で、原因が天敵だと決めたわけではなく、同じ種どうしの競争など他の説明を除く必要があるとしています。効果の強さは研究ごとに大きくばらつき、熱帯のほうが強いという予想は支持されませんでした。この仕組みが実際に種の多様性を保っているかは、まだ検証が必要とされています。私が確認できたのは抄録(公開された要約)までで、本文は未確認です。',
  source:{short:'Comita et al. 2014, J Ecol',cite:'Comita, L.S., Queenborough, S.A., Murphy, S.J., Eck, J.L., Xu, K., Krishnadas, M., Beckman, N. & Zhu, Y. (2014). Testing predictions of the Janzen-Connell hypothesis: a meta-analysis of experimental evidence for distance- and density-dependent seed and seedling survival. Journal of Ecology, 102(4), 845-856. doi:10.1111/1365-2745.12232',query:'Testing predictions of the Janzen-Connell hypothesis meta-analysis distance- and density-dependent seed and seedling survival'},
  init(W,H){const r=rng(1970);
    const seeds=Array.from({length:26},()=>{const d=(r()<0.5?-1:1)*(10+r()*r()*140);return{dx:d,u0:r()*0.5,sp:0.5+r()*0.3,sp2:r()}});
    const pests=Array.from({length:16},()=>({a:r()*TAU,ph:r()*TAU,rad:r()}));
    return{seeds,pests}},
  draw(c,t,W,H,s){
    const by=H*0.5,cx=W/2;
    vgrad(c,0,0,W,H,[[0,'#0f2a1c'],[0.55,'#1a4a2c'],[1,'#07140c']]);
    c.fillStyle='#2a1f14';c.fillRect(0,by,W,H-by);
    c.fillStyle='#3b7a3a';c.fillRect(0,by-2,W,4);
    // 親の木
    c.fillStyle='#5a3a22';c.fillRect(cx-5,by-92,10,92);
    glow(c,cx,by-112,70,'60,160,70',0.5);
    c.fillStyle='#2f8a44';c.beginPath();c.ellipse(cx,by-112,50,34,0,0,TAU);c.fill();
    c.fillStyle='#3aa352';c.beginPath();c.ellipse(cx-18,by-120,28,20,0,0,TAU);c.fill();
    // 種が落ちて芽になる
    const sprout=sm(t,5,6.5);
    const kill=sm(t,10,12.5);           // 近い芽が枯れる
    const grow=sm(t,13,19);
    s.seeds.forEach((q,i)=>{
      const x=cx+q.dx,dist=Math.abs(q.dx);
      const near=dist<62;
      const fall=clamp((t-q.u0*4)/(1.5+q.sp2*1.5));
      if(t<5){
        const y=mix(by-100,by+4+(i%4)*4,fall*fall);
        const xx=mix(cx+q.dx*0.2,x,fall);
        c.fillStyle='rgba(240,210,120,0.95)';c.beginPath();c.arc(xx,y,2,0,TAU);c.fill();
        return}
      const y=by+4+(i%4)*4;
      const hue=near?[110,220,110]:[[110,220,110],[230,200,90],[120,200,240],[240,150,200]][i%4];
      const k=near?kill:0;
      const h=(7+sprout*5+(near?0:grow*10))*(1-k*0.8);
      const col=near?lerpColor(hue,[120,80,50],k):'rgb('+hue.join(',')+')';
      c.strokeStyle=col;c.lineWidth=1.6;c.lineCap='round';
      c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h*sprout);c.stroke();
      c.fillStyle=col;c.beginPath();c.ellipse(x-3,y-h*sprout,3,1.6,-0.5,0,TAU);c.ellipse(x+3,y-h*sprout,3,1.6,0.5,0,TAU);c.fill();
      if(near&&k>0.5&&t>=12){const a=sm(t,12,13);c.strokeStyle='rgba(255,110,90,'+0.9*a+')';c.lineWidth=1.3;
        c.beginPath();c.moveTo(x-3,y-12);c.lineTo(x+3,y-5);c.moveTo(x+3,y-12);c.lineTo(x-3,y-5);c.stroke()}
    });
    // 虫・病原菌(親の足もとに集まる)
    const pa=sm(t,8.5,10)*(1-sm(t,19,20.5)*0.6);
    if(pa>0){
      s.pests.forEach(p=>{const rr=18+p.rad*58+Math.sin(t*2+p.ph)*4;
        const x=cx+Math.cos(p.a)*rr*(p.a>Math.PI?-1:1),y=by+8+Math.abs(Math.sin(p.a))*14+Math.sin(t*3+p.ph)*2;
        c.globalCompositeOperation='lighter';glow(c,x,y,8,'255,80,70',0.7*pa);c.globalCompositeOperation='source-over';
        c.fillStyle='rgba(255,120,100,'+pa+')';c.beginPath();c.arc(x,y,1.8,0,TAU);c.fill()});
      txt(c,'虫・病原菌',cx,by+36,11,'rgba(255,190,180,'+pa+')','center')}
    // 距離の目安
    const ra=sm(t,6,7.5)*(1-sm(t,18,19));
    if(ra>0){c.strokeStyle='rgba(255,255,255,'+0.3*ra+')';c.lineWidth=1;c.setLineDash([3,4]);
      c.beginPath();c.moveTo(cx-62,by+60);c.lineTo(cx-62,by+8);c.moveTo(cx+62,by+60);c.lineTo(cx+62,by+8);c.stroke();c.setLineDash([]);
      txt(c,'近い',cx,by+56,11,'rgba(255,255,255,'+0.8*ra+')','center');
      txt(c,'遠い',cx-112,by+56,11,'rgba(255,255,255,'+0.8*ra+')','center');
      txt(c,'遠い',cx+112,by+56,11,'rgba(255,255,255,'+0.8*ra+')','center')}
    // 字幕
    const cap=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,by+176,12,'rgba(240,248,255,'+q+')','center')};
    cap(0,5,'親の木から、種が落ちる');
    cap(5,9,'近くにも、遠くにも芽が出る');
    cap(9,13,'足もとには、虫や病原菌が多い');
    cap(13,19,'近い芽ほど、生き残りにくかった');
    if(t>=19){const b=sm(t,19,20.5);
      txt(c,'遠くの芽が残り、いろいろな木が混ざる？',W/2,by+176,12,'rgba(255,235,190,'+b+')','center');
      txt(c,'木・虫・芽の数や動きは模式',W/2,by+192,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'shark',pin:{t:12,text:'ホタテが消えた！'},hook:['サメが減ると、','ホタテが消える？'],tag:'連鎖×海',dur:24,
  title:'大型のサメが減ると、海底のホタテまで影響を受けるのか？',
  beats:[
    {t:0,text:'沖には、<b>大型のサメ</b>がいる'},
    {t:5,text:'35年で、サメは<b>減っていった</b>'},
    {t:9,text:'エイが増え、<b>ホタテを食べる</b>'},
    {t:13,text:'100年続いた<b>ホタテ漁が終わった</b>'},
    {t:19,text:'後の再検討は<b>時期が合わない</b>と指摘'}
  ],
  more:'2007年の論文は、アメリカ東海岸の沿岸で、エイやサメを食べる大型のサメ11種が35年にわたって減る一方、その獲物14種のうち12種が増えたと報告しました。その影響は、ウシバナトビエイ(cownose ray)を通じてホタテにまで及び、エイの食べる量が増えて、100年続いたホタテ漁が終わった、という筋書きです。ただし2016年の再検討は、サメの減少とエイの増加、エイの増加とホタテの減少の時期が合わないと指摘しています。',
  caveat:'これは模式図です。サメ・エイ・ホタテの数や動きは実際のデータではありません。この連鎖は議論が続いていて、2016年の再検討論文(Grubbs ほか, Scientific Reports)は、サメの減少がエイの急増と重ならず、ホタテやカキの減少はエイの増加より何十年も前に始まっていたとして、原因が違う可能性を示しました。ですのでこの動画は「そう報告された」話であり、確定した事実とは言えません。私が確認できたのは両論文の抄録(要約)までで、本文は未確認です。',
  source:{short:'Myers et al. 2007, Science',cite:'Myers, R.A., Baum, J.K., Shepherd, T.D., Powers, S.P. & Peterson, C.H. (2007). Cascading effects of the loss of apex predatory sharks from a coastal ocean. Science, 315(5820), 1846-1850. doi:10.1126/science.1138657 / 反論: Grubbs, R.D. et al. (2016). Critical assessment and ramifications of a purported marine trophic cascade. Scientific Reports, 6, 20970.',query:'Cascading effects of the loss of apex predatory sharks from a coastal ocean'},
  init(W,H){const r=rng(2007);
    const rays=Array.from({length:14},()=>({x:r(),ph:r()*TAU,u:r()}));
    const scal=Array.from({length:18},()=>({x:r(),y:r(),u:r()}));
    return{rays,scal}},
  draw(c,t,W,H,s){
    const fy=H*0.5;
    vgrad(c,0,0,W,H,[[0,'#0e3556'],[0.5,'#12486b'],[1,'#06121e']]);
    c.fillStyle='#3a3226';c.fillRect(0,fy+60,W,H-fy);
    c.strokeStyle='rgba(140,200,240,0.1)';c.lineWidth=1;
    for(let i=0;i<4;i++){const y=fy-70+i*14;c.beginPath();for(let x=0;x<=W;x+=8){const yy=y+Math.sin(x*0.05+t*1.4+i)*1.4;x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()}
    // サメ(5秒から減る)
    const sa=1-sm(t,5,9)*0.92;
    const fin=(x,y,k,a)=>{c.fillStyle='rgba(190,205,220,'+a+')';c.beginPath();
      c.ellipse(x,y,22*k,6*k,0,0,TAU);c.fill();
      c.beginPath();c.moveTo(x-4*k,y-4*k);c.lineTo(x,y-14*k);c.lineTo(x+7*k,y-4*k);c.fill();
      c.beginPath();c.moveTo(x-20*k,y);c.lineTo(x-30*k,y-8*k);c.lineTo(x-28*k,y+6*k);c.fill()};
    for(let i=0;i<4;i++){const u=(t*0.04+i*0.27)%1;const x=-30+u*(W+60),y=fy-40+i*22+Math.sin(t*1.2+i)*3;
      fin(x,y,1,Math.min(1,sa*(i==0?1:1-0.0))*(i<1?1:sa))}
    // エイ(8秒から増える)
    const ra=sm(t,7,10.5);
    s.rays.forEach((q,i)=>{const n=i/14;if(n>ra)return;
      const x=((q.x+t*0.02*(1+q.u))%1)*W,y=fy+30+Math.sin(t*1.5+q.ph)*4+q.u*18;
      c.fillStyle='rgba(215,175,120,0.92)';c.beginPath();
      c.moveTo(x-9,y);c.quadraticCurveTo(x,y-5+Math.sin(t*4+q.ph)*2,x+9,y);c.quadraticCurveTo(x,y+4,x-9,y);c.fill();
      c.strokeStyle='rgba(215,175,120,0.9)';c.beginPath();c.moveTo(x-9,y);c.lineTo(x-15,y+3);c.stroke()});
    // ホタテ(10秒から消える)
    const kill=sm(t,10,14);
    s.scal.forEach((q,i)=>{const x=10+q.x*(W-20),y=fy+68+q.y*34;
      if(q.u<kill*0.95)return;
      c.fillStyle='rgba(255,200,150,0.95)';c.beginPath();c.ellipse(x,y,5,3.6,0,Math.PI,TAU);c.fill();
      c.fillStyle='rgba(240,170,120,0.95)';c.beginPath();c.ellipse(x,y,5,2,0,0,Math.PI);c.fill()});
    // ラベル
    const la=sm(t,1,2);
    txt(c,'大型のサメ',W*0.2,fy-86,11,'rgba(220,235,250,'+la*sa+')','center');
    const lb=sm(t,9.5,11);
    txt(c,'エイ',W*0.2,fy+16,11,'rgba(255,225,180,'+lb+')','center');
    txt(c,'ホタテ',W*0.8,fy+112,11,'rgba(255,215,180,0.9)','center');
    // 字幕
    const cap=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,fy+176,12,'rgba(240,248,255,'+q+')','center')};
    cap(0,5,'沖には、大型のサメがいる');
    cap(5,9,'35年で、サメは減っていった');
    cap(9,13,'エイが増え、ホタテを食べる');
    cap(13,19,'100年続いたホタテ漁が終わった');
    if(t>=19){const b=sm(t,19,20.5);
      txt(c,'後の再検討:時期が合わないとの指摘も',W/2,fy+176,12,'rgba(255,235,190,'+b+')','center');
      txt(c,'サメ・エイ・ホタテの数や動きは模式',W/2,fy+192,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'giants',pin:{t:12,text:'ほとんど途切れた！'},hook:['大きな動物が消えると、','栄養の流れは？'],tag:'地球×生物',dur:24,
  title:'クジラや大型動物が減ると、栄養を運ぶ力はどうなるのか？',
  beats:[
    {t:0,text:'クジラは深い海の<b>栄養</b>を海面へ運ぶ'},
    {t:5,text:'海鳥やサケは<b>海から陸</b>へ、大型動物は陸を<b>広く</b>運ぶ'},
    {t:9,text:'クジラが減り、大型動物が絶え、<b>運ぶ力が落ちた</b>'},
    {t:13,text:'運ぶ力は<b>陸で約8%、海で約5%</b>と見積もられた'},
    {t:19,text:'栄養の流れが<b>途切れて</b>いる？'}
  ],
  more:'2016年の論文は、約150種の大型哺乳類が絶滅した陸と、数が大きく減ったクジラの海で、動物が栄養を運ぶ力がどう変わったかを世界規模で見積もりました。栄養が集まった場所から外へ広げる力は、絶滅前に比べて陸で約8%、海で約5%まで下がったと推定されています。リンについては、海鳥とサケなどが海から陸へ運んでいた量が、過去のおよそ1億5000万kg/年から、その4%未満になったと見積もっています。',
  caveat:'これは模式図です。粒の数や動きは実際のデータではありません。論文の数字は、体の大きさや個体数などから計算した推定値で、実測ではありません。たとえば海鳥のふんの2割が陸に届く、といった仮定も含み、著者は、データの足りない地域(熱帯のサケ類など)は過小評価の可能性があるとしています。陸の数字には、気候など他の要因を除いていない面もあります。私が確認できたのは抄録と本文の主要部分までで、補足資料は未確認です。',
  source:{short:'Doughty et al. 2016, PNAS',cite:'Doughty, C.E., Roman, J., Faurby, S., Wolf, A., Haque, A., Bakker, E.S., Malhi, Y., Dunning, J.B. Jr. & Svenning, J.-C. (2016). Global nutrient transport in a world of giants. Proceedings of the National Academy of Sciences, 113(4), 868-873. doi:10.1073/pnas.1502549112',query:'Global nutrient transport in a world of giants Doughty'},
  init(W,H){const r=rng(2016);
    const up=Array.from({length:22},()=>({x:r(),u:r(),sp:0.5+r()*0.5}));
    const sea=Array.from({length:16},()=>({u:r(),y:r(),sp:0.5+r()*0.5}));
    const land=Array.from({length:22},()=>({a:r()*TAU,u:r(),d:r()}));
    return{up,sea,land}},
  draw(c,t,W,H,s){
    const top=H*0.12,seaY=H*0.28,shore=W*0.58,bot=H*0.56;
    c.fillStyle='#050a12';c.fillRect(0,0,W,H);
    const loss=sm(t,8,13);              // 運ぶ力が落ちる(1→0.07)
    const cap=1-loss*0.93;
    vgrad(c,0,top,shore,bot-top,[[0,'#0e3a5c'],[0.5,'#0b2a46'],[1,'#050f1c']]);
    c.fillStyle='#1d3a22';c.fillRect(shore,seaY-8,W-shore,bot-seaY+8);
    c.fillStyle='#2f6a34';c.fillRect(shore,seaY-10,W-shore,4);
    vgrad(c,0,top,W,seaY-top-8,[[0,'#0a1630'],[1,'#13304a']]);
    c.fillStyle='#0a1630';c.fillRect(shore,top,W-shore,seaY-top-10);
    c.fillStyle='#13304a';c.fillRect(0,seaY-14,shore,6);
    // 深い所の栄養が上へ(クジラ)
    s.up.forEach((q,i)=>{if(i/22>cap)return;
      const u=(t*0.1*q.sp+q.u)%1;const x=q.x*(shore-20)+10,y=mix(bot-8,seaY+4,u);
      c.globalCompositeOperation='lighter';glow(c,x,y,6,'255,220,120',0.7);c.globalCompositeOperation='source-over'});
    // クジラ
    const wy=mix(bot-40,seaY+20,0.5+0.5*Math.sin(t*0.9));
    c.fillStyle='rgba(120,160,200,'+(0.4+0.6*cap)+')';c.beginPath();c.ellipse(shore*0.5,wy,30,9,0,0,TAU);c.fill();
    c.beginPath();c.moveTo(shore*0.5-28,wy);c.lineTo(shore*0.5-42,wy-9);c.lineTo(shore*0.5-40,wy+6);c.fill();
    // 海→陸(海鳥・サケ)
    s.sea.forEach((q,i)=>{if(i/16>cap)return;
      const u=(t*0.12*q.sp+q.u)%1;const p=polyAt([[shore*0.5,seaY+6],[shore-4,seaY-30],[shore+40,seaY-18]],u);
      c.globalCompositeOperation='lighter';glow(c,p[0],p[1],6,'140,255,200',0.7);c.globalCompositeOperation='source-over'});
    // 陸の大型動物が運ぶ(外へ広がる)
    s.land.forEach((q,i)=>{if(i/22>cap)return;
      const u=(t*0.1+q.u)%1;const cx=shore+(W-shore)*0.3,cy=seaY+30;
      const x=cx+Math.cos(q.a)*(u*(W-shore)*0.55+q.d*10),y=cy+Math.sin(q.a)*u*38;
      if(x<shore+2||x>W-2)return;
      c.globalCompositeOperation='lighter';glow(c,x,y,5,'255,200,120',0.6*(1-u));c.globalCompositeOperation='source-over'});
    // 大型動物の影
    const bigA=1-sm(t,8,11)*0.9;
    c.fillStyle='rgba(210,180,140,'+bigA+')';c.beginPath();c.ellipse(shore+(W-shore)*0.3,seaY+14,14,8,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(shore+(W-shore)*0.3+13,seaY+8,4,3.5,0,0,TAU);c.fill();
    // ラベル
    txt(c,'クジラ',shore*0.5,bot+14,11,'rgba(200,225,250,0.9)','center');
    txt(c,'海',shore*0.2,top+12,11,'rgba(180,210,240,0.8)','center');
    txt(c,'陸',shore+(W-shore)*0.5,top+12,11,'rgba(200,230,200,0.8)','center');
    // 数字(ピン)
    const na=sm(t,12,13.5);
    if(na>0){txt(c,'陸 約8%',shore+(W-shore)*0.5,bot+14,13,'rgba(255,200,140,'+na+')','center');
      txt(c,'海 約5%',shore*0.5,bot+32,13,'rgba(255,225,160,'+na+')','center')}
    const cp=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,bot+86,12,'rgba(240,248,255,'+q+')','center')};
    cp(0,5,'クジラは深い海の栄養を海面へ運ぶ');
    cp(5,9,'海鳥やサケは海から陸へ運ぶ');
    cp(9,13,'クジラが減り、大型動物が絶えた');
    cp(13,19,'運ぶ力は、陸で約8%、海で約5%');
    if(t>=19){const b=sm(t,19,20.5);
      txt(c,'栄養の流れが、途切れている？',W/2,bot+86,12,'rgba(255,235,190,'+b+')','center');
      txt(c,'粒の動きは模式。数字は推定値',W/2,bot+102,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});


S.push({
  id:'salmon',pin:{t:12,text:'3倍以上！'},hook:['サケが死ぬと、','川辺の木が育つ？'],tag:'生態系',dur:24,
  title:'サケが川で死ぬと、川辺の森はどうなるのか？',
  beats:[
    {t:0,text:'サケは海で育ち、<b>川をのぼって</b>産卵する'},
    {t:5,text:'産卵を終えたサケは<b>川で死ぬ</b>'},
    {t:8,text:'体の<b>窒素</b>が、土から木の根へ'},
    {t:12,text:'サケの川辺のトウヒは、幹が<b>3倍以上</b>太った'},
    {t:19,text:'海の栄養が、<b>森を育てている</b>？'}
  ],
  more:'アラスカ南東部の2つの川で、サケが産卵する川辺と、そうでない場所のシトカトウヒを比べた研究です。サケの体の窒素は海の成分に特有の同位体比をもつため、葉の窒素の約24%(16〜32%)が海由来と見積もられました。川から25m以内のトウヒは、年あたりの幹の断面積の増え方が、サケのいない場所の3倍以上でした。直径50cmに達するまでの年数は、約86年と約307年と見積もられています。',
  caveat:'これは模式図です。木の大きさや粒の動きは実際のデータではありません。論文は、サケのいる場所といない場所を比べた観察で、サケを入れる・除くといった実験ではありません。調べたのはアラスカの2つの川で、サケ以外の違い(光や木どうしの競争)も効いている可能性があり、著者もばらつきを認めています。私が確認できたのは論文本文(著者掲載PDF)までで、他の地域で同じ結果になるかは未確認です。',
  source:{short:'Helfield & Naiman 2001, Ecology',cite:'Helfield, J.M. & Naiman, R.J. (2001). Effects of salmon-derived nitrogen on riparian forest growth and implications for stream productivity. Ecology, 82(9), 2403-2409.',query:'Effects of salmon-derived nitrogen on riparian forest growth and implications for stream productivity'},
  init(W,H){const r=rng(2001);
    const fish=Array.from({length:9},()=>({u:r(),y:r(),sp:0.7+r()*0.6}));
    const nut=Array.from({length:26},()=>({x:r(),u:r(),sp:0.6+r()*0.6}));
    return{fish,nut}},
  draw(c,t,W,H,s){
    const top=H*0.12,gy=H*0.40,bot=H*0.56,mid=W/2;
    c.fillStyle='#06100c';c.fillRect(0,0,W,H);
    vgrad(c,0,top,W,gy-top,[[0,'#0a1a2a'],[1,'#143024']]);
    c.fillStyle='#1c2a1a';c.fillRect(0,gy,W,bot-gy);
    // 川(下の帯)
    const ry=gy+14,rh=22;
    vgrad(c,0,ry,W,rh,[[0,'#1a5a78'],[1,'#0f3a52']]);
    c.fillStyle='rgba(255,255,255,0.12)';c.fillRect(mid-0.5,top,1,bot-top);
    // 木の成長(右は3倍以上太る)
    const g=sm(t,8,13);
    const drawTree=(x,h,w)=>{c.fillStyle='#4a3420';c.fillRect(x-w/2,gy-h*0.25,w,h*0.25+2);
      c.fillStyle='#1f5a32';
      for(let k=0;k<3;k++){const yy=gy-h*0.25-k*h*0.22,ww=h*0.34*(1-k*0.22);
        c.beginPath();c.moveTo(x-ww,yy);c.lineTo(x,yy-h*0.34);c.lineTo(x+ww,yy);c.fill()}};
    const xs=[0.2,0.5,0.8];
    xs.forEach(f=>{drawTree(mid*f,38+g*4,3+g*0.5);drawTree(mid+mid*f,38+g*38,3+g*7)});
    // サケ(右側の川をのぼる→死ぬ)
    const alive=1-sm(t,4.5,6.5);
    s.fish.forEach((q,i)=>{const u=((t*0.12*q.sp+q.u)%1);
      const x=mid+8+u*(mid-16),y=ry+4+q.y*(rh-10);
      const a=alive>0.02?alive:0.5*(1-sm(t,9,12));
      if(t>9&&alive<=0.02&&a<=0.01)return;
      const px=alive>0.02?x:mid+8+((i*37)%100)/100*(mid-16);
      c.globalCompositeOperation='lighter';glow(c,px,y,5,alive>0.02?'255,150,120':'200,170,160',0.8*a);c.globalCompositeOperation='source-over'});
    // 窒素の粒: 川→土→木
    const nu=sm(t,7.5,9)*(1-sm(t,17,19));
    if(nu>0)s.nut.forEach(q=>{const u=(t*0.14*q.sp+q.u)%1;
      const x=mid+10+q.x*(mid-20),y=mix(ry+6,gy-40*(1+g*0.8),u);
      c.globalCompositeOperation='lighter';glow(c,x,y,5,'140,255,190',0.7*nu*(1-u*0.5));c.globalCompositeOperation='source-over'});
    // ラベル
    txt(c,'サケのいない場所',mid*0.5,top+14,11,'rgba(200,215,200,0.85)','center');
    txt(c,'サケが産卵する川',mid*1.5,top+14,11,'rgba(255,200,180,0.9)','center');
    const cp=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,bot+60,12,'rgba(240,248,255,'+q+')','center')};
    cp(0,5,'サケは海から川をのぼる');
    cp(5,8,'産卵を終えて、川で死ぬ');
    cp(8,12,'体の窒素が、土から木へ');
    const na=sm(t,12,13.5);
    if(na>0){txt(c,'幹の太り 3倍以上',mid*1.5,bot+14,13,'rgba(255,225,160,'+na+')','center');
      txt(c,'葉の窒素 約24%が海由来',mid*1.5,bot+32,11,'rgba(180,255,210,'+na+')','center')}
    if(t>=13.5&&t<19)cp(13.5,19.01,'サケのいる川辺のトウヒは、よく育った');
    if(t>=19){const b=sm(t,19,20.5);
      txt(c,'海の栄養が、森を育てている？',W/2,bot+60,12,'rgba(255,235,190,'+b+')','center');
      txt(c,'木や粒は模式。比べた観察で、実験ではない',W/2,bot+76,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'meltdown',pin:{t:12,text:'10〜100倍！'},hook:['捕食者のいない島では、','森はどうなる？'],tag:'生態系',dur:24,
  title:'ベネズエラの湖に浮かぶ、捕食者のいない島の森はどうなったのか？',
  beats:[
    {t:0,text:'ダム湖ができて、丘の頂が<b>小さな島</b>になった'},
    {t:5,text:'ジャガーなどの<b>捕食者</b>は、島にいない'},
    {t:9,text:'サルやイグアナ、ハキリアリが<b>増えた</b>'},
    {t:12,text:'密度は本土の<b>10〜100倍</b>'},
    {t:19,text:'若い木が<b>消えた</b>島の森は？'}
  ],
  more:'ベネズエラで水力発電のダムができ、丘の頂が0.25〜0.9ヘクタールの小さな島になりました。島には大型の捕食者がおらず、ホエザル・イグアナ・ハキリアリ・ネズミの密度は、近くの本土の10〜100倍でした。そうした島では、林冠をつくる木の芽生えと若木が大きく減り、著者は、上から抑える力を失ったときに起こる栄養カスケードの証拠だとしています。',
  caveat:'これは模式図です。動物や木の数・動きは実際のデータではありません。島と本土を比べた自然の実験で、ダムができる前の森は測っていません。島の数も限られ、面積が小さいことなど捕食者以外の違いも効いている可能性があります。私が確認できたのは抄録までで、本文と、その後の追試は未確認です。',
  source:{short:'Terborgh et al. 2001, Science',cite:'Terborgh, J., Lopez, L., Nuñez, P., Rao, M., Shahabuddin, G., Orihuela, G., Riveros, M., Ascanio, R., Adler, G.H., Lambert, T.D. & Balbas, L. (2001). Ecological meltdown in predator-free forest fragments. Science, 294(5548), 1923-1926. doi:10.1126/science.1064397',query:'Ecological meltdown in predator-free forest fragments Terborgh'},
  init(W,H){const r=rng(1923);
    const an=Array.from({length:30},()=>({x:r(),y:r(),p:r()*6,sp:0.6+r()*0.8}));
    const sd=Array.from({length:12},()=>({x:r(),d:r()}));
    return{an,sd}},
  draw(c,t,W,H,s){
    const top=H*0.12,gy=H*0.38,bot=H*0.56,mid=W/2;
    c.fillStyle='#06100c';c.fillRect(0,0,W,H);
    vgrad(c,0,top,W,gy-top,[[0,'#0a1a2a'],[1,'#143024']]);
    c.fillStyle='#1c2a1a';c.fillRect(0,gy,mid,bot-gy);
    c.fillStyle='#1c2a1a';c.fillRect(mid+10,gy,mid-10,bot-gy);
    c.fillStyle='#0f3a52';c.fillRect(mid-10,gy+12,20,bot-gy-12);
    c.fillStyle='rgba(255,255,255,0.12)';c.fillRect(mid-0.5,top,1,bot-top);
    // 親の木(左右)
    const tr=(x,h)=>{c.fillStyle='#4a3420';c.fillRect(x-1.5,gy-h*0.3,3,h*0.3+2);c.fillStyle='#1f5a32';
      for(let k=0;k<3;k++){const yy=gy-h*0.3-k*h*0.2,ww=h*0.3*(1-k*0.2);c.beginPath();c.moveTo(x-ww,yy);c.lineTo(x,yy-h*0.3);c.lineTo(x+ww,yy);c.fill()}};
    [0.2,0.5,0.8].forEach(f=>{tr(mid*f,46);tr(mid+10+(mid-10)*f,46)});
    // 若木: 左は残り、右は食べられて消える
    const eat=sm(t,9,16);
    s.sd.forEach((q,i)=>{const lx=q.x*(mid-12)+6,rx=mid+16+q.x*(mid-26),h=7+q.d*4;
      c.fillStyle='#3fae5c';c.fillRect(lx-1,gy+2,2,h);
      if(i/12>=eat){c.fillRect(rx-1,gy+2,2,h)}});
    // 動物(右の島で増える)
    const n=Math.floor(3+sm(t,6,11)*27);
    s.an.forEach((q,i)=>{if(i>=n)return;
      const x=mid+16+((q.x+Math.sin(t*q.sp+q.p)*0.05+1)%1)*(mid-26),y=gy+6+q.y*(bot-gy-14);
      c.globalCompositeOperation='lighter';glow(c,x,y,4,'255,170,110',0.8);c.globalCompositeOperation='source-over'});
    // 本土は少数
    for(let i=0;i<3;i++){const x=mid*(0.2+0.3*i)+Math.sin(t*0.8+i)*6,y=gy+14+i*8;
      c.globalCompositeOperation='lighter';glow(c,x,y,4,'255,170,110',0.8);c.globalCompositeOperation='source-over'}
    // 本土の捕食者
    const pa=0.5+0.5*Math.sin(t*1.2);
    c.globalCompositeOperation='lighter';glow(c,mid*0.5+Math.sin(t*0.5)*30,gy+30,6,'255,230,120',0.5+0.4*pa);c.globalCompositeOperation='source-over';
    txt(c,'本土(捕食者あり)',mid*0.5,top+14,11,'rgba(200,215,200,0.9)','center');
    txt(c,'島(捕食者なし)',mid*1.5+5,top+14,11,'rgba(255,200,170,0.95)','center');
    const cp=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,bot+60,12,'rgba(240,248,255,'+q+')','center')};
    cp(0,5,'ダム湖で、丘の頂が小さな島になった');
    cp(5,9,'島には、大きな捕食者がいない');
    cp(9,12,'草食の動物が、増えた');
    const na=sm(t,12,13.5);
    if(na>0){txt(c,'動物の密度 10〜100倍',mid*1.5+5,bot+14,13,'rgba(255,225,160,'+na+')','center');
      txt(c,'若い木 大きく減少',mid*1.5+5,bot+32,11,'rgba(180,255,210,'+na+')','center')}
    if(t>=13.5&&t<19)cp(13.5,19.01,'木の芽生えと若木が、食べられた');
    if(t>=19){const b=sm(t,19,20.5);
      txt(c,'上から抑える力が消えると、森は？',W/2,bot+60,12,'rgba(255,235,190,'+b+')','center');
      txt(c,'動物や木は模式。島と本土を比べた観察',W/2,bot+76,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'taxi',pin:{t:12,text:'後ろ側が大きい！'},hook:['街の地図を覚えると、','脳の形は変わる？'],tag:'脳',dur:24,
  title:'ロンドンのタクシー運転手の海馬は、ふつうの人と違うのか？',
  beats:[
    {t:0,text:'ロンドンのタクシー運転手は、街の道を<b>約2年</b>かけて覚える'},
    {t:5,text:'運転手16人と、運転しない男性50人の<b>脳</b>を比べた'},
    {t:9,text:'見たのは、場所の記憶にかかわる<b>海馬</b>'},
    {t:12,text:'運転手は、海馬の<b>後ろ側</b>が大きかった'},
    {t:16,text:'運転歴が長いほど後ろ側は大きく、<b>前側は小さい</b>'},
    {t:20,text:'大人の脳も、使い方で<b>形を変える</b>？'}
  ],
  more:'ロンドンのタクシー運転手は、免許を取るために街の道を平均約2年かけて覚えます。運転手16人と運転しない男性50人の脳をMRIで比べると、運転手は海馬の後ろ側が大きく、前側は小さめでした。運転していた年数が長いほど、右の海馬の後ろ側は大きく、前側は小さい傾向がありました。海馬全体の大きさは同じで、中の配分が違っていました。',
  caveat:'これは模式図です。脳の形や大きさの変化は誇張して描いています。2000年の論文は、ある時点で人を比べた研究(横断研究)で、元から海馬の形が違う人が運転手になった可能性も残ります。そこは、同じ人を4年間追った2011年の研究(Woollett & Maguire, Curr Biol 21:2109)が、試験に受かった人だけ海馬の後ろ側の灰白質が増えたと報告して補っています(抄録で確認)。対象は右利きの男性のみで、16人と小さな研究です。',
  source:{short:'Maguire et al. 2000, PNAS',cite:'Maguire, E.A., Gadian, D.G., Johnsrude, I.S., Good, C.D., Ashburner, J., Frackowiak, R.S.J. & Frith, C.D. (2000). Navigation-related structural change in the hippocampi of taxi drivers. PNAS, 97(8), 4398-4403. doi:10.1073/pnas.070039597 / 追跡研究: Woollett, K. & Maguire, E.A. (2011). Acquiring "the Knowledge" of London\'s layout drives structural brain changes. Current Biology, 21(24), 2109-2114. doi:10.1016/j.cub.2011.11.018',query:'Navigation-related structural change in the hippocampi of taxi drivers'},
  init(W,H){const r=rng(4398);
    const cols=8,rows=4,nodes=[];
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)nodes.push([(i+0.5)/cols+(r()-0.5)*0.07,(j+0.5)/rows+(r()-0.5)*0.12]);
    const edges=[];
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=j*cols+i;
      if(i<cols-1)edges.push([k,k+1,r()]);if(j<rows-1)edges.push([k,k+cols,r()]);
      if(i<cols-1&&j<rows-1&&r()<0.35)edges.push([k,k+cols+1,r()])}
    const route=[0,1,9,10,11,19,20,28,29,21,22,14,15,23,31];
    return{nodes,edges,route}},
  draw(c,t,W,H,s){
    const top=H*0.12,cy0=top+24,ch=H*0.17,bot=H*0.56,mid=W/2;
    c.fillStyle='#070912';c.fillRect(0,0,W,H);
    // ── 街(上) ──
    const P=n=>[16+s.nodes[n][0]*(W-32),cy0+s.nodes[n][1]*ch];
    const lit=sm(t,0.5,9);
    c.lineCap='round';
    s.edges.forEach(e=>{const a=P(e[0]),b=P(e[1]),on=e[2]<lit;
      c.strokeStyle=on?'rgba(255,205,110,0.75)':'rgba(120,140,170,0.25)';c.lineWidth=on?1.6:1;
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()});
    c.fillStyle='rgba(60,110,170,0.35)';c.beginPath();c.moveTo(0,cy0+ch*0.52);
    for(let x=0;x<=W;x+=12)c.lineTo(x,cy0+ch*0.52+Math.sin(x*0.03)*6);
    for(let x=W;x>=0;x-=12)c.lineTo(x,cy0+ch*0.52+Math.sin(x*0.03)*6+5);c.fill();
    const rp=s.route.map(P),u=(t*0.09)%1,tp=polyAt(rp,u);
    c.globalCompositeOperation='lighter';glow(c,tp[0],tp[1],9,'255,230,120',0.9);c.globalCompositeOperation='source-over';
    c.fillStyle='#ffe27a';c.beginPath();c.arc(tp[0],tp[1],2.6,0,TAU);c.fill();
    txt(c,'ロンドンの道',W-16,top+8,11,'rgba(220,225,240,0.85)','right');
    // ── 脳(下) ──
    const bx=mid,by=H*0.485,bw=118,bh=56;
    c.strokeStyle='rgba(200,180,230,0.55)';c.lineWidth=1.5;
    c.beginPath();c.ellipse(bx,by,bw,bh,0,0,TAU);c.stroke();
    c.strokeStyle='rgba(200,180,230,0.18)';c.lineWidth=1;
    for(let k=0;k<7;k++){c.beginPath();c.arc(bx-78+k*26,by-24+(k%2)*8,15,Math.PI+0.4,TAU-0.4);c.stroke()}
    // 街から脳へ流れる光
    const fl=sm(t,6,9)*(1-sm(t,11,12.5));
    if(fl>0){c.globalCompositeOperation='lighter';
      for(let i=0;i<10;i++){const q=((t*0.6+i/10)%1),x=mix(mid+(i-5)*14,bx+10,q),y=mix(cy0+ch,by+10,q);glow(c,x,y,5,'255,215,130',0.6*fl)}
      c.globalCompositeOperation='source-over'}
    // 海馬: 前(左)→後ろ(右)の弧
    const g=sm(t,10.5,13),hv=sm(t,8.5,10);
    const N=11;
    for(let i=0;i<N;i++){const f=i/(N-1),a=mix(Math.PI*0.95,Math.PI*0.15,f);
      const x=bx+Math.cos(a)*64,y=by+16-Math.sin(a)*20;
      const base=7-1.6*f;
      // 比較用: 対照群の大きさ(点線)
      if(g>0){c.setLineDash([2,2]);c.strokeStyle='rgba(180,200,230,'+0.6*g+')';c.lineWidth=1;c.beginPath();c.arc(x,y,base,0,TAU);c.stroke();c.setLineDash([])}
      const k=f>0.55?1+0.6*g*(f-0.55)/0.45:(f<0.4?1-0.25*g*(0.4-f)/0.4:1);
      const rr=base*k,warm=f>0.55?g:0;
      c.globalCompositeOperation='lighter';glow(c,x,y,rr*2.6,warm>0?'255,190,110':'150,170,255',(0.25+0.35*warm)*hv);c.globalCompositeOperation='source-over';
      c.fillStyle='rgba('+Math.round(mix(150,255,warm))+','+Math.round(mix(160,200,warm))+','+Math.round(mix(240,120,warm))+','+0.85*hv+')';
      c.beginPath();c.arc(x,y,rr,0,TAU);c.fill()}
    if(hv>0){txt(c,'前',bx-80,by+30,11,'rgba(200,210,240,'+hv+')','center');
      txt(c,'後ろ',bx+80,by+30,11,'rgba(255,215,160,'+hv+')','center');
      txt(c,'海馬',bx-bw+4,by-bh+2,12,'rgba(230,220,255,'+hv+')','center')}
    if(g>0)txt(c,'点線 = 運転しない人',bx,by+bh+12,10,'rgba(190,205,230,'+0.9*g+')','center');
    // 運転歴メーター
    const yr=sm(t,15.5,19);
    if(yr>0){const n=Math.round(1.5+yr*26.5);
      txt(c,'運転歴 '+n+'年',W-16,by-bh+2,12,'rgba(255,225,160,'+sm(t,15.5,16.3)+')','right')}
    const cp=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,bot+60,12,'rgba(240,248,255,'+q+')','center')};
    cp(0,5,'道を覚えるほど、地図が光る');
    cp(5,9,'運転手16人 と 運転しない50人');
    cp(9,12.5,'場所の記憶にかかわる、海馬');
    cp(12.5,16,'後ろ側が大きく、前側は小さめ');
    cp(16,20,'年数が長いほど、差が大きい');
    if(t>=20){const b=sm(t,20,21.5);
      txt(c,'大人の脳も、使い方で変わる？',W/2,bot+60,12,'rgba(255,235,190,'+b+')','center');
      txt(c,'形は誇張した模式。全体の大きさは同じ',W/2,bot+76,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'finch',pin:{t:12,text:'家系の中だけで！'},hook:['迷いこんだ1羽から、','新しい種は生まれる？'],tag:'進化',dur:24,
  title:'ガラパゴスの小島で、雑種の家系が3世代で独立した',
  beats:[
    {t:0,text:'1981年、ガラパゴスの小島に<b>よそ者</b>のフィンチが1羽来た'},
    {t:5,text:'100km以上はなれた島の、<b>別の種</b>のオスだった'},
    {t:8.5,text:'島の<b>ガラパゴスフィンチ</b>のメスと子をつくった'},
    {t:12,text:'2代目からは、<b>その家系どうし</b>でしか子をつくらない'},
    {t:16,text:'6世代・31年で最大<b>36羽</b>。くちばしも歌も独特'},
    {t:20,text:'新しい種が、<b>3世代</b>で？'}
  ],
  more:'1981年、ガラパゴス諸島の小島ダフネ・メジャーに、100km以上はなれたエスパニョーラ島から別の種(オオサボテンフィンチ)のオスが1羽やってきて、島のガラパゴスフィンチのメスと子をつくりました。2代目からは、この家系は家系の中だけで子をつくるようになり、強い近親交配にもかかわらず数を増やしました。研究者は31年・6世代を追い、ふつう数百世代かかる「繁殖の壁」が3世代でできたと報告しています。',
  caveat:'これは模式図です。家系図の羽数・つながりは簡略化しています(論文では、最大で2010年に8つがい36羽)。例外として、1代目の1羽がもう一度ガラパゴスフィンチのメスとつがいになっています。著者はこれを「雑種から生まれた新しい種」の直接の記録としていますが、正式に新種として名前が付いたわけではなく、羽数は少なく、将来ほかの種と混ざって消える可能性もあります。「種」と呼ぶかには慎重な見方もあります。',
  source:{short:'Lamichhaney et al. 2018, Science',cite:'Lamichhaney, S., Han, F., Webster, M.T., Andersson, L., Grant, B.R. & Grant, P.R. (2018). Rapid hybrid speciation in Darwin\'s finches. Science, 359(6372), 224-228. doi:10.1126/science.aao4593',query:'Rapid hybrid speciation in Darwin\'s finches'},
  init(W,H){const r=rng(224);
    // 家系図: 世代ごとのノード。p=親ペア[a,b](前世代の添字。'F'はガラパゴスフィンチのメス)
    const sizes=[1,3,4,4,5,7,8],gens=[];
    gens.push([{x:0,p:null}]);
    for(let g=1;g<sizes.length;g++){const prev=gens[g-1],arr=[];
      for(let i=0;i<sizes[g];i++){let p;
        if(g===1)p=[0,'F'];
        else if(g===2)p=i<2?[0,'F']:[1,2];
        else if(g>=4){p=g===4?[1,2]:[Math.floor(r()*prev.length),Math.floor(r()*prev.length)]}
        else p=[Math.floor(r()*prev.length),Math.floor(r()*prev.length)];
        arr.push({x:0,p,j:r()})}
      gens.push(arr)}
    const fortis=Array.from({length:34},()=>({x:r(),y:r(),f:0.5+r(),p:r()*6}));
    return{gens,fortis}},
  draw(c,t,W,H,s){
    const top=H*0.12,mid=W/2,bot=H*0.56;
    c.fillStyle='#06101a';c.fillRect(0,0,W,H);
    // ── 海と島(上) ──
    const my=top+10,mh=H*0.12;
    vgrad(c,0,my,W,mh,[[0,'rgba(20,60,95,0.55)'],[1,'rgba(10,30,55,0.15)']]);
    const isl=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()};
    const ex=46,ey=my+mh*0.7,dx=W-70,dy=my+mh*0.42;
    isl(ex,ey,30,11,'rgba(150,135,95,0.7)');isl(dx,dy,13,6,'rgba(170,150,100,0.85)');
    txt(c,'エスパニョーラ島',ex,ey+18,10,'rgba(220,225,235,0.8)','center');
    txt(c,'ダフネ・メジャー島',dx,dy+16,10,'rgba(220,225,235,0.8)','center');
    const fu=sm(t,0.6,5.5);
    // 飛んだ道
    c.setLineDash([3,4]);c.strokeStyle='rgba(255,200,120,'+(0.5*Math.min(1,fu*3))+')';c.lineWidth=1;
    c.beginPath();for(let k=0;k<=20;k++){const q=k/20*fu,x=mix(ex,dx,q),y=mix(ey,dy,q)-Math.sin(q*Math.PI)*mh*0.45;k?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.setLineDash([]);
    {const x=mix(ex,dx,fu),y=mix(ey,dy,fu)-Math.sin(fu*Math.PI)*mh*0.45,fl=Math.sin(t*14)*3*(fu<1?1:0.2);
      c.globalCompositeOperation='lighter';glow(c,x,y,12,'255,170,80',0.9);c.globalCompositeOperation='source-over';
      c.strokeStyle='#ffd08a';c.lineWidth=1.6;c.beginPath();c.moveTo(x-6,y-fl);c.lineTo(x,y);c.lineTo(x+6,y-fl);c.stroke()}
    if(t>2.5){const q=sm(t,2.5,3.3)*(1-sm(t,7,8));if(q>0)txt(c,'100km以上',mid-10,my+8,11,'rgba(255,215,160,'+q+')','center')}
    // 年
    const yr=Math.round(mix(1981,2012,sm(t,7.5,19)));
    txt(c,yr+'年',W-14,top-6,12,'rgba(230,235,245,0.9)','right');
    // ── 家系図(下) ──
    const gy0=my+mh+30,rowH=(bot-gy0-12)/6;
    const tg=g=>7.5+g*1.7; // 世代gが現れる時刻
    // まわりのガラパゴスフィンチ(青)
    s.fortis.forEach(b=>{const x=10+b.x*(W-20)+Math.sin(t*b.f+b.p)*4,y=gy0-8+b.y*(bot-gy0)+Math.cos(t*b.f*0.8+b.p)*3;
      if(Math.abs(x-mid)<92)return;
      c.fillStyle='rgba(110,170,255,'+0.55*sm(t,6.5,8)+')';c.beginPath();c.arc(x,y,2.2,0,TAU);c.fill()});
    const pos=(g,i)=>{const n=s.gens[g].length,sp=Math.min(22,150/n);return[mid+(i-(n-1)/2)*sp,gy0+g*rowH]};
    const fPos=g=>[mid+(g===0?34:-62),gy0+g*rowH];
    const colOf=g=>{const w=g===0?1:Math.min(1,0.55+g*0.08);return[Math.round(mix(110,255,w)),Math.round(mix(170,175,w)),Math.round(mix(255,85,w))]};
    for(let g=0;g<s.gens.length;g++){const a=sm(t,tg(g),tg(g)+0.8);if(a<=0)continue;
      // 親から子への線
      s.gens[g].forEach((nd,i)=>{if(!nd.p)return;
        const pa=pos(g-1,nd.p[0]),pb=nd.p[1]==='F'?fPos(g-1):pos(g-1,nd.p[1]),pm=[(pa[0]+pb[0])/2,(pa[1]+pb[1])/2],q=pos(g,i);
        c.strokeStyle=nd.p[1]==='F'?'rgba(150,180,255,'+0.45*a+')':'rgba(255,200,120,'+0.45*a+')';c.lineWidth=1;
        c.beginPath();c.moveTo(pm[0],pm[1]);c.lineTo(mix(pm[0],q[0],a),mix(pm[1],q[1],a));c.stroke()});
      // ガラパゴスフィンチのメス(外から入った相手)
      if(g<=1){const f=fPos(g),a0=pos(g,0);
        c.strokeStyle='rgba(150,180,255,'+0.6*a+')';c.beginPath();c.moveTo(a0[0],a0[1]);c.lineTo(f[0],f[1]);c.stroke();
        c.fillStyle='rgba(110,170,255,'+a+')';c.beginPath();c.arc(f[0],f[1],4,0,TAU);c.fill()}
      const cl=colOf(g);
      s.gens[g].forEach((nd,i)=>{const q=pos(g,i);
        c.globalCompositeOperation='lighter';glow(c,q[0],q[1],9,cl.join(','),0.5*a);c.globalCompositeOperation='source-over';
        c.fillStyle='rgba('+cl.join(',')+','+a+')';c.beginPath();c.arc(q[0],q[1],g===0?5:3.6,0,TAU);c.fill()});
      txt(c,g+'',mid-96,gy0+g*rowH,9.5,'rgba(200,210,225,'+0.7*a+')','center')}
    if(t>tg(0))txt(c,'世代',mid-96,gy0-17,9.5,'rgba(200,210,225,'+0.7*sm(t,tg(0),tg(0)+1)+')','center');
    // ピン: 家系のまわりに見えない壁
    const wl=sm(t,11.6,13);
    if(wl>0){const y0=gy0+rowH*1.5,y1=bot-4,rx=86,ry=(y1-y0)/2+8,cyw=(y0+y1)/2;
      c.setLineDash([5,4]);c.lineDashOffset=-t*8;c.strokeStyle='rgba(255,215,140,'+0.85*wl+')';c.lineWidth=1.6;
      c.beginPath();c.ellipse(mid,cyw,rx,ry*mix(0.6,1,wl),0,0,TAU);c.stroke();c.setLineDash([]);
      txt(c,'繁殖の壁',mid+rx-6,y0-4,10.5,'rgba(255,220,160,'+wl+')','left')}
    if(t>=16){const q=sm(t,16,17);
      txt(c,'最大 36羽',14,bot-6,11.5,'rgba(255,220,160,'+q+')','left')}
    const cp=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,bot+60,12,'rgba(240,248,255,'+q+')','center')};
    cp(0,5,'1981年、よそ者の1羽が海をこえる');
    cp(5,8.5,'別の種のオス(オオサボテンフィンチ)');
    cp(8.5,12,'島のガラパゴスフィンチ(青)と子をつくる');
    cp(12,16,'2代目から、家系の中だけでつがう');
    cp(16,20,'近親交配でも、数を増やした');
    if(t>=20){const b=sm(t,20,21.5);
      txt(c,'ふつうは数百世代。それが3世代で？',W/2,bot+60,12,'rgba(255,235,190,'+b+')','center');
      txt(c,'家系図は簡略化した模式',W/2,bot+76,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});


S.push({
  id:'iron',pin:{t:12,text:'緑が約27倍！'},hook:['海に鉄をまくと、','海は緑になる？'],tag:'地球×生物',dur:24,
  title:'栄養があるのに緑が少ない海に、鉄をまいたら？',
  beats:[
    {t:0,text:'赤道の太平洋は、<b>栄養があるのに</b>緑が少ない'},
    {t:4,text:'1995年、船が<b>鉄</b>を3回に分けてまいた'},
    {t:8,text:'<b>珪藻</b>が増え、海が緑に染まっていく'},
    {t:12,text:'葉緑素は最大<b>約27倍</b>、CO2も吸われた'},
    {t:18,text:'鉄が尽きると、<b>緑は引いた</b>'}
  ],
  more:'赤道太平洋の東部(南緯3.5度・西経104度)は、植物プランクトンの栄養になる硝酸がたくさん残っているのに、緑(葉緑素)が少ない海です。1995年のIronEx II実験では、約72km²の海に硫酸鉄を3回(合計約450kg)まきました。葉緑素はまく前の約27倍まで増え、増えたのは主に珪藻(約85倍)。硝酸は約5µM減り、海水のCO2は約90µatm下がって、この海から大気へ出るCO2が大きく減りました。足りなかったのは鉄だった、という「鉄仮説」を強く支えた実験です。',
  caveat:'これは模式図です。粒の数や広がり方は実際のデータではありません。緑は鉄をまいてから9日目ごろがピークで、鉄は最後の追加から3日で元の濃さ以下に戻り、17日目には葉緑素も大きく下がりました。吸われた炭素が深い海へ沈んだ量は推定で、多くは混ざって流れ出たと著者は書いています。その後12回の鉄散布実験をまとめた総説(Boyd et al. 2007, Science)も、鉄が生産を制限することは確かめた一方、炭素が深海へ運ばれる量との結びつきは今後の課題としています。鉄をまけば温暖化が止まる、という話ではありません。私が確認できたのは論文本文(PDF)と総説の抄録までです。',
  source:{short:'Coale et al. 1996, Nature',cite:'Coale, K.H., Johnson, K.S., Fitzwater, S.E. et al. (1996). A massive phytoplankton bloom induced by an ecosystem-scale iron fertilization experiment in the equatorial Pacific Ocean. Nature, 383, 495-501. / 総説: Boyd, P.W. et al. (2007). Mesoscale iron enrichment experiments 1993-2005: synthesis and future directions. Science, 315, 612-617.',query:'A massive phytoplankton bloom induced by an ecosystem-scale iron fertilization experiment in the equatorial Pacific Ocean'},
  init(W,H){const r=rng(1995);
    const cells=Array.from({length:170},()=>{const a=r()*Math.PI*2,d=Math.sqrt(r());return{a,d,ph:r()*6,big:r()<0.6}});
    const bub=Array.from({length:34},()=>({x:r(),u:r(),sp:0.5+r()*0.6}));
    return{cells,bub}},
  draw(c,t,W,H,s){
    const top=H*0.12,bot=H*0.56,mid=W/2,cy=(top+bot)/2-6;
    c.fillStyle='#030a14';c.fillRect(0,0,W,H);
    vgrad(c,0,top,W,bot-top,[[0,'#08243e'],[1,'#051628']]);
    // 波の筋
    c.strokeStyle='rgba(120,180,230,0.08)';c.lineWidth=1;
    for(let i=0;i<9;i++){const y=top+12+i*(bot-top-20)/8;c.beginPath();
      for(let x=0;x<=W;x+=12){const yy=y+Math.sin(x*0.04+t*0.8+i)*2;x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()}
    const R=78+12*sm(t,8,18);
    // 鉄をまく(3回): t=4,6,8
    const ironA=sm(t,4,4.6)*(1-sm(t,10.5,12.5));
    if(ironA>0){c.globalCompositeOperation='lighter';
      for(let k=0;k<7;k++){const y=cy-R*0.8+k*R*0.27,w=Math.sqrt(Math.max(0,1-((y-cy)/R)**2))*R;
        const reach=clamp((t-4-k*0.25)/1.2);
        c.strokeStyle='rgba(255,150,60,'+(0.35*ironA)+')';c.lineWidth=3;
        c.beginPath();c.moveTo(mid-w,y);c.lineTo(mid-w+2*w*reach,y);c.stroke()}
      c.globalCompositeOperation='source-over'}
    // 船
    if(t>3.5&&t<9.5){const ph=((t-4)/2)%1,k=Math.floor(((t-4)%2)/2*7);
      const y=cy-R*0.8+Math.min(6,Math.floor(ph*7))*R*0.27,w=Math.sqrt(Math.max(0,1-((y-cy)/R)**2))*R;
      const x=mix(mid-w,mid+w,(ph*7)%1);
      c.fillStyle='rgba(235,240,250,'+(1-sm(t,9,9.5))+')';c.fillRect(x-6,y-2.5,12,5);
      glow(c,x,y,10,'255,170,90',0.5*(1-sm(t,9,9.5)))}
    // 植物プランクトン(緑)
    const bloom=sm(t,6.5,12)*(1-0.85*sm(t,17.5,21));
    c.globalCompositeOperation='lighter';
    glow(c,mid,cy,R*1.15,'40,200,110',0.35*bloom);
    s.cells.forEach((q,i)=>{const show=bloom*(q.big?1:0.35);if(show<0.02)return;
      const d=q.d*R*(0.9+0.1*Math.sin(t*0.5+q.ph));
      const x=mid+Math.cos(q.a+t*0.03)*d,y=cy+Math.sin(q.a+t*0.03)*d*0.85;
      glow(c,x,y,q.big?6:4,'90,255,150',0.75*show)});
    // 外の少ない緑
    s.cells.forEach((q,i)=>{if(i%5)return;const x=(q.a/6.283)*W,y=top+8+q.d*(bot-top-16);
      if(Math.hypot(x-mid,(y-cy)/0.85)<R+6)return;glow(c,x,y,3,'90,255,150',0.25)});
    c.globalCompositeOperation='source-over';
    // CO2 の泡: 海から空へ。緑の内側では減る
    s.bub.forEach(q=>{const u=(t*0.09*q.sp+q.u)%1,x=8+q.x*(W-16),y=mix(bot-6,top+6,u);
      const inside=Math.hypot(x-mid,(y-cy)/0.85)<R;
      const a=0.45*(inside?1-0.85*sm(t,9,12)*(1-sm(t,18,21)):1)*Math.sin(u*Math.PI);
      if(a<0.02)return;c.strokeStyle='rgba(220,235,255,'+a+')';c.lineWidth=1;c.beginPath();c.arc(x,y,2.6,0,TAU);c.stroke()});
    // 葉緑素メーター(右)
    const mx=W-26,my0=bot-14,mh=bot-top-60;
    const lvl=0.05+0.95*bloom;
    c.fillStyle='rgba(255,255,255,0.08)';c.fillRect(mx-5,my0-mh,10,mh);
    c.fillStyle='rgba(110,255,160,0.85)';c.fillRect(mx-5,my0-mh*lvl,10,mh*lvl);
    txt(c,'葉緑素',mx,my0-mh-12,10,'rgba(200,240,215,0.85)','center');
    // ラベル
    txt(c,'赤道太平洋(南緯3.5°・西経104°)',14,bot-12,10.5,'rgba(190,215,240,0.8)');
    const cp=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,bot+60,12,'rgba(240,248,255,'+q+')','center')};
    cp(0,4,'硝酸は余っている。でも緑が少ない');
    cp(4,8,'鉄を3回に分けて(約72km²)');
    cp(8,12,'鉄が足りれば、珪藻が一気に増える');
    const na=sm(t,12,13.5)*(1-sm(t,18,19));
    if(na>0){txt(c,'葉緑素 最大 約27倍',W/2,bot+14,14,'rgba(170,255,200,'+na+')','center');
      txt(c,'海水のCO2 約90µatm 低下',W/2,bot+32,11,'rgba(220,235,255,'+na+')','center')}
    if(t>=13.5&&t<18)cp(13.5,18.01,'足りなかったのは、鉄だった');
    if(t>=18){const b=sm(t,18,19.5);
      txt(c,'鉄が尽きると、緑は引いていった',W/2,bot+60,12,'rgba(255,235,190,'+b+')','center');
      txt(c,'粒は模式。深海へ沈んだ炭素の量は推定',W/2,bot+76,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'squid',pin:{t:12,text:'影が消えた！'},hook:['イカは細菌の光で、','影を消している？'],tag:'共生',dur:24,
  title:'月夜の海で、イカのおなかが光るわけ',
  beats:[
    {t:0,text:'月夜の海。下から見上げると、イカは<b>黒い影</b>'},
    {t:4,text:'おなかの発光器に、光る細菌<b>ビブリオ</b>がすむ'},
    {t:8,text:'細菌の光を、<b>下向き</b>に出すと…'},
    {t:12,text:'上の光にそろえ、<b>影が消えた</b>'},
    {t:17,text:'上が暗いと、イカも<b>暗くなった</b>'}
  ],
  more:'ハワイミミイカ(Euprymna scolopes)は、おなか側の「発光器」に光る細菌ビブリオ・フィシェリ(Vibrio fischeri)をすまわせています。月や星の光が上から差す海では、下から見上げた捕食者にイカの影が見えてしまいます。2004年の実験では、上から当てる光の強さを変えると、イカの発光器の光の強さもそれに合わせて変わりました。細菌の光で影を目立たなくする「カウンターイルミネーション」に使っている、と著者は考えています。',
  caveat:'これは模式図です。光の強さや影の消え方は、実際の測定値ではありません。この実験は水槽での測定で、イカの光の強さが上からの光と相関することを示したものです。野外で本当に捕食者から見えにくくなっているかは、この論文では確かめていません。カウンターイルミネーションの測り方や、身を隠す以外の役割の可能性については、その後の総説でも議論があります。イカが光の強さを変えるしくみ(墨袋や反射板の動きなど)は別の解剖研究によるもので、この論文の抄録には書かれていません。私が確認できたのは抄録までで、本文(実験した数や数値)は未確認です。',
  source:{short:'Jones & Nishiguchi 2004, Mar Biol',cite:'Jones, B.W. & Nishiguchi, M.K. (2004). Counterillumination in the Hawaiian bobtail squid, Euprymna scolopes Berry (Mollusca: Cephalopoda). Marine Biology, 144, 1151-1155. doi:10.1007/s00227-003-1285-3',query:'Counterillumination in the Hawaiian bobtail squid, Euprymna scolopes'},
  init(W,H){const r=rng(2004);
    const bac=Array.from({length:70},()=>({a:r()*TAU,d:Math.sqrt(r()),ph:r()*6}));
    const mote=Array.from({length:40},()=>({x:r(),y:r(),sp:0.2+r()*0.5,ph:r()*6}));
    return{bac,mote}},
  draw(c,t,W,H,s){
    const top=H*0.12,bot=H*0.56,mid=W/2;
    // 上からの光(月): 14.5〜16.5秒で弱まる
    const moon=1-0.6*sm(t,14.5,16.5);
    // イカの光: 8〜12秒で上の光に追いつき、その後は少し遅れて追う
    const moonLag=1-0.6*sm(t,15.2,17.4);
    const own=sm(t,8,12)*moonLag;
    const bg=v=>{const k=0.25+0.75*v;return[Math.round(14+40*k),Math.round(40+80*k),Math.round(70+110*k)]};
    c.fillStyle='#02060e';c.fillRect(0,0,W,H);
    const b0=bg(moon),b1=bg(moon*0.35);
    vgrad(c,0,top,W,bot-top,[[0,'rgb('+b0+')'],[1,'rgb('+b1+')']]);
    // 月の光の筋
    c.globalCompositeOperation='lighter';
    for(let i=0;i<6;i++){const x=40+i*58+Math.sin(t*0.3+i)*8;
      const g=c.createLinearGradient(0,top,0,bot);g.addColorStop(0,'rgba(200,225,255,'+(0.10*moon)+')');g.addColorStop(1,'rgba(200,225,255,0)');
      c.fillStyle=g;c.beginPath();c.moveTo(x-10,top);c.lineTo(x+10,top);c.lineTo(x+30,bot);c.lineTo(x-20,bot);c.fill()}
    glow(c,mid,top+4,60,'220,235,255',0.35*moon);
    s.mote.forEach(q=>{const y=top+((q.y+t*0.02*q.sp)%1)*(bot-top),x=q.x*W+Math.sin(t*0.5+q.ph)*4;
      glow(c,x,y,2,'200,220,255',0.25)});
    c.globalCompositeOperation='source-over';
    // イカ(横から)
    const sx=mid+Math.sin(t*0.4)*10,sy=top+(bot-top)*0.40+Math.sin(t*0.9)*3;
    // 影の濃さ: 上の光とイカの光の差
    const vis=t<8?1:clamp(Math.abs(moon-own)/Math.max(moon,0.2)*1.4);
    const here=bg(moon*0.72);
    const dark=[6,10,18];
    const col=dark.map((d,i)=>Math.round(mix(here[i],d,vis)));
    const fill='rgb('+col+')';
    c.save();c.translate(sx,sy);
    c.fillStyle=fill;
    // ひれ
    c.beginPath();c.ellipse(6,-19,10,8,-0.4,0,TAU);c.fill();
    c.beginPath();c.ellipse(20,-16,9,7,0.4,0,TAU);c.fill();
    // 胴
    c.beginPath();c.ellipse(4,0,34,24,0,0,TAU);c.fill();
    // 頭と腕(左)
    c.beginPath();c.ellipse(-30,2,14,13,0,0,TAU);c.fill();
    c.strokeStyle=fill;c.lineCap='round';
    for(let k=0;k<6;k++){c.lineWidth=4-k*0.3;c.beginPath();c.moveTo(-38,-4+k*3);
      const w=Math.sin(t*2+k)*4;c.quadraticCurveTo(-52,-8+k*4+w,-64,-6+k*5+w*1.5);c.stroke()}
    // 目
    c.fillStyle='rgba(180,200,230,'+(0.25+0.4*(1-vis))+')';c.beginPath();c.arc(-30,-2,3.5,0,TAU);c.fill();
    c.restore();
    // 下向きの光
    if(own>0.01){c.globalCompositeOperation='lighter';
      const g=c.createLinearGradient(0,sy+10,0,bot);g.addColorStop(0,'rgba(120,210,255,'+(0.35*own)+')');g.addColorStop(1,'rgba(120,210,255,0)');
      c.fillStyle=g;c.beginPath();c.moveTo(sx-20,sy+14);c.lineTo(sx+28,sy+14);c.lineTo(sx+60,bot);c.lineTo(sx-52,bot);c.fill();
      glow(c,sx+4,sy+16,26,'130,220,255',0.6*own);
      c.globalCompositeOperation='source-over'}
    // 発光器のズーム(4〜11秒)
    const za=sm(t,4,5)*(1-sm(t,10.5,11.5));
    if(za>0){const zx=W-72,zy=top+52,zr=42;
      c.strokeStyle='rgba(180,230,255,'+(0.5*za)+')';c.lineWidth=1;c.setLineDash([3,3]);
      c.beginPath();c.moveTo(sx+4,sy+18);c.lineTo(zx-zr*0.7,zy+zr*0.7);c.stroke();c.setLineDash([]);
      c.fillStyle='rgba(4,12,24,'+(0.85*za)+')';c.beginPath();c.arc(zx,zy,zr,0,TAU);c.fill();
      c.strokeStyle='rgba(180,230,255,'+(0.7*za)+')';c.lineWidth=1.5;c.beginPath();c.arc(zx,zy,zr,0,TAU);c.stroke();
      c.globalCompositeOperation='lighter';
      const on=0.35+0.65*sm(t,6,8);
      s.bac.forEach(q=>{const d=q.d*(zr-6),x=zx+Math.cos(q.a+t*0.2)*d,y=zy+Math.sin(q.a+t*0.2)*d;
        c.strokeStyle='rgba(140,230,255,'+(0.8*za)+')';c.lineWidth=2.2;c.beginPath();
        c.moveTo(x-2.5*Math.cos(q.a),y-2.5*Math.sin(q.a));c.lineTo(x+2.5*Math.cos(q.a),y+2.5*Math.sin(q.a));c.stroke();
        glow(c,x,y,5,'120,220,255',0.35*za*on*(0.7+0.3*Math.sin(t*3+q.ph)))});
      c.globalCompositeOperation='source-over';
      txt(c,'光る細菌(ビブリオ)',zx,zy+zr+14,10,'rgba(200,235,255,'+za+')','center')}
    // 下の魚(見上げる捕食者)
    const fx=56,fy=bot-26;
    c.fillStyle='rgba(30,45,60,0.95)';c.beginPath();c.ellipse(fx,fy,22,9,-0.35,0,TAU);c.fill();
    c.beginPath();c.moveTo(fx-18,fy+8);c.lineTo(fx-32,fy+2);c.lineTo(fx-28,fy+18);c.fill();
    c.fillStyle='rgba(220,230,240,0.9)';c.beginPath();c.arc(fx+12,fy-6,2.2,0,TAU);c.fill();
    c.strokeStyle='rgba(255,230,160,'+(0.45*(0.3+0.7*vis))+')';c.lineWidth=1;c.setLineDash([4,4]);
    c.beginPath();c.moveTo(fx+14,fy-8);c.lineTo(sx-6,sy+22);c.stroke();c.setLineDash([]);
    // メーター(右下): 上からの光 / イカの光
    const mx=W-46,my0=bot-12,mh=70;
    const bar=(x,v,rgb,lab)=>{c.fillStyle='rgba(255,255,255,0.08)';c.fillRect(x-5,my0-mh,10,mh);
      c.fillStyle='rgba('+rgb+',0.9)';c.fillRect(x-5,my0-mh*v,10,mh*v);
      txt(c,lab,x,my0+11,9,'rgba(220,235,250,0.85)','center')};
    if(t>=8){const ma=sm(t,8,9);c.globalAlpha=ma;
      bar(mx,moon,'230,235,255','上の光');bar(mx+28,own,'120,215,255','イカ');c.globalAlpha=1}
    // キャプション
    const cp=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,bot+60,12,'rgba(240,248,255,'+q+')','center')};
    cp(0,4,'月の光の下で、影は下から丸見え');
    cp(4,8,'イカは細菌に、すみかと栄養をあげる');
    cp(8,12,'細菌の光で、おなかを照らすと');
    const na=sm(t,12,13)*(1-sm(t,16.5,17.2));
    if(na>0){txt(c,'上の光 ＝ イカの光',W/2,bot+18,15,'rgba(170,230,255,'+na+')','center');
      txt(c,'下からは、まわりと同じ明るさに',W/2,bot+38,11,'rgba(220,235,255,'+na+')','center')}
    if(t>=17){const b=sm(t,17,18.5);
      txt(c,'上の光が変わると、イカの光も変わった',W/2,bot+60,12,'rgba(255,235,190,'+b+')','center');
      txt(c,'水槽での測定。野外の効果は議論あり',W/2,bot+76,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});


S.push({
  id:'gnu',pin:{t:12,text:'骨が7年残る！'},hook:['ヌーが川で溺れると、','川には何が起きる？'],tag:'連鎖',dur:24,
  title:'ヌーの大移動と、川の栄養',
  beats:[
    {t:0,text:'毎年、約120万頭のヌーが<b>川を渡る</b>'},
    {t:4,text:'数千頭が溺れる。平均で年に約<b>6250頭</b>'},
    {t:8,text:'肉は<b>2〜10週</b>で消え、栄養が川にとける'},
    {t:12,text:'骨は<b>約7年</b>かけて、少しずつ溶ける'},
    {t:17,text:'魚の食べ物の<b>約3〜5割</b>がヌー由来'}
  ],
  more:'東アフリカのマラ川は、毎年ヌーの大移動が渡る川です。2011〜2015年の調査では、1年に平均で約6250頭、約1100トンのヌーが川の中で死に、そのままマラ川に入っていました。肉は数週間で分解され、魚や微生物の栄養になります。骨は平均で約7年かけて分解され、リンなどを少しずつ出し続けます。死体がある間、魚が食べたものの34〜50%はヌー由来でした。',
  caveat:'これは模式図です。ヌーの数や粒は、実際の配置ではありません。数字は、2011〜2015年の現地調査からの推定で、この論文自身が「最初の一歩」「データが限られる」と書いています。養分の行き先は、炭素と窒素の約半分、リンの大部分しか追えておらず、残りは不明です。魚への影響は一部の魚種のデータです。私が確認できたのは本文の主要部分(PMC)までで、補足資料は未確認です。',
  source:{short:'Subalusky et al. 2017, PNAS',cite:'Subalusky, A.L., Dutton, C.L., Rosi, E.J. & Post, D.M. (2017). Annual mass drownings of the Serengeti wildebeest migration influence nutrient cycling and storage in the Mara River. PNAS, 114(29), 7647-7652. doi:10.1073/pnas.1614778114',query:'Annual mass drownings of the Serengeti wildebeest migration influence nutrient cycling and storage in the Mara River'},
  init(W,H){const r=rng(2017);
    const an=Array.from({length:16},(_,i)=>({t0:i*0.45,d:i%3!==2,by:r(),bx:r(),ph:r()*6,sp:42+r()*8}));
    const fish=Array.from({length:4},()=>({x:r(),y:r(),ph:r()*6,sp:0.5+r()*0.6}));
    const pt=Array.from({length:60},()=>({k:Math.floor(r()*16),a:r(),ph:r()*6,sp:0.4+r()}));
    return{an,fish,pt}},
  draw(c,t,W,H,s){
    const top=H*0.12,bot=H*0.56,wt=top+(bot-top)*0.30,xe=104;
    c.fillStyle='#03080c';c.fillRect(0,0,W,H);
    vgrad(c,0,top,W,wt-top,[[0,'#2a2418'],[1,'#4a3c22']]);
    vgrad(c,0,wt,W,bot-wt,[[0,'#1c4a50'],[1,'#07191f']]);
    // 左の岸
    c.fillStyle='#5a4726';c.beginPath();c.moveTo(0,wt-2);c.lineTo(xe,wt-2);c.lineTo(xe+16,wt+26);c.lineTo(xe+6,bot);c.lineTo(0,bot);c.fill();
    c.fillStyle='#6b5a2e';c.fillRect(0,wt-4,xe,4);
    // 川底
    c.fillStyle='#0e1d1c';c.fillRect(xe+6,bot-6,W,6);
    // 水面のゆれ
    c.strokeStyle='rgba(160,220,225,0.35)';c.lineWidth=1;c.beginPath();
    for(let x=xe;x<=W;x+=6){const y=wt+Math.sin(x*0.08+t*1.5)*1.2;x===xe?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
    const diss=sm(t,8,12.5);
    const body=(x,y,sc,rot,al,bone)=>{
      c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);
      if(al>0.01){c.fillStyle='rgba(70,52,36,'+al+')';
        c.beginPath();c.ellipse(0,0,15,8,0,0,TAU);c.fill();
        c.beginPath();c.ellipse(-16,-3,6,5,0,0,TAU);c.fill();
        c.lineWidth=2.4;c.strokeStyle='rgba(70,52,36,'+al+')';
        [-8,-3,4,9].forEach(l=>{c.beginPath();c.moveTo(l,5);c.lineTo(l-1,13);c.stroke()})}
      if(bone>0.01){c.strokeStyle='rgba(235,228,205,'+bone+')';c.lineWidth=1.4;
        c.beginPath();c.moveTo(-12,0);c.lineTo(13,0);c.stroke();
        for(let k=-9;k<=9;k+=4.5){c.beginPath();c.moveTo(k,0);c.quadraticCurveTo(k+1,7,k-1,9);c.stroke()}
        c.beginPath();c.arc(-17,-1,3.5,0,TAU);c.stroke()}
      c.restore()};
    const pos=[];
    s.an.forEach((a,i)=>{
      const ta=t-a.t0,xw=-24+ta*a.sp;
      if(ta<0)return;
      const bw=Math.sin(t*9+a.ph)*1.2;
      if(xw<xe){body(xw,wt-9+bw,0.9,0,1,0);return}
      const tf=(xe+24)/a.sp+a.t0,tw=t-tf;
      if(a.d){
        const sink=clamp(tw/3.2),ease=sink*sink*(3-2*sink);
        const bx=xe+14+a.bx*(W-xe-60)*0.55+tw*3,by=wt+8+ease*((bot-wt)-22-a.by*10);
        const rot=ease*(Math.PI*0.96)+Math.sin(t*2+a.ph)*0.08*(1-ease);
        const bxx=Math.min(bx,W-30);
        body(bxx,by,0.9,rot,(1-diss)*(0.95),clamp(0.05+0.95*diss)*Math.min(1,sink+0.1)*(t>8?1:0));
        pos[i]={x:bxx,y:by};
      } else {
        const tt=tw,sx=xe+10+tt*26,sy=wt+1+Math.sin(t*3+a.ph)*1;
        if(sx<W+20)body(sx,sy,0.8,0,0.95,0)
      }
    });
    // 栄養の粒(肉がとけるとき)
    c.globalCompositeOperation='lighter';
    const pa=sm(t,8,9.5)*(1-sm(t,16,18));
    if(pa>0)s.pt.forEach(q=>{const p=pos[q.k];if(!p)return;
      const u=((t*q.sp*0.15+q.a)%1),x=p.x+u*60+Math.sin(t+q.ph)*4,y=p.y-u*(p.y-wt-6)*0.8;
      glow(c,x,y,3,'170,255,170',0.55*pa*(1-u))});
    // 骨のうっすらした光
    const ba=sm(t,11.5,13)*(1-sm(t,19,21)*0.5);
    s.an.forEach((a,i)=>{const p=pos[i];if(p&&ba>0)glow(c,p.x,p.y,16,'255,236,190',0.22*ba*(0.8+0.2*Math.sin(t*2+i)))});
    c.globalCompositeOperation='source-over';
    // 魚
    const fa=sm(t,8,10);
    s.fish.forEach((f,i)=>{
      const cx=xe+30+f.x*(W-xe-60),cy=wt+16+f.y*(bot-wt-40);
      const x=cx+Math.sin(t*f.sp+f.ph)*22,y=cy+Math.sin(t*0.9+f.ph)*5;
      const dir=Math.cos(t*f.sp+f.ph)>=0?1:-1;
      c.save();c.translate(x,y);c.scale(dir,1);
      c.fillStyle='rgba(200,215,225,0.85)';c.beginPath();c.ellipse(0,0,9,3.6,0,0,TAU);c.fill();
      c.beginPath();c.moveTo(-8,0);c.lineTo(-14,-4);c.lineTo(-14,4);c.fill();
      c.restore()});
    // 字幕・数字
    const cp=(a,b,s1)=>{const q=sm(t,a,a+0.8)*(1-sm(t,b-0.8,b));if(q>0)txt(c,s1,W/2,bot+60,12,'rgba(245,240,225,'+q+')','center')};
    cp(0,4,'1.2 million 頭のヌーが、川へ向かう'.replace('1.2 million','約120万'));
    cp(4,8,'川に落ちて、浮かんだり、沈んだり');
    cp(8,12,'肉は数週間で消えて、栄養が川にとける');
    const na=sm(t,12,13)*(1-sm(t,16.5,17.2));
    if(na>0){txt(c,'骨 ＝ 約7年の栄養タンク',W/2,bot+18,15,'rgba(255,236,190,'+na+')','center');
      txt(c,'リンの多くは骨にたまる',W/2,bot+38,11,'rgba(235,235,225,'+na+')','center')}
    if(t>=17){const b=sm(t,17,18.5),bx=W/2-80,by=bot+14;
      txt(c,'魚が食べたもののうち、ヌー由来',W/2,by,11,'rgba(235,240,235,'+b+')','center');
      c.fillStyle='rgba(255,255,255,'+(0.12*b)+')';c.fillRect(bx,by+8,160,9);
      c.fillStyle='rgba(170,255,170,'+(0.85*b)+')';c.fillRect(bx+160*0.34,by+8,160*0.16,9);
      c.fillStyle='rgba(120,200,140,'+(0.85*b)+')';c.fillRect(bx,by+8,160*0.34,9);
      txt(c,'34〜50%(死体があるあいだ)',W/2,by+31,11,'rgba(255,236,190,'+b+')','center');
      txt(c,'模式図。数字は現地調査からの推定',W/2,bot+76,10.5,'rgba(200,210,220,'+b+')','center')}
  }
});

S.push({
  id:'hairworm', pin:{t:12,text:'ごはんの6割！'}, hook:['寄生虫が、','川の魚を養う？'], tag:'寄生と連鎖', dur:24,
  title:'ハリガネムシが、森と川をつなぐ',
  beats:[
    {t:0,text:'虫の中に、<b>寄生虫</b>'},
    {t:4.5,text:'寄生された虫は、<b>約20倍</b>川に入りやすい'},
    {t:9.8,text:'イワナの<b>年間エネルギーの6割</b>に'},
    {t:15,text:'そのぶん<b>川底の虫</b>は食べられにくい'},
    {t:19.3,text:'野外実験では、<b>藻が減った</b>'}
  ],
  more:'日本の川の上流の調査では、ハリガネムシに寄生されたカマドウマやキリギリスの仲間は約20倍川に入りやすく、絶滅が心配されるイワナがそれを食べて、年間に取るエネルギーの約6割をまかなっていました。別の野外実験では、コオロギ類が川に入ると魚は川底の虫をあまり食べなくなり、その虫たちの影響で藻の量が減り、落ち葉の分解が少し速くなりました。',
  caveat:'画面は模式図です。20倍と6割は、日本の1本の上流の川での調査(2011年)の値で、どの川にも当てはまるとは限りません。藻と落ち葉の結果は別の野外実験(2012年)で、落ち葉の分解の増え方はわずかでした。私が確認できたのは両論文の抄録までで本文は未確認です。実験の方法や規模、ほかの研究者による追試も確認できていません。',
  source:{short:'Sato et al. 2011, Ecology',cite:'Sato, T. et al. (2011). Nematomorph parasites drive energy flow through a riparian ecosystem. Ecology, 92(1), 201-207. doi:10.1890/09-1565.1 / Sato, T. et al. (2012). Nematomorph parasites indirectly alter the food web and ecosystem function of streams through behavioural manipulation of their cricket hosts. Ecology Letters, 15(8), 786-793. doi:10.1111/j.1461-0248.2012.01798.x',query:'Nematomorph parasites drive energy flow through a riparian ecosystem'},
  init(W,H){const r=rng(2011);
    const cr=Array.from({length:7},(_,i)=>({x0:14+((6-i)*14)+r()*4,t0:i===0?4.6:4.8+i*0.75,tx:150+((i*67)%180)+r()*14,dy:30+r()*60,ph:r()*6}));
    const st=Array.from({length:7},(_,i)=>({x:128+i*34+r()*10,rx:13+r()*7,ry:6+r()*3}));
    const bug=Array.from({length:12},(_,i)=>({k:i%7,o:r()*2-1,ph:r()*6}));
    const al=Array.from({length:84},(_,i)=>({k:i%7,o:r()*2-1,h:4+r()*9,ph:r()*6,v:r()}));
    const tree=Array.from({length:6},(_,i)=>({x:6+i*20+r()*8,h:50+r()*40}));
    const leaf=Array.from({length:14},()=>({x:r(),y:r(),ph:r()*6}));
    return{cr,st,bug,al,tree,leaf}},
  draw(c,t,W,H,s){
    const top=H*0.12,bot=H*0.56,wt=top+(bot-top)*0.40,xe=112,bed=bot-8;
    c.fillStyle='#03080a';c.fillRect(0,0,W,H);
    vgrad(c,0,top-30,W,wt-top+30,[[0,'#05110f'],[1,'#12281f']]);
    vgrad(c,0,wt,W,bot-wt,[[0,'#17454e'],[1,'#06161c']]);
    // 森
    s.tree.forEach(tr=>{c.fillStyle='#0c1f17';c.beginPath();c.moveTo(tr.x-16,wt-2);c.lineTo(tr.x,wt-2-tr.h);c.lineTo(tr.x+16,wt-2);c.fill()});
    c.fillStyle='#4a3a22';c.beginPath();c.moveTo(0,wt-2);c.lineTo(xe,wt-2);c.lineTo(xe+14,wt+30);c.lineTo(xe-2,bot);c.lineTo(0,bot);c.fill();
    c.fillStyle='#6d5a2c';c.fillRect(0,wt-4,xe,4);
    s.leaf.forEach(l=>{c.fillStyle=l.x<0.5?'#c2672c':'#b98a2e';c.beginPath();c.ellipse(l.x*(xe-10)+4,wt-4-l.y*3,3.5,1.6,l.ph,0,TAU);c.fill()});
    // 水面
    c.strokeStyle='rgba(160,225,225,0.4)';c.lineWidth=1;c.beginPath();
    for(let x=xe;x<=W;x+=6){const y=wt+Math.sin(x*0.09+t*1.8)*1.3;x===xe?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
    // 川底の石と藻
    const fade=sm(t,19.5,22.5);
    s.st.forEach(q=>{c.fillStyle='#33413d';c.beginPath();c.ellipse(q.x,bed,q.rx,q.ry,0,0,TAU);c.fill()});
    c.lineCap='round';c.lineWidth=1.8;
    s.al.forEach(a=>{if(a.v<fade*0.8)return;const q=s.st[a.k],x=q.x+a.o*q.rx*0.85,y=bed-q.ry*Math.sqrt(1-a.o*a.o*0.72);
      c.strokeStyle='rgba(110,215,100,0.85)';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.sin(t*1.4+a.ph)*3,y-a.h*0.6,x+Math.sin(t*1.4+a.ph)*5,y-a.h*(1-fade*0.4));c.stroke()});
    // 落ち葉(川底。終盤で少し欠ける)
    [[168,bed-12],[300,bed-14]].forEach((p,i)=>{c.save();c.translate(p[0],p[1]);c.rotate(-0.3+i*0.7);
      c.fillStyle='#b0702c';c.beginPath();c.ellipse(0,0,12,5.5,0,0,TAU);c.fill();
      c.fillStyle='#06161c';[[-4,-1],[5,2],[1,3]].forEach(h=>{c.beginPath();c.arc(h[0],h[1],2.2*sm(t,20,23),0,TAU);c.fill()});c.restore()});
    // 川底の虫
    const ba=0.55+0.45*sm(t,14.5,16);
    s.bug.forEach((b,i)=>{const q=s.st[b.k],x=q.x+b.o*q.rx+Math.sin(t*0.8+b.ph)*5,y=bed-q.ry-2;
      c.fillStyle='rgba(245,215,150,'+ba+')';c.beginPath();c.ellipse(x,y,4,2.2,0,0,TAU);c.fill();
      c.strokeStyle='rgba(245,215,150,'+ba*0.8+')';c.lineWidth=0.8;for(let k=-2;k<=2;k+=2){c.beginPath();c.moveTo(x+k,y+1);c.lineTo(x+k+Math.sin(t*6+b.ph+k),y+4.5);c.stroke()}});
    if(t>15){const g=sm(t,15,16.5);c.globalCompositeOperation='lighter';s.bug.forEach(b=>{const q=s.st[b.k];glow(c,q.x+b.o*q.rx+Math.sin(t*0.8+b.ph)*5,bed-q.ry-2,9,'255,210,120',0.28*g)});c.globalCompositeOperation='source-over'}
    const worm=(x,y,len,ang,al,ph)=>{
      c.save();c.translate(x,y);c.rotate(ang);c.lineCap='round';c.shadowColor='#ff9a5a';c.shadowBlur=8;
      c.strokeStyle='rgba(255,165,100,'+al+')';c.lineWidth=1.8;c.beginPath();c.moveTo(0,0);
      for(let u=1;u<=24;u++){const d=len*u/24;c.lineTo(d,Math.sin(d*0.22-t*5+ph)*Math.min(5,d*0.25))}c.stroke();c.restore()};
    const cricket=(x,y,sc,al,inside)=>{
      c.save();c.translate(x,y);c.scale(sc,sc);c.strokeStyle='rgba(205,160,105,'+al+')';c.fillStyle='rgba(150,108,66,'+al+')';c.lineWidth=1.4;c.lineCap='round';
      c.beginPath();c.ellipse(0,-7,9,5,0,0,TAU);c.fill();c.beginPath();c.arc(9,-8,3.4,0,TAU);c.fill();
      c.beginPath();c.moveTo(-3,-7);c.lineTo(-11,-17);c.lineTo(-13,0);c.stroke();
      c.beginPath();c.moveTo(2,-4);c.lineTo(4,0);c.moveTo(7,-5);c.lineTo(11,0);c.stroke();
      c.beginPath();c.moveTo(11,-10);c.quadraticCurveTo(20,-24,4,-26);c.moveTo(11,-9);c.quadraticCurveTo(25,-18,22,-28);c.stroke();
      if(inside){c.strokeStyle='rgba(255,175,110,'+al+')';c.lineWidth=1.1;c.beginPath();
        for(let u=0;u<=20;u++){const a=u*0.75+t*3,rr=1+u*0.28;const px=Math.cos(a)*rr*1.25-1,py=-7+Math.sin(a)*rr*0.65;u?c.lineTo(px,py):c.moveTo(px,py)}c.stroke()}
      c.restore()};
    // 魚の位置(虫を追う)
    const fishAt=(i)=>{const bx=[205,285,165][i],by=wt+(bed-wt)*[0.40,0.52,0.60][i];
      return{x:bx+Math.sin(t*0.9+i*2.1)*26,y:by+Math.sin(t*1.3+i)*5,d:Math.cos(t*0.9+i*2.1)>=0?1:-1}};
    // 寄生された虫
    s.cr.forEach((k,i)=>{
      const u=t-k.t0;
      if(u<0){const x=k.x0+Math.sin(t*0.9+k.ph)*6+sm(t,k.t0-1,k.t0)*(xe-10-k.x0);
        cricket(x,wt-4-(i%2)*9,0.9,1,true);c.globalCompositeOperation='lighter';glow(c,x,wt-11-(i%2)*9,13,'255,150,90',0.35);c.globalCompositeOperation='source-over';return}
      if(u<1.1){const f=u/1.1,x=mix(xe-10,k.tx,f),y=mix(wt-4,wt+10,f)-Math.sin(f*Math.PI)*55;cricket(x,y,1,1,true);return}
      const w=u-1.1;
      if(w<1.2){c.strokeStyle='rgba(190,240,245,'+(0.8*(1-w/1.2))+')';c.lineWidth=1.2;c.beginPath();c.ellipse(k.tx,wt,6+w*24,2+w*5,0,0,TAU);c.stroke()}
      const eat=sm(t,10.2+i*0.7,11.2+i*0.7),f=fishAt(i%3);
      const y=wt+10+sm(w,0,3)*k.dy*0.5,x=k.tx+w*2;
      if(eat<1)cricket(mix(x,f.x+f.d*18,eat),mix(y,f.y+7,eat),1-eat*0.6,1-eat*0.5,false);
      const out=sm(w,0.3,1.8);
      if(out>0&&t<15)worm(x-6,y-8,34*out,Math.PI+0.5+Math.sin(i)*0.6+w*0.12,out*(1-sm(t,13.5,15)),k.ph)});
    // イワナ
    for(let i=0;i<3;i++){const f=fishAt(i);
      c.save();c.translate(f.x,f.y);c.scale(f.d,1);
      c.fillStyle='#8fa7a0';c.beginPath();c.moveTo(22,0);c.quadraticCurveTo(6,-11,-14,-2);c.lineTo(-24,-8+Math.sin(t*7+i)*2);c.lineTo(-24,8+Math.sin(t*7+i)*2);c.lineTo(-14,2);c.quadraticCurveTo(6,10,22,0);c.fill();
      c.fillStyle='#e9f0d8';[[-8,-1],[-1,-4],[4,1],[-3,3],[9,-3]].forEach(d=>{c.beginPath();c.arc(d[0],d[1],1.3,0,TAU);c.fill()});
      c.fillStyle='#0a1210';c.beginPath();c.arc(15,-2,1.7,0,TAU);c.fill();c.restore()}
    // 虫めがね
    const za=sm(t,0,0.2)*(1-sm(t,4,4.8));
    if(za>0){c.save();c.globalAlpha=za;const zx=250,zy=top+34;
      c.fillStyle='#10231c';c.beginPath();c.arc(zx,zy,48,0,TAU);c.fill();c.strokeStyle='rgba(255,236,190,0.8)';c.lineWidth=1.5;c.stroke();
      cricket(zx-3,zy+18,2.9,1,true);c.restore();
      txt(c,'カマドウマなどの体内',zx,zy+62,11,'rgba(255,236,190,'+za+')','center')}
    // 数字
    const d=sm(t,12,13.2)*(1-sm(t,14.6,15.2));
    if(d>0){const cx=70,cy=bot+42;c.lineWidth=11;c.lineCap='butt';
      c.strokeStyle='rgba(255,255,255,'+0.15*d+')';c.beginPath();c.arc(cx,cy,28,0,TAU);c.stroke();
      c.strokeStyle='rgba(255,165,100,'+d+')';c.beginPath();c.arc(cx,cy,28,-Math.PI/2,-Math.PI/2+TAU*0.6*sm(t,12,13.4));c.stroke();
      txt(c,'60%',cx,cy,15,'rgba(255,236,190,'+d+')','center');
      txt(c,'イワナが1年に取るエネルギー',114,cy-9,12,'rgba(235,240,235,'+d+')');
      txt(c,'オレンジ＝寄生された虫から',114,cy+11,11,'rgba(255,190,140,'+d+')')}
    const n1=sm(t,15.5,16.3)*(1-sm(t,18.8,19.4));
    if(n1>0)txt(c,'川底の虫が、食べられにくくなる',W/2,bot+22,13,'rgba(255,225,165,'+n1+')','center');
    const n2=sm(t,19.6,20.5);
    if(n2>0){txt(c,'藻の量 ↓　落ち葉の分解 少し↑',W/2,bot+22,14,'rgba(190,240,170,'+n2+')','center');
      txt(c,'模式図',W/2,bot+42,10.5,'rgba(200,210,220,'+n2+')','center')}
  }
});

S.push({
  id:'fernspike', pin:{t:12,text:'シダだらけ！'}, hook:['恐竜の時代の終わり、','森の跡を覆ったのは？'], tag:'地球×生物', dur:24,
  title:'地層に残る「シダ・スパイク」',
  beats:[
    {t:0,text:'白亜紀の終わり、<b>小惑星</b>が衝突'},
    {t:4.5,text:'地層の<b>花粉と胞子</b>を調べると…'},
    {t:11.8,text:'<b>数種類のシダ</b>ばかりになった'},
    {t:15.6,text:'南半球でも → <b>世界規模</b>の異変'},
    {t:19.6,text:'実はシダの前に、<b>菌の層</b>も'}
  ],
  more:'白亜紀の終わりの地層で花粉と胞子を調べると、いろいろな植物の記録が急に、数種類のシダばかりに入れ替わっています。北アメリカで知られていたこの「シダ・スパイク」が、南半球のニュージーランドでも、イリジウムという金属の多い層と一緒に見つかりました。著者らは、衝突による冬や大火災で、世界中の森が失われたしるしだと考えています。',
  caveat:'画面は模式図で、植物の形や地層の厚み、粒の割合は実際の値ではありません。森が失われた原因が「衝突の冬」か「大火災」かは、この論文では決めていません。ニュージーランドの地層では、シダが増える前に菌の胞子が多い薄い層があると、同じ研究者が2004年に報告しています。この論文は恐竜そのものを調べた研究ではありません。私が確認できたのは2001年の論文の抄録までで、本文は未確認です。菌の層は、2004年の論文は読めず、研究者による後の解説の抄録と研究紹介の記事で確認しました。',
  source:{short:'Vajda et al. 2001, Science',cite:'Vajda, V., Raine, J. I. & Hollis, C. J. (2001). Indication of global deforestation at the Cretaceous-Tertiary boundary by New Zealand fern spike. Science, 294(5547), 1700-1702. doi:10.1126/science.1064706 / Vajda, V. & McLoughlin, S. (2004). Fungal proliferation at the Cretaceous-Tertiary boundary. Science, 303(5663), 1489. doi:10.1126/science.1093807',query:'Indication of global deforestation at the Cretaceous-Tertiary boundary by New Zealand fern spike'},
  init(W,H){const r=rng(1700);
    const tr=Array.from({length:15},(_,i)=>({x:8+i*24.5+r()*10,h:48+r()*52,k:(i*2)%3,d:r()}));
    const fe=Array.from({length:34},(_,i)=>({x:(i*(W/33))+r()*8-4,h:20+r()*30,d:r(),ph:r()*6}));
    const lo=Array.from({length:150},()=>({x:r(),y:r(),k:Math.floor(r()*5),a:r()*3}));
    const up=Array.from({length:130},()=>({x:r(),y:r(),k:r()<0.9?0:1+Math.floor(r()*4),a:r()*3}));
    const ash=Array.from({length:70},()=>({x:r()*W,y:r(),v:0.05+r()*0.09,ph:r()*6}));
    const st=mkStars(40,W,H*0.3,66);
    return{tr,fe,lo,up,ash,st}},
  draw(c,t,W,H,s){
    const top=H*0.11,gy=H*0.385,bot=H*0.56,line=gy+(bot-gy)*0.50;
    const hit=sm(t,3.3,3.6),fall=sm(t,8.6,11.2),dark=sm(t,3.6,5)*(1-sm(t,11.4,13));
    c.fillStyle='#04070c';c.fillRect(0,0,W,H);
    vgrad(c,0,0,W,gy,[[0,'#050a16'],[1,'#17324a']]);
    stars(c,W,H,s.st,t,gy-90);
    if(dark>0){vgrad(c,0,0,W,gy,[[0,'rgba(45,22,14,'+0.75*dark+')'],[1,'rgba(150,62,26,'+0.55*dark+')']])}
    const green=sm(t,11.8,14);
    if(green>0){vgrad(c,0,top,W,gy-top,[[0,'rgba(30,90,60,0)'],[1,'rgba(60,180,100,'+0.35*green+')']])}
    // 小惑星
    if(t<3.6){const f=clamp(t/3.4),x=mix(W+10,W*0.66,f),y=mix(top-6,gy-8,f);
      c.globalCompositeOperation='lighter';
      for(let i=0;i<16;i++)glow(c,x+i*6.5,y-i*5.6,15-i*0.8,'255,150,70',0.5*(1-i/16));
      glow(c,x,y,22,'255,230,180',0.95);c.globalCompositeOperation='source-over'}
    if(t>3.3&&t<6){const f=sm(t,3.3,6);c.globalCompositeOperation='lighter';
      glow(c,W*0.66,gy-8,30+f*260,'255,190,110',0.95*(1-f));
      c.strokeStyle='rgba(255,220,170,'+(0.8*(1-f))+')';c.lineWidth=3;c.beginPath();c.ellipse(W*0.66,gy-4,f*320,f*70,0,Math.PI,TAU);c.stroke();
      c.globalCompositeOperation='source-over'}
    // 森(針葉樹・広葉樹・木生シダ)
    s.tr.forEach(q=>{
      const f=sm(fall,q.d*0.55,q.d*0.55+0.45);if(f>=1)return;
      c.save();c.globalAlpha=1-f;c.translate(q.x,gy);c.rotate((q.d<0.5?-1:1)*f*1.35);
      const burn=hit*(1-f*0.3),h=q.h;
      c.strokeStyle='rgb(96,72,50)';c.lineWidth=2.6;c.beginPath();c.moveTo(0,0);c.lineTo(0,-h*0.75);c.stroke();
      if(q.k===0){c.fillStyle=lerpColor([36,120,86],[66,48,36],burn);
        for(let i=0;i<3;i++){const y=-h*(0.34+i*0.22),w=14-i*3;c.beginPath();c.moveTo(-w,y);c.lineTo(0,y-h*0.3);c.lineTo(w,y);c.fill()}}
      else if(q.k===1){c.fillStyle=lerpColor([112,160,60],[86,56,34],burn);
        [[0,-h*0.82,13],[-9,-h*0.68,9],[9,-h*0.7,9]].forEach(b=>{c.beginPath();c.arc(b[0],b[1],b[2],0,TAU);c.fill()});
        c.fillStyle='rgba(255,190,210,'+(1-hit)+')';[[-5,-h*0.85],[6,-h*0.76],[0,-h*0.66],[-10,-h*0.7]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],2,0,TAU);c.fill()})}
      else{c.strokeStyle=lerpColor([90,170,110],[80,58,40],burn);c.lineWidth=2.4;
        for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(0,-h*0.75);c.quadraticCurveTo(i*6,-h*0.98,i*10,-h*0.66+Math.abs(i)*2);c.stroke()}}
      c.restore()});
    // 灰
    if(dark>0){s.ash.forEach(a=>{const y=((a.y+t*a.v)%1)*gy;c.fillStyle='rgba(200,185,170,'+0.6*dark+')';c.fillRect(a.x+Math.sin(t+a.ph)*5,y,2,2)})}
    // 地面
    c.fillStyle='#241a12';c.fillRect(0,gy,W,4);
    // シダ
    const frond=(x,y,len,ang,g,bend)=>{
      const pt=u=>{const a=ang+bend*u*u;return[x+Math.sin(a)*len*g*u,y-Math.cos(a)*len*g*u]};
      c.beginPath();c.moveTo(x,y);for(let u=0.1;u<=1.001;u+=0.1){const p=pt(u);c.lineTo(p[0],p[1])}c.stroke();
      for(let u=0.2;u<0.95;u+=0.12){const p=pt(u),a=ang+bend*u*u,l=len*g*0.22*(1-u*0.7);
        [-1,1].forEach(d=>{c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+Math.sin(a+d*1.1)*l,p[1]-Math.cos(a+d*1.1)*l);c.stroke()})}};
    c.lineCap='round';c.lineWidth=1.5;
    s.fe.forEach(q=>{const g=sm(t,11.7+q.d*1.6,13.2+q.d*1.6);if(g<=0)return;
      c.strokeStyle='rgb(112,'+Math.round(205+q.d*40)+',120)';const sw=Math.sin(t*1.3+q.ph)*0.08;
      [-0.75,0,0.75].forEach(a=>frond(q.x,gy+1,q.h*(a?0.85:1.15),a*0.7+sw,g,a*0.9))});
    if(green>0){c.globalCompositeOperation='lighter';for(let x=20;x<W;x+=46)glow(c,x,gy-14,38,'90,255,140',0.16*green);c.globalCompositeOperation='source-over'}
    // 地層
    vgrad(c,0,gy+4,W,line-gy-4,[[0,'#2a2118'],[1,'#33281b']]);
    vgrad(c,0,line,W,bot-line,[[0,'#3a2a20'],[1,'#17100c']]);
    const rev=sm(t,4.4,6),cols=['#8dffa0','#ffd25e','#ff8fb0','#7fc8ff','#e7a6ff'];
    const grain=(x,y,k,a,al)=>{c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=al;c.fillStyle=cols[k];c.strokeStyle=cols[k];
      c.beginPath();
      if(k===0){c.moveTo(0,-3.6);c.lineTo(3.3,2.4);c.lineTo(-3.3,2.4);c.fill()}
      else if(k===1){c.arc(0,0,2.8,0,TAU);c.fill()}
      else if(k===2){c.lineWidth=1.3;c.arc(0,0,2.8,0,TAU);c.stroke()}
      else if(k===3){c.ellipse(0,0,4,2,0,0,TAU);c.fill()}
      else{c.arc(-2.4,0,1.9,0,TAU);c.arc(2.4,0,1.9,0,TAU);c.fill()}
      c.restore()};
    s.lo.forEach(p=>grain(6+p.x*(W-12),line+8+p.y*(bot-line-13),p.k,p.a,0.25+0.7*rev));
    const upa=sm(t,11.6,13);
    if(upa>0)s.up.forEach(p=>grain(6+p.x*(W-12),gy+10+p.y*(line-gy-25),p.k,p.a,upa));
    // イリジウムの層
    const ir=sm(t,5.8,6.8);
    if(ir>0){c.globalCompositeOperation='lighter';for(let x=10;x<W;x+=22)glow(c,x,line,13,'255,200,120',0.3*ir);
      c.strokeStyle='rgba(255,225,170,'+ir+')';c.lineWidth=2;c.beginPath();c.moveTo(0,line);c.lineTo(W,line);c.stroke();c.globalCompositeOperation='source-over'}
    // 菌の層
    const fu=sm(t,19.6,20.8);
    if(fu>0){c.fillStyle='rgba(112,60,150,'+0.92*fu+')';c.fillRect(0,line-13,W,11);
      c.strokeStyle='rgba(240,205,255,'+fu+')';c.lineWidth=1;
      for(let x=4;x<W;x+=11){c.beginPath();c.moveTo(x,line-7);c.quadraticCurveTo(x+4,line-13+Math.sin(x+t*2)*3,x+9,line-6);c.stroke()}}
    const tag=(label,x,y,color,al)=>{if(al<=0)return;c.save();c.globalAlpha=al;c.font='700 11px "Noto Sans JP",sans-serif';
      const w=c.measureText(label).width+10;c.fillStyle='rgba(4,7,12,0.85)';c.fillRect(x,y-8,w,16);txt(c,label,x+5,y,11,color);c.restore()};
    tag('白亜紀の地層',8,bot-10,'#e8d8c0',sm(t,4.8,5.8));
    tag('イリジウムの多い層',W-128,line+11,'#ffe1aa',ir);
    tag('シダの胞子がほとんど',8,gy+14,'#b8ffc4',sm(t,12.6,13.4));
    tag('菌の層',W-62,line-23,'#f0cdff',fu);
    // 下の注
    const y=bot+22;
    const a1=sm(t,6.5,7.3)*(1-sm(t,11,11.6));
    if(a1>0)txt(c,'粒の形＝植物の種類のちがい',W/2,y,13,'rgba(235,235,225,'+a1+')','center');
    const a2=sm(t,13,13.8)*(1-sm(t,15,15.6));
    if(a2>0)txt(c,'▲＝シダの胞子',W/2,y,13,'rgba(184,255,196,'+a2+')','center');
    const a3=sm(t,15.9,16.7)*(1-sm(t,19,19.6));
    if(a3>0)txt(c,'北アメリカ ＋ ニュージーランド',W/2,y,14,'rgba(255,225,170,'+a3+')','center');
    const a4=sm(t,20.2,21);
    if(a4>0){txt(c,'菌 → シダ → 森の回復',W/2,y,15,'rgba(235,225,245,'+a4+')','center');
      txt(c,'模式図',W/2,y+20,10.5,'rgba(200,210,220,'+a4+')','center')}
  }
});

S.push({
  id:'figwasp', pin:{t:12,text:'ずるは損する！'}, hook:['イチジクは、手抜きの','ハチを罰する？'], tag:'共生と裏切り', dur:24,
  title:'イチジクとハチの、ずるを見張るしくみ',
  beats:[
    {t:0,text:'イチジクの実の中に、<b>ハチ</b>'},
    {t:4.5,text:'ハチは<b>花粉を運び</b>、卵を産む'},
    {t:8.8,text:'でも<b>花粉を運ばない</b>ハチもいる'},
    {t:12.3,text:'花粉なしの実は、<b>子が育ちにくい</b>'},
    {t:17,text:'ずるの<b>得を、木が減らす</b>'},
    {t:20.5,text:'6種を調査、<b>手間のかかる種</b>で確認'}
  ],
  more:'イチジクの実の中の花は、小さなイチジクコバチが花粉を運んで初めて種になります。ハチはそのお礼に、実の中に卵を産みます。ところが花粉を運ばないハチがいると、ハチだけが得をしてしまいます。野外の実験と観察で6種のイチジクとハチを調べたところ、花粉を運ぶのに手間がかかる(能動的に授粉する)種では、花粉を運ばなかったハチの子のほうが育ちにくくなっていました(木による罰・サンクション)。手間のかからない受粉をするものでは、その差は見られませんでした。',
  caveat:'画面は模式図で、ハチの数や実の大きさは実際とは違います。論文が示したのは「花粉を運ばなかったハチの適応度(子の数など)が下がる」ことで、木がどんな方法でそうしているかの細部は動画では描いていません。ハチ側の「ずるいハチ」が現れる例もあり、2021年にはイチジクの寄生バチが共生から進化した例(Zhang et al. PNAS)が報告されています。私が確認できたのは抄録までで、本文と6種の個別の数字は未確認です。',
  source:{short:'Jandér & Herre 2010, Proc R Soc B',cite:'Jandér, K. C. & Herre, E. A. (2010). Host sanctions and pollinator cheating in the fig tree-fig wasp mutualism. Proceedings of the Royal Society B, 277(1687), 1481-1488. doi:10.1098/rspb.2009.2157',query:'Host sanctions and pollinator cheating in the fig tree-fig wasp mutualism'},
  init(W,H){const r=rng(2010);
    const fl=Array.from({length:46},()=>{const a=r()*TAU,d=Math.sqrt(r())*0.8;return{a,d,ph:r()*6,v:r()}});
    const wa=Array.from({length:4},(_,i)=>({t0:0.6+i*0.9,ph:r()*6,y:r()*40}));
    const wb=Array.from({length:3},(_,i)=>({t0:9.2+i*0.9,ph:r()*6,y:r()*40}));
    const br=Array.from({length:16},()=>({a:r()*TAU,d:Math.sqrt(r())*0.72,v:r()}));
    return{fl,wa,wb,br}},
  draw(c,t,W,H,s){
    const top=H*0.12,bot=H*0.56,cy=top+(bot-top)*0.58,R=66;
    c.fillStyle='#050a07';c.fillRect(0,0,W,H);
    vgrad(c,0,top-30,W,bot-top+30,[[0,'#0a160e'],[1,'#12201a']]);
    // 枝
    c.strokeStyle='#4a3622';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(0,top-2);c.lineTo(W,top+4);c.stroke();
    const sep=sm(t,8,9.8),ax=mix(W/2,95,sep),bx=265,bal=sep;
    const dim=sm(t,14,18);
    const fig=(x,col,al,shr)=>{
      c.save();c.translate(x,cy);c.scale(1,1-shr*0.08);c.globalAlpha=al;
      c.strokeStyle='#5a4a2c';c.lineWidth=2;c.beginPath();c.moveTo(0,-R);c.lineTo(0,-R-(cy-top)+4+(1-0)*0);c.stroke();
      c.fillStyle=col;c.beginPath();c.moveTo(0,R+8);c.bezierCurveTo(R*1.25,R*0.7,R*1.15,-R*0.8,0,-R);c.bezierCurveTo(-R*1.15,-R*0.8,-R*1.25,R*0.7,0,R+8);c.fill();
      c.fillStyle='rgba(20,8,10,0.55)';c.beginPath();c.ellipse(0,R+3,6,3,0,0,TAU);c.fill();
      c.restore()};
    fig(ax,'#6b2d52',1,0);
    if(bal>0)fig(bx,lerpColor([107,45,82],[84,60,48],dim),bal,dim);
    const inner=(x,al)=>{c.save();c.translate(x,cy+4);c.globalAlpha=al;c.fillStyle='rgba(235,150,170,0.28)';c.beginPath();c.ellipse(0,0,R*0.78,R*0.82,0,0,TAU);c.fill();c.restore()};
    inner(ax,sm(t,0.2,1));if(bal>0)inner(bx,bal);
    // 小花(花粉を受けると黄色に)
    const seedOn=sm(t,5,8),seedB=0;
    s.fl.forEach((f,i)=>{
      [[ax,1,seedOn>f.v?1:0],[bx,bal,0]].forEach(p=>{if(p[1]<=0)return;
        const x=p[0]+Math.cos(f.a)*f.d*R*0.75,y=cy+4+Math.sin(f.a)*f.d*R*0.78;
        c.fillStyle=p[2]?'rgba(255,225,110,'+0.9*p[1]+')':'rgba(240,190,205,'+0.55*p[1]+')';
        c.beginPath();c.arc(x,y,1.8,0,TAU);c.fill()})});
    // ハチ
    const wasp=(x,y,pollen,al,ang)=>{c.save();c.translate(x,y);c.rotate(ang);c.scale(1.7,1.7);c.globalAlpha=al;
      c.fillStyle='#17110c';c.beginPath();c.ellipse(0,0,6,2.6,0,0,TAU);c.fill();c.beginPath();c.arc(6.5,0,2.1,0,TAU);c.fill();
      c.fillStyle='rgba(210,230,255,0.55)';c.beginPath();c.ellipse(-1,-4,5,2,-0.5,0,TAU);c.fill();
      if(pollen){c.globalCompositeOperation='lighter';glow(c,0,0,9,'255,225,100',0.7);c.globalCompositeOperation='source-over'}
      c.restore()};
    const fly=(x,w,pollen)=>{const u=t-w.t0;if(u<0)return;const f=sm(u,0,2.2);
      const sx=x+(w.y%2?-1:1)*(60+w.y),sy=cy+R+30+w.y*0.4,ex=x,ey=cy+R+4;
      if(f>=1)return;
      wasp(mix(sx,ex,f)+Math.sin(u*9+w.ph)*3,mix(sy,ey,f)+Math.cos(u*7+w.ph)*3,pollen,1-sm(f,0.85,1),Math.atan2(ey-sy,ex-sx)+Math.PI)};
    s.wa.forEach(w=>fly(ax,w,true));s.wb.forEach(w=>fly(bx,w,false));
    // ハチの子(12秒以降)
    const gA=sm(t,12,16);
    [[ax,14,1],[bx,3,bal]].forEach((p,k)=>{if(p[2]<=0)return;
      s.br.forEach((b,i)=>{if(i>=p[1]||gA<=b.v*0.9)return;
        const x=p[0]+Math.cos(b.a)*b.d*R*0.72,y=cy+4+Math.sin(b.a)*b.d*R*0.76;
        c.fillStyle='rgba(255,246,215,'+0.9*p[2]+')';c.beginPath();c.ellipse(x,y,2.6,1.7,b.a,0,TAU);c.fill();
        c.globalCompositeOperation='lighter';glow(c,x,y,7,'255,240,200',0.25*p[2]);c.globalCompositeOperation='source-over'})});
    // ラベル
    const l1=sm(t,9.8,10.6);
    if(l1>0){txt(c,'花粉を運んだ実',ax,cy+R+26,12,'rgba(255,225,110,'+l1+')','center');txt(c,'花粉なしの実',bx,cy+R+26,12,'rgba(200,205,205,'+l1+')','center')}
    const l2=sm(t,13.6,14.6);
    if(l2>0){txt(c,'ハチの子 多い',ax,cy+R+46,12.5,'rgba(255,246,215,'+l2+')','center');txt(c,'ハチの子 少ない',bx,cy+R+46,12.5,'rgba(255,170,150,'+l2+')','center')}
    const n1=sm(t,0.4,1.2)*(1-sm(t,4,4.8));
    if(n1>0)txt(c,'実の中の小さな花',W/2,top+10,11,'rgba(240,190,205,'+n1+')','center');
    const n3=sm(t,21,22);
    if(n3>0)txt(c,'模式図',W/2,bot+30,10.5,'rgba(200,210,220,'+n3+')','center');
  }
});

S.push({
  id:'fearcascade', pin:{t:12,text:'声だけで逃げた！'}, hook:['犬の吠え声を流すと、','海辺の生き物は？'], tag:'恐れの景観', dur:24,
  title:'こわがるだけで、食べる量が変わる',
  beats:[
    {t:0,text:'夜の海辺、<b>アライグマ</b>がカニを探す'},
    {t:4.5,text:'木のスピーカーから<b>犬の声</b>'},
    {t:9,text:'比べる音は<b>アザラシ</b>など'},
    {t:12.3,text:'吠え声で、<b>採食をやめて</b>逃げる'},
    {t:16,text:'1か月で、採食が<b>66%減</b>'},
    {t:19.5,text:'カニは<b>97%増</b>、魚は81%増'}
  ],
  more:'カナダ西海岸の島では、天敵の大型肉食獣がいなくなり、アライグマが海辺で好き放題にカニや魚を食べていました。研究者は木にスピーカーをつるし、1か月、犬の吠え声を流しました。アライグマは海辺にいる時間も食べる時間も減り、カニや魚などが増えました。襲われなくても「こわさ」だけで、食べる側の行動が変わり、下の生き物まで影響が届いたのです。',
  caveat:'画面は模式図で、数や動きは実際とは違います。流した「大型肉食獣の声」は犬の吠え声で、オオカミやクーガーの声ではありません(比べる音はアザラシ・アシカの声)。数字はカナダ・ガルフ諸島の島での実験(2013〜2014年)の結果で、他の場所や動物にそのまま当てはまるとは限りません。私が確認できたのは論文の本文(PMC)で、補足資料は未確認です。',
  source:{short:'Suraci et al. 2016, Nat Commun',cite:'Suraci, J. P., Clinchy, M., Dill, L. M., Roberts, D. & Zanette, L. Y. (2016). Fear of large carnivores causes a trophic cascade. Nature Communications, 7, 10698. doi:10.1038/ncomms10698',query:'Fear of large carnivores causes a trophic cascade Suraci'},
  init(W,H){const r=rng(2016);
    const cr=Array.from({length:12},(_,i)=>({x:60+r()*250,y:r(),ph:r()*6,on:i<6?0:1.2+r()*0.8}));
    const fi=Array.from({length:7},()=>({x:20+r()*320,ph:r()*6,y:r()}));
    return{cr,fi}},
  draw(c,t,W,H,s){
    const top=H*0.1,bot=H*0.58,gy=top+(bot-top)*0.36,wy=top+(bot-top)*0.7;
    vgrad(c,0,0,W,gy,[[0,'#050a14'],[1,'#0c1a22']]);
    vgrad(c,0,gy,W,wy-gy,[[0,'#2a2a22'],[1,'#3a3426']]);
    vgrad(c,0,wy,W,bot-wy+20,[[0,'#10343f'],[1,'#06161e']]);
    for(let i=0;i<5;i++){c.strokeStyle='rgba(150,210,225,0.12)';c.lineWidth=1;c.beginPath();const y=wy+8+i*11;for(let x=0;x<=W;x+=10)c.lineTo(x,y+Math.sin(x*0.05+t*1.4+i)*1.8);c.stroke()}
    // 木とスピーカー
    c.fillStyle='#0b0f0c';c.fillRect(300,top-4,14,gy-top+8);
    c.fillStyle='#0e1a12';c.beginPath();c.ellipse(307,top+6,44,16,0,0,TAU);c.fill();
    c.fillStyle='#d8d8d0';c.fillRect(272,top+18,16,14);c.fillStyle='#333';c.beginPath();c.arc(280,top+26,4,0,TAU);c.fill();
    const play=sm(t,4.5,5)*(1-sm(t,16,17));
    // 吠え声の輪
    if(play>0)for(let k=0;k<3;k++){const u=((t*0.7+k/3)%1);c.strokeStyle='rgba(255,210,120,'+(0.55*(1-u)*play)+')';c.lineWidth=1.6;c.beginPath();c.arc(280,top+26,8+u*70,Math.PI*0.55,Math.PI*1.3);c.stroke()}
    // アライグマ位置
    const flee=sm(t,11.4,13.4),back=sm(t,16.5,17.5);
    const fx=mix(mix(70+Math.min(t,11.4)*14,40,0),20,flee);
    const rx=flee<1?mix(70+Math.min(t,11.4)*14,-30,flee):mix(-30,-30,0);
    const ry=mix(wy-10,gy-4,flee);
    const away=flee>=1&&t<99;
    // カニ(1か月後に増える)
    const grow=sm(t,15,20);
    s.cr.forEach((q,i)=>{const on=i<6?1:grow*(q.on>0?1:0);if(on<=0)return;
      const x=q.x,y=gy+10+q.y*(wy-gy-18);
      c.save();c.globalAlpha=on;c.fillStyle='#e0603c';c.beginPath();c.ellipse(x,y,5,3.2,0,0,TAU);c.fill();
      for(let k=-1;k<=1;k+=2){c.strokeStyle='#e0603c';c.lineWidth=1;c.beginPath();c.moveTo(x+k*5,y);c.lineTo(x+k*8,y-2+Math.sin(t*5+q.ph)*1.2);c.stroke()}
      c.restore()});
    // 魚(水中)
    s.fi.forEach((f,i)=>{const on=i<3?1:grow;if(on<=0)return;const x=(f.x+t*8*(i%2?1:-1)+720)%360,y=wy+10+f.y*(bot-wy-16);
      c.fillStyle='rgba(170,215,230,'+0.75*on+')';c.beginPath();c.ellipse(x,y,6,2.4,0,0,TAU);c.fill();c.beginPath();c.moveTo(x-(i%2?6:-6),y);c.lineTo(x-(i%2?10:-10),y-3);c.lineTo(x-(i%2?10:-10),y+3);c.fill()});
    // アライグマ
    const scare=flee>0&&flee<1;
    if(rx>-25){c.save();c.translate(rx,ry);
      const bob=Math.sin(t*6)*(flee<0.1?1:3);c.translate(0,bob*0.3);
      c.fillStyle='#4b4b50';c.beginPath();c.ellipse(0,-8,14,7,0,0,TAU);c.fill();
      c.strokeStyle='#2b2b2e';c.lineWidth=3;c.beginPath();c.moveTo(-13,-9);c.quadraticCurveTo(-24,-12,-26,-4);c.stroke();
      c.fillStyle='#4b4b50';const hy=flee<0.1?-3+Math.sin(t*2)*1.2:-13;c.beginPath();c.ellipse(15,hy,6,5,0,0,TAU);c.fill();
      c.fillStyle='#111';c.fillRect(12,hy-2,8,3);
      c.strokeStyle='#4b4b50';c.lineWidth=2.4;for(const lx of[-8,-3,6,10]){c.beginPath();c.moveTo(lx,-4);c.lineTo(lx+Math.sin(t*(flee>0?14:3)+lx)*3,2);c.stroke()}
      c.restore();
      if(flee<0.05&&t>1){/* 食べる */}
    }
    if(scare||flee>0&&rx>-25){const a=sm(t,11.4,11.9);txt(c,'！',rx+15,ry-30,20,'rgba(255,220,120,'+a+')','center')}
    // ラベル
    const l1=sm(t,0.4,1.2)*(1-sm(t,4,4.6));
    if(l1>0)txt(c,'アライグマ',W/2,top+34,11,'rgba(220,225,230,'+l1+')','center');
    const l2=sm(t,15.5,16.5);
    if(l2>0){txt(c,'食べる時間 66%減',W/2,gy+14,13,'rgba(255,225,140,'+l2+')','center')}
    const l3=sm(t,19,20.5);
    if(l3>0){txt(c,'カニ 97%増',100,wy+22,13,'rgba(255,170,130,'+l3+')','center');txt(c,'魚 81%増',260,wy+22,13,'rgba(190,230,245,'+l3+')','center')}
    const n3=sm(t,21,22);
    if(n3>0)txt(c,'模式図',W/2,bot+30,10.5,'rgba(200,210,220,'+n3+')','center');
  }
});

S.push({
  id:'flowerbuzz', pin:{t:12,text:'蜜が甘くなった！'}, hook:['花は、ハチの','羽音を聞いている？'], tag:'植物の感覚', dur:24,
  title:'花は、羽音で蜜を甘くする',
  beats:[
    {t:0,text:'海辺に咲く<b>黄色い花</b>が2つ'},
    {t:4.5,text:'左の花にだけ<b>ハチの羽音</b>を流す'},
    {t:9,text:'花びらが<b>細かくふるえる</b>'},
    {t:12.3,text:'3分で、蜜が<b>甘くなった</b>'},
    {t:16,text:'糖度は<b>約16%→約19%</b>'},
    {t:19.5,text:'高い音や無音では、<b>変わらない</b>'}
  ],
  more:'イスラエルの研究チームは、海辺に咲くオオマツヨイグサの仲間(Oenothera drummondii)の花で、蜜を空にしてから音を聞かせ、3分後に新しくたまった蜜の糖度を測りました。ミツバチの羽音(や、それに近い低い音)を聞かせた花は、無音や高すぎる音の花より、糖度が約1.2倍になりました。レーザーで測ると、花びらは羽音で実際にふるえていました。花が音を受け取って、受粉してもらえる確率を上げているのかもしれません。',
  caveat:'画面は模式図で、花の形や数は実際とは違います。示されたのは1種の花での結果で、「耳」のような器官があると分かったわけではなく、花びらのふるえが信号になっているという説明は「そうかもしれない」の段階です。他の種での追試は、まだ査読前の報告(2025年のツツジの預印本)があるだけです。私が確認できたのは論文の本文(PMC)で、補足資料は未確認です。',
  source:{short:'Veits et al. 2019, Ecol Lett',cite:'Veits, M., Khait, I., Obolski, U., et al. (2019). Flowers respond to pollinator sound within minutes by increasing nectar sugar concentration. Ecology Letters, 22(9), 1483-1492. doi:10.1111/ele.13331',query:'Flowers respond to pollinator sound within minutes by increasing nectar sugar concentration'},
  init(W,H){const r=rng(2019);
    return{st:Array.from({length:14},()=>({a:r()*TAU,d:r(),ph:r()*6}))}},
  draw(c,t,W,H,s){
    const top=H*0.1,bot=H*0.58,cy=top+(bot-top)*0.5;
    vgrad(c,0,0,W,bot+20,[[0,'#0a1424'],[0.6,'#1c2a3a'],[1,'#1c2a22']]);
    const sound=sm(t,4.5,5)*(1-sm(t,16,17));
    const shake=sm(t,8.5,9.5)*(1-sm(t,16,17));
    const sweet=sm(t,12,15.5);
    const flower=(x,active)=>{
      c.save();c.translate(x,cy);
      const jx=active?Math.sin(t*38)*1.6*shake:0;
      // 茎
      c.strokeStyle='#3d6a3a';c.lineWidth=4;c.beginPath();c.moveTo(0,22);c.lineTo(jx*0.3,92);c.stroke();
      // 花びら(4枚)
      for(let k=0;k<4;k++){const a=Math.PI/4+k*Math.PI/2;
        c.save();c.translate(jx,0);c.rotate(a);
        c.fillStyle='#f2d44c';c.beginPath();c.ellipse(0,-26,19,26,0,0,TAU);c.fill();
        c.strokeStyle='rgba(180,140,20,0.45)';c.lineWidth=1;c.beginPath();c.moveTo(0,-8);c.lineTo(0,-44);c.stroke();
        c.restore()}
      // 蜜
      const col=lerpColor([225,200,120],[255,150,40],active?sweet:0);
      c.fillStyle='rgb('+col[0]+','+col[1]+','+col[2]+')';c.beginPath();c.arc(jx,0,7,0,TAU);c.fill();
      if(active&&sweet>0){c.globalCompositeOperation='lighter';glow(c,jx,0,36,'255,170,50',0.55*sweet);c.globalCompositeOperation='source-over'}
      c.restore()};
    flower(90,true);flower(270,false);
    // スピーカー(左のみ)
    c.fillStyle='#d8d8d0';c.fillRect(66,top-14,48,16);c.fillStyle='#333';c.beginPath();c.arc(90,top-6,5,0,TAU);c.fill();
    if(sound>0)for(let k=0;k<3;k++){const u=((t*0.8+k/3)%1);c.strokeStyle='rgba(255,230,140,'+(0.6*(1-u)*sound)+')';c.lineWidth=1.6;c.beginPath();c.arc(90,top-6,10+u*(cy-top+10),Math.PI*0.2,Math.PI*0.8);c.stroke()}
    // 糖度メーター
    const meter=(x,v,col,al)=>{c.fillStyle='rgba(255,255,255,0.12)';c.fillRect(x-40,bot-10,80,9);c.fillStyle=col;c.fillRect(x-40,bot-10,80*v,9)};
    const ml=sm(t,10.5,11.5);
    if(ml>0){meter(90,mix(0.16,0.195,sweet)/0.3,'rgba(255,170,60,'+ml+')');meter(270,0.16/0.3,'rgba(200,205,205,'+ml+')');
      txt(c,'蜜の糖度',W/2,bot-14,10.5,'rgba(220,225,230,'+ml+')','center')}
    // ラベル
    const l1=sm(t,0.4,1.2)*(1-sm(t,4,4.6));
    if(l1>0)txt(c,'海辺の花(オオマツヨイグサの仲間)',W/2,top+4,11,'rgba(240,235,200,'+l1+')','center');
    const l2=sm(t,5.5,6.5);
    if(l2>0){txt(c,'羽音あり',90,cy+112,12.5,'rgba(255,225,140,'+l2+')','center');txt(c,'無音',270,cy+112,12.5,'rgba(200,205,205,'+l2+')','center')}
    const l3=sm(t,16,17);
    if(l3>0){txt(c,'約19%',90,bot+22,13,'rgba(255,190,90,'+l3+')','center');txt(c,'約16%',270,bot+22,13,'rgba(200,205,205,'+l3+')','center')}
    const n3=sm(t,21,22);
    if(n3>0)txt(c,'模式図',W/2,bot+44,10.5,'rgba(200,210,220,'+n3+')','center');
  }
});

S.push({
  id:'sleepclear', pin:{t:12,text:'すき間が開いた！'}, hook:['眠っている間に、','脳は洗われている？'], tag:'脳と睡眠', dur:24,
  title:'眠ると、脳のすき間が広がる',
  beats:[
    {t:0,text:'脳の中は、<b>細胞とそのすき間</b>'},
    {t:4.5,text:'起きているマウスは、すき間が<b>せまい</b>'},
    {t:9,text:'眠ると、細胞が<b>小さくなって</b>…'},
    {t:12.3,text:'すき間が開いて、<b>液が流れた</b>'},
    {t:16,text:'すき間は<b>約14%→約23%</b>'},
    {t:19.5,text:'老廃物の排出は<b>約2倍</b>(マウス)'}
  ],
  more:'アメリカの研究チームは、マウスの脳で、細胞のすき間(間質)の広さと、脳脊髄液が脳の中へ流れこむ量を調べました。眠っている(または麻酔をかけた)マウスでは、大脳皮質のすき間が、起きているときの約14%から約23%に広がり(60%以上の増加)、液の出入りが大きく増えました。放射性のアミロイドβ(アルツハイマー病に関わるたんぱく質)を脳に入れると、眠っているマウスのほうが約2倍の速さで取りのぞかれました。眠りには、脳の老廃物を洗い流す役目があるのかもしれません。',
  caveat:'画面は模式図で、細胞の数や形、すき間の広がり方は実際とは違います。結果はマウスのもので、ヒトで同じことが起きると確かめられたわけではありません。しかも議論が続いています: 2024年にイギリスの研究チームが、同じマウスで「眠りや麻酔のあいだは、脳からの排出はむしろ減る」と報告し(Miao et al. 2024, Nat Neurosci)、元の研究側は測り方を批判しています(この反論論文は検索結果で題名と主張を見ただけで、本文は未確認)。私が確認できたのは2013年論文の本文(PDF)で、補足資料は未確認です。',
  source:{short:'Xie et al. 2013, Science',cite:'Xie, L., Kang, H., Xu, Q., et al., Nedergaard, M. (2013). Sleep drives metabolite clearance from the adult brain. Science, 342(6156), 373-377. doi:10.1126/science.1241224',query:'Sleep drives metabolite clearance from the adult brain'},
  init(W,H){const r=rng(2013);
    const top=H*0.1,bot=H*0.58,rows=Math.max(3,Math.floor((bot-top-34)/40)),cells=[],ps=[];
    for(let j=0;j<rows;j++)for(let i=0;i<8;i++){const x=22+i*46+(j%2)*23,y=top+30+j*40;cells.push({x,y});
      if(i<7&&r()<0.5)ps.push({x:x+23,y:y+(j%2?0:0),ph:r()*6,go:r()<0.55,v:0.6+r()*0.8,d:r()*2})}
    return{cells,ps,rows,fl:Array.from({length:rows},(_,j)=>({y:top+30+j*40+20,o:r()*100}))}},
  draw(c,t,W,H,s){
    const top=H*0.1,bot=H*0.58;
    vgrad(c,0,0,W,bot+20,[[0,'#0a0f1e'],[0.6,'#141a30'],[1,'#1a1830']]);
    const sh=sm(t,9.5,12.5),fl=sm(t,12,14)*(1-sm(t,21,22));
    const rad=mix(20,15,sh);
    // 流れ(液)
    if(fl>0){c.globalCompositeOperation='lighter';
      s.fl.forEach((f,j)=>{for(let k=0;k<5;k++){const x=((t*90+f.o+k*80)%420)-30;c.strokeStyle='rgba(90,170,255,'+(0.5*fl)+')';c.lineWidth=1.8;c.beginPath();c.moveTo(x,f.y-(j%2?23:0)+ (j%2?0:0));c.lineTo(x+14,f.y-(j%2?23:0));c.stroke()}});
      c.globalCompositeOperation='source-over'}
    // 細胞
    s.cells.forEach(p=>{c.fillStyle='#6a5aa8';c.beginPath();c.arc(p.x,p.y,rad,0,TAU);c.fill();
      c.fillStyle='rgba(30,20,60,0.55)';c.beginPath();c.arc(p.x,p.y,rad*0.4,0,TAU);c.fill()});
    // アミロイドβの粒
    const fo=sm(t,12.5,19);
    c.globalCompositeOperation='lighter';
    s.ps.forEach(p=>{
      const mv=p.go?fo*(40+p.v*420)*(p.d*0.3+0.7):fo*4;
      const x=p.x+mv+Math.sin(t*3+p.ph)*0.8,y=p.y+Math.cos(t*2.6+p.ph)*0.8;
      const a=p.go?(1-sm(mv,W-p.x-10,W-p.x+30)):1;
      if(a<=0)return;
      glow(c,x,y,7,'255,190,70',0.55*a);c.fillStyle='rgba(255,215,120,'+a+')';c.beginPath();c.arc(x,y,2.4,0,TAU);c.fill()});
    c.globalCompositeOperation='source-over';
    // 月
    const mo=sm(t,10,12);
    if(mo>0){c.fillStyle='rgba(240,235,200,'+mo+')';c.beginPath();c.arc(W-28,top-2,9,0,TAU);c.fill();c.fillStyle='#10152a';c.beginPath();c.arc(W-24,top-5,8,0,TAU);c.fill()}
    // ラベル
    const l1=sm(t,0.4,1.2)*(1-sm(t,4,4.6));
    if(l1>0)txt(c,'脳の中(模式図・マウス)',W/2,top+4,11,'rgba(220,225,245,'+l1+')','center');
    const la=sm(t,5,6)*(1-sm(t,9.5,10.2)),lb=sm(t,10.8,11.8);
    if(la>0)txt(c,'起きている',W/2,top+4,13,'rgba(255,225,140,'+la+')','center');
    if(lb>0)txt(c,'眠っている',W/2,top+4,13,'rgba(150,200,255,'+lb+')','center');
    const lp=sm(t,13,14);
    if(lp>0)txt(c,'● アミロイドβ(老廃物)',W/2,bot-12,10.5,'rgba(255,205,110,'+lp+')','center');
    const l3=sm(t,16,17);
    if(l3>0)txt(c,'細胞のすき間  約14% → 約23%',W/2,bot+22,13,'rgba(150,200,255,'+l3+')','center');
    const n3=sm(t,21,22);
    if(n3>0)txt(c,'模式図',W/2,bot+44,10.5,'rgba(200,210,220,'+n3+')','center');
  }
});

S.push({
  id:'whalefall', pin:{t:12,text:'骨に190種！'}, hook:['深海のクジラの骨に、','何種類が住んでいる？'], tag:'深海と連鎖', dur:24,
  title:'クジラの骨は、深海の「町」になる',
  beats:[
    {t:0,text:'深海の底は、<b>食べ物がとぼしい</b>'},
    {t:4.5,text:'そこへ<b>クジラの体</b>が沈んでくる'},
    {t:9,text:'骨になっても、<b>生き物が集まる</b>'},
    {t:12.3,text:'背骨の数本に<b>190種</b>の動物'},
    {t:16,text:'熱水の噴出域の<b>121種</b>超え'},
    {t:19.5,text:'骨の町は<b>何十年も</b>続くらしい'}
  ],
  more:'ハワイ大学の研究者が、アメリカ・カリフォルニア沖の深海(960〜1910m)に沈んだ3頭分のクジラの骨格から背骨を持ち帰り、付いていた小さな動物を数えました。いちばん多い骨では190種、別の骨でも180種がいて、当時知られていた熱水噴出域の最多(121種)を上回りました。硫化物を利用する微生物に頼るもの、骨の有機物を食べるもの、腐った有機物に寄ってくるもの、もともと硬い場所にすむもの。いろいろな暮らし方が重なることが、多様さの理由ではないかと著者は考えています。',
  caveat:'画面は模式図で、クジラや生き物の形、数、時間の進み方は実際とは違います。調べたのはカリフォルニア沖の3頭分の骨格(各1〜7本の背骨)だけで、数えたのは表面の小さな動物です(魚などの大きな動物や泥の中は含みません)。3頭目は102種で、骨によって差があります。多様さの理由と「何十年も続く」は著者の見立てです。海域が違うと移り変わり方も一様ではないと考えられ、モントレー湾の研究(Lundsten et al. 2010)は抄録も本文も確認できていません。私が確認できたのは2003年論文の本文(PDF)です。',
  source:{short:'Baco & Smith 2003, MEPS',cite:'Baco, A.R., & Smith, C.R. (2003). High species richness in deep-sea chemoautotrophic whale skeleton communities. Marine Ecology Progress Series, 260, 109-114.',query:'High species richness in deep-sea chemoautotrophic whale skeleton communities'},
  init(W,H){const r=rng(2003);
    return{snow:Array.from({length:46},()=>({x:r()*W,y:r()*H*0.6,v:5+r()*9,p:r()*6})),
      bugs:Array.from({length:190},(_,i)=>({u:r(),ox:(r()-0.5)*26,oy:-r()*30+9,d:r(),c:i%5,p:r()*6,sz:1.3+r()*1.4})),
      eat:Array.from({length:12},()=>({a:r()*TAU,d:r(),p:r()*6}))}},
  draw(c,t,W,H,s){
    const top=H*0.1,bot=H*0.58,floor=bot-46;
    c.fillStyle='#000';c.fillRect(0,0,W,H);
    vgrad(c,0,0,W,bot+20,[[0,'#02060f'],[0.65,'#061224'],[1,'#0a1626']]);
    // マリンスノー
    s.snow.forEach(p=>{const y=(p.y+t*p.v)%(floor);c.fillStyle='rgba(190,210,230,0.35)';c.fillRect(p.x+Math.sin(t+p.p)*3,y,1.4,1.4)});
    // 海底
    c.fillStyle='#1b2030';c.beginPath();c.moveTo(0,floor+6);for(let x=0;x<=W;x+=30)c.lineTo(x,floor+4+Math.sin(x*0.07)*3);c.lineTo(W,bot+20);c.lineTo(0,bot+20);c.fill();
    const sink=sm(t,3.6,7.2),flesh=1-sm(t,7.5,10.5);
    const cy=mix(top-30,floor-20,sink);
    // 背骨の位置(頭は左)
    const bone=u=>[mix(98,306,u),cy+Math.sin(u*Math.PI)*-12+u*14];
    if(t>3.4){
      // 骨
      c.strokeStyle='#e6dfc8';c.fillStyle='#e6dfc8';c.lineCap='round';
      for(let i=0;i<17;i++){const q=bone(i/16);const k=1-i/24;c.beginPath();c.ellipse(q[0],q[1],5.6*k,7*k,0,0,TAU);c.fill();
        if(i<10){c.lineWidth=2.4*k;c.beginPath();c.moveTo(q[0],q[1]+4);c.quadraticCurveTo(q[0]+14,q[1]+18,q[0]+3,q[1]+30*k);c.stroke()}}
      c.beginPath();c.moveTo(98,cy-11);c.quadraticCurveTo(52,cy-10,36,cy+9);c.quadraticCurveTo(68,cy+2,100,cy+8);c.fill();
      c.lineWidth=3;c.beginPath();c.moveTo(94,cy+8);c.quadraticCurveTo(66,cy+22,40,cy+14);c.stroke();
      // 肉
      if(flesh>0){c.globalAlpha=flesh;c.fillStyle='#4d6580';
        c.beginPath();c.moveTo(32,cy+8);c.bezierCurveTo(60,cy-52,220,cy-44,306,cy+6);c.lineTo(340,cy-14);c.lineTo(332,cy+14);c.lineTo(342,cy+34);c.lineTo(302,cy+22);c.bezierCurveTo(210,cy+44,80,cy+40,32,cy+8);c.fill();
        c.fillStyle='#0b1420';c.beginPath();c.arc(68,cy+2,3,0,TAU);c.fill();c.globalAlpha=1}
      // 肉を食べる生き物
      const sc=sm(t,7,8)*(1-sm(t,9.8,11));
      if(sc>0)s.eat.forEach(p=>{const x=180+Math.cos(p.a+t*0.7)*(60+p.d*80),y=cy+Math.sin(p.a+t*1.3)*(16+p.d*16);
        c.strokeStyle='rgba(255,170,150,'+sc+')';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+7,y+Math.sin(t*9+p.p)*4,x+14,y);c.stroke()});
    }
    // 微生物のマット
    const mat=sm(t,9.5,11.5);
    if(mat>0){c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const q=bone(i/8);glow(c,q[0],q[1],17,'235,240,200',0.12*mat)}c.globalCompositeOperation='source-over'}
    // 小さな動物(190個)
    const cols=['255,190,80','90,220,255','255,120,170','150,255,160','200,160,255'];
    const burst=sm(t,11.6,12.3);
    c.globalCompositeOperation='lighter';
    s.bugs.forEach((b,i)=>{const born=i<28?sm(t,10+b.d*1.6,10.5+b.d*1.6):sm(t,11.7+b.d*0.7,12.1+b.d*0.7);
      if(born<=0)return;const q=bone(b.u);
      const x=q[0]+b.ox+Math.sin(t*2+b.p)*1.3,y=q[1]+b.oy+Math.cos(t*1.7+b.p)*1.3;
      glow(c,x,y,5,cols[b.c],0.18*born);c.fillStyle='rgba('+cols[b.c]+','+born+')';c.beginPath();c.arc(x,y,b.sz*born,0,TAU);c.fill()});
    if(burst>0){const rp=sm(t,11.9,13.4);if(rp<1){c.strokeStyle='rgba(255,240,190,'+(0.7*(1-rp))+')';c.lineWidth=2.5;c.beginPath();c.arc(190,floor-20,20+rp*190,0,TAU);c.stroke()}}
    c.globalCompositeOperation='source-over';
    // ラベル
    const l1=sm(t,0.4,1.2)*(1-sm(t,4,4.6));
    if(l1>0)txt(c,'深海の底(水深およそ1000m〜)',W/2,top+36,11,'rgba(200,220,240,'+l1+')','center');
    const l2=sm(t,13,14)*(1-sm(t,15.6,16.2));
    if(l2>0)txt(c,'色の点は種のちがい(イメージ)',W/2,top+36,11,'rgba(220,230,245,'+l2+')','center');
    const l3=sm(t,16,17);
    if(l3>0){const bar=(y,lab,n,col)=>{txt(c,lab,108,y,11,'rgba(225,232,245,'+l3+')','right');c.fillStyle='rgba('+col+','+l3+')';c.fillRect(116,y-5,n*sm(t,16,17.6),10);txt(c,n+'種',122+n*sm(t,16,17.6),y,11.5,'rgba('+col+','+l3+')')};
      bar(top+40,'クジラの骨',190,'255,200,100');bar(top+62,'熱水噴出域',121,'130,180,230')}
    const n3=sm(t,21,22);
    if(n3>0)txt(c,'模式図',W/2,bot+22,10.5,'rgba(200,210,220,'+n3+')','center');
  }
});

window.SCENES=[S[47],S[46],S[45],S[44],S[43],S[42],S[41],S[40],S[39],S[38],S[37],S[36],S[35],S[34],S[33],S[32],S[31],S[30],S[29],S[28],S[27],S[26],S[25],S[24],S[23],S[22],S[21],S[20],S[19],S[18],S[17],S[16],S[15],S[14],S[13],S[12],S[10],S[0],S[1],S[2],S[3],S[4],S[5],S[6],S[7],S[8],S[11],S[9]];
})();
