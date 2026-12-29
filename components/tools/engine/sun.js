// Where the sun stands, and how the globe is turned. Used by the live globe (globe.js) and by the still one (Globe.tsx), so both show the same day and night.
export const RAD = Math.PI / 180;
/** The side the globe shows when it rests: the three cities. East, north. */
export const HOME = [46, 15];

/** Where the sun stands straight overhead at this moment: east and north, in degrees. */
export function sunAt(now = Date.now()) {
  const d = now / 864e5 - 10957.5, g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d, l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = (23.439 - 3.6e-7 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / RAD, turn = (18.697374558 + 24.06570982441908 * d) * 15;
  return [((((ra - turn) % 360) + 540) % 360) - 180, Math.asin(Math.sin(e) * Math.sin(l)) / RAD];
}
/** A place on the earth as a direction. */
export const point = ([lon, lat]) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
/** Turns the earth so that `lon`, `lat` looks at the eye. Rows, as the graphics chip wants them. */
export function turned(lon, lat) {
  const a = lon * RAD, b = lat * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  return [ca, 0, -sa, -sb * sa, cb, -sb * ca, cb * sa, sb, cb * ca];
}
export const seen = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

/**
 * The night side of the resting globe as an outline, 1000 units across, for the still drawing: the line between day and night, and the dark edge of the ball.
 * `lon`, `lat`: the side the globe shows (HOME). It stands alone and uses nothing outside itself, because the page also runs it before anything else is loaded (Globe.tsx),
 * so the first globe people see already has the right day and night. The sun is worked out as in sunAt above.
 */
export function nightShape(now, lon, lat) {
  const R = Math.PI / 180, d = now / 864e5 - 10957.5, g = (357.529 + 0.98560028 * d) * R, l = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = (23.439 - 3.6e-7 * d) * R;
  const east = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) - (18.697374558 + 24.06570982441908 * d) * 15 * R - lon * R, north = Math.asin(Math.sin(e) * Math.sin(l)), b = lat * R;
  // the sun as the eye sees it: to the side, upwards, towards the eye
  const x = Math.cos(north) * Math.sin(east), y0 = Math.sin(north), z0 = Math.cos(north) * Math.cos(east), y = y0 * Math.cos(b) - z0 * Math.sin(b), z = y0 * Math.sin(b) + z0 * Math.cos(b);
  const su = Math.hypot(x, y), cx = su > 1e-6 ? x / su : 1, cy = su > 1e-6 ? y / su : 0, pts = [];
  const put = (u, v) => pts.push(Math.round(500 + (u * cx - v * cy) * 500) + ' ' + Math.round(500 - (u * cy + v * cx) * 500));
  for (let i = 0; i <= 24; i++) { const t = (i / 24) * Math.PI; put(-z * Math.sin(t), Math.cos(t)); }
  for (let i = 1; i < 24; i++) { const t = (i / 24) * Math.PI; put(-1.3 * Math.sin(t), -1.3 * Math.cos(t)); }
  return 'M' + pts.join('L') + 'Z';
}
