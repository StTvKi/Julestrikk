'use strict';

// Illustrasjonene fra Julestrikk tegnes i skjermens egen oppløsning.
const Art = (() => {
  const white = '#fff';
  let ctx;

  function draw(canvas, render) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / w, canvas.height / h);
    ctx.lineCap = ctx.lineJoin = 'round';
    render(w, h);
  }

  function at(x, y, scale, render, ...args) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    render(...args);
    ctx.restore();
  }

  function fill(color) {
    ctx.fillStyle = color;
    ctx.fill();
  }

  function oval(x, y, w, h, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    fill(color);
  }

  const dot = (x, y, r, color) => oval(x, y, r, r, color);

  function rect(x, y, w, h, r, color) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    fill(color);
  }

  function path(points) {
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  }

  function polygon(points, color) {
    path(points);
    fill(color);
  }

  function line(points, width, color, curve = false) {
    if (curve) {
      ctx.beginPath();
      ctx.moveTo(points[0], points[1]);
      ctx.bezierCurveTo(...points.slice(2));
    } else path(points);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function flake() {
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      line([0,0, 0,1], .12, white);
      line([-.23,.82, 0,.58, .23,.82], .11, white);
    }
  }

  function sparkle() {
    polygon([-.72,0, -.22,.25, 0,1, .22,.25, .72,0, .22,-.25, 0,-1, -.22,-.25], '#e49a30');
  }

  function star(color) {
    const points = [];
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5, r = i % 2 ? .45 : 1;
      points.push(r * Math.sin(a), -r * Math.cos(a));
    }
    polygon(points, color);
  }

  function heart(color) {
    for (const sign of [-1, 1]) dot(sign * .45, -.37, .55, color);
    polygon([0,1, .9,-.05, .45,-.37, 0,-.5, -.45,-.37, -.9,-.05], color);
  }

  function fir(kind = 'green', festive = false) {
    const [dark, light] = kind === 'forest' ? ['#e993b3','#efa2bb']
      : kind === 'pink' ? ['#b65379','#d97393'] : ['#215957','#378073'];
    rect(-3,-30,6,30,1,'#985366');
    for (let i = 0; i < 4; i++) {
      const w = 27 - 4.7 * i, y = -8 - 17 * i;
      polygon([-w,y, 0,y-42, w,y, 0,y+5],dark);
      polygon([-w,y, 0,y-42, 3,y-10, -6,y+1],light);
      if (kind === 'forest') continue;
      for (const d of [-w,w]) {
        line([d*.94,y-2, d*.74,y-1, d*.51,y-8, 0,y-10],4.8,white,true);
        dot(d*.65,y-4,3.4,white);
        dot(d*.24,y-8,3,white);
      }
      for (const [a,b] of [[-.42,14],[.27,10],[-.1,20]]) dot(a*w,y-b,1.1,white);
      if (festive) {
        const d = i % 2 ? -w : w;
        dot(d*.44,y-15,3,'#ffce64');
        dot(-d*.32,y-11,3.4,'#ff8096');
        dot(-d*.32-1,y-12,1,white);
      }
    }
    if (festive) {
      at(0,-103,10,star,'#e79b31');
      at(-1,-104,8,star,'#ffd96f');
    }
  }

  function village() {
    for (const p of [[-90,-7,.62],[-60,-9,.89],[72,-11,1.04],[95,0,.7]]) at(...p,fir,'pink');
    line([21,-104, 2,-118, 49,-119, 23,-137],5,'#ffffffaa',true);
    const red = '#af3756';
    rect(-49,-53,94,53,2,red);
    rect(-49,-53,62,53,1,'#e95f72');
    polygon([-50,-52, -17,-86, 14,-52],'#e95f72');
    polygon([-17,-86, 18,-86, 54,-49, 13,-49],'#872e4d');
    rect(17,-94,11,22,1,red);
    rect(15,-98,15,6,2,'#813651');
    rect(14,-101,17,5,3,white);
    polygon([-17,-89, 18,-89, 51,-55, 14,-55],'#ffedf2');
    line([-17,-87, 18,-87, 52,-53],7,white);
    line([14,-55, 51,-55],6,'#ffedf2');
    for (const x of [15,22,27,41,46]) dot(x,-54,3.5,white);
    line([-57,-49, -17,-86, 17,-49],7,red);
    line([-57,-53, -17,-90, 17,-53],8,white);
    dot(-17,-60,8,red);
    dot(-17,-60,6,'#ffdf8d');
    line([-17,-66,-17,-54],1.6,red);
    line([-23,-60,-11,-60],1.6,red);
    for (const x of [-36,1,29]) {
      rect(x-7,-36,14,18,1,'#8c3857');
      rect(x-5,-34,10,14,1,'#ffdd85');
      line([x,-34,x,-20],1.5,red);
      line([x-5,-27,x+5,-27],1.5,red);
      rect(x-8,-19,16,3,1,white);
    }
    rect(-25,-31,15,31,3,'#75314c');
    dot(-18,-25,5,'#246959');
    dot(-18,-25,2.5,'#75314c');
    at(-18,-21,2.4,heart,'#ff697f');
    dot(-13,-12,1.3,'#ffcf83');
    for (let i=0; i<10; i++) dot(-48+i*6.6,-46+Math.sin(i*.35)*3,1.6,'#ffe6a0');
    oval(-8,0,65,5,white);
  }

  function ball(berry) {
    const [dark, mid, light, shine] = berry
      ? ['#9c234e','#ce3862','#eb5576','#ff8095']
      : ['#c13666','#e85a89','#ff91b3','#ffbfd2'];
    dot(0,0,50,dark);
    dot(-1,-2,48,mid);
    for (const [angle,start,stop,bend] of [[.76,-7,8,-12],[-.69,-7,1,-13],[-.66,1,8,-12],[.94,3,8,10]]) {
      ctx.save();
      ctx.rotate(angle);
      for (let i=start; i<stop; i++) {
        const thread = (v,width,color) => {
          const span = Math.sqrt(46**2 - v*v);
          const bow = bend * (1 - v*v / 46**2);
          ctx.beginPath();
          ctx.moveTo(-span, v);
          ctx.quadraticCurveTo(0, v + 2*bow, span, v);
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.stroke();
        };
        thread(i*6.35,7.8,dark);
        thread(i*6.35,6.4,i>=5 ? mid : light);
        thread(i*6.35-1.3,2,i>=5 ? light : shine);
      }
      ctx.restore();
    }
  }

  function yarn(compact) {
    oval(19,47,107,9,'#ffdae5');
    const loops = [
      [-31,34,-68,29,-86,59,-123,16],[-123,16,-145,-17,-111,-22,-109,1],
      [-109,1,-88,-21,-76,11,-115,25],[-115,25,-161,43,-180,1,-225,30],
      [-225,30,-251,47,-278,37,-292,39],[77,42,119,25,157,68,188,35],
      [188,35,200,20,182,16,178,30],[178,30,167,59,234,36,248,45]
    ];
    for (const pts of loops) {
      if (compact && pts[0] < 0) {
        for (let i=1; i<pts.length; i+=2) pts[i] = 26 + pts[i]*.64;
      }
      line(pts,3.4,'#de4175',true);
    }
    for (const [x,y,b] of [[-50,-80,9],[28,-91,-9]]) {
      line([x,y,b,19],7,'#ab582f');
      line([x-1,y,b-1,19],4,'#ffc576');
      dot(x,y,8,'#ab552e');
      dot(x-1,y-1,7,'#e99444');
      dot(x-3,y-3,3,'#ffdd93');
    }
    ball(false);
    at(59,19,.65,ball,true);
    for (const [x,y,s] of [[52,-32,1],[70,-15,.9]]) {
      at(x,y,s,() => {
        polygon([-14,22,-10,5,3,-10,8,7,2,16],'#236458');
        polygon([-14,22,-13,6,3,-10],'#509675');
      });
    }
    for (const [x,y] of [[40,-17],[52,-19],[47,-9]]) {
      dot(x,y,6.8,'#b12244');
      dot(x-1,y-1,5.8,'#ef4056');
      dot(x-3,y-3,1.9,'#ffb0ae');
    }
  }

  function banner(width, height) {
    // Egen komposisjon på smale skjermer gir plass til både tittel og garn.
    const scale = height / 174;
    const w = width / scale, h = 174;
    ctx.scale(scale,scale);
    const brand = document.querySelector('.brand').getBoundingClientRect();
    const left = brand.left / scale, right = brand.right / scale;
    const compact = w < 860;
    const mid = compact ? right + (w-right)*.32 : left + 320 + (w-left-320)*.4;
    const town = mid + (w-mid)*(compact ? .58 : .54);
    const size = compact ? Math.min(.97, (w-mid)/270) : 1.04;
    let seed = 1974324;
    const random = () => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return (seed >>> 16) / 65536;
    };
    for (let i = 0; i < Math.floor(w/5); i++) {
      const x=random()*w, y=random()*h;
      if (x<left || x>right+40 || y<26 || y>143) dot(x,y,.5+random()*1.7,'#ffffffbe');
    }
    for (const p of [[left-33,36,11],[right+68,74,13],[mid-63,30,9],[mid+119,54,15],[w-48,41,13],[mid-174,18,6]]) {
      if (p[0]<left-10 || p[0]>right+10 || p[1]<26) at(...p,flake);
    }
    for (const p of [[left-11,62,7],[right+21,46,10],[right+36,34,5],[mid-92,73,9],[mid+96,26,8],[w-240,49,7]]) {
      if (p[0]<left-8 || p[0]>right+8) at(...p,sparkle);
    }
    oval(0,h,158,43,'#f9bcd0');
    oval(w*.52,h+14,w*.24,66,'#f9bcd0');
    oval(w,h+36,w*.37,120,'#f9bcd0');
    for (let i=0; i<Math.floor(w/19); i++) {
      const x = i*19+random()*12;
      if ((x<left-18 || x>right+16) && Math.abs(x-(mid-116))>=48)
        at(x,h-12-random()*18,(x>w*.7 ? .45 : .27)+random()*.34,fir,'forest');
    }
    oval(w*.84,h+38,w*.39,95,'#fff2f5');
    oval(w*.46,h+47,w*.34,75,'#fff8f9');
    at(town,h-29,Math.min(1.08,(w-mid)/(compact ? 365 : 422)),village);
    oval(w,h+28,w*.27,68,white);
    oval(0,h+26,w*.33,61,white);
    oval(w*.5,h+47,w*.58,66,white);
    const trees = compact
      ? [[w-21,h-10,.88,true],[w+7,h-5,.57],[3,h-11,.74]]
      : [[w-57,h-13,1.19,true],[w-2,h-6,.83],[w-121,h-3,.65],[9,h-18,1.03],[43,h-8,.57]];
    for (const [x,y,s,decor] of trees) {
      at(x,y,s,fir,'green',decor);
      oval(x,y,29*s,4*s,white);
    }
    at(mid,h-64,size,yarn,compact);
  }

  function sweater() {
    const deep='#b72658', main='#e74775', soft='#ff8cac';
    for (const d of [-1,1]) {
      const x = d*36;
      line([x,16,d*21,-16,d*9,-21],15,main);
      for (const k of [0,3,6]) line([x-6*d,19-k,x+6*d,13-k],1.5,soft);
      line([x-5*d,22,x+8*d,16],6,deep);
    }
    rect(-21,-22,42,50,6,main);
    rect(-21,22,42,7,2,deep);
    rect(-11,-29,22,10,4,deep);
    for (let x=-18; x<=18; x+=3) {
      line([x,24,x,27],1,soft);
      if (Math.abs(x)<12) line([x,-27,x,-23],1,soft);
      if (x%6) continue;
      line([x-3,-14,x,-11,x+3,-14],1.5,white);
      line([x-3,17,x,14,x+3,17],1.5,white);
      if (Math.abs(x)>6) for (const y of [-6,1.5,9]) dot(x,y,1,white);
    }
    at(0,1,10,flake);
  }

  function trim(w,h) {
    const star = ['001000100','001101100','110101011','011000110','000010000'];
    const size = h/15.2, n = Math.ceil(w/(44*size));
    at(w/2,h/2,size,() => {
      for (let i=-n; i<=n; i++) {
        const x = i*22;
        if (i%2) at(x,0,2.75,heart,'#e889a5');
        else for (let y=-4; y<=4; y++) {
          [...star[4-Math.abs(y)]].forEach((bit,k) => {
            if (bit==='1') rect(x+k-4.5,y-.5,.94,.94,.2,'#e889a5');
          });
        }
        polygon([x+8,0,x+11,-3,x+14,0,x+11,3],'#f5bbca');
        dot(x+11,0,1.2,'#fff7f8');
        for (const y of [-6.5,6.5]) {
          for (let j=-5; j<=5; j++) rect(x+2*j-.5,y,1.3,.8,.3,'#f2a8bf');
        }
      }
    });
  }

  function paintSweater() {
    const canvas = document.querySelector('.sweater');
    if (canvas) draw(canvas,(w,h) => at(w/2,h/2,Math.min(w/96,h/60),sweater));
  }
  function paint() {
    draw(document.querySelector('#winter'),banner);
    draw(document.querySelector('#trim'),trim);
    paintSweater();
  }
  window.addEventListener('resize', paint);
  window.addEventListener('load', paint);
  if ('ResizeObserver' in window) {
    new ResizeObserver(paint).observe(document.querySelector('header'));
  }
  paint();
  return { paintSweater };
})();
