// Exact makefun-diff/1 line semantics, with integer frontiers instead of path objects.
// All input-dependent state belongs to this invocation; no cross-case cache is used.
export function run(input) {
  if (input === null || typeof input !== 'object' || typeof input.old !== 'string' || typeof input.new !== 'string') {
    throw new TypeError('makefun-diff: the input is { old, new }, two strings');
  }
  const ap = input.old.split('\n');
  const bp = input.new.split('\n');
  const ae = ap.length - 1;
  const be = bp.length - 1;
  const n = ae + (ap[ae] !== '' ? 1 : 0);
  const m = be + (bp[be] !== '' ? 1 : 0);
  const a = new Int32Array(n);
  const b = new Int32Array(m);
  const ids = new Map();
  let next = 1;
  for (let i = 0; i < ae; i++) {
    let id = ids.get(ap[i]);
    if (id === undefined) ids.set(ap[i], id = next++);
    a[i] = id;
  }
  for (let i = 0; i < be; i++) {
    let id = ids.get(bp[i]);
    if (id === undefined) ids.set(bp[i], id = next++);
    b[i] = id;
  }
  // Bare final lines occupy a separate namespace from newline-terminated lines.
  if (n > ae) a[ae] = next++;
  if (m > be) b[be] = n > ae && ap[ae] === bp[be] ? a[ae] : next++;

  let lo = 0;
  while (lo < n && lo < m && a[lo] === b[lo]) lo++;
  let hiA = n;
  let hiB = m;
  while (hiA > lo && hiB > lo && a[hiA - 1] === b[hiB - 1]) { hiA--; hiB--; }
  const N = hiA - lo;
  const M = hiB - lo;
  const suffix = n - hiA;
  const trace = [new Int32Array(1)];
  let x = 0;
  while (x < N && x < M && a[lo + x] === b[lo + x]) x++;
  trace[0][0] = x;
  let distance = 0;
  let diagonal = 0;
  if (x !== N || x !== M) {
    search: for (let d = 1; d <= N + M; d++) {
      const prev = trace[d - 1];
      const row = new Int32Array(2 * d + 1);
      trace.push(row);
      for (let k = -d; k <= d; k += 2) {
        const xr = k > -d ? prev[k + d - 2] : -2;
        const xa = k < d ? prev[k + d] : -2;
        const del = xr !== -2 && xr < N ? xr + 1 : -2;
        const ins = xa !== -2 && xa - (k + 1) < M ? xa : -2;
        if (del === -2 && ins === -2) { row[k + d] = -2; continue; }
        x = del >= ins ? del : ins;
        let y = x - k;
        while (x < N && y < M && a[lo + x] === b[lo + y]) { x++; y++; }
        row[k + d] = x;
        if (x === N && y === M) {
          distance = d;
          diagonal = k;
          break search;
        }
      }
    }
  }

  // Reverse runs are pairs [kind, count]: 0 keep, 1 delete, 2 insert.
  const reverse = [];
  x = N;
  let k = diagonal;
  for (let d = distance; d > 0; d--) {
    const prev = trace[d - 1];
    const xr = k > -d ? prev[k + d - 2] : -2;
    const xa = k < d ? prev[k + d] : -2;
    const del = xr !== -2 && xr < N ? xr + 1 : -2;
    const ins = xa !== -2 && xa - (k + 1) < M ? xa : -2;
    const remove = del >= ins;
    const prevX = remove ? xr : xa;
    const kept = x - prevX - (remove ? 1 : 0);
    if (kept > 0) reverse.push(0, kept);
    reverse.push(remove ? 1 : 2, 1);
    x = prevX;
    k += remove ? -1 : 1;
  }
  if (x > 0) reverse.push(0, x);
  const runs = [];
  const append = (kind, count) => {
    if (count === 0) return;
    if (runs.length && runs[runs.length - 2] === kind) runs[runs.length - 1] += count;
    else runs.push(kind, count);
  };
  append(0, lo);
  for (let i = reverse.length - 2; i >= 0; i -= 2) append(reverse[i], reverse[i + 1]);
  append(0, suffix);

  // Consecutive edits form one change; serialization always deletes before inserting.
  const changes = [];
  let o = 0, p = 0, deleted = 0, inserted = 0;
  for (let i = 0; i < runs.length; i += 2) {
    const kind = runs[i], count = runs[i + 1];
    if (kind === 0) { o += count; p += count; continue; }
    let c = changes[changes.length - 1];
    if (!c || c.o + c.d !== o || c.p + c.i !== p) {
      c = { o, p, d: 0, i: 0 };
      changes.push(c);
    }
    if (kind === 1) { c.d += count; o += count; deleted += count; }
    else { c.i += count; p += count; inserted += count; }
  }
  const boundaries = [0];
  for (let i = 1; i < changes.length; i++) {
    const prev = changes[i - 1];
    if (changes[i].o - prev.o - prev.d > 6) boundaries.push(i);
  }
  const hunkCount = changes.length ? boundaries.length : 0;
  boundaries.push(changes.length);
  const out = [`makefun-diff/1 old=${n} new=${m} hunks=${hunkCount} deleted=${deleted} inserted=${inserted}\n`];
  const line = (op, parts, end, i) => op + parts[i] + (i < end ? '\n' : '\n%\n');
  for (let h = 0; h < hunkCount; h++) {
    const first = changes[boundaries[h]];
    const last = changes[boundaries[h + 1] - 1];
    const start = Math.max(0, first.o - 3);
    const newStart = first.p - (first.o - start);
    const after = Math.min(3, n - last.o - last.d);
    const end = last.o + last.d + after;
    const newEnd = last.p + last.i + after;
    out.push(`@ ${start + 1} ${end - start} ${newStart + 1} ${newEnd - newStart}\n`);
    let at = start;
    for (let j = boundaries[h]; j < boundaries[h + 1]; j++) {
      const c = changes[j];
      for (; at < c.o; at++) out.push(line('=', ap, ae, at));
      for (let i = c.o; i < c.o + c.d; i++) out.push(line('-', ap, ae, i));
      for (let i = c.p; i < c.p + c.i; i++) out.push(line('+', bp, be, i));
      at = c.o + c.d;
    }
    for (; at < end; at++) out.push(line('=', ap, ae, at));
  }
  return out.join('');
}
