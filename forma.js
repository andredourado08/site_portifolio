// Superfície paramétrica de um nó de trevo. Os sulcos acompanham a curva.
(() => {
  const canvas = document.querySelector('#forma');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) return; // A versão estática fica por baixo do canvas.
  const program = gl.createProgram();
  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
  }
  shader(
    gl.VERTEX_SHADER,
    `
    in vec2 angles;
    out vec3 n,p;
    out vec2 uv;
    uniform vec3 turn;
    mat2 rot(float a) {return mat2(cos(a),sin(a),-sin(a),cos(a));}
    vec3 path(float u){
      return vec3(sin(u)+2.0*sin(2.*u),cos(u)-2.0*cos(2.*u),-1.24*sin(3.*u));
    }
    vec3 surface(float u,float v) {
      vec3 c=path(u), t=normalize(path(u+.001)-path(u-.001));
      vec3 a=normalize(cross(t, vec3(0.,0.,1.))), b=cross(t,a);
      float spin=u*2.+0.6*sin(3.*u)+.25;
      vec2 off=rot(spin)*vec2(.77*cos(v-spin),.61*sin(v-spin));
      vec3 pos=c+(a*off.x+b*off.y);
      pos.yz=rot(turn.x)*pos.yz;
      pos.xz=rot(turn.y)*pos.xz;
      pos.xy=rot(turn.z)*pos.xy;
      return pos;
    }
    void main(){
      float u=angles.x,v=angles.y;
      uv=angles/6.2831853;
      p=surface(u,v);
      vec3 du=surface(u+.003,v)-surface(u-.003,v);
      vec3 dv=surface(u,v+.003)-surface(u,v-.003);
      n=normalize(cross(dv,du));
      gl_Position=vec4(p.xy/4.1,-p.z*.2,1.);
    }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `
    in vec3 n,p;
    in vec2 uv;
    uniform float lightMode;
    out vec4 color;
    float strip(float x, float width){return exp(-abs(x)/width);}
    void main(){
      vec3 N=normalize(n);
      vec3 r=reflect(vec3(0.,0.,-1.),N);
      float rim=pow(max(0.,1.-abs(N.z)),2.);
      // Reflexos largos na parte superior e recorte fino na lateral.
      float key=r.y-.48*r.x-.21;
      float l=.15+.18*rim+.14*max(0.,N.y);
      l+=.64*exp(-key*key*6.)+.37*strip(r.x+.72,.23);
      l+=.55*strip(r.y+.75,.12)+.64*strip(r.x-.87,.09);
      l+=.45*strip(dot(N,normalize(vec3(-.42,.85,.31)))-.92,.09);
      float shade=smoothstep(-2.,1.28,p.z);
      l=pow(l,1.28)*1.12*(.34+.66*shade);
      // Suaviza as linhas menores que um pixel para reduzir o efeito moiré durante a rotação.
      float f=(uv.y+uv.x)*72.;
      float w=length(vec2(dFdx(f),dFdy(f)));
      float bands=cos(6.2831853*f);
      float groove=.54+.32*bands*(1.-smoothstep(.14,.55,w));
      float glint=.08*pow(.5+.5*bands,5.)*(1.-smoothstep(.09,.30,w));
      float shine=strip(r.x-r.y*.45-.25,.055)+.6*strip(r.y-.7,.065);
      float silver=.022+(l+.32*shine)*(.19+.73*groove+glint);
      float edge=strip(r.y+.4*r.x+.57,.105)*(.24+.76*rim);
      vec3 metal=vec3(.96,.985,1.03)*silver;
      metal+=vec3(.43,.026,.05)*edge*(.5+groove)*(.6+.4*shade);
      metal+=vec3(.13,.007,.016)*rim*max(0.,-N.y);
      metal=mix(metal,metal*.81+.036,lightMode);
      color=vec4(metal,1.);
    }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const points = [],
    indices = [],
    cols = 270,
    rows = 84;
  for (let i = 0; i <= cols; i++) {
    for (let j = 0; j <= rows; j++) {
      points.push((i / cols) * Math.PI * 2, (j / rows) * Math.PI * 2);
      if (i < cols && j < rows) {
        const a = i * (rows + 1) + j,
          b = a + rows + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  function buffer(type, data) {
    gl.bindBuffer(type, gl.createBuffer());
    gl.bufferData(type, data, gl.STATIC_DRAW);
  }
  buffer(gl.ARRAY_BUFFER, new Float32Array(points));
  buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices));
  const attr = gl.getAttribLocation(program, 'angles');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  const angle = gl.getUniformLocation(program, 'turn');
  const lightMode = gl.getUniformLocation(program, 'lightMode');
  gl.enable(gl.DEPTH_TEST);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    t = 0,
    last = 0,
    raf;
  function frame(now) {
    const dt = Math.min((now - last) * 0.001, 0.05);
    last = now;
    const playing = !reduce.matches && !document.body.classList.contains('paused');
    if (playing) {
      t += dt;
      const ease = 1 - Math.exp(-3.3 * dt);
      x += (tx - x) * ease;
      y += (ty - y) * ease;
    }
    const size = Math.min(
      1600,
      Math.round(canvas.clientWidth * Math.min(2, Math.max(1.25, devicePixelRatio))),
    );
    if (canvas.width !== size) {
      canvas.width = canvas.height = size;
      gl.viewport(0, 0, size, size);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(lightMode, document.documentElement.dataset.theme === 'light' ? 1 : 0);
    gl.uniform3f(
      angle,
      0.17 + 0.085 * Math.sin(t * 0.17) + y,
      -0.23 + 0.1 * Math.sin(t * 0.14) + x,
      0.52 + t * 0.022 + x * 0.36,
    );
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    canvas.classList.add('rendered');
    if (playing) raf = requestAnimationFrame(frame);
  }
  function run() {
    cancelAnimationFrame(raf);
    if (!document.hidden && !document.querySelector('#inicio').closest('[inert]'))
      raf = requestAnimationFrame(frame);
  }
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || canvas.closest('[inert]') || reduce.matches) return;
    const box = canvas.getBoundingClientRect();
    tx = Math.tanh(2.4 * ((e.clientX - box.left) / box.width - 0.5)) * 0.19;
    ty = Math.tanh(2.4 * ((e.clientY - box.top) / box.height - 0.5)) * 0.15;
  });
  function center() {
    tx = ty = 0;
  }
  document.documentElement.addEventListener('pointerleave', center);
  window.addEventListener('touchend', center);
  window.addEventListener('resize', run);
  window.addEventListener('scenechange', run);
  document.addEventListener('visibilitychange', run);
  reduce.addEventListener('change', run);
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(raf);
    canvas.classList.remove('rendered');
  });
  run();
})();
