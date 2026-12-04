(function (janela, documento) {
  'use strict';
  const R = janela.RNCWEB || (janela.RNCWEB = {});

  const M = {
    novo() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
      return o;
    },
    persp(fov, asp, n, f) {
      const m = new Float32Array(16), t = 1 / Math.tan(fov / 2);
      m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f);
      return m;
    },
    olhar(o, a, c) {
      let zx = o[0] - a[0], zy = o[1] - a[1], zz = o[2] - a[2];
      let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
      let xx = c[1] * zz - c[2] * zy, xy = c[2] * zx - c[0] * zz, xz = c[0] * zy - c[1] * zx;
      l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      const m = M.novo();
      m[0] = xx; m[4] = xy; m[8] = xz; m[1] = yx; m[5] = yy; m[9] = yz; m[2] = zx; m[6] = zy; m[10] = zz;
      m[12] = -(xx * o[0] + xy * o[1] + xz * o[2]);
      m[13] = -(yx * o[0] + yy * o[1] + yz * o[2]);
      m[14] = -(zx * o[0] + zy * o[1] + zz * o[2]);
      return m;
    },
    trans(x, y, z) { const m = M.novo(); m[12] = x; m[13] = y; m[14] = z; return m; },
    rot(rx, ry, rz) {
      const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
      const X = M.novo(); X[5] = a; X[6] = b; X[9] = -b; X[10] = a;
      const Y = M.novo(); Y[0] = c; Y[2] = -d; Y[8] = d; Y[10] = c;
      const Z = M.novo(); Z[0] = e; Z[1] = f; Z[4] = -f; Z[5] = e;
      return M.mul(Y, M.mul(X, Z));
    },
    esc(s) { const m = M.novo(); m[0] = m[5] = m[10] = s; return m; },
    trs(t, r, s) { return M.mul(M.trans(t[0], t[1], t[2]), M.mul(M.rot(r[0], r[1], r[2]), M.esc(s == null ? 1 : s))); },
    ponto(m, x, y, z) {
      return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]];
    }
  };

  class Geo {
    constructor() { this.v = []; this.i = []; this.n = 0; }
    vert(x, y, z, nx, ny, nz, u, v, c) { this.v.push(x, y, z, nx, ny, nz, u, v, c[0], c[1], c[2], c[3]); return this.n++; }
    tri(a, b, c) { this.i.push(a, b, c); }
    juntar(g, m) {
      const base = this.n;
      for (let k = 0; k < g.v.length; k += 12) {
        const p = m ? M.ponto(m, g.v[k], g.v[k + 1], g.v[k + 2]) : [g.v[k], g.v[k + 1], g.v[k + 2]];
        let nx = g.v[k + 3], ny = g.v[k + 4], nz = g.v[k + 5];
        if (m) { const a = nx, b = ny, c = nz; nx = m[0] * a + m[4] * b + m[8] * c; ny = m[1] * a + m[5] * b + m[9] * c; nz = m[2] * a + m[6] * b + m[10] * c; }
        this.v.push(p[0], p[1], p[2], nx, ny, nz, g.v[k + 6], g.v[k + 7], g.v[k + 8], g.v[k + 9], g.v[k + 10], g.v[k + 11]);
      }
      for (const i of g.i) this.i.push(i + base);
      this.n += g.n;
      return this;
    }
  }

  const BRANCO = [1, 1, 1, 1];

  function contorno(l, a, r, ins, sc) {
    const hx = l / 2 - ins, hy = a / 2 - ins, rr = Math.max(Math.min(r - ins, hx, hy), 0.02);
    const cs = [[hx - rr, hy - rr], [-(hx - rr), hy - rr], [-(hx - rr), -(hy - rr)], [hx - rr, -(hy - rr)]];
    const pts = [];
    cs.forEach((c, q) => {
      for (let k = 0; k <= sc; k++) {
        const t = (q + k / sc) * Math.PI / 2, co = Math.cos(t), si = Math.sin(t);
        pts.push([c[0] + rr * co, c[1] + rr * si, co, si]);
      }
    });
    return pts;
  }

  function extrudir(g, o, perfil) {
    const sc = o.sc || 8, cor = o.cor || BRANCO;
    const aneis = perfil.map(([ins, z, nr, nz]) => {
      const pts = contorno(o.l, o.a, o.r, ins, sc), base = g.n;
      pts.forEach((p, k) => g.vert(p[0], p[1], z, p[2] * nr, p[3] * nr, nz, k / (pts.length - 1), z / (o.p || 1) + 0.5, cor));
      return { base, n: pts.length };
    });
    for (let j = 0; j < aneis.length - 1; j++) {
      const A = aneis[j], B = aneis[j + 1];
      for (let k = 0; k < A.n; k++) {
        const k2 = (k + 1) % A.n;
        g.tri(A.base + k, A.base + k2, B.base + k2);
        g.tri(A.base + k, B.base + k2, B.base + k);
      }
    }
    return g;
  }

  function tampa(g, o, ins, z, nz) {
    const cor = o.cor || BRANCO, pts = contorno(o.l, o.a, o.r, ins, o.sc || 8);
    const c = g.vert(0, 0, z, 0, 0, nz, 0.5, 0.5, cor);
    const base = g.n;
    pts.forEach(p => g.vert(p[0], p[1], z, 0, 0, nz, p[0] / o.l + 0.5, p[1] / o.a + 0.5, cor));
    for (let k = 0; k < pts.length; k++) g.tri(c, base + k, base + (k + 1) % pts.length);
    return g;
  }

  function perfilBorda(p, b, sb) {
    const pf = [], zc = p / 2 - b;
    if (b <= 0) return [[0, -p / 2, 1, 0], [0, p / 2, 1, 0]];
    for (let k = 0; k <= sb; k++) { const f = -Math.PI / 2 + (k / sb) * Math.PI / 2; pf.push([b - b * Math.cos(f), -zc + b * Math.sin(f), Math.cos(f), Math.sin(f)]); }
    for (let k = 0; k <= sb; k++) { const f = (k / sb) * Math.PI / 2; pf.push([b - b * Math.cos(f), zc + b * Math.sin(f), Math.cos(f), Math.sin(f)]); }
    return pf;
  }

  const G = {
    caixa(o) {
      const g = new Geo(), b = Math.min(o.b || 0, o.p / 2), sb = o.sb || 4;
      extrudir(g, o, perfilBorda(o.p, b, sb));
      if (o.topo !== false) tampa(g, o, b, o.p / 2, 1);
      if (o.base !== false) tampa(g, o, b, -o.p / 2, -1);
      return g;
    },
    topo(o) { const b = Math.min(o.b || 0, o.p / 2); return tampa(new Geo(), o, b, o.p / 2 + (o.folga || 0.01), 1); },
    lados(o) { return extrudir(new Geo(), o, perfilBorda(o.p, Math.min(o.b || 0, o.p / 2), o.sb || 4)); },
    cilindro(o) { return G.caixa(Object.assign({}, o, { l: o.d, a: o.d, r: o.d / 2 })); },
    casco(o) {
      const g = new Geo(), b = o.b, p = o.p, w = o.parede, fz = -p / 2 + o.fundo, sb = o.sb || 4;
      const pf = perfilBorda(p, b, sb);
      pf.push([b, p / 2, 0, 1], [w, p / 2, 0, 1], [w, p / 2, -1, 0], [w, fz, -1, 0]);
      extrudir(g, o, pf);
      if (!o.semBase) tampa(g, o, b, -p / 2, -1);
      return g;
    },
    piso(o) { return tampa(new Geo(), o, o.parede, -o.p / 2 + o.fundo + 0.01, 1); },
    plano(l, a, cor) {
      const g = new Geo(), c = cor || BRANCO;
      g.vert(-l / 2, -a / 2, 0, 0, 0, 1, 0, 0, c); g.vert(l / 2, -a / 2, 0, 0, 0, 1, 1, 0, c);
      g.vert(l / 2, a / 2, 0, 0, 0, 1, 1, 1, c); g.vert(-l / 2, a / 2, 0, 0, 0, 1, 0, 1, c);
      g.tri(0, 1, 2); g.tri(0, 2, 3);
      return g;
    }
  };

  const VS = [
    'attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aUv;attribute vec4 aCor;',
    'uniform mat4 uProj;uniform mat4 uVista;uniform mat4 uModelo;',
    'varying vec3 vPos;varying vec3 vNor;varying vec3 vObj;varying vec2 vUv;varying vec4 vCor;',
    'void main(){vec4 w=uModelo*vec4(aPos,1.);vPos=w.xyz;vNor=(uModelo*vec4(aNor,0.)).xyz;vObj=aPos;vUv=aUv;vCor=aCor;gl_Position=uProj*(uVista*w);}'
  ].join('\n');

  const FS = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'varying vec3 vPos;varying vec3 vNor;varying vec3 vObj;varying vec2 vUv;varying vec4 vCor;',
    'uniform vec3 uCam;uniform vec3 uLuz;uniform vec3 uCor;uniform float uMetal;uniform float uRug;uniform float uAlfa;uniform float uModo;',
    'uniform vec3 uEmis;uniform float uBorda;uniform vec3 uOuro;uniform float uTempo;uniform sampler2D uTex;uniform float uUsaTex;',
    'uniform sampler2D uPapel;uniform vec4 uTela;uniform vec3 uDim;uniform float uLigada;uniform float uBrilho;',
    'vec3 lin(vec3 c){return c*c;}',
    'float caixa(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}',
    'vec3 estudio(vec3 r,float g){',
    ' float a=1.-g*.8;',
    ' vec3 c=mix(vec3(.010,.008,.007),vec3(.075,.06,.05),smoothstep(-.5,.8,r.y));',
    ' float topo=smoothstep(.6-.45*g,.92,r.y)*(1.-smoothstep(.45,1.,abs(r.x)));',
    ' float esq=smoothstep(.7-.5*g,.97,-r.x)*smoothstep(-.5,.4,r.y);',
    ' float dir=smoothstep(.66-.5*g,.95,r.x*.82+r.z*.42);',
    ' float fr=smoothstep(.8-.45*g,.98,r.z)*smoothstep(-.1,.5,r.y);',
    ' float faixa=smoothstep(.06+.2*g,0.,abs(r.y-.18))*smoothstep(.2,.8,r.z);',
    ' c+=vec3(1.,.95,.88)*topo*2.4*a+uOuro*dir*2.6*a+vec3(.95,.9,.84)*esq*1.2*a+uOuro*fr*.9*a+uOuro*faixa*1.4*a;',
    ' return c;',
    '}',
    'void main(){',
    ' vec3 V=normalize(uCam-vPos);vec3 N=normalize(vNor);',
    ' if(uModo>2.5&&uModo<3.5&&dot(N,V)<0.)N=-N;',
    ' vec3 cor=lin(uCor*vCor.rgb);float metal=uMetal*vCor.a;float rug=uRug;float alfa=uAlfa;vec3 emis=uEmis;',
    ' if(uUsaTex>.5){vec3 t=lin(texture2D(uTex,vUv).rgb);cor*=t;emis*=smoothstep(.72,.95,t.r)*smoothstep(.42,.62,t.r-t.b);}',
    ' if(uModo>4.5){gl_FragColor=vec4(lin(texture2D(uTex,vUv).rgb)*uEmis*uAlfa,0.);return;}',
    ' vec3 c=vec3(0.);',
    ' float NdV=clamp(dot(N,V),0.,1.);vec3 Rf=reflect(-V,N);',
    ' if(uModo>.5&&uModo<1.5){',
    '  vec2 q=vObj.xy;vec2 m=uDim.xy*.5-uTela.x;',
    '  float d=caixa(q,m,uTela.y);',
    '  float e=caixa(q-vec2(0.,m.y),vec2(uTela.z*.5,uTela.w),2.4);',
    '  float area=smoothstep(.15,-.15,d)*smoothstep(-.12,.12,e);',
    '  vec3 img=texture2D(uPapel,q/(m*2.)+.5).rgb;img=lin(img)*uLigada*uBrilho;',
    '  c=img*area+vec3(.004,.004,.005)*(1.-area);',
    '  float dg=dot(q/m,vec2(.55,.83));c+=vec3(1.,.74,.45)*.045*smoothstep(.9,0.,abs(dg-.45))*area;',
    '  c+=vec3(.03,.04,.08)*smoothstep(.7,.3,length(q-vec2(5.2,m.y-2.6)))*(1.-smoothstep(-.1,.1,e));',
    '  float F=.03+.97*pow(1.-NdV,5.);c+=estudio(Rf,.04)*F*.28;',
    '  gl_FragColor=vec4(sqrt(c/(1.+c*.2)),1.);return;',
    ' }',
    ' if(uModo>1.5&&uModo<2.5){',
    '  float r=length(vUv-.5)*2.;',
    '  c=vec3(.004,.005,.008)+vec3(.06,.06,.075)*smoothstep(1.,.94,r)*smoothstep(.78,.84,r);',
    '  c+=vec3(.02,.025,.04)*smoothstep(.6,.66,r)*smoothstep(.74,.7,r);',
    '  float F=.05+.95*pow(1.-NdV,5.);c+=estudio(Rf,.02)*F*1.5;',
    '  c+=vec3(.16,.2,.62)*smoothstep(.62,0.,r)*(.35+.65*pow(max(dot(Rf,normalize(vec3(.3,.85,.4))),0.),5.));',
    '  c+=vec3(.55,.35,.9)*smoothstep(.3,.0,abs(r-.42))*.12;',
    '  c+=vec3(1.)*pow(smoothstep(.22,0.,length(vUv-vec2(.36,.64))),2.)*.9;',
    '  gl_FragColor=vec4(sqrt(c/(1.+c*.2)),1.);return;',
    ' }',
    ' if(uModo>3.5&&uModo<4.5){',
    '  float baixo=smoothstep(-uDim.y*.5+1.1,-uDim.y*.5+.4,vObj.y);',
    '  vec2 b=vec2(vObj.x,vObj.z+uTela.x);',
    '  float dp=caixa(b,vec2(4.1,.78),.78);float dh=9.;',
    '  for(int k=0;k<6;k++){float x=8.+float(k)*1.85;dh=min(dh,min(length(b-vec2(x,0.)),length(b-vec2(-x,0.)))-.5);}',
    '  float ds=min(length(b-vec2(5.7,0.)),length(b-vec2(-5.7,0.)))-.42;',
    '  float bur=(1.-smoothstep(-.06,.06,min(dp,dh)))*baixo;',
    '  cor=mix(cor,vec3(.0015),bur);metal*=1.-bur;rug=mix(rug,.95,bur);',
    '  cor=mix(cor,cor*.45,(1.-smoothstep(-.05,.05,ds))*baixo);',
    '  float ay=uDim.y*.5-12.5;float lado=step(uDim.x*.5-1.,abs(vObj.x));',
    '  float ant=(1.-smoothstep(.32,.45,abs(abs(vObj.y)-ay)))*lado;',
    '  float topo=step(uDim.y*.5-1.,abs(vObj.y))*(1.-smoothstep(.32,.45,abs(abs(vObj.x)-uDim.x*.24)));',
    '  ant=max(ant,topo*(1.-baixo*0.));',
    '  cor=mix(cor,cor*.55+vec3(.02),ant);metal=mix(metal,0.,ant);rug=mix(rug,.6,ant);',
    ' }',
    ' vec3 F0=mix(vec3(.04),cor,metal);',
    ' vec3 F=F0+(1.-F0)*pow(1.-NdV,5.)*(1.-rug*.55);',
    ' vec3 L=normalize(uLuz);float NdL=max(dot(N,L),0.);',
    ' vec3 H=normalize(L+V);float esp=pow(max(dot(N,H),0.),mix(700.,8.,rug))*(1.4-rug);',
    ' vec3 amb=mix(vec3(.05,.045,.04),vec3(.16,.14,.12),N.y*.5+.5);',
    ' c=cor*(1.-metal)*(NdL*.9+amb)+estudio(Rf,rug)*F+esp*F*2.2;',
    ' c+=uOuro*pow(1.-NdV,3.)*uBorda;',
    ' if(uModo>2.5&&uModo<3.5){',
    '  c=(estudio(Rf,rug)*min(F,.022)+esp*min(F,.3)*1.2)*.55;',
    '  float de=caixa(vObj.xy,uDim.xy*.5,uTela.y);',
    '  float aresta=exp(de*uTela.z)*uTela.w;',
    '  c+=uOuro*aresta*1.6;',
    '  if(uUsaTex>.5){vec3 t=lin(texture2D(uTex,vUv).rgb);c+=t*uBrilho;alfa+=dot(t,vec3(.33))*uBrilho;}',
    '  alfa=clamp(alfa+aresta*.25,0.,1.);',
    '  c=sqrt(c/(1.+c*.2));gl_FragColor=vec4(c,alfa);return;',
    ' }',
    ' c+=emis;',
    ' c=sqrt(c/(1.+c*.2));',
    ' gl_FragColor=vec4(c*alfa,alfa);',
    '}'
  ].join('\n');

  const motor = R.motor = {
    M, Geo, G,
    gl: null, canvas: null, W: 0, H: 0, dpr: 1, escala: 1,
    cenas: [], camadas: [], tema: null, falhou: false
  };

  function compilar(gl, tipo, fonte) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }

  motor.programa = function (vs, fs) {
    const gl = motor.gl, p = gl.createProgram();
    const a = compilar(gl, gl.VERTEX_SHADER, vs), b = compilar(gl, gl.FRAGMENT_SHADER, fs);
    if (!a || !b) return null;
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; }
    const u = {}, at = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); }
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i--;) { const n = gl.getActiveAttrib(p, i).name; at[n] = gl.getAttribLocation(p, n); }
    return { p, u, a: at };
  };

  motor.malha = function (g) {
    const gl = motor.gl;
    const vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW);
    const ibo = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.i), gl.STATIC_DRAW);
    return { vbo, ibo, n: g.i.length };
  };

  const potencia = n => (n & (n - 1)) === 0;
  motor.textura = function (fonte, opcoes) {
    const gl = motor.gl, t = gl.createTexture(), o = opcoes || {};
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
    const mip = o.mip !== false && potencia(fonte.width) && potencia(fonte.height);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (o.aniso && motor.aniso) gl.texParameterf(gl.TEXTURE_2D, motor.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, o.aniso));
    return t;
  };

  motor.atualizarTextura = function (t, fonte) {
    const gl = motor.gl;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
    if (potencia(fonte.width) && potencia(fonte.height)) gl.generateMipmap(gl.TEXTURE_2D);
  };

  motor.fbo = function (w, h) {
    const gl = motor.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return ok ? { f, t, w, h } : null;
  };

  motor.tela2d = function (w, h) {
    const c = documento.createElement('canvas'); c.width = w; c.height = h;
    return { c, x: c.getContext('2d') };
  };

  function corCss(v, padrao) {
    const s = String(v || '').trim();
    let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
    if (m) {
      let h = m[1]; if (h.length === 3) h = h.replace(/./g, '$&$&');
      const n = parseInt(h, 16);
      return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
    }
    m = /rgba?\(([^)]+)\)/i.exec(s);
    if (m) { const p = m[1].split(',').map(parseFloat); return [p[0] / 255, p[1] / 255, p[2] / 255]; }
    return padrao;
  }
  motor.corCss = corCss;

  motor.lerTema = function () {
    const css = getComputedStyle(documento.documentElement), v = n => css.getPropertyValue(n);
    motor.tema = {
      metal: corCss(v('--iphone-metal'), [0.86, 0.72, 0.55]),
      traseira: corCss(v('--iphone-traseira'), [0.9, 0.82, 0.7]),
      borda: corCss(v('--iphone-luz'), [1, 0.7, 0.38]),
      bateria: corCss(v('--iphone-bateria'), [0.82, 0.7, 0.56]),
      placa: corCss(v('--iphone-placa'), [0.08, 0.075, 0.07]),
      ondaOuro: corCss(v('--onda-ouro'), [0.88, 0.63, 0.37]),
      ondaBrilho: corCss(v('--onda-brilho'), [1, 0.86, 0.62]),
      ondaClara: corCss(v('--onda-clara'), [0.55, 0.46, 0.39]),
      ondaClaraBrilho: corCss(v('--onda-clara-brilho'), [1, 0.98, 0.95]),
      telaFundo: corCss(v('--tela-fundo'), [0.03, 0.025, 0.022]),
      ouro: corCss(v('--cor-ouro'), [0.85, 0.63, 0.42])
    };
    return motor.tema;
  };

  motor.iniciar = function (canvas, leve) {
    const attrs = { alpha: true, antialias: !leve, premultipliedAlpha: true, depth: true, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    let gl = null;
    try { gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs); } catch (e) { gl = null; }
    if (!gl) { motor.falhou = true; return false; }
    motor.gl = gl; motor.canvas = canvas;
    motor.aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    motor.padrao = motor.programa(VS, FS);
    if (!motor.padrao) { motor.falhou = true; return false; }
    motor.lerTema();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); motor.falhou = true; documento.documentElement.classList.add('sem-3d'); }, false);
    return true;
  };

  motor.medir = function (escala) {
    const c = motor.canvas, d = Math.min(janela.devicePixelRatio || 1, motor.dprMax || 1.5) * (escala || 1);
    const w = c.clientWidth, h = c.clientHeight;
    motor.W = w; motor.H = h; motor.dpr = d;
    const bw = Math.max(1, Math.round(w * d)), bh = Math.max(1, Math.round(h * d));
    if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; }
  };

  motor.projecao = function (fov, ret, n, f) {
    const P = M.persp(fov, ret.w / ret.h, n, f), S = M.novo();
    S[0] = ret.w / motor.W; S[5] = ret.h / motor.H;
    S[12] = 2 * (ret.x + ret.w / 2) / motor.W - 1; S[13] = 1 - 2 * (ret.y + ret.h / 2) / motor.H;
    return M.mul(S, P);
  };

  motor.paraTela = function (PV, p) {
    const c = M.ponto(PV, p[0], p[1], p[2]);
    return [(c[0] / c[3] + 1) / 2 * motor.W, (1 - c[1] / c[3]) / 2 * motor.H];
  };

  motor.recortar = function (ret, folga) {
    const gl = motor.gl, d = motor.dpr, f = folga || 0;
    const x = Math.max(0, Math.floor((ret.x - f) * d)), y = Math.max(0, Math.floor((motor.H - ret.y - ret.h - f) * d));
    const x2 = Math.min(motor.canvas.width, Math.ceil((ret.x + ret.w + f) * d)), y2 = Math.min(motor.canvas.height, Math.ceil((motor.H - ret.y + f) * d));
    if (x2 <= x || y2 <= y) return false;
    gl.scissor(x, y, x2 - x, y2 - y);
    return true;
  };

  const PADRAO_MAT = { cor: [1, 1, 1], metal: 0, rug: 0.5, alfa: 1, modo: 0, emis: [0, 0, 0], borda: 0, tex: null, tela: [0, 0, 0, 0], dim: [0, 0, 0], ligada: 1, brilho: 1 };
  motor.material = o => Object.assign({}, PADRAO_MAT, o);

  let ativo = null;
  motor.usarPadrao = function (cena) {
    const gl = motor.gl, pr = motor.padrao, u = pr.u;
    gl.useProgram(pr.p);
    ativo = pr;
    gl.uniformMatrix4fv(u.uProj, false, cena.P);
    gl.uniformMatrix4fv(u.uVista, false, cena.V);
    gl.uniform3fv(u.uCam, cena.olho);
    gl.uniform3fv(u.uLuz, cena.luz || [-0.35, 0.85, 0.55]);
    gl.uniform3fv(u.uOuro, motor.tema.borda);
    gl.uniform1f(u.uTempo, cena.tempo || 0);
    gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uPapel, 1);
    const a = pr.a, st = 48;
    gl.enableVertexAttribArray(a.aPos); gl.enableVertexAttribArray(a.aNor); gl.enableVertexAttribArray(a.aUv); gl.enableVertexAttribArray(a.aCor);
    pr.st = st;
  };

  motor.desenharMalha = function (malha, modelo, mat, papel) {
    const gl = motor.gl, pr = ativo, u = pr.u, a = pr.a;
    gl.bindBuffer(gl.ARRAY_BUFFER, malha.vbo);
    gl.vertexAttribPointer(a.aPos, 3, gl.FLOAT, false, 48, 0);
    gl.vertexAttribPointer(a.aNor, 3, gl.FLOAT, false, 48, 12);
    gl.vertexAttribPointer(a.aUv, 2, gl.FLOAT, false, 48, 24);
    gl.vertexAttribPointer(a.aCor, 4, gl.FLOAT, false, 48, 32);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, malha.ibo);
    gl.uniformMatrix4fv(u.uModelo, false, modelo);
    gl.uniform3fv(u.uCor, mat.cor); gl.uniform1f(u.uMetal, mat.metal); gl.uniform1f(u.uRug, mat.rug);
    gl.uniform1f(u.uAlfa, mat.alfa); gl.uniform1f(u.uModo, mat.modo); gl.uniform3fv(u.uEmis, mat.emis);
    gl.uniform1f(u.uBorda, mat.borda); gl.uniform4fv(u.uTela, mat.tela); gl.uniform3fv(u.uDim, mat.dim);
    gl.uniform1f(u.uLigada, mat.ligada); gl.uniform1f(u.uBrilho, mat.brilho);
    if (mat.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mat.tex); gl.uniform1f(u.uUsaTex, 1); } else gl.uniform1f(u.uUsaTex, 0);
    if (papel) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, papel); gl.activeTexture(gl.TEXTURE0); }
    gl.drawElements(gl.TRIANGLES, malha.n, gl.UNSIGNED_SHORT, 0);
  };
})(window, document);
/*! RNCWEB · motor 3D em WebGL puro */
