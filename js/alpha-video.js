/**
 * AlphaVideo — plays a transparent clip in every browser (incl. Safari / iOS).
 *
 * The clip is a normal MP4 encoded as "stacked alpha":
 *   top half    = the colour image
 *   bottom half = the transparency mask (white = visible, black = transparent)
 * A tiny WebGL shader recombines them onto a <canvas>.
 *
 * Usage:
 *   const av = new AlphaVideo(canvas, "assets/avatar/hero-wave.mp4");
 *   await av.load();                 // rejects if missing / too slow / no WebGL
 *   await av.play({ onTime(t, dur) {} });  // resolves when the clip ends
 */
(function () {
  const VERT = `
    attribute vec2 p;
    varying vec2 uv;
    void main() {
      uv = vec2((p.x + 1.0) * 0.5, 1.0 - (p.y + 1.0) * 0.5);
      gl_Position = vec4(p, 0.0, 1.0);
    }`;
  const FRAG = `
    precision mediump float;
    uniform sampler2D t;
    varying vec2 uv;
    void main() {
      vec3 rgb = texture2D(t, vec2(uv.x, uv.y * 0.5)).rgb;
      float a  = texture2D(t, vec2(uv.x, 0.5 + uv.y * 0.5)).r;
      gl_FragColor = vec4(rgb * a, a);   // premultiplied
    }`;

  class AlphaVideo {
    constructor(canvas, src, { timeout = 1800 } = {}) {
      this.canvas = canvas;
      this.src = src;
      this.timeout = timeout;
      this.video = null;
      this.gl = null;
      this.ready = false;
    }

    load() {
      if (this._loading) return this._loading;
      this._loading = new Promise((resolve, reject) => {
        const gl = this.canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
        if (!gl) return reject(new Error("no-webgl"));
        this.gl = gl;

        const v = document.createElement("video");
        v.muted = true;
        v.playsInline = true;
        v.setAttribute("playsinline", "");
        v.preload = "auto";
        v.crossOrigin = "anonymous";
        this.video = v;

        const fail = (why) => { cleanup(); reject(new Error(why)); };
        const ok = () => {
          cleanup();
          try { this._setup(); } catch (e) { return reject(e); }
          this.ready = true;
          this._draw();           // paint frame 0 so the hand-off is instant
          resolve(this);
        };
        const timer = setTimeout(() => fail("timeout"), this.timeout);
        const onErr = () => fail("missing");
        function cleanup() {
          clearTimeout(timer);
          v.removeEventListener("canplaythrough", ok);
          v.removeEventListener("error", onErr);
        }
        v.addEventListener("canplaythrough", ok, { once: true });
        v.addEventListener("error", onErr, { once: true });
        v.src = this.src;
        v.load();
      });
      return this._loading;
    }

    _setup() {
      const gl = this.gl;
      const w = this.video.videoWidth, h = this.video.videoHeight / 2;
      if (!w || !h) throw new Error("bad-dimensions");
      this.canvas.width = w;
      this.canvas.height = h;
      gl.viewport(0, 0, w, h);

      const sh = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.clearColor(0, 0, 0, 0);
    }

    _draw() {
      const gl = this.gl;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, this.video);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    get duration() { return this.video ? this.video.duration : 0; }

    /** Plays from the start. Resolves when the clip ends. */
    play({ onTime } = {}) {
      const v = this.video;
      v.currentTime = 0;
      return new Promise((resolve, reject) => {
        let done = false;
        const hasRVFC = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
        const tick = () => {
          if (done) return;
          this._draw();
          onTime && onTime(v.currentTime, v.duration);
          hasRVFC ? v.requestVideoFrameCallback(tick) : requestAnimationFrame(tick);
        };
        v.addEventListener("ended", () => {
          done = true;
          this._draw();                    // make sure the final frame is on screen
          onTime && onTime(v.duration, v.duration);
          resolve();
        }, { once: true });
        v.play().then(tick).catch(reject); // autoplay blocked → caller falls back
      });
    }
  }

  window.AlphaVideo = AlphaVideo;
})();
