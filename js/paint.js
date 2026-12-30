/* groundwork: colours a code sample with the five code variables (comment, string, keyword, number, call). */
(() => {
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const RE = /(#.*$|\/\/.*$)|("(?:[^"\\]|\\.)*")|\b(import|from|with|as|def|if|return|func|use|fn|let|const|int|FILE|True|False|None)\b|\b(0o?[0-7]{3,4}|\d+)\b|([A-Za-z_][\w.]*)(?=\()/g;
  window.gwPaint = src => src.split('\n').map(line => {
    let out = '', last = 0;
    line.replace(RE, (m, c, s, k, n, f, at) => {
      if (c && c[0] === '#' && at && /\S/.test(line[at - 1])) { c = ''; n = m = (/^#\w+/.exec(m) || [m])[0]; } /* a hex colour, not a comment */
      out += esc(line.slice(last, at)) + '<span class="tk-' + (c ? 'c' : s ? 's' : k ? 'k' : n ? 'n' : 'f') + '">' + esc(m) + '</span>';
      last = at + m.length;
      return m;
    });
    return '<span class="l">' + ((out + esc(line.slice(last))) || ' ') + '</span>';
  }).join('');
})();
