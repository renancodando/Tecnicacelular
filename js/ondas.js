(function (janela) {
  'use strict';
  const R = janela.RNCWEB || (janela.RNCWEB = {});

  const CAMERA = { olho: [0, 0.85, 4.4], alvo: [0, 0.05, 0], fov: 0.56 };

  const VS = [
    'attribute vec3 aG;',
    'uniform mat4 uProj;uniform mat4 uVista;uniform float uT;',
    'uniform vec4 uE1;uniform vec4 uE2;uniform vec4 uTo;uniform vec4 uFa;uniform vec4 uPr;uniform vec4 uRe;uniform vec4 uPon;uniform float uGiro;',
    'uniform vec3 uCorA;uniform vec3 uCorB;uniform vec3 uCorC;uniform vec3 uCorD;uniform vec2 uClaro;uniform float uTam;uniform float uAlfa;',
    'varying vec4 vCor;varying float vTam;',
    'vec3 pos(float u,float v){',
    ' float x=mix(uFa.x,uFa.y,u);float s=(v-.5)*uFa.z;float t=uT;',
    ' float y=uFa.w+uE1.x*sin(x*uE1.y+t*uE1.z+uE1.w)+uE2.x*sin(x*uE2.y-t*uE2.z+uE2.w);',
    ' float th=uTo.x+x*uTo.y+uTo.z*sin(t*uTo.w+x*.6);',
    ' float r=uRe.x*sin(x*uRe.y+s*2.3-t*uRe.z)*(1.-abs(v-.5));',
    ' vec3 p=vec3(x,y+s*sin(th)+r,uPr.x+x*uPr.y+s*cos(th));',
    ' float cg=cos(uGiro),sg=sin(uGiro);p.xy=vec2(cg*p.x-sg*p.y,sg*p.x+cg*p.y);',
    ' float d=length(p.xy-uPon.xy);',
    ' p.y+=uPon.z*sin(d*9.-uPon.w)*exp(-d*2.4);',
    ' return p;',
    '}',
    'void main(){',
    ' vec3 p=pos(aG.x,aG.y);',
    ' vec3 du=pos(aG.x+.003,aG.y)-p;vec3 dv=pos(aG.x,aG.y+.02)-p;',
    ' vec3 n=normalize(cross(du,dv));',
    ' vec4 vw=uVista*vec4(p,1.);gl_Position=uProj*vw;',
    ' vec3 nv=normalize((uVista*vec4(n,0.)).xyz);vec3 ve=normalize(-vw.xyz);',
    ' vec3 L=normalize((uVista*vec4(.35,.85,.45,0.)).xyz);',
    ' float face=abs(dot(nv,ve));float ras=pow(1.-face,2.);',
    ' float luz=.25+.75*abs(dot(nv,L));',
    ' float esp=pow(max(dot(reflect(-L,nv*sign(dot(nv,ve))),ve),0.),28.)*.8;',
    ' float borda=smoothstep(0.,.1,aG.y)*smoothstep(1.,.9,aG.y)*smoothstep(0.,.07,aG.x)*smoothstep(1.,.93,aG.x);',
    ' float aresta=smoothstep(.06,0.,abs(aG.y-.04))*.35+smoothstep(.05,0.,abs(aG.y-.96));',
    ' float sp=step(.994,aG.z)*pow(.5+.5*sin(uT*2.6+aG.z*900.),3.);',
    ' float i=((.42+.58*luz)*.62+ras*.55+esp*1.5+aresta*.85)*borda*uPr.z+sp*1.8*borda;',
    ' float fx=(gl_Position.x/gl_Position.w)*.5+.5;',
    ' float claro=1.-smoothstep(uClaro.x,uClaro.y,fx);',
    ' float q=clamp(esp*1.6+sp+aresta*.55+ras*.25,0.,1.);',
    ' float a=clamp(i,0.,1.8)*uAlfa*(.3+.7*face);',
    ' vec3 ce=mix(uCorA*.5,uCorB*1.15,q)*a;',
    ' float qc=clamp(esp*1.2+aresta*.8,0.,1.);vec3 cc=mix(uCorC,uCorD,qc)*min(a,1.);',
    ' vec3 rgb=mix(ce,cc,claro);',
    ' float alfa=mix(min(max(rgb.r,max(rgb.g,rgb.b)),1.),min(a,1.)*.92,claro);',
    ' float tam=uTam*(1.+sp*.8)/max(-vw.z,.2);',
    ' vTam=clamp(tam,1.,7.);float f=clamp(tam,.25,1.);',
    ' vCor=vec4(rgb,min(alfa,1.))*f;gl_PointSize=vTam;',
    '}'
  ].join('\n');

  const FS = [
    'precision mediump float;varying vec4 vCor;varying float vTam;',
    'void main(){float a=1.;if(vTam>2.2){vec2 d=gl_PointCoord-.5;a=1.-smoothstep(.13,.25,dot(d,d));}gl_FragColor=vCor*a;}'
  ].join('\n');

  const ondas = R.ondas = { pronto: false, buffers: {}, ponteiro: { x: 0, y: 0, forca: 0, fase: 0, alvo: null } };

  function grade(pontos, linhas) {
    const chave = pontos + 'x' + linhas;
    if (ondas.buffers[chave]) return ondas.buffers[chave];
    const gl = R.motor.gl, d = new Float32Array(pontos * linhas * 3);
    let k = 0, s = 1234567;
    const aleatorio = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let j = 0; j < linhas; j++) {
      const v = linhas > 1 ? j / (linhas - 1) : 0.5;
      for (let i = 0; i < pontos; i++) { d[k++] = i / (pontos - 1); d[k++] = v; d[k++] = aleatorio(); }
    }
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    return (ondas.buffers[chave] = { b, n: pontos * linhas });
  }

  ondas.iniciar = function () {
    const motor = R.motor;
    ondas.pr = motor.programa(VS, FS);
    ondas.pronto = !!ondas.pr;
    return ondas.pronto;
  };

  function enviarCamada(u, c, t, larg) {
    const gl = R.motor.gl;
    gl.uniform1f(u.uT, t * (c.vel || 1));
    gl.uniform4fv(u.uE1, c.e1); gl.uniform4fv(u.uE2, c.e2); gl.uniform4fv(u.uTo, c.to);
    gl.uniform4f(u.uFa, c.fa[0] * larg, c.fa[1] * larg, c.fa[2], c.fa[3]);
    gl.uniform4fv(u.uPr, c.pr); gl.uniform4fv(u.uRe, c.re || [0, 0, 0, 0]);
    gl.uniform1f(u.uGiro, c.giro || 0);
  }

  ondas.desenhar = function (cfg, P, V, t, ret, opcoes) {
    if (!ondas.pronto) return;
    const motor = R.motor, gl = motor.gl, pr = ondas.pr, u = pr.u, tema = motor.tema, o = opcoes || {};
    gl.useProgram(pr.p);
    gl.uniformMatrix4fv(u.uProj, false, P); gl.uniformMatrix4fv(u.uVista, false, V);
    gl.uniform3fv(u.uCorA, tema.ondaOuro); gl.uniform3fv(u.uCorB, tema.ondaBrilho);
    gl.uniform3fv(u.uCorC, tema.ondaClara); gl.uniform3fv(u.uCorD, tema.ondaClaraBrilho);
    gl.uniform2fv(u.uClaro, o.claro || cfg.claro || [-1, -0.9]);
    gl.uniform1f(u.uAlfa, o.alfa == null ? 1 : o.alfa);
    const larg = o.largura || 1, pon = o.ponteiro || [0, 0, 0, 0];
    gl.uniform4f(u.uPon, pon[0], pon[1], pon[2], pon[3]);
    const densidade = o.densidade || 1;
    const loc = pr.a.aG;
    gl.enableVertexAttribArray(loc);
    cfg.camadas.forEach(c => {
      const g = grade(Math.max(40, Math.round(c.pontos * densidade * Math.min(larg, 1.6))), Math.max(8, Math.round(c.linhas * Math.sqrt(densidade))));
      gl.bindBuffer(gl.ARRAY_BUFFER, g.b);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
      gl.uniform1f(u.uTam, c.pr[3] * motor.dpr * (o.tam || 1) * (ret ? ret.h / 240 : 1));
      enviarCamada(u, c, t, larg);
      gl.drawArrays(gl.POINTS, 0, g.n);
    });
  };

  ondas.faixa = function (cfg, ret, t, ponteiro, densidade) {
    const motor = R.motor, M = motor.M;
    const P = motor.projecao(CAMERA.fov, ret, 0.1, 40);
    const V = M.olhar(CAMERA.olho, CAMERA.alvo, [0, 1, 0]);
    const meia = Math.tan(CAMERA.fov / 2) * CAMERA.olho[2] * (ret.w / ret.h);
    let pon = [0, 0, 0, 0];
    if (ponteiro && ponteiro.forca > 0.01) {
      const k = 2 * Math.tan(CAMERA.fov / 2) * CAMERA.olho[2] / ret.h;
      pon = [(ponteiro.x - ret.x - ret.w / 2) * k, (ret.y + ret.h * 0.45 - ponteiro.y) * k, ponteiro.forca * 0.16, ponteiro.fase];
    }
    ondas.desenhar(cfg, P, V, t, ret, { largura: meia, ponteiro: pon, claro: cfg.claroTela || cfg.claro, densidade });
  };

  ondas.papel = function (fbo, cfg, t) {
    const motor = R.motor, gl = motor.gl, M = motor.M, f = motor.tema.telaFundo;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.f);
    gl.viewport(0, 0, fbo.w, fbo.h);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(f[0], f[1], f[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    const P = M.persp(0.62, fbo.w / fbo.h, 0.1, 30), V = M.olhar([0, 0, 3.2], [0, 0, 0], [0, 1, 0]);
    ondas.desenhar(cfg, P, V, t, null, { tam: fbo.h / 520 });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, motor.canvas.width, motor.canvas.height);
  };

  const onda = (e1, e2, to, fa, pr, re, pontos, linhas, extra) => Object.assign({ e1, e2, to, fa, pr, re, pontos, linhas }, extra || {});

  const PALCO = {
    claro: [0.28, 0.44],
    camadas: [
      onda([0.16, 0.55, 0.3, 0.6], [0.07, 1.3, 0.22, 1.8], [3.02, 0.72, 0.18, 0.31], [-1.18, 0.06, 1.35, -0.62], [-0.2, 0.02, 1.15, 4.6], [0.03, 1.4, 0.4, 0], 900, 60),
      onda([0.5, 0.54, 0.26, -0.75], [0.08, 1.2, 0.2, 2.1], [0.95, -0.07, 0.3, 0.27], [-0.16, 1.18, 2.0, -0.84], [-0.35, -0.03, 1.55, 8], [0.035, 1.5, 0.45, 0], 210, 42)
    ]
  };

  const derivar = (claro, fases, extra) => ({
    claro,
    camadas: PALCO.camadas.map((c, i) => Object.assign({}, c, {
      e1: [c.e1[0], c.e1[1], c.e1[2], c.e1[3] + fases[i]],
      e2: [c.e2[0], c.e2[1], c.e2[2], c.e2[3] - fases[i] * 1.3]
    }, extra && extra[i]))
  });

  ondas.CONFIG = {
    palco: PALCO,
    3: derivar([0.22, 0.34], [1.1, -0.6]),
    4: derivar([0.27, 0.4], [2.3, 0.9]),
    5: derivar([0.25, 0.38], [-0.9, 1.7]),
    6: derivar([0.31, 0.46], [0.5, -1.4]),
    movel: derivar([-1, -0.9], [0.7, 0.3], [{ pontos: 420, linhas: 40 }, { pontos: 160, linhas: 34 }]),
    papel: {
      camadas: [
        onda([0.05, 2.6, 0.5, 0.3], [0.025, 5.2, 0.35, 1.2], [0, 3.1, 0.3, 0.45], [-0.8, 0.8, 0.62, 0.16], [0, 0, 1.9, 3.2], [0.015, 4, 0.6, 0], 300, 46, { giro: 0.32 }),
        onda([0.06, 2.2, 0.4, 2.0], [0.03, 4.4, 0.3, 0.4], [1.25, 1.7, 0.25, 0.4], [-0.8, 0.8, 1.25, -0.3], [-0.25, 0, 1, 2.6], [0.015, 4, 0.5, 0], 220, 50, { giro: 0.32 })
      ]
    }
  };
})(window);
/*! RNCWEB · ondas de partículas */
