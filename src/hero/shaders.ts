export const VERT = /* glsl */ `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() { v_uv = a_pos * .5 + .5; gl_Position = vec4(a_pos, 0., 1.); }
`;

/**
 * One full-screen pass over the film. Everything frightening happens here:
 *  dark + lamp  — the film in near-darkness; your dying lantern is the only light you control
 *  figure       — something standing at the end of the corridor, only there when you aren't looking
 *  reflection   — the same thing, standing in the water's reflection, with nothing above it
 *  eyes         — pairs of glints in the shelves that close when your light comes near
 *  lamps out    — the hall's lamps going dark one by one
 *  the eye      — an iris inside the orb that follows your light
 *  fear         — the lens splits and bends at every scare; the dark breathes; blackout
 *  pull         — the frame is dragged into the keyhole
 *  whispers / water words / floods / dust / grain / letterbox, as before
 */
export const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_frame;
uniform sampler2D u_text;
uniform vec2  u_res;
uniform vec2  u_videoRes;
uniform float u_time;
uniform float u_centerX;
uniform float u_dark;
uniform vec3  u_lamp;      // x, y (screen uv, y down), strength (dies and sputters)
uniform float u_whisper;
uniform float u_water;
uniform vec2  u_mouse;
uniform float u_mirror;
uniform vec4  u_flood;
uniform float u_exposure;
uniform float u_speed;
uniform vec4  u_orb;       // x, y (video uv), radius (of video width), glow
uniform vec2  u_pulse;
uniform float u_bars;
uniform float u_flicker;
uniform vec4  u_figure;    // feet x, feet y (video uv), height (video height), visibility
uniform vec4  u_rfigure;   // the reflection: feet x, y at the waterline, height, visibility
uniform vec2  u_eyes;      // library eyes, hall eyes
uniform float u_lampsOut;  // how many of the hall's lamps have died
uniform vec4  u_eye;       // look x, look y (-1..1), open (0..1), amount
uniform float u_fear;      // lens split + bend
uniform vec2  u_breath;    // depth, rate
uniform float u_black;     // blackout
uniform float u_pull;      // into the keyhole
out vec4 o;

float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }

vec2 toVideo(vec2 uv) {
  float sa = u_res.x / u_res.y, va = u_videoRes.x / u_videoRes.y;
  vec2 v = uv;
  if (sa > va) v.y = (uv.y - .5) * (va / sa) + .5; else v.x = (uv.x - .5) * (sa / va) + u_centerX;
  return v;
}
vec2 toScreen(vec2 v) {
  float sa = u_res.x / u_res.y, va = u_videoRes.x / u_videoRes.y;
  vec2 uv = v;
  if (sa > va) uv.y = (v.y - .5) / (va / sa) + .5; else uv.x = (v.x - u_centerX) / (sa / va) + .5;
  return uv;
}

float sdEllipse(vec2 p, vec2 r) { float k = length(p / r); return (k - 1.) * min(r.x, r.y); }
float smin(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }

/** A tall, thin, coated shape. q: x = sideways, y = up (0 at the feet, 1 at the top of the head), in units of its height. */
float figureSDF(vec2 q, float t) {
  float sway = sin(t * .7) * .006;
  q.x -= sway * q.y;
  float head = length(q - vec2(.0, .915)) - .058;
  float neck = sdEllipse(q - vec2(0., .84), vec2(.028, .05));
  float shoulders = sdEllipse(q - vec2(0., .77), vec2(.12, .05));
  float coat = sdEllipse(q - vec2(0., .43), vec2(.1 + (.77 - q.y) * .05, .36));
  float armL = sdEllipse(q - vec2(-.125, .53), vec2(.026, .25));
  float armR = sdEllipse(q - vec2(.125, .53), vec2(.026, .25));
  float d = smin(head, neck, .02);
  d = smin(d, shoulders, .04);
  d = smin(d, coat, .05);
  d = smin(d, min(armL, armR), .03);
  // smoke at the edges, and it fades out at the floor
  d += (noise(q * 18. + vec2(0., t * .6)) - .5) * .022;
  d += smoothstep(.12, 0., q.y) * .03;
  return d;
}

void main() {
  vec2 uv = vec2(v_uv.x, 1. - v_uv.y);
  float aspect = u_res.x / u_res.y;
  vec2 asp = vec2(aspect, 1.);
  float va = u_videoRes.x / u_videoRes.y;

  // ── fear: the lens bends
  vec2 c = uv - .5;
  uv = .5 + c * (1. - u_fear * .05 * dot(c, c) * 4.);
  // ── pulled into the keyhole: everything slides towards the centre
  if (u_pull > .001) {
    vec2 k = uv - vec2(.5, .47);
    uv = vec2(.5, .47) + k * (1. - u_pull * .22 * smoothstep(0., .8, length(k * asp)));
  }

  vec2 vuv = toVideo(uv);

  // ── the drowned room: ripples from your cursor
  float waterMask = smoothstep(.56, .64, vuv.y) * u_water;
  if (waterMask > .001) {
    float d = length((uv - u_mouse) * asp);
    float ring = sin(d * 90. - u_time * 5.) * exp(-d * 7.);
    float swell = sin(vuv.x * 38. + u_time * 1.3) * .5 + sin(vuv.x * 17. - u_time * .9 + vuv.y * 30.) * .5;
    vuv += vec2(ring * .006, ring * .01 + swell * .0018) * waterMask;
  }

  // ── the picture (forward rush when you scroll fast; the lens splits when afraid)
  vec3 col;
  vec2 ca = (vuv - .5) * u_fear * .012;
  if (u_speed > .01) {
    vec2 dir = (vuv - vec2(.5, .48));
    vec3 acc = vec3(0.);
    for (int i = 0; i < 8; i++) acc += texture(u_frame, vuv - dir * float(i) * .006 * u_speed).rgb;
    col = acc / 8.;
  } else {
    col = texture(u_frame, vuv).rgb;
    vec2 tx = 1. / u_videoRes;
    vec3 blur4 = (
      texture(u_frame, vuv + vec2(0., -tx.y)).rgb +
      texture(u_frame, vuv + vec2(0.,  tx.y)).rgb +
      texture(u_frame, vuv + vec2(-tx.x, 0.)).rgb +
      texture(u_frame, vuv + vec2( tx.x, 0.)).rgb
    ) * .25;
    float up = max(u_res.x / u_videoRes.x, u_res.y / u_videoRes.y);
    float sharpAmt = clamp((up - .8) * .35, .18, .48);
    col = clamp(col + (col - blur4) * sharpAmt, 0., 1.);
  }
  if (u_fear > .01) {
    col.r = mix(col.r, texture(u_frame, vuv + ca).r, .9);
    col.b = mix(col.b, texture(u_frame, vuv - ca).b, .9);
  }

  // halation
  vec3 glow = textureLod(u_frame, vuv, 4.5).rgb;
  float gl = dot(glow, vec3(.3, .59, .11));
  col += glow * smoothstep(.42, 1., gl) * .38 * vec3(1., .82, .62);

  // ── the hall's lamps die one by one (before the darkness is applied, so they lose their own light)
  if (u_lampsOut > .001) {
    vec2 L[8] = vec2[8](vec2(.208, .256), vec2(.795, .256), vec2(.39, .328), vec2(.61, .328),
                        vec2(.19, .575), vec2(.81, .58), vec2(.387, .603), vec2(.614, .603));
    for (int i = 0; i < 8; i++) {
      float out_ = clamp(u_lampsOut - float(i), 0., 1.);
      if (out_ <= 0.) break;
      float d = length((vuv - L[i]) * vec2(va, 1.));
      col *= 1. - out_ * .88 * smoothstep(.09, .0, d);
    }
  }

  // ── something at the end of the corridor
  if (u_figure.w > .001) {
    vec2 q = vec2((vuv.x - u_figure.x) * va, u_figure.y - vuv.y) / max(u_figure.z, .001);
    float d = figureSDF(q, u_time);
    float m = smoothstep(.012, -.012, d) * u_figure.w;
    // it stands in cold mist that glows behind it, so its outline shows against the dark door
    float mist = exp(-max(d, 0.) * 9.) * (1. - m) * smoothstep(.0, .3, q.y) * smoothstep(1.25, .7, q.y);
    col += vec3(.26, .34, .44) * mist * .55 * u_figure.w;
    col = mix(col, vec3(.004, .005, .008), m * .97);
    col += vec3(.5, .62, .75) * smoothstep(.018, .0, abs(d)) * .22 * u_figure.w;
    // two pale points where its eyes would be
    float blink = step(.06, fract(u_time * .23));
    float e = smoothstep(.014, .0, length(q - vec2(-.021, .912))) + smoothstep(.014, .0, length(q - vec2(.023, .912)));
    float eg = exp(-dot(q - vec2(0., .912), q - vec2(0., .912)) / .0012);
    col += vec3(.9, .95, 1.) * (e * 1.3 + eg * .25) * blink * smoothstep(.4, 1., u_figure.w);
  }

  // ── in the reflection: it stands in the water, with nothing above it
  if (u_rfigure.w > .001) {
    vec2 q = vec2((vuv.x - u_rfigure.x) * va, vuv.y - u_rfigure.y) / max(u_rfigure.z, .001);
    q.x += sin(q.y * 22. + u_time * 2.) * .012 * q.y;    // the water breaks it up
    float d = figureSDF(q, u_time);
    float m = smoothstep(.02, -.02, d) * u_rfigure.w * smoothstep(-.02, .06, q.y);
    col = mix(col, col * .08, m);
    col += vec3(.4, .55, .7) * smoothstep(.025, .0, abs(d)) * .16 * u_rfigure.w * smoothstep(.0, .1, q.y);
    float e = smoothstep(.016, .0, length(q - vec2(-.021, .912))) + smoothstep(.016, .0, length(q - vec2(.023, .912)));
    col += vec3(.8, .9, 1.) * e * .8 * u_rfigure.w;
  }

  // ── your light (dying, sputtering)
  vec2 lp = u_lamp.xy;
  float ld = length((uv - lp) * asp);
  float lampR = .24 + .012 * sin(u_time * 7.3) + .01 * noise(vec2(u_time * 9., 1.));
  float lamp = exp(-ld * ld / (lampR * lampR)) * u_lamp.z;
  float core = exp(-ld * ld / (lampR * lampR * .18)) * u_lamp.z;
  float own = smoothstep(.35, .95, dot(col, vec3(.3, .59, .11)));
  float keep = mix(1. - u_dark, 1., own * .65);
  col = col * (keep + lamp * u_dark * 1.05) + vec3(1., .72, .42) * core * u_dark * .06;
  col = mix(col, col * vec3(1.06, .96, .86), lamp * u_dark);

  // ── eyes in the shelves: they close when your light comes near
  vec2 EL[5] = vec2[5](vec2(.085, .3), vec2(.12, .63), vec2(.455, .2), vec2(.86, .36), vec2(.84, .72));
  vec2 EH[5] = vec2[5](vec2(.27, .45), vec2(.74, .43), vec2(.33, .72), vec2(.69, .7), vec2(.12, .36));
  for (int s = 0; s < 2; s++) {
    float amt = s == 0 ? u_eyes.x : u_eyes.y;
    if (amt < .001) continue;
    for (int i = 0; i < 5; i++) {
      vec2 e = s == 0 ? EL[i] : EH[i];
      vec2 es = toScreen(e);
      float near = smoothstep(.32, .12, length((es - lp) * asp) ) * u_lamp.z;
      float fi = float(i + s * 5);
      float blink = smoothstep(.0, .04, abs(fract(u_time * (.13 + fi * .017) + fi * .31) - .5) - .02);
      float open = (1. - near) * blink;
      vec2 dv = (vuv - e) * vec2(va, 1.);
      float sep = .011;
      float g = 0.;
      for (int k = 0; k < 2; k++) {
        vec2 p = dv - vec2(k == 0 ? -sep : sep, 0.);
        p.y /= max(open, .05);
        g += smoothstep(.0045, .0, length(p));
        g += exp(-dot(p, p) / .00012) * .25;
      }
      col += vec3(1., .78, .45) * g * amt * open * .9;
    }
  }

  // ── whispers, scratched into the walls: only inside the light
  float w = texture(u_text, uv).r;
  float wl = texture(u_text, uv + vec2(.0012, .0016)).r;
  float wReveal = smoothstep(.05, .55, lamp) * u_whisper;
  // a gouge: dark groove, a lit lower lip
  col = mix(col, col * .25, w * wReveal * .9);
  col += vec3(1., .86, .62) * max(wl - w, 0.) * wReveal * 1.4;
  col = mix(col, vec3(.95, .78, .55) * (.85 + .15 * sin(u_time * 13.)), w * wReveal * .55);

  // ── words in the water, upside down
  if (u_mirror > .001) {
    vec2 wuv = uv + vec2(sin(uv.y * 120. + u_time * 2.) * .0025, 0.);
    float d = length((uv - u_mouse) * asp);
    wuv += vec2(0., sin(d * 90. - u_time * 5.) * exp(-d * 7.) * .008) * waterMask;
    float m = texture(u_text, wuv).g;
    col += vec3(.75, .86, 1.) * m * u_mirror * .55;
  }

  // ── dust in the light
  vec2 dp = uv * asp * 26. + vec2(u_time * .12, -u_time * .35);
  vec2 cell = floor(dp);
  vec2 f = fract(dp) - .5;
  float h = hash(cell);
  vec2 off = vec2(hash(cell + 7.1), hash(cell + 3.3)) - .5;
  float mote = smoothstep(.07, 0., length(f - off * .7)) * step(.86, h);
  col += vec3(1., .88, .7) * mote * (lamp * u_dark * 1.2 + own * .35 + (1. - u_dark) * .15) * .55;

  // ── floods of light
  if (u_flood.w > .001) {
    vec3 bloom = textureLod(u_frame, vuv, 5.).rgb;
    col = mix(col, col * 1.08 + bloom * .45 * u_flood.rgb + u_flood.rgb * .05, u_flood.w);
  }

  // ── the orb, and the eye inside it
  vec2 os = toScreen(u_orb.xy);
  float rad = u_orb.z * (aspect > va ? aspect : va);
  float od = length((uv - os) * asp);
  if (u_orb.w > .001) {
    float halo = exp(-od * od / (rad * rad * 7.));
    col += vec3(1., .8, .5) * halo * u_orb.w * .32;
    col += vec3(1., .93, .8) * exp(-od * od / (rad * rad * .5)) * u_orb.w * .08;
  }
  if (u_eye.w > .001) {
    vec2 p = (uv - os) * asp / rad;                       // orb space: radius 1
    vec2 look = u_eye.xy * .32;
    vec2 ip = p - look;
    ip.y /= max(u_eye.z, .03);                            // the lid
    float ir = .5, pr = .17 + u_orb.w * .05;
    float iris = smoothstep(ir, ir - .04, length(ip));
    float ang = atan(ip.y, ip.x);
    float fibres = .55 + .45 * noise(vec2(ang * 9., length(ip) * 14.));
    vec3 icol = mix(vec3(.55, .16, .05), vec3(1., .62, .2), smoothstep(pr, ir, length(ip))) * fibres;
    icol = mix(icol, vec3(.02, .01, .01), smoothstep(pr + .02, pr - .02, length(ip)));  // pupil
    icol += vec3(1., .95, .85) * smoothstep(.07, .0, length(ip - vec2(-.16, -.18))) * .8;  // catchlight
    float inside = smoothstep(1., .9, length(p));
    col = mix(col, icol * 1.1, iris * inside * u_eye.w * .92);
  }
  if (u_pulse.y > .001) {
    float rr = u_pulse.x * 1.6;
    float band = exp(-pow((od - rr) / (.03 + u_pulse.x * .12), 2.));
    col += vec3(1., .82, .5) * band * u_pulse.y * (1. - u_pulse.x) * 1.2;
    col *= 1. + u_pulse.y * (1. - u_pulse.x) * .5 * exp(-od * 2.);
  }

  col *= u_exposure * (1. + (noise(vec2(u_time * 2.2, 2.)) - .5) * .08 * u_flicker);

  // ── the dark breathes in at the edges
  float r = length((uv - .5) * asp);
  float breath = .5 + .5 * sin(u_time * u_breath.y);
  float inner = mix(.3, .12, u_breath.x * breath);
  col *= mix(.5 - u_breath.x * .35, 1., smoothstep(1.15, inner + .2, r));
  col = col / (1. + col * .18);
  col += (hash(gl_FragCoord.xy + fract(u_time * 7.) * 91.) - .5) * (.026 + u_fear * .035);
  col = pow(max(col, 0.), vec3(1.02, 1., .97));
  col *= 1. - u_black;

  float bars = step(uv.y, u_bars) + step(1. - u_bars, uv.y);
  col = mix(col, vec3(.012, .013, .016), bars);
  o = vec4(col, 1.);
}
`;
