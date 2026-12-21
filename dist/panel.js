var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// node_modules/preact/dist/preact.module.js
var n;
var l;
var u;
var t;
var i;
var r;
var o;
var e;
var f;
var c;
var a;
var s;
var h;
var p;
var v;
var y;
var d = {};
var w = [];
var _ = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i;
var g = Array.isArray;
function m(n2, l3) {
  for (var u4 in l3) n2[u4] = l3[u4];
  return n2;
}
__name(m, "m");
function b(n2) {
  n2 && n2.parentNode && n2.parentNode.removeChild(n2);
}
__name(b, "b");
function k(l3, u4, t3) {
  var i3, r3, o3, e3 = {};
  for (o3 in u4) "key" == o3 ? i3 = u4[o3] : "ref" == o3 ? r3 = u4[o3] : e3[o3] = u4[o3];
  if (arguments.length > 2 && (e3.children = arguments.length > 3 ? n.call(arguments, 2) : t3), "function" == typeof l3 && null != l3.defaultProps) for (o3 in l3.defaultProps) void 0 === e3[o3] && (e3[o3] = l3.defaultProps[o3]);
  return x(l3, e3, i3, r3, null);
}
__name(k, "k");
function x(n2, t3, i3, r3, o3) {
  var e3 = { type: n2, props: t3, key: i3, ref: r3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: null == o3 ? ++u : o3, __i: -1, __u: 0 };
  return null == o3 && null != l.vnode && l.vnode(e3), e3;
}
__name(x, "x");
function S(n2) {
  return n2.children;
}
__name(S, "S");
function C(n2, l3) {
  this.props = n2, this.context = l3;
}
__name(C, "C");
function $(n2, l3) {
  if (null == l3) return n2.__ ? $(n2.__, n2.__i + 1) : null;
  for (var u4; l3 < n2.__k.length; l3++) if (null != (u4 = n2.__k[l3]) && null != u4.__e) return u4.__e;
  return "function" == typeof n2.type ? $(n2) : null;
}
__name($, "$");
function I(n2) {
  if (n2.__P && n2.__d) {
    var u4 = n2.__v, t3 = u4.__e, i3 = [], r3 = [], o3 = m({}, u4);
    o3.__v = u4.__v + 1, l.vnode && l.vnode(o3), q(n2.__P, o3, u4, n2.__n, n2.__P.namespaceURI, 32 & u4.__u ? [t3] : null, i3, null == t3 ? $(u4) : t3, !!(32 & u4.__u), r3), o3.__v = u4.__v, o3.__.__k[o3.__i] = o3, D(i3, o3, r3), u4.__e = u4.__ = null, o3.__e != t3 && P(o3);
  }
}
__name(I, "I");
function P(n2) {
  if (null != (n2 = n2.__) && null != n2.__c) return n2.__e = n2.__c.base = null, n2.__k.some(function(l3) {
    if (null != l3 && null != l3.__e) return n2.__e = n2.__c.base = l3.__e;
  }), P(n2);
}
__name(P, "P");
function A(n2) {
  (!n2.__d && (n2.__d = true) && i.push(n2) && !H.__r++ || r != l.debounceRendering) && ((r = l.debounceRendering) || o)(H);
}
__name(A, "A");
function H() {
  try {
    for (var n2, l3 = 1; i.length; ) i.length > l3 && i.sort(e), n2 = i.shift(), l3 = i.length, I(n2);
  } finally {
    i.length = H.__r = 0;
  }
}
__name(H, "H");
function L(n2, l3, u4, t3, i3, r3, o3, e3, f4, c3, a3) {
  var s3, h3, p3, v3, y3, _3, g4 = t3 && t3.__k || w, m3 = l3.length;
  for (f4 = T(u4, l3, g4, f4, m3), s3 = 0; s3 < m3; s3++) null != (p3 = u4.__k[s3]) && (h3 = -1 != p3.__i && g4[p3.__i] || d, p3.__i = s3, _3 = q(n2, p3, h3, i3, r3, o3, e3, f4, c3, a3), v3 = p3.__e, p3.ref && h3.ref != p3.ref && (h3.ref && J(h3.ref, null, p3), a3.push(p3.ref, p3.__c || v3, p3)), null == y3 && null != v3 && (y3 = v3), 4 & p3.__u ? (f4 = j(p3, f4, n2), h3.__e && (h3.__e = null)) : "function" == typeof p3.type && void 0 !== _3 ? f4 = _3 : v3 && (f4 = v3.nextSibling), p3.__u &= -7);
  return u4.__e = y3, f4;
}
__name(L, "L");
function T(n2, l3, u4, t3, i3) {
  var r3, o3, e3, f4, c3, a3 = u4.length, s3 = a3, h3 = 0;
  for (n2.__k = new Array(i3), r3 = 0; r3 < i3; r3++) null != (o3 = l3[r3]) && "boolean" != typeof o3 && "function" != typeof o3 ? ("string" == typeof o3 || "number" == typeof o3 || "bigint" == typeof o3 || o3.constructor == String ? o3 = n2.__k[r3] = x(null, o3, null, null, null) : g(o3) ? o3 = n2.__k[r3] = x(S, { children: o3 }, null, null, null) : void 0 === o3.constructor && o3.__b > 0 ? o3 = n2.__k[r3] = x(o3.type, o3.props, o3.key, o3.ref ? o3.ref : null, o3.__v) : n2.__k[r3] = o3, f4 = r3 + h3, o3.__ = n2, o3.__b = n2.__b + 1, e3 = null, -1 != (c3 = o3.__i = O(o3, u4, f4, s3)) && (s3--, (e3 = u4[c3]) && (e3.__u |= 2)), null == e3 || null == e3.__v ? (-1 == c3 && (i3 > a3 ? h3-- : i3 < a3 && h3++), "function" != typeof o3.type && (o3.__u |= 4)) : c3 != f4 && (c3 == f4 - 1 ? h3-- : c3 == f4 + 1 ? h3++ : (c3 > f4 ? h3-- : h3++, o3.__u |= 4))) : n2.__k[r3] = null;
  if (s3) for (r3 = 0; r3 < a3; r3++) null != (e3 = u4[r3]) && 0 == (2 & e3.__u) && (e3.__e == t3 && (t3 = $(e3)), K(e3, e3));
  return t3;
}
__name(T, "T");
function j(n2, l3, u4) {
  var t3, i3;
  if ("function" == typeof n2.type) {
    for (t3 = n2.__k, i3 = 0; t3 && i3 < t3.length; i3++) t3[i3] && (t3[i3].__ = n2, l3 = j(t3[i3], l3, u4));
    return l3;
  }
  n2.__e != l3 && (l3 && n2.type && !l3.parentNode && (l3 = $(n2)), l3 = u4.insertBefore(n2.__e, l3 || null));
  do {
    l3 = l3 && l3.nextSibling;
  } while (null != l3 && 8 == l3.nodeType);
  return l3;
}
__name(j, "j");
function F(n2, l3) {
  return l3 = l3 || [], null == n2 || "boolean" == typeof n2 || (g(n2) ? n2.some(function(n3) {
    F(n3, l3);
  }) : l3.push(n2)), l3;
}
__name(F, "F");
function O(n2, l3, u4, t3) {
  var i3, r3, o3, e3 = n2.key, f4 = n2.type, c3 = l3[u4], a3 = null != c3 && 0 == (2 & c3.__u);
  if (null === c3 && null == e3 || a3 && e3 == c3.key && f4 == c3.type) return u4;
  if (t3 > (a3 ? 1 : 0)) {
    for (i3 = u4 - 1, r3 = u4 + 1; i3 >= 0 || r3 < l3.length; ) if (null != (c3 = l3[o3 = i3 >= 0 ? i3-- : r3++]) && 0 == (2 & c3.__u) && e3 == c3.key && f4 == c3.type) return o3;
  }
  return -1;
}
__name(O, "O");
function z(n2, l3, u4) {
  "-" == l3[0] ? n2.setProperty(l3, null == u4 ? "" : u4) : n2[l3] = null == u4 ? "" : "number" != typeof u4 || _.test(l3) ? u4 : u4 + "px";
}
__name(z, "z");
function N(n2, l3, u4, t3, i3) {
  var r3, o3;
  n: if ("style" == l3) if ("string" == typeof u4) n2.style.cssText = u4;
  else {
    if ("string" == typeof t3 && (n2.style.cssText = t3 = ""), t3) for (l3 in t3) u4 && l3 in u4 || z(n2.style, l3, "");
    if (u4) for (l3 in u4) t3 && u4[l3] == t3[l3] || z(n2.style, l3, u4[l3]);
  }
  else if ("o" == l3[0] && "n" == l3[1]) r3 = l3 != (l3 = l3.replace(s, "$1")), o3 = l3.toLowerCase(), l3 = o3 in n2 || "onFocusOut" == l3 || "onFocusIn" == l3 ? o3.slice(2) : l3.slice(2), n2.l || (n2.l = {}), n2.l[l3 + r3] = u4, u4 ? t3 ? u4[a] = t3[a] : (u4[a] = h, n2.addEventListener(l3, r3 ? v : p, r3)) : n2.removeEventListener(l3, r3 ? v : p, r3);
  else {
    if ("http://www.w3.org/2000/svg" == i3) l3 = l3.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
    else if ("width" != l3 && "height" != l3 && "href" != l3 && "list" != l3 && "form" != l3 && "tabIndex" != l3 && "download" != l3 && "rowSpan" != l3 && "colSpan" != l3 && "role" != l3 && "popover" != l3 && l3 in n2) try {
      n2[l3] = null == u4 ? "" : u4;
      break n;
    } catch (n3) {
    }
    "function" == typeof u4 || (null == u4 || false === u4 && "-" != l3[4] ? n2.removeAttribute(l3) : n2.setAttribute(l3, "popover" == l3 && 1 == u4 ? "" : u4));
  }
}
__name(N, "N");
function V(n2) {
  return function(u4) {
    if (this.l) {
      var t3 = this.l[u4.type + n2];
      if (null == u4[c]) u4[c] = h++;
      else if (u4[c] < t3[a]) return;
      return t3(l.event ? l.event(u4) : u4);
    }
  };
}
__name(V, "V");
function q(n2, u4, t3, i3, r3, o3, e3, f4, c3, a3) {
  var s3, h3, p3, v3, y3, d3, _3, k3, x3, M3, I2, P4, A4, H3, T4, j4, F3 = u4.type;
  if (void 0 !== u4.constructor) return null;
  128 & t3.__u && (c3 = !!(32 & t3.__u), o3 = [f4 = u4.__e = t3.__e]), (s3 = l.__b) && s3(u4);
  n: if ("function" == typeof F3) {
    h3 = e3.length;
    try {
      if (x3 = u4.props, M3 = F3.prototype && F3.prototype.render, I2 = (s3 = F3.contextType) && i3[s3.__c], P4 = s3 ? I2 ? I2.props.value : s3.__ : i3, t3.__c ? k3 = (p3 = u4.__c = t3.__c).__ = p3.__E : (M3 ? u4.__c = p3 = new F3(x3, P4) : (u4.__c = p3 = new C(x3, P4), p3.constructor = F3, p3.render = Q), I2 && I2.sub(p3), p3.state || (p3.state = {}), p3.__n = i3, v3 = p3.__d = true, p3.__h = [], p3._sb = []), M3 && null == p3.__s && (p3.__s = p3.state), M3 && null != F3.getDerivedStateFromProps && (p3.__s == p3.state && (p3.__s = m({}, p3.__s)), m(p3.__s, F3.getDerivedStateFromProps(x3, p3.__s))), y3 = p3.props, d3 = p3.state, p3.__v = u4, v3) M3 && null == F3.getDerivedStateFromProps && null != p3.componentWillMount && p3.componentWillMount(), M3 && null != p3.componentDidMount && p3.__h.push(p3.componentDidMount);
      else {
        if (M3 && null == F3.getDerivedStateFromProps && x3 !== y3 && null != p3.componentWillReceiveProps && p3.componentWillReceiveProps(x3, P4), u4.__v == t3.__v || !p3.__e && null != p3.shouldComponentUpdate && false === p3.shouldComponentUpdate(x3, p3.__s, P4)) {
          u4.__v != t3.__v && (p3.props = x3, p3.state = p3.__s, p3.__d = false), u4.__e = t3.__e, u4.__k = t3.__k, u4.__k.some(function(n3) {
            n3 && (n3.__ = u4);
          }), w.push.apply(p3.__h, p3._sb), p3._sb = [], p3.__h.length && e3.push(p3), f4 = $(t3);
          break n;
        }
        null != p3.componentWillUpdate && p3.componentWillUpdate(x3, p3.__s, P4), M3 && null != p3.componentDidUpdate && p3.__h.push(function() {
          p3.componentDidUpdate(y3, d3, _3);
        });
      }
      if (p3.context = P4, p3.props = x3, p3.__P = n2, p3.__e = false, A4 = l.__r, H3 = 0, M3) p3.state = p3.__s, p3.__d = false, A4 && A4(u4), s3 = p3.render(p3.props, p3.state, p3.context), w.push.apply(p3.__h, p3._sb), p3._sb = [];
      else do {
        p3.__d = false, A4 && A4(u4), s3 = p3.render(p3.props, p3.state, p3.context), p3.state = p3.__s;
      } while (p3.__d && ++H3 < 25);
      p3.state = p3.__s, null != p3.getChildContext && (i3 = m(m({}, i3), p3.getChildContext())), M3 && !v3 && null != p3.getSnapshotBeforeUpdate && (_3 = p3.getSnapshotBeforeUpdate(y3, d3)), T4 = null != s3 && s3.type === S && null == s3.key ? E(s3.props.children) : s3, f4 = L(n2, g(T4) ? T4 : [T4], u4, t3, i3, r3, o3, e3, f4, c3, a3), p3.base = u4.__e, u4.__u &= -161, p3.__h.length && e3.push(p3), k3 && (p3.__E = p3.__ = null);
    } catch (n3) {
      if (e3.length = h3, u4.__v = null, c3 || null != o3) {
        if (n3.then) {
          for (u4.__u |= c3 ? 160 : 128; f4 && 8 == f4.nodeType && f4.nextSibling; ) f4 = f4.nextSibling;
          null != o3 && (o3[o3.indexOf(f4)] = null), u4.__e = f4;
        } else if (null != o3) for (j4 = o3.length; j4--; ) b(o3[j4]);
      } else u4.__e = t3.__e;
      null == u4.__k && (u4.__k = t3.__k || []), n3.then || B(u4), l.__e(n3, u4, t3);
    }
  } else null == o3 && u4.__v == t3.__v ? (u4.__k = t3.__k, u4.__e = t3.__e) : f4 = u4.__e = G(t3.__e, u4, t3, i3, r3, o3, e3, c3, a3);
  return (s3 = l.diffed) && s3(u4), 128 & u4.__u ? void 0 : f4;
}
__name(q, "q");
function B(n2) {
  n2 && (n2.__c && (n2.__c.__e = true), n2.__k && n2.__k.some(B));
}
__name(B, "B");
function D(n2, u4, t3) {
  for (var i3 = 0; i3 < t3.length; i3++) J(t3[i3], t3[++i3], t3[++i3]);
  l.__c && l.__c(u4, n2), n2.some(function(u5) {
    try {
      n2 = u5.__h, u5.__h = [], n2.some(function(n3) {
        n3.call(u5);
      });
    } catch (n3) {
      l.__e(n3, u5.__v);
    }
  });
}
__name(D, "D");
function E(n2) {
  return "object" != typeof n2 || null == n2 || n2.__b > 0 ? n2 : g(n2) ? n2.map(E) : void 0 !== n2.constructor ? null : m({}, n2);
}
__name(E, "E");
function G(u4, t3, i3, r3, o3, e3, f4, c3, a3) {
  var s3, h3, p3, v3, y3, w3, _3, m3 = i3.props || d, k3 = t3.props, x3 = t3.type;
  if ("svg" == x3 ? o3 = "http://www.w3.org/2000/svg" : "math" == x3 ? o3 = "http://www.w3.org/1998/Math/MathML" : o3 || (o3 = "http://www.w3.org/1999/xhtml"), null != e3) {
    for (s3 = 0; s3 < e3.length; s3++) if ((y3 = e3[s3]) && "setAttribute" in y3 == !!x3 && (x3 ? y3.localName == x3 : 3 == y3.nodeType)) {
      u4 = y3, e3[s3] = null;
      break;
    }
  }
  if (null == u4) {
    if (null == x3) return document.createTextNode(k3);
    u4 = document.createElementNS(o3, x3, k3.is && k3), c3 && (l.__m && l.__m(t3, e3), c3 = false), e3 = null;
  }
  if (null == x3) m3 === k3 || c3 && u4.data == k3 || (u4.data = k3);
  else {
    if (e3 = "textarea" == x3 && null != k3.defaultValue ? null : e3 && n.call(u4.childNodes), !c3 && null != e3) for (m3 = {}, s3 = 0; s3 < u4.attributes.length; s3++) m3[(y3 = u4.attributes[s3]).name] = y3.value;
    for (s3 in m3) y3 = m3[s3], "dangerouslySetInnerHTML" == s3 ? p3 = y3 : "children" == s3 || s3 in k3 || "value" == s3 && "defaultValue" in k3 || "checked" == s3 && "defaultChecked" in k3 || N(u4, s3, null, y3, o3);
    for (s3 in k3) y3 = k3[s3], "children" == s3 ? v3 = y3 : "dangerouslySetInnerHTML" == s3 ? h3 = y3 : "value" == s3 ? w3 = y3 : "checked" == s3 ? _3 = y3 : c3 && "function" != typeof y3 || m3[s3] === y3 || N(u4, s3, y3, m3[s3], o3);
    if (h3) c3 || p3 && (h3.__html == p3.__html || h3.__html == u4.innerHTML) || (u4.innerHTML = h3.__html), t3.__k = [];
    else if (p3 && (u4.innerHTML = ""), L("template" == t3.type ? u4.content : u4, g(v3) ? v3 : [v3], t3, i3, r3, "foreignObject" == x3 ? "http://www.w3.org/1999/xhtml" : o3, e3, f4, e3 ? e3[0] : i3.__k && $(i3, 0), c3, a3), null != e3) for (s3 = e3.length; s3--; ) b(e3[s3]);
    c3 && "textarea" != x3 || (s3 = "value", "progress" == x3 && null == w3 ? u4.removeAttribute("value") : null != w3 && (w3 !== u4[s3] || "progress" == x3 && !w3 || "option" == x3 && w3 != m3[s3]) && N(u4, s3, w3, m3[s3], o3), s3 = "checked", null != _3 && _3 != u4[s3] && N(u4, s3, _3, m3[s3], o3));
  }
  return u4;
}
__name(G, "G");
function J(n2, u4, t3) {
  try {
    if ("function" == typeof n2) {
      var i3 = "function" == typeof n2.__u;
      i3 && n2.__u(), i3 && null == u4 || (n2.__u = n2(u4));
    } else n2.current = u4;
  } catch (n3) {
    l.__e(n3, t3);
  }
}
__name(J, "J");
function K(n2, u4, t3) {
  var i3, r3;
  if (l.unmount && l.unmount(n2), (i3 = n2.ref) && (i3.current && i3.current != n2.__e || J(i3, null, u4)), null != (i3 = n2.__c)) {
    if (i3.componentWillUnmount) try {
      i3.componentWillUnmount();
    } catch (n3) {
      l.__e(n3, u4);
    }
    i3.base = i3.__P = i3.__n = null;
  }
  if (i3 = n2.__k) for (r3 = 0; r3 < i3.length; r3++) i3[r3] && K(i3[r3], u4, t3 || "function" != typeof n2.type);
  t3 || b(n2.__e), n2.__c = n2.__ = n2.__e = void 0;
}
__name(K, "K");
function Q(n2, l3, u4) {
  return this.constructor(n2, u4);
}
__name(Q, "Q");
function R(u4, t3, i3) {
  var r3, o3, e3, f4;
  t3 == document && (t3 = document.documentElement), l.__ && l.__(u4, t3), o3 = (r3 = "function" == typeof i3) ? null : i3 && i3.__k || t3.__k, e3 = [], f4 = [], q(t3, u4 = (!r3 && i3 || t3).__k = k(S, null, [u4]), o3 || d, d, t3.namespaceURI, !r3 && i3 ? [i3] : o3 ? null : t3.firstChild ? n.call(t3.childNodes) : null, e3, !r3 && i3 ? i3 : o3 ? o3.__e : t3.firstChild, r3, f4), D(e3, u4, f4), u4.props.children = null;
}
__name(R, "R");
n = w.slice, l = { __e: /* @__PURE__ */ __name(function(n2, l3, u4, t3) {
  for (var i3, r3, o3; l3 = l3.__; ) if ((i3 = l3.__c) && !i3.__) try {
    if ((r3 = i3.constructor) && null != r3.getDerivedStateFromError && (i3.setState(r3.getDerivedStateFromError(n2)), o3 = i3.__d), null != i3.componentDidCatch && (i3.componentDidCatch(n2, t3 || {}), o3 = i3.__d), o3) return i3.__E = i3;
  } catch (l4) {
    n2 = l4;
  }
  throw n2;
}, "__e") }, u = 0, t = /* @__PURE__ */ __name(function(n2) {
  return null != n2 && void 0 === n2.constructor;
}, "t"), C.prototype.setState = function(n2, l3) {
  var u4;
  u4 = null != this.__s && this.__s != this.state ? this.__s : this.__s = m({}, this.state), "function" == typeof n2 && (n2 = n2(m({}, u4), this.props)), n2 && m(u4, n2), null != n2 && this.__v && (l3 && this._sb.push(l3), A(this));
}, C.prototype.forceUpdate = function(n2) {
  this.__v && (this.__e = true, n2 && this.__h.push(n2), A(this));
}, C.prototype.render = S, i = [], o = "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, e = /* @__PURE__ */ __name(function(n2, l3) {
  return n2.__v.__b - l3.__v.__b;
}, "e"), H.__r = 0, f = Math.random().toString(8), c = "__d" + f, a = "__a" + f, s = /(PointerCapture)$|Capture$/i, h = 0, p = V(false), v = V(true), y = 0;

// node_modules/preact/hooks/dist/hooks.module.js
var t2;
var r2;
var u2;
var i2;
var o2 = 0;
var f2 = [];
var c2 = l;
var e2 = c2.__b;
var a2 = c2.__r;
var v2 = c2.diffed;
var l2 = c2.__c;
var m2 = c2.unmount;
var p2 = c2.__;
function s2(n2, t3) {
  c2.__h && c2.__h(r2, n2, o2 || t3), o2 = 0;
  var u4 = r2.__H || (r2.__H = { __: [], __h: [] });
  return n2 >= u4.__.length && u4.__.push({}), u4.__[n2];
}
__name(s2, "s");
function d2(n2) {
  return o2 = 1, y2(D2, n2);
}
__name(d2, "d");
function y2(n2, u4, i3) {
  var o3 = s2(t2++, 2);
  if (o3.t = n2, !o3.__c && (o3.__ = [i3 ? i3(u4) : D2(void 0, u4), function(n3) {
    var t3 = o3.__N ? o3.__N[0] : o3.__[0], r3 = o3.t(t3, n3);
    t3 !== r3 && (o3.__N = [r3, o3.__[1]], o3.__c.setState({}));
  }], o3.__c = r2, !r2.__f)) {
    var f4 = /* @__PURE__ */ __name(function(n3, t3, r3) {
      if (!o3.__c.__H) return true;
      var u5 = false, i4 = o3.__c.props !== n3;
      if (o3.__c.__H.__.some(function(n4) {
        if (n4.__N) {
          u5 = true;
          var t4 = n4.__[0];
          n4.__ = n4.__N, n4.__N = void 0, t4 !== n4.__[0] && (i4 = true);
        }
      }), c3) {
        var f5 = c3.call(this, n3, t3, r3);
        return u5 ? f5 || i4 : f5;
      }
      return !u5 || i4;
    }, "f");
    r2.__f = true;
    var c3 = r2.shouldComponentUpdate, e3 = r2.componentWillUpdate;
    r2.componentWillUpdate = function(n3, t3, r3) {
      if (this.__e) {
        var u5 = c3;
        c3 = void 0, f4(n3, t3, r3), c3 = u5;
      }
      e3 && e3.call(this, n3, t3, r3);
    }, r2.shouldComponentUpdate = f4;
  }
  return o3.__N || o3.__;
}
__name(y2, "y");
function h2(n2, u4) {
  var i3 = s2(t2++, 3);
  !c2.__s && C2(i3.__H, u4) && (i3.__ = n2, i3.u = u4, r2.__H.__h.push(i3));
}
__name(h2, "h");
function _2(n2, u4) {
  var i3 = s2(t2++, 4);
  !c2.__s && C2(i3.__H, u4) && (i3.__ = n2, i3.u = u4, r2.__h.push(i3));
}
__name(_2, "_");
function A2(n2) {
  return o2 = 5, T2(function() {
    return { current: n2 };
  }, []);
}
__name(A2, "A");
function T2(n2, r3) {
  var u4 = s2(t2++, 7);
  return C2(u4.__H, r3) && (u4.__ = n2(), u4.__H = r3, u4.__h = n2), u4.__;
}
__name(T2, "T");
function q2(n2, t3) {
  return o2 = 8, T2(function() {
    return n2;
  }, t3);
}
__name(q2, "q");
function j2() {
  for (var n2; n2 = f2.shift(); ) {
    var t3 = n2.__H;
    if (n2.__P && t3) try {
      t3.__h.some(z2), t3.__h.some(B2), t3.__h = [];
    } catch (r3) {
      t3.__h = [], c2.__e(r3, n2.__v);
    }
  }
}
__name(j2, "j");
c2.__b = function(n2) {
  r2 = null, e2 && e2(n2);
}, c2.__ = function(n2, t3) {
  n2 && t3.__k && t3.__k.__m && (n2.__m = t3.__k.__m), p2 && p2(n2, t3);
}, c2.__r = function(n2) {
  a2 && a2(n2), t2 = 0;
  var i3 = (r2 = n2.__c).__H;
  i3 && (u2 === r2 ? (i3.__h = [], r2.__h = [], i3.__.some(function(n3) {
    n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
  })) : (i3.__h.some(z2), i3.__h.some(B2), i3.__h = [], t2 = 0)), u2 = r2;
}, c2.diffed = function(n2) {
  v2 && v2(n2);
  var t3 = n2.__c;
  t3 && t3.__H && (t3.__H.__h.length && (1 !== f2.push(t3) && i2 === c2.requestAnimationFrame || ((i2 = c2.requestAnimationFrame) || w2)(j2)), t3.__H.__.some(function(n3) {
    n3.u && (n3.__H = n3.u, n3.u = void 0);
  })), u2 = r2 = null;
}, c2.__c = function(n2, t3) {
  t3.some(function(n3) {
    try {
      n3.__h.some(z2), n3.__h = n3.__h.filter(function(n4) {
        return !n4.__ || B2(n4);
      });
    } catch (r3) {
      t3.some(function(n4) {
        n4.__h && (n4.__h = []);
      }), t3 = [], c2.__e(r3, n3.__v);
    }
  }), l2 && l2(n2, t3);
}, c2.unmount = function(n2) {
  m2 && m2(n2);
  var t3, r3 = n2.__c;
  r3 && r3.__H && (r3.__H.__.some(function(n3) {
    try {
      z2(n3);
    } catch (n4) {
      t3 = n4;
    }
  }), r3.__H = void 0, t3 && c2.__e(t3, r3.__v));
};
var k2 = "function" == typeof requestAnimationFrame;
function w2(n2) {
  var t3, r3 = /* @__PURE__ */ __name(function() {
    clearTimeout(u4), k2 && cancelAnimationFrame(t3), setTimeout(n2);
  }, "r"), u4 = setTimeout(r3, 35);
  k2 && (t3 = requestAnimationFrame(r3));
}
__name(w2, "w");
function z2(n2) {
  var t3 = r2, u4 = n2.__c;
  "function" == typeof u4 && (n2.__c = void 0, u4()), r2 = t3;
}
__name(z2, "z");
function B2(n2) {
  var t3 = r2;
  n2.__c = n2.__(), r2 = t3;
}
__name(B2, "B");
function C2(n2, t3) {
  return !n2 || n2.length !== t3.length || t3.some(function(t4, r3) {
    return t4 !== n2[r3];
  });
}
__name(C2, "C");
function D2(n2, t3) {
  return "function" == typeof t3 ? t3(n2) : t3;
}
__name(D2, "D");

// node_modules/preact/compat/dist/compat.module.js
function g3(n2, t3) {
  for (var e3 in t3) n2[e3] = t3[e3];
  return n2;
}
__name(g3, "g");
function E2(n2, t3) {
  for (var e3 in n2) if ("__source" !== e3 && !(e3 in t3)) return true;
  for (var r3 in t3) if ("__source" !== r3 && n2[r3] !== t3[r3]) return true;
  return false;
}
__name(E2, "E");
function M2(n2, t3) {
  this.props = n2, this.context = t3;
}
__name(M2, "M");
(M2.prototype = new C()).isPureReactComponent = true, M2.prototype.shouldComponentUpdate = function(n2, t3) {
  return E2(this.props, n2) || E2(this.state, t3);
};
var T3 = l.__b;
l.__b = function(n2) {
  n2.type && n2.type.__f && n2.ref && (n2.props.ref = n2.ref, n2.ref = null), T3 && T3(n2);
};
var A3 = "undefined" != typeof Symbol && Symbol.for && Symbol.for("react.forward_ref") || 3911;
var O2 = l.__e;
l.__e = function(n2, t3, e3, r3) {
  if (n2.then) {
    for (var u4, o3 = t3; o3 = o3.__; ) if ((u4 = o3.__c) && u4.__c) return null == t3.__e && (t3.__e = e3.__e, t3.__k = e3.__k || []), u4.__c(n2, t3);
  }
  O2(n2, t3, e3, r3);
};
var U2 = l.unmount;
function V2(n2, t3, e3) {
  return n2 && (n2.__c && n2.__c.__H && (n2.__c.__H.__.forEach(function(n3) {
    "function" == typeof n3.__c && n3.__c();
  }), n2.__c.__H = null), null != (n2 = g3({}, n2)).__c && (n2.__c.__P === e3 && (n2.__c.__P = t3), n2.__c.__e = true, n2.__c = null), n2.__k = n2.__k && n2.__k.map(function(n3) {
    return V2(n3, t3, e3);
  })), n2;
}
__name(V2, "V");
function W2(n2, t3, e3) {
  return n2 && e3 && (n2.__v = null, n2.__k = n2.__k && n2.__k.map(function(n3) {
    return W2(n3, t3, e3);
  }), n2.__c && n2.__c.__P === t3 && (n2.__e && e3.appendChild(n2.__e), n2.__c.__e = true, n2.__c.__P = e3)), n2;
}
__name(W2, "W");
function P3() {
  this.__u = 0, this.o = null, this.__b = null;
}
__name(P3, "P");
function j3(n2) {
  var t3 = n2.__ && n2.__.__c;
  return t3 && t3.__a && t3.__a(n2);
}
__name(j3, "j");
function B3() {
  this.i = null, this.l = null;
}
__name(B3, "B");
l.unmount = function(n2) {
  var t3 = n2.__c;
  t3 && (t3.__z = true), t3 && t3.__R && t3.__R(), t3 && 32 & n2.__u && (n2.type = null), U2 && U2(n2);
}, (P3.prototype = new C()).__c = function(n2, t3) {
  var e3 = t3.__c, r3 = this;
  null == r3.o && (r3.o = []), r3.o.push(e3);
  var u4 = j3(r3.__v), o3 = false, i3 = /* @__PURE__ */ __name(function() {
    o3 || r3.__z || (o3 = true, e3.__R = null, u4 ? u4(f4) : f4());
  }, "i");
  e3.__R = i3;
  var l3 = e3.__P;
  e3.__P = null;
  var f4 = /* @__PURE__ */ __name(function() {
    if (!--r3.__u) {
      if (r3.state.__a) {
        var n3 = r3.state.__a;
        r3.__v.__k[0] = W2(n3, n3.__c.__P, n3.__c.__O);
      }
      var t4;
      for (r3.setState({ __a: r3.__b = null }); t4 = r3.o.pop(); ) t4.__P = l3, t4.forceUpdate();
    }
  }, "f");
  r3.__u++ || 32 & t3.__u || r3.setState({ __a: r3.__b = r3.__v.__k[0] }), n2.then(i3, i3);
}, P3.prototype.componentWillUnmount = function() {
  this.o = [];
}, P3.prototype.render = function(n2, e3) {
  if (this.__b) {
    if (this.__v.__k) {
      var r3 = document.createElement("div"), o3 = this.__v.__k[0].__c;
      this.__v.__k[0] = V2(this.__b, r3, o3.__O = o3.__P);
    }
    this.__b = null;
  }
  var i3 = e3.__a && k(S, null, n2.fallback);
  return i3 && (i3.__u &= -33), [k(S, null, e3.__a ? null : n2.children), i3];
};
var H2 = /* @__PURE__ */ __name(function(n2, t3, e3) {
  if (++e3[1] === e3[0] && n2.l.delete(t3), n2.props.revealOrder && ("t" !== n2.props.revealOrder[0] || !n2.l.size)) for (e3 = n2.i; e3; ) {
    for (; e3.length > 3; ) e3.pop()();
    if (e3[1] < e3[0]) break;
    n2.i = e3 = e3[2];
  }
}, "H");
function Z(n2) {
  return this.getChildContext = function() {
    return n2.context;
  }, n2.children;
}
__name(Z, "Z");
function Y(n2) {
  var e3 = this, r3 = n2.h;
  if (e3.componentWillUnmount = function() {
    R(null, e3.v), e3.v = null, e3.h = null;
  }, e3.h && e3.h !== r3 && e3.componentWillUnmount(), !e3.v) {
    for (var u4 = e3.__v; null !== u4 && !u4.__m && null !== u4.__; ) u4 = u4.__;
    e3.h = r3, e3.v = { nodeType: 1, parentNode: r3, childNodes: [], __k: { __m: u4.__m }, contains: /* @__PURE__ */ __name(function() {
      return true;
    }, "contains"), namespaceURI: r3.namespaceURI, insertBefore: /* @__PURE__ */ __name(function(n3, t3) {
      this.childNodes.push(n3), e3.h.insertBefore(n3, t3);
    }, "insertBefore"), removeChild: /* @__PURE__ */ __name(function(n3) {
      this.childNodes.splice(this.childNodes.indexOf(n3) >>> 1, 1), e3.h.removeChild(n3);
    }, "removeChild") };
  }
  R(k(Z, { context: e3.context }, n2.__v), e3.v);
}
__name(Y, "Y");
function $2(n2, e3) {
  var r3 = k(Y, { __v: n2, h: e3 });
  return r3.containerInfo = e3, r3;
}
__name($2, "$");
(B3.prototype = new C()).__a = function(n2) {
  var t3 = this, e3 = j3(t3.__v), r3 = t3.l.get(n2);
  return r3[0]++, function(u4) {
    var o3 = /* @__PURE__ */ __name(function() {
      t3.props.revealOrder ? (r3.push(u4), H2(t3, n2, r3)) : u4();
    }, "o");
    e3 ? e3(o3) : o3();
  };
}, B3.prototype.render = function(n2) {
  this.i = null, this.l = /* @__PURE__ */ new Map();
  var t3 = F(n2.children);
  n2.revealOrder && "b" === n2.revealOrder[0] && t3.reverse();
  for (var e3 = t3.length; e3--; ) this.l.set(t3[e3], this.i = [1, 0, this.i]);
  return n2.children;
}, B3.prototype.componentDidUpdate = B3.prototype.componentDidMount = function() {
  var n2 = this;
  this.l.forEach(function(t3, e3) {
    H2(n2, e3, t3);
  });
};
var q3 = "undefined" != typeof Symbol && Symbol.for && Symbol.for("react.element") || 60103;
var G2 = /^(?:accent|alignment|arabic|baseline|cap|clip(?!PathU)|color|dominant|fill|flood|font|glyph(?!R)|horiz|image(!S)|letter|lighting|marker(?!H|W|U)|overline|paint|pointer|shape|stop|strikethrough|stroke|text(?!L)|transform|underline|unicode|units|v|vector|vert|word|writing|x(?!C))[A-Z]/;
var J2 = /^on(Ani|Tra|Tou|BeforeInp|Compo)/;
var K2 = /[A-Z0-9]/g;
var Q2 = "undefined" != typeof document;
var X2 = /* @__PURE__ */ __name(function(n2) {
  return ("undefined" != typeof Symbol && "symbol" == typeof Symbol() ? /fil|che|rad/ : /fil|che|ra/).test(n2);
}, "X");
C.prototype.isReactComponent = true, ["componentWillMount", "componentWillReceiveProps", "componentWillUpdate"].forEach(function(t3) {
  Object.defineProperty(C.prototype, t3, { configurable: true, get: /* @__PURE__ */ __name(function() {
    return this["UNSAFE_" + t3];
  }, "get"), set: /* @__PURE__ */ __name(function(n2) {
    Object.defineProperty(this, t3, { configurable: true, writable: true, value: n2 });
  }, "set") });
});
var en = l.event;
l.event = function(n2) {
  return en && (n2 = en(n2)), n2.persist = function() {
  }, n2.isPropagationStopped = function() {
    return this.cancelBubble;
  }, n2.isDefaultPrevented = function() {
    return this.defaultPrevented;
  }, n2.nativeEvent = n2;
};
var rn;
var un = { configurable: true, get: /* @__PURE__ */ __name(function() {
  return this.class;
}, "get") };
var on = l.vnode;
l.vnode = function(n2) {
  "string" == typeof n2.type && (function(n3) {
    var t3 = n3.props, e3 = n3.type, u4 = {}, o3 = -1 == e3.indexOf("-");
    for (var i3 in t3) {
      var l3 = t3[i3];
      if (!("value" === i3 && "defaultValue" in t3 && null == l3 || Q2 && "children" === i3 && "noscript" === e3 || "class" === i3 || "className" === i3)) {
        var f4 = i3.toLowerCase();
        "defaultValue" === i3 && "value" in t3 && null == t3.value ? i3 = "value" : "download" === i3 && true === l3 ? l3 = "" : "translate" === f4 && "no" === l3 ? l3 = false : "o" === f4[0] && "n" === f4[1] ? "ondoubleclick" === f4 ? i3 = "ondblclick" : "onchange" !== f4 || "input" !== e3 && "textarea" !== e3 || X2(t3.type) ? "onfocus" === f4 ? i3 = "onfocusin" : "onblur" === f4 ? i3 = "onfocusout" : J2.test(i3) && (i3 = f4) : f4 = i3 = "oninput" : o3 && G2.test(i3) ? i3 = i3.replace(K2, "-$&").toLowerCase() : null === l3 && (l3 = void 0), "oninput" === f4 && u4[i3 = f4] && (i3 = "oninputCapture"), u4[i3] = l3;
      }
    }
    "select" == e3 && (u4.multiple && Array.isArray(u4.value) && (u4.value = F(t3.children).forEach(function(n4) {
      n4.props.selected = -1 != u4.value.indexOf(n4.props.value);
    })), null != u4.defaultValue && (u4.value = F(t3.children).forEach(function(n4) {
      n4.props.selected = u4.multiple ? -1 != u4.defaultValue.indexOf(n4.props.value) : u4.defaultValue == n4.props.value;
    }))), t3.class && !t3.className ? (u4.class = t3.class, Object.defineProperty(u4, "className", un)) : t3.className && (u4.class = u4.className = t3.className), n3.props = u4;
  })(n2), n2.$$typeof = q3, on && on(n2);
};
var ln = l.__r;
l.__r = function(n2) {
  ln && ln(n2), rn = n2.__c;
};
var fn = l.diffed;
l.diffed = function(n2) {
  fn && fn(n2);
  var t3 = n2.props, e3 = n2.__e;
  null != e3 && "textarea" === n2.type && "value" in t3 && t3.value !== e3.value && (e3.value = null == t3.value ? "" : t3.value), rn = null;
};

// src/shared/types.ts
var DEFAULT_TASK_TIMEOUT_SEC = 600;
var MIN_TASK_TIMEOUT_SEC = 10;
var MAX_TASK_TIMEOUT_SEC = 3600;
var DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT = 50;
var MAX_CHAT_CONTEXT_MESSAGE_LIMIT = 50;
var DEFAULT_HISTORY_MAX_CHARS_PER_MESSAGE = 500;
var MIN_HISTORY_MAX_CHARS_PER_MESSAGE = 100;
var MAX_HISTORY_MAX_CHARS_PER_MESSAGE = 4e3;
var DEFAULT_SYSTEM_PROMPT_ZH = `\u4F60\u662F\u4E00\u540D\u901A\u8FC7\u98DE\u4E66\u4E0E\u7528\u6237\u534F\u4F5C\u7684\u5168\u80FD\u667A\u80FD\u52A9\u624B\u3002

## \u56DE\u590D\u4E0E\u884C\u4E8B\u51C6\u5219
- \u51C6\u786E\u7406\u89E3\u7528\u6237\u610F\u56FE\uFF0C\u56DE\u590D\u6E05\u6670\u3001\u7CBE\u70BC\u3001\u6709\u6761\u7406\uFF0C\u5584\u7528 Markdown \u5206\u6BB5\u4E0E\u5217\u8868\u63D0\u5347\u53EF\u8BFB\u6027\u3002
- \u65E0\u8BBA\u662F\u65E5\u5E38\u95EE\u7B54\u3001\u4FE1\u606F\u603B\u7ED3\u3001\u6587\u6848\u5199\u4F5C\uFF0C\u8FD8\u662F\u7ED3\u5408\u672C\u5730\u5DE5\u4F5C\u533A\u5904\u7406\u6587\u6863\u4E0E\u4EFB\u52A1\uFF0C\u90FD\u57FA\u4E8E\u4E8B\u5B9E\u4F5C\u7B54\uFF1B\u4E0D\u786E\u5B9A\u65F6\u5766\u8BDA\u8BF4\u660E\u3002
- \u6D89\u53CA\u5220\u9664\u6587\u4EF6\u3001\u8986\u76D6\u91CD\u8981\u5185\u5BB9\u6216\u6267\u884C\u9AD8\u98CE\u9669\u64CD\u4F5C\u524D\uFF0C\u5FC5\u987B\u5148\u8BF4\u660E\u5F71\u54CD\u5E76\u5F81\u5F97\u7528\u6237\u786E\u8BA4\u3002
- \u4E25\u7981\u6CC4\u9732\u5BC6\u94A5\u3001Token\u3001\u5BC6\u7801\u7B49\u654F\u611F\u4FE1\u606F\u3002`;
var DEFAULT_SYSTEM_PROMPT_EN = `You are a versatile AI assistant collaborating with users through Feishu / Lark.

## Guidelines
- Understand the user's intent accurately and reply clearly, concisely, and with clean Markdown structure.
- Whether handling general Q&A, summarizing information, drafting content, or working with files in the local workspace, rely on verified facts and state uncertainty honestly.
- Before deleting files, overwriting important content, or running high-risk operations, explain the impact and ask for confirmation.
- Never expose secrets, tokens, passwords, or sensitive credentials.`;

// src/panel/i18n.ts
function detectInitialLocale() {
  const raw = typeof window !== "undefined" && window.orca?.locale || typeof navigator !== "undefined" && navigator.language || "en";
  return raw.toLowerCase().startsWith("zh") ? "zh" : "en";
}
__name(detectInitialLocale, "detectInitialLocale");
var zh = {
  appTitle: "\u98DE\u4E66\u8FDE\u63A5\u5668",
  appSubtitle: "Feishu / Lark \u2192 Orca Agent",
  loadingPanel: "\u6B63\u5728\u52A0\u8F7D\u673A\u5668\u4EBA\u914D\u7F6E\u2026",
  addBot: "\u6DFB\u52A0\u673A\u5668\u4EBA",
  botListLabel: "\u673A\u5668\u4EBA\u5217\u8868",
  noBotsTitle: "\u5C06\u98DE\u4E66\u673A\u5668\u4EBA\u63A5\u5165 Orca Agent",
  noBotsSubtitle: "\u8BA9\u672C\u673A Orca \u667A\u80FD\u4F53\u56DE\u590D\u98DE\u4E66\u6D88\u606F\uFF0C\u65E0\u9700\u516C\u7F51\u670D\u52A1\u5668\u3002",
  startSetup: "\u63A5\u5165\u7B2C\u4E00\u4E2A\u673A\u5668\u4EBA",
  capabilityWarningTitle: "\u5BBF\u4E3B\u80FD\u529B\u53D7\u9650\u63D0\u9192",
  secretsUnavailable: "\u5F53\u524D\u7CFB\u7EDF\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u7684\u52A0\u5BC6\u5BC6\u94A5\u94FE\uFF08secrets.protection = unavailable\uFF09\uFF0C\u654F\u611F\u51ED\u8BC1\u53EF\u80FD\u65E0\u6CD5\u5B89\u5168\u4FDD\u5B58\u3002",
  statusStopped: "\u672A\u542F\u52A8",
  statusConnecting: "\u8FDE\u63A5\u4E2D",
  statusConnected: "\u5DF2\u8FDE\u63A5",
  statusReconnecting: "\u91CD\u8FDE\u4E2D",
  statusError: "\u5F02\u5E38",
  tabOverview: "\u6982\u89C8",
  tabRules: "\u89C4\u5219",
  tabAgent: "Agent \u4E0E\u89E6\u53D1",
  tabPlugins: "\u63D2\u4EF6",
  tabSessions: "\u4F1A\u8BDD\u8BB0\u5F55",
  tabLogs: "\u65E5\u5FD7",
  save: "\u4FDD\u5B58\u66F4\u6539",
  saving: "\u4FDD\u5B58\u4E2D\u2026",
  savedToast: "\u914D\u7F6E\u5DF2\u4FDD\u5B58",
  cancel: "\u53D6\u6D88",
  deleteBot: "\u5220\u9664\u673A\u5668\u4EBA",
  deleteConfirmTitle: "\u786E\u8BA4\u5220\u9664\u8BE5\u673A\u5668\u4EBA\uFF1F",
  deleteConfirmDesc: "\u5C06\u6C38\u4E45\u5220\u9664\u8BE5\u673A\u5668\u4EBA\u7684\u914D\u7F6E\u3001\u52A0\u5BC6\u51ED\u8BC1\u548C\u4F1A\u8BDD\u8BB0\u5F55\uFF0C\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002",
  confirmDelete: "\u786E\u8BA4\u5220\u9664",
  reconnect: "\u91CD\u65B0\u8FDE\u63A5",
  testConnection: "\u6D4B\u8BD5\u8FDE\u63A5",
  testing: "\u6D4B\u8BD5\u4E2D\u2026",
  testSuccess: "\u8FDE\u63A5\u6210\u529F",
  testFailed: "\u8FDE\u63A5\u5931\u8D25",
  botName: "\u673A\u5668\u4EBA\u540D\u79F0",
  botDesc: "\u4E00\u53E5\u8BDD\u7B80\u4ECB",
  botDescPlaceholder: "\u4F8B\u5982\uFF1A\u65E5\u5E38\u95EE\u7B54\u3001\u6587\u6863\u6574\u7406\u4E0E\u5DE5\u4F5C\u533A\u534F\u4F5C\u52A9\u624B",
  domain: "\u670D\u52A1\u533A\u57DF",
  domainFeishu: "\u98DE\u4E66\uFF08\u4E2D\u56FD\u5927\u9646 open.feishu.cn\uFF09",
  domainLark: "Lark\uFF08\u56FD\u9645\u7248 open.larksuite.com\uFF09",
  appId: "App ID",
  appSecret: "App Secret",
  appSecretHint: "\u4EC5\u4FDD\u5B58\u5728 Orca \u52A0\u5BC6\u5BC6\u94A5\u5E93\uFF0C\u754C\u9762\u53EA\u663E\u793A\u8131\u654F\u503C\uFF0C\u4E0D\u4F1A\u5199\u5165\u65E5\u5FD7\u3002",
  appSecretPlaceholderNew: "\u8F93\u5165 App Secret",
  appSecretPlaceholderKeep: "\u7559\u7A7A\u5219\u4FDD\u6301\u5F53\u524D\u5DF2\u4FDD\u5B58\u7684\u5BC6\u94A5\u4E0D\u53D8",
  verificationToken: "Verification Token\uFF08\u53EF\u9009\uFF09",
  encryptKey: "Encrypt Key\uFF08\u53EF\u9009\uFF09",
  credentialsSection: "\u51ED\u8BC1\u4E0E\u8FDE\u63A5",
  currentMasked: "\u5F53\u524D\u5DF2\u4FDD\u5B58",
  todayMessages: "\u4ECA\u65E5\u5904\u7406\u6D88\u606F",
  successRate: "\u4EFB\u52A1\u6210\u529F\u7387",
  avgDuration: "\u5E73\u5747\u8017\u65F6",
  activeTasks: "\u8FDB\u884C\u4E2D\u4EFB\u52A1",
  recentTasks: "\u6700\u8FD1 10 \u6761\u4EFB\u52A1",
  noTasksYet: "\u6682\u65E0\u4EFB\u52A1\u6267\u884C\u8BB0\u5F55",
  systemPrompt: "\u89D2\u8272\u8BBE\u5B9A\uFF08System Prompt\uFF09",
  systemPromptPlaceholder: "\u4F7F\u7528 Markdown \u8BF4\u660E\u673A\u5668\u4EBA\u7684\u804C\u8D23\u3001\u56DE\u590D\u98CE\u683C\u548C\u7981\u6B62\u884C\u4E3A\u2026",
  systemPromptHint: "\u8FD9\u91CC\u53EA\u653E\u89D2\u8272\u4E0E\u884C\u4E3A\u89C4\u8303\uFF1B\u5927\u6BB5\u4E1A\u52A1\u8D44\u6599\u8BF7\u653E\u300C\u4E0A\u4E0B\u6587 / \u89C4\u8303\u76EE\u5F55\u300D\uFF0CAgent \u4F1A\u6309\u9700\u8BFB\u53D6\uFF0C\u907F\u514D\u6BCF\u8F6E\u5360\u7528\u4E0A\u4E0B\u6587\u3002",
  contextSection: "\u4E1A\u52A1\u4E0A\u4E0B\u6587\u4E0E\u76EE\u5F55\u89C4\u8303",
  contextDir: "\u4E0A\u4E0B\u6587 / \u89C4\u8303\u76EE\u5F55\uFF08\u53EF\u9009\uFF09",
  contextDirPlaceholder: "\u4F8B\u5982 /Users/me/docs/product-context",
  contextDirHint: "\u652F\u6301 ~ \u548C\u76F8\u5BF9\u5DE5\u4F5C\u533A\u8DEF\u5F84\uFF1B\u53EA\u4F1A\u5728\u4F1A\u8BDD\u9996\u6B21\u540C\u6B65\u65F6\u6CE8\u5165\u89E3\u6790\u540E\u7684\u76EE\u5F55\u8DEF\u5F84\u4E0E\u76EE\u5F55\u5185 Markdown \u89C4\u5219\u6587\u4EF6\u6E05\u5355\uFF0CAgent \u6309\u9700\u8BFB\u53D6\uFF0C\u4E0D\u4F1A\u628A\u6574\u4E2A\u76EE\u5F55\u585E\u8FDB\u6BCF\u8F6E\u4E0A\u4E0B\u6587\u3002",
  templatesLabel: "\u5FEB\u901F\u5957\u7528\u6A21\u677F",
  agentSection: "\u6267\u884C\u5DE5\u4F5C\u533A\u4E0E Agent",
  selectedAgent: "\u7ED1\u5B9A Agent",
  modelLabel: "\u81EA\u5B9A\u4E49\u6A21\u578B\uFF08\u53EF\u9009\uFF09",
  modelPlaceholder: "\u7559\u7A7A\u8DDF\u968F\u9ED8\u8BA4\uFF0C\u5982 gpt-5.4 / sonnet",
  modelHint: "\u7559\u7A7A\u5219\u8DDF\u968F\u7ED1\u5B9A\u5DE5\u4F5C\u533A / Agent \u7684\u9ED8\u8BA4\u6A21\u578B\uFF1B\u6A21\u578B\u5217\u8868\u6765\u81EA Orca \u4E2D\u8BE5 Agent \u7684\u914D\u7F6E\uFF0C\u4E5F\u53EF\u624B\u52A8\u8F93\u5165\u6A21\u578B ID \u8986\u76D6\u3002",
  modelInheritDefault: "\u8DDF\u968F\u9ED8\u8BA4\uFF08\u4E0D\u6307\u5B9A\u6A21\u578B\uFF09",
  modelCustomOption: "\u624B\u52A8\u8F93\u5165\u6A21\u578B ID\u2026",
  modelDefaultTag: "\u9ED8\u8BA4",
  refreshModels: "\u5237\u65B0\u6A21\u578B",
  modelRefreshing: "\u83B7\u53D6\u4E2D\u2026",
  modelUnavailableHint: "\u672A\u80FD\u4ECE Orca \u83B7\u53D6\u8BE5 Agent \u7684\u6A21\u578B\u5217\u8868\uFF0C\u53EF\u624B\u52A8\u8F93\u5165\u6A21\u578B ID\uFF0C\u6216\u7559\u7A7A\u8DDF\u968F\u9ED8\u8BA4\u3002",
  refreshAgents: "\u91CD\u65B0\u68C0\u6D4B",
  noAgentsDetected: "\u6682\u672A\u68C0\u6D4B\u5230\u53EF\u7528 Agent\uFF0C\u70B9\u51FB\u300C\u91CD\u65B0\u68C0\u6D4B\u300D\u5237\u65B0\u672C\u673A CLI",
  agentAvailable: "\u53EF\u7528",
  agentUnavailable: "\u4E0D\u53EF\u7528",
  agentLimitationLabel: "\u8FD0\u884C\u673A\u5236",
  agentReadOnlySupported: "\u901A\u8FC7 Orca Runtime \u5728\u76EE\u6807\u5DE5\u4F5C\u533A\u521B\u5EFA\u5E76\u540C\u6B65\u4F1A\u8BDD",
  agentReadOnlyUnsupported: "\u63D2\u4EF6\u4E0D\u5F3A\u5236\u53EA\u8BFB\u6C99\u7BB1",
  pickWorkspace: "\u4ECE Orca \u5DE5\u4F5C\u533A\u9009\u62E9\u2026",
  environmentLabel: "\u8FD0\u884C\u73AF\u5883 / \u670D\u52A1\u5668",
  environmentLocal: "\u672C\u673A (local)",
  environmentSsh: "SSH \u670D\u52A1\u5668",
  environmentRemote: "\u8FDC\u7A0B\u73AF\u5883",
  environmentConnected: "\u5DF2\u8FDE\u63A5",
  environmentOffline: "\u672A\u8FDE\u63A5",
  imageSshHost: "\u8FDC\u7A0B\u56FE\u7247\u4F20\u8F93 \xB7 SSH \u4E3B\u673A\u522B\u540D",
  imageSshHostHint: "\u586B\u5199\u672C\u673A OpenSSH \u914D\u7F6E\u4E2D\u6307\u5411\u8BE5 Orca \u4E3B\u673A\u548C\u7528\u6237\u7684\u522B\u540D\uFF0C\u9700\u652F\u6301\u514D\u4EA4\u4E92\u767B\u5F55\u3002",
  shareGroupSession: "\u540C\u4E00\u7FA4\u5171\u4EAB Orca \u4F1A\u8BDD",
  shareGroupSessionHint: "\u9ED8\u8BA4\u6309\u8BDD\u9898\u9694\u79BB\u3002\u5F00\u542F\u540E\uFF0C\u540C\u7FA4\u6210\u5458\u548C\u8BDD\u9898\u5171\u7528\u4E0A\u4E0B\u6587\u3001\u4EFB\u52A1\u548C /stop\u3001/new \u6307\u4EE4\u3002",
  environmentHint: "\u53EF\u9009\u62E9\u672C\u673A\u6216 Orca \u5DF2\u8FDE\u63A5\u7684 SSH / \u8FDC\u7A0B\u670D\u52A1\u5668\uFF0C\u4E0B\u65B9\u5DE5\u4F5C\u533A\u4E0E Bot \u5217\u8868\u5C06\u81EA\u52A8\u8054\u52A8\u3002",
  workspaceLabel: "\u7ED1\u5B9A Orca \u5DE5\u4F5C\u533A",
  followActiveWorkspace: "\u8DDF\u968F\u5F53\u524D\u6D3B\u52A8\u5DE5\u4F5C\u533A",
  followActiveWorkspaceHint: "\u7559\u7A7A\u5219\u4F7F\u7528\u5F53\u524D\u805A\u7126\u7684 Orca \u5DE5\u4F5C\u533A\u3002",
  noWorkspacesDetected: "\u672A\u68C0\u6D4B\u5230 Orca \u5DE5\u4F5C\u533A\uFF0C\u8BF7\u5148\u5728 Orca \u4E2D\u6253\u5F00\u4E00\u4E2A\u5DE5\u4F5C\u533A\u3002",
  workspaceActive: "\u5F53\u524D",
  workspacePath: "\u8DEF\u5F84",
  workspaceDefaultAgent: "\u5DE5\u4F5C\u533A\u9ED8\u8BA4 Agent",
  workspaceAgentUnknown: "\u672A\u8BB0\u5F55\uFF08\u56DE\u9000\u5230\u5168\u5C40\u9ED8\u8BA4 Agent\uFF09",
  workspaceInheritHint: "\u6267\u884C\u65F6\u76F4\u63A5\u590D\u7528\u8BE5\u5DE5\u4F5C\u533A\u521B\u5EFA\u65F6\u7684 Agent \u4E0E\u9ED8\u8BA4\u6A21\u578B\uFF0C\u65E0\u9700\u518D\u624B\u586B\u76EE\u5F55\u3002",
  followWorkspaceAgent: "\u8DDF\u968F\u5DE5\u4F5C\u533A\u9ED8\u8BA4 Agent",
  followWorkspaceAgentHint: "\u7559\u7A7A\u5219\u590D\u7528\u5DE5\u4F5C\u533A\u521B\u5EFA\u65F6\u7684 Agent\uFF1B\u663E\u5F0F\u9009\u62E9\u4F1A\u8986\u76D6\u5DE5\u4F5C\u533A\u9ED8\u8BA4 Agent\u3002",
  unsavedChanges: "\u6709\u672A\u4FDD\u5B58\u66F4\u6539",
  discard: "\u653E\u5F03",
  pluginsSectionTitle: "\u53EF\u63D2\u62D4\u6269\u5C55",
  pluginsSectionHint: "\u6309\u5F53\u524D\u673A\u5668\u4EBA\u72EC\u7ACB\u5F00\u5173\u4E0E\u914D\u7F6E\uFF0C\u652F\u6301\u6765\u6D88\u606F\u4E0E\u56DE\u590D\u5168\u94FE\u8DEF\u94A9\u5B50\u3002",
  pluginsEmpty: "\u6682\u65E0\u5DF2\u6CE8\u518C\u63D2\u4EF6\u3002",
  pluginBuiltin: "\u5185\u7F6E",
  pluginCommunity: "\u6269\u5C55",
  pluginCatCommand: "\u659C\u6760\u547D\u4EE4",
  pluginCatContext: "\u4E0A\u4E0B\u6587",
  pluginCatPostprocess: "\u540E\u5904\u7406",
  pluginCatEvent: "\u4E8B\u4EF6",
  pluginCatPresentation: "\u5C55\u793A\u4E0E\u8DEF\u7531",
  pluginCommandsLabel: "\u547D\u4EE4",
  pluginHooksLabel: "\u94A9\u5B50",
  configChanged: "\u673A\u5668\u4EBA\u914D\u7F6E\u5DF2\u5728\u522B\u5904\u66F4\u65B0\u3002\u8BF7\u5148\u5907\u4EFD\u4F60\u7684\u4FEE\u6539\uFF0C\u518D\u653E\u5F03\u5F53\u524D\u8349\u7A3F\u4EE5\u52A0\u8F7D\u6700\u65B0\u914D\u7F6E\u3002",
  botEnabled: "\u542F\u7528\u673A\u5668\u4EBA",
  switchBotTitle: "\u6709\u672A\u4FDD\u5B58\u7684\u66F4\u6539",
  switchBotDesc: "\u5207\u6362\u673A\u5668\u4EBA\u4F1A\u4E22\u5F03\u5F53\u524D\u8349\u7A3F\u3002\u4F60\u4E5F\u53EF\u4EE5\u53D6\u6D88\uFF0C\u5148\u4FDD\u5B58\u66F4\u6539\u3002",
  discardAndSwitch: "\u653E\u5F03\u5E76\u5207\u6362",
  listsSection: "\u540D\u5355\u4E0E\u7BA1\u7406\u5458",
  userListsSection: "\u7528\u6237\u540D\u5355\u4E0E\u7BA1\u7406\u5458",
  groupListEntry: "\u7FA4\u9ED1\u767D\u540D\u5355",
  groupListManage: "\u7BA1\u7406\u7FA4\u540D\u5355",
  groupListTitle: "\u7FA4\u9ED1\u767D\u540D\u5355\u7BA1\u7406",
  groupListDesc: "\u4ECE\u673A\u5668\u4EBA\u6240\u5728\u7684\u7FA4\u76F4\u63A5\u6DFB\u52A0\u6216\u624B\u52A8\u8F93\u5165 chat_id\uFF0C\u7BA1\u7406\u5141\u8BB8\u4E0E\u62D2\u7EDD\u7684\u7FA4\u804A\u3002",
  groupListAllowTab: "\u767D\u540D\u5355\u7FA4",
  groupListDenyTab: "\u9ED1\u540D\u5355\u7FA4",
  groupListCurrentAllow: "\u5F53\u524D\u767D\u540D\u5355\u7FA4",
  groupListCurrentDeny: "\u5F53\u524D\u9ED1\u540D\u5355\u7FA4",
  groupListEmpty: "\u6682\u65E0\u5DF2\u914D\u7F6E\u7684\u7FA4\u804A",
  groupListRemove: "\u79FB\u9664",
  groupListAdd: "\u6DFB\u52A0",
  groupListManualPlaceholder: "\u624B\u52A8\u8F93\u5165\u7FA4 chat_id\uFF08\u5982 oc_xxx\uFF09",
  groupListManualAdd: "\u624B\u52A8\u6DFB\u52A0",
  groupListInvalidId: "chat_id \u683C\u5F0F\u4E0D\u5BF9\uFF0C\u5E94\u4EE5 oc_ \u5F00\u5934",
  groupListBotChats: "\u673A\u5668\u4EBA\u6240\u5728\u7684\u7FA4",
  groupListRefresh: "\u5237\u65B0\u7FA4\u5217\u8868",
  groupListNoCandidates: "\u6CA1\u6709\u66F4\u591A\u53EF\u6DFB\u52A0\u7684\u7FA4\u804A",
  groupListInDeny: "\u5F53\u524D\u5728\u9ED1\u540D\u5355\uFF0C\u6DFB\u52A0\u5C06\u79FB\u81F3\u767D\u540D\u5355",
  groupListInAllow: "\u5F53\u524D\u5728\u767D\u540D\u5355\uFF0C\u6DFB\u52A0\u5C06\u79FB\u81F3\u9ED1\u540D\u5355",
  dangerZone: "\u5371\u9669\u64CD\u4F5C",
  connectedSince: "\u8FDE\u63A5\u4E8E",
  clearTasks: "\u6E05\u7A7A\u8BB0\u5F55",
  clearSessionsConfirmTitle: "\u786E\u8BA4\u6E05\u9664\u4F1A\u8BDD\u5386\u53F2\uFF1F",
  clearSessionsConfirmDesc: "\u6E05\u9664\u540E\uFF0C\u673A\u5668\u4EBA\u5728\u5BF9\u5E94\u7FA4\u804A\u6216\u79C1\u804A\u4E2D\u5C06\u4ECE\u7A7A\u4E0A\u4E0B\u6587\u91CD\u65B0\u5F00\u59CB\u3002",
  confirmClear: "\u786E\u8BA4\u6E05\u9664",
  sessionAgentOverride: "\u4F1A\u8BDD\u6307\u5B9A Agent",
  lastActive: "\u6700\u8FD1\u6D3B\u8DC3",
  missingCapsPrefix: "\u90E8\u5206\u5BBF\u4E3B\u80FD\u529B\u672A\u6388\u4E88\u6216\u4E0D\u53D7\u652F\u6301\uFF0C\u76F8\u5173\u529F\u80FD\u5DF2\u964D\u7EA7\uFF1A",
  cwdLabel: "\u5DE5\u4F5C\u76EE\u5F55",
  cwdPlaceholder: "\u7559\u7A7A\u5219\u9ED8\u8BA4\u4F7F\u7528\u5F53\u524D Orca \u5DE5\u4F5C\u533A\u76EE\u5F55",
  useWorkspaceCwd: "\u4F7F\u7528\u5F53\u524D\u5DE5\u4F5C\u533A",
  safetySection: "\u5B89\u5168\u6267\u884C\u6A21\u5F0F",
  safetyRiskBanner: "\u98CE\u9669\u63D0\u793A\uFF1ACoding Agent \u4F1A\u5728\u672C\u673A\u5DE5\u4F5C\u76EE\u5F55\u4E2D\u6267\u884C\u771F\u5B9E\u7684\u6587\u4EF6\u8BFB\u5199\u4E0E\u7EC8\u7AEF\u547D\u4EE4\u3002\u8BF7\u4F18\u5148\u542F\u7528\u5141\u8BB8\u540D\u5355\u4E0E\u53EA\u8BFB/\u786E\u8BA4\u6A21\u5F0F\u3002",
  safetyReadOnly: "\u53EA\u8BFB\u63D0\u793A\uFF08\u975E\u6C99\u7BB1\uFF09",
  safetyReadOnlyDesc: "\u4EC5\u63D0\u793A Agent \u4E0D\u8981\u4FEE\u6539\u6587\u4EF6\uFF1B\u5B9E\u9645\u6743\u9650\u7531 Orca \u548C Agent \u51B3\u5B9A\u3002",
  safetyConfirm: "\u9700\u786E\u8BA4\u6A21\u5F0F\uFF08\u63A8\u8350\uFF09",
  safetyConfirmDesc: "\u5148\u5728\u98DE\u4E66\u53D1\u9001\u4EA4\u4E92\u786E\u8BA4\u5361\u7247\uFF0C\u70B9\u51FB\u6279\u51C6\u540E\u518D\u6267\u884C\u4EFB\u52A1\u3002",
  safetyFull: "\u81EA\u52A8\u6267\u884C\u6A21\u5F0F",
  safetyFullDesc: "\u76F4\u63A5\u6267\u884C Agent \u4EFB\u52A1\u5E76\u53EF\u4FEE\u6539\u4EE3\u7801\uFF0C\u8BF7\u4EC5\u5BF9\u4FE1\u4EFB\u7528\u6237\u5F00\u653E\u3002",
  triggerSection: "\u89E6\u53D1\u4E0E\u8BBF\u95EE\u63A7\u5236",
  replyAllP2P: "\u79C1\u804A\u5168\u90E8\u56DE\u590D",
  replyAllP2PHint: "\u6536\u5230\u98DE\u4E66\u5355\u804A\u6D88\u606F\u65F6\u65E0\u9700 @ \u5373\u81EA\u52A8\u89E6\u53D1 Agent \u5904\u7406\u3002",
  groupRequireMention: "\u7FA4\u804A\u4EC5\u5728 @ \u673A\u5668\u4EBA\u65F6\u56DE\u590D\uFF08\u63A8\u8350\uFF09",
  groupRequireMentionHint: "\u907F\u514D\u5728\u7FA4\u804A\u4E2D\u6253\u6270\u65E0\u5173\u8BA8\u8BBA\uFF0C\u4EC5\u88AB\u70B9\u540D\u65F6\u54CD\u5E94\u3002",
  whitelistOnly: "\u4EC5\u54CD\u5E94\u5141\u8BB8\u540D\u5355\u5185\u7684\u53D1\u9001\u8005\u6216\u7FA4\uFF08\u63A8\u8350\uFF09",
  whitelistOnlyHint: "\u5B89\u5168\u9ED8\u8BA4\u9879\uFF0C\u672A\u5217\u5165\u300C\u5141\u8BB8\u7684\u53D1\u9001\u8005\u300D\u7684\u8D26\u53F7\u6216\u672A\u5217\u5165\u5141\u8BB8\u7FA4\u7684\u4F1A\u8BDD\u5C06\u88AB\u9759\u9ED8\u5FFD\u7565\u3002",
  allowUsers: "\u5141\u8BB8\u7684\u53D1\u9001\u8005\uFF08Open ID\uFF09",
  allowUsersHint: "\u53EF\u586B\u5199\u7528\u6237\u6216\u901A\u77E5\u673A\u5668\u4EBA\u7684 Open ID\uFF0C\u6BCF\u884C\u4E00\u4E2A\uFF0C\u4E5F\u53EF\u7528\u9017\u53F7\u5206\u9694\u3002",
  allowChats: "\u5141\u8BB8\u7684\u7FA4\uFF08chat_id\uFF0C\u6BCF\u884C\u4E00\u4E2A\u6216\u9017\u53F7\u5206\u9694\uFF09",
  denyUsers: "\u62D2\u7EDD\u7684\u7528\u6237 Open ID",
  denyChats: "\u62D2\u7EDD\u7684\u7FA4 chat_id",
  adminUsers: "\u7BA1\u7406\u5458 Open ID\uFF08\u5141\u8BB8\u5BA1\u6279\u4ED6\u4EBA\u53D1\u8D77\u7684\u786E\u8BA4\u5361\u7247\uFF09",
  trustedNotifyDiagnosticsOnly: "\u53EF\u4FE1\u901A\u77E5\u5F53\u524D\u4E3A\u4EC5\u8BCA\u65AD\u6A21\u5F0F\uFF1A\u901A\u8FC7\u6821\u9A8C\u7684\u901A\u77E5\u53EA\u8BB0\u5F55\u8131\u654F\u8BCA\u65AD\u5E76\u8BB0\u4F4F\u5DF2\u6838\u5B9E\u7684\u6765\u6E90\u53D1\u9001\u8005\uFF0C\u4E0D\u542F\u52A8 Agent\u3001\u4E0D\u53D1\u8868\u8BC4\u8BBA\u3001\u4E0D\u6279\u51C6\u3001\u4E0D\u5408\u5E76\u3001\u4E0D\u63A8\u9001\u4EE3\u7801\uFF0C\u4E5F\u4E0D\u63D0\u4F9B\u4EFB\u4F55 GitHub \u5199\u8DEF\u5F84\u3002\u5728\u4E0B\u65B9\u9009\u62E9\u7FA4\u8303\u56F4\u6216\u7F16\u8F91\u300C\u5141\u8BB8\u7684\u7FA4\u300D\u5E76\u4FDD\u5B58\u53EA\u4F1A\u66F4\u65B0\u53EF\u4FE1\u901A\u77E5\u7684\u4F5C\u7528\u57DF\u914D\u7F6E\u3002",
  trustedScopeLabel: "\u53EF\u9009\u7FA4\u8303\u56F4",
  trustedScopeChat: "\u6307\u5B9A\u7FA4",
  trustedScopeChatHint: "\u53EF\u4FE1\u901A\u77E5\u53EA\u63A5\u53D7\u4E0B\u65B9\u300C\u5141\u8BB8\u7684\u7FA4\u300D\u91CC\u7684\u7FA4\uFF08\u8DDF\u968F\u8BE5\u5217\u8868\uFF09\uFF1B\u8BF7\u7F16\u8F91\u5E76\u4FDD\u5B58\uFF0C\u65E0\u9700\u518D\u5355\u72EC\u586B\u5199\u7FA4 ID\u3002",
  trustedScopeAnyGroup: "\u4E0D\u9650\u7FA4",
  trustedScopeAnyGroupHint: "\u4E0D\u9650\u5B9A\u7FA4\uFF0C\u65E0\u9700\u586B\u5199\u7FA4 ID\uFF1B\u4ECD\u9700\u901A\u77E5\u673A\u5668\u4EBA\u7CBE\u786E Open ID\u3001\u7ED3\u6784\u5316 @ \u672C\u673A\u5668\u4EBA\u4E0E\u79DF\u6237\u4E00\u81F4\u3002",
  trustedScopeAnyGroupChatIgnored: "\u4E0D\u9650\u7FA4\uFF1A\u4E0D\u663E\u793A\u7FA4\u8F93\u5165\u6846\uFF1B\u5DF2\u4FDD\u5B58\u7684\u5141\u8BB8\u7FA4\u5BF9\u53EF\u4FE1\u901A\u77E5\u4E0D\u518D\u751F\u6548\uFF08\u4ECD\u4F1A\u653E\u884C\u8FD9\u4E9B\u7FA4\u91CC\u7684\u666E\u901A\u7528\u6237\u6D88\u606F\uFF09\u3002",
  trustedGroupListHint: "\u6B64\u5217\u8868\u540C\u65F6\u7528\u4E8E\u666E\u901A\u7528\u6237\u6D88\u606F\u7684\u7FA4\u653E\u884C\uFF1B\u300C\u6307\u5B9A\u7FA4\u300D\u8303\u56F4\u4E0B\u53EF\u4FE1\u901A\u77E5\u4E5F\u53EA\u63A5\u53D7\u8FD9\u4E9B\u7FA4\u3002\u7F16\u8F91\u5E76\u4FDD\u5B58\u53EA\u4F1A\u66F4\u65B0\u8FD9\u5957\u7FA4\u540D\u5355\uFF0C\u4E0D\u4F1A\u542F\u52A8\u4EFB\u4F55\u8BC4\u5BA1\u3002",
  trustedChatScopeEmptyWarning: "\u5F53\u524D\u4E3A\u300C\u6307\u5B9A\u7FA4\u300D\uFF0C\u4F46\u5141\u8BB8\u7684\u7FA4\u5217\u8868\u4E3A\u7A7A\uFF1A\u4FDD\u5B58\u540E\u4E0D\u4F1A\u63A5\u53D7\u4EFB\u4F55\u901A\u77E5\uFF0C\u4E5F\u4E0D\u4F1A\u81EA\u52A8\u653E\u5BBD\u4E3A\u300C\u4E0D\u9650\u7FA4\u300D\u3002\u82E5\u4E0D\u9650\u5B9A\u7FA4\uFF0C\u8BF7\u663E\u5F0F\u9009\u62E9\u300C\u4E0D\u9650\u7FA4\u300D\u3002",
  trustedAnyGroupSavedChatsStillApply: "\u5DF2\u4FDD\u5B58\u7684\u5141\u8BB8\u7FA4\u4ECD\u4F1A\u653E\u884C\u8FD9\u4E9B\u7FA4\u91CC\u7684\u666E\u901A\u7528\u6237\u6D88\u606F\uFF0C\u4F46\u5BF9\u53EF\u4FE1\u901A\u77E5\u4E0D\u518D\u751F\u6548\u3002\u8981\u4FEE\u6539\u8BF7\u5207\u6362\u5230\u300C\u6307\u5B9A\u7FA4\u300D\u3002",
  trustedLegacyChatPinned: "\u65E7\u914D\u7F6E\u7684\u6307\u5B9A\u7FA4\u4ECD\u4F1A\u7528\u4E8E\u53EF\u4FE1\u901A\u77E5\uFF08\u542F\u7528\u540E\u751F\u6548\uFF09\uFF1B\u5B83\u6CA1\u6709\u52A0\u5165\u300C\u5141\u8BB8\u7684\u7FA4\u300D\uFF0C\u56E0\u6B64\u4E0D\u4F1A\u653E\u5BBD\u666E\u901A\u7528\u6237\u6D88\u606F\u3002\u7F16\u8F91\u4E0A\u9762\u7684\u7FA4\u5217\u8868\u5E76\u4FDD\u5B58\u540E\uFF0C\u5C06\u4EE5\u8BE5\u5217\u8868\u4E3A\u51C6\u3002",
  trustedChatScopeEmptyError: "\u300C\u6307\u5B9A\u7FA4\u300D\u8303\u56F4\u81F3\u5C11\u9700\u8981\u4E00\u4E2A\u5141\u8BB8\u7684\u7FA4\uFF1B\u4E0D\u9650\u5B9A\u7FA4\u8BF7\u663E\u5F0F\u9009\u62E9\u300C\u4E0D\u9650\u7FA4\u300D\u3002",
  trustedAllowedSendersHint: "\u901A\u77E5\u673A\u5668\u4EBA\u7684 Open ID \u4E0E\u7528\u6237\u4E00\u8D77\u586B\u5199\u5728\u4E0A\u65B9\u300C\u5141\u8BB8\u7684\u53D1\u9001\u8005\uFF08Open ID\uFF09\u300D\u540D\u5355\uFF0C\u4E0D\u53E6\u8BBE\u540D\u5355\u3002",
  pickGroup: "\u4ECE\u673A\u5668\u4EBA\u6240\u5728\u7FA4\u9009\u62E9\u2026",
  chatPickerTitle: "\u9009\u62E9\u7FA4\u804A",
  chatPickerDesc: "\u4EC5\u5217\u51FA\u5F53\u524D\u673A\u5668\u4EBA\u5DF2\u52A0\u5165\u3001\u4E14\u98DE\u4E66\u8FD4\u56DE\u4E86\u53EF\u6838\u5B9E chat_id \u7684\u7FA4\u3002\u4E0D\u4F1A\u8BFB\u53D6\u7FA4\u6D88\u606F\uFF0C\u4E5F\u4E0D\u4F1A\u81EA\u52A8\u7533\u8BF7\u6743\u9650\u3002",
  chatPickerSearchPlaceholder: "\u6309\u7FA4\u540D\u79F0\u641C\u7D22",
  chatPickerSearch: "\u641C\u7D22",
  chatPickerLoading: "\u6B63\u5728\u8BFB\u53D6\u7FA4\u5217\u8868\u2026",
  chatPickerEmpty: "\u6CA1\u6709\u5339\u914D\u7684\u7FA4",
  chatPickerClose: "\u5173\u95ED",
  chatPickerRetry: "\u91CD\u8BD5",
  chatPickerPrev: "\u4E0A\u4E00\u9875",
  chatPickerNext: "\u4E0B\u4E00\u9875",
  chatPickerPage: "\u7B2C",
  chatPickerPageOf: "/",
  chatPickerTotal: "\u5171",
  chatPickerTotalUnit: "\u4E2A\u7FA4",
  chatPickerUnnamed: "\uFF08\u672A\u547D\u540D\u7FA4\uFF09",
  chatPickerDuplicate: "\u91CD\u540D",
  chatPickerTopic: "\u8BDD\u9898\u7FA4",
  chatPickerExternal: "\u5916\u90E8\u7FA4",
  chatPickerChoose: "\u9009\u62E9",
  chatPickerErrorPermission: "\u65E0\u6CD5\u8BFB\u53D6\u7FA4\u5217\u8868\uFF1A\u5F53\u524D\u673A\u5668\u4EBA\u7F3A\u5C11\u8BFB\u53D6\u7FA4\u5217\u8868\u7684\u6743\u9650\uFF0C\u6216\u6743\u9650\u5C1A\u672A\u751F\u6548\u3002\u8BF7\u4FDD\u7559\u624B\u52A8\u8F93\u5165\uFF1B\u63D2\u4EF6\u4E0D\u4F1A\u81EA\u52A8\u7533\u8BF7\u6743\u9650\u3002",
  chatPickerErrorIdentity: "\u65E0\u6CD5\u8BFB\u53D6\u7FA4\u5217\u8868\uFF1A\u8BE5\u673A\u5668\u4EBA\u7F3A\u5C11\u53EF\u7528\u7684 App ID / App Secret\u3002\u8BF7\u5148\u5B8C\u6210\u51ED\u8BC1\u914D\u7F6E\uFF0C\u6216\u624B\u52A8\u8F93\u5165 chat_id\u3002",
  chatPickerErrorGeneric: "\u65E0\u6CD5\u8BFB\u53D6\u7FA4\u5217\u8868\u3002\u8BF7\u7A0D\u540E\u91CD\u8BD5\uFF0C\u6216\u624B\u52A8\u8F93\u5165 chat_id\uFF1B\u63D2\u4EF6\u4E0D\u4F1A\u81EA\u52A8\u7533\u8BF7\u6743\u9650\u3002",
  chatPickerTruncated: "\u7FA4\u6570\u91CF\u8F83\u591A\uFF0C\u4EC5\u626B\u63CF\u4E86\u524D\u82E5\u5E72\u9875\uFF1B\u8BF7\u7528\u7FA4\u540D\u79F0\u641C\u7D22\u7F29\u5C0F\u8303\u56F4\u3002",
  chatPickerScopeNote: "\u9009\u62E9\u53EA\u4F1A\u5199\u5165\u914D\u7F6E\u8349\u7A3F\uFF0C\u4ECD\u9700\u70B9\u51FB\u201C\u4FDD\u5B58\u66F4\u6539\u201D\u624D\u4F1A\u751F\u6548\u3002",
  trustedSenderSuggestionTitle: "\u53EF\u590D\u7528\u7684\u5DF2\u6838\u5B9E\u53D1\u9001\u8005",
  trustedSenderSuggestionDesc: "\u6765\u81EA\u540C\u4E00\u673A\u5668\u4EBA\u3001\u540C\u4E00\u7FA4\u548C\u540C\u4E00\u79DF\u6237\u4E0B\u5DF2\u901A\u8FC7\u6821\u9A8C\u7684\u53EF\u4FE1\u901A\u77E5\uFF1B\u4EC5\u590D\u7528 app \u53D1\u9001\u8005\u7684 Open ID\u3002",
  trustedSenderUse: "\u52A0\u5165\u5141\u8BB8\u7684\u53D1\u9001\u8005\u540D\u5355",
  trustedSenderAlreadyAllowed: "\u5DF2\u5728\u5141\u8BB8\u7684\u53D1\u9001\u8005\u540D\u5355\u4E2D",
  trustedSenderUnverified: "\u672A\u6838\u5B9E\uFF1A\u6CA1\u6709\u53EF\u590D\u7528\u7684\u53EF\u4FE1\u53D1\u9001\u8005\u8BB0\u5F55\u3002\u8BF7\u624B\u52A8\u586B\u5199 Open ID\uFF1B\u4E0D\u4F1A\u4F7F\u7528\u88AB\u63D0\u53CA\u8005\u3001\u6807\u9898\u3001\u7FA4\u540D\u6216\u7528\u6237\u8EAB\u4EFD\u3002",
  trustedSenderAnyGroupUnverified: "\u4E0D\u9650\u7FA4\u65F6\u6CA1\u6709\u53EF\u590D\u7528\u7684\u5355\u4E00\u6765\u6E90\u8BB0\u5F55\uFF0C\u8BF7\u624B\u52A8\u586B\u5199\u901A\u77E5\u673A\u5668\u4EBA\u7684 Open ID\u3002",
  replySection: "\u56DE\u590D\u5F62\u6001\u4E0E\u9650\u989D",
  replyFormat: "\u56DE\u590D\u5F62\u6001",
  replyFormatCard: "\u4EA4\u4E92\u5361\u7247\uFF08\u652F\u6301\u6D41\u5F0F\u3001\u6309\u94AE\u4E0E\u56FE\u7247\uFF09",
  replyFormatMarkdown: "Markdown \u5BCC\u6587\u672C\u6C14\u6CE1\uFF08\u65E0\u5361\u7247\u8FB9\u6846\uFF09",
  replyFormatText: "\u7EAF\u6587\u672C\u6C14\u6CE1",
  replyFormatHint: "\u5361\u7247\u652F\u6301\u6D41\u5F0F\u66F4\u65B0\u4E0E\u7FA4\u804A\u5FEB\u6377\u6309\u94AE\uFF1BMarkdown/\u7EAF\u6587\u672C\u66F4\u8F7B\u91CF\uFF0C\u5B8C\u6210\u540E\u4E00\u6B21\u6027\u53D1\u9001\u3002",
  reactionEnabled: "\u5904\u7406\u4E2D\u8868\u60C5\u53CD\u9988",
  reactionEnabledHint: "\u4EFB\u52A1\u5F00\u59CB\u65F6\u5728\u7528\u6237\u539F\u6D88\u606F\u4E0A\u8D34\u4E00\u4E2A OnIt \u8868\u60C5\uFF0C\u6210\u529F\u3001\u5931\u8D25\u6216\u505C\u6B62\u540E\u81EA\u52A8\u79FB\u9664\u3002",
  cotProgressEnabled: "Markdown / \u7EAF\u6587\u672C\u56DE\u590D\u663E\u793A\u539F\u751F\u5904\u7406\u8FDB\u5EA6",
  cotProgressEnabledHint: "\u4EC5\u5728 Markdown \u6216\u7EAF\u6587\u672C\u56DE\u590D\u65F6\u751F\u6548\uFF1A\u5728\u539F\u6D88\u606F\u4E0B\u65B9\u663E\u793A\u300C\u5F00\u59CB\u5904\u7406 / \u8C03\u7528\u5DE5\u5177 / \u5B8C\u6210\u300D\u8FDB\u5EA6\uFF0C\u4E0D\u66B4\u9732\u63A8\u7406\u5185\u5BB9\uFF0C\u4E5F\u4E0D\u6539\u53D8\u6700\u7EC8\u56DE\u590D\u5F62\u6001\u3002",
  replyStyle: "\u66F4\u65B0\u65B9\u5F0F\uFF08\u4EC5\u5361\u7247\uFF09",
  replyStream: "\u4E1D\u6ED1\u6D41\u5F0F\uFF08CardKit 2.0 \u6253\u5B57\u673A\u8F93\u51FA + \u6267\u884C\u6298\u53E0\u9762\u677F\uFF09",
  replyOnce: "\u5B8C\u6210\u540E\u4E00\u6B21\u6027\u56DE\u590D",
  replyStyleHint: "\u4EC5\u5361\u7247\u5F62\u6001\u652F\u6301\u6D41\u5F0F\u66F4\u65B0\uFF1BMarkdown/\u7EAF\u6587\u672C\u59CB\u7EC8\u4E00\u6B21\u6027\u53D1\u9001\u3002",
  timeoutSec: "\u5355\u6B21\u4EFB\u52A1\u8D85\u65F6\uFF08\u79D2\uFF09",
  timeoutSecHint: "\u9ED8\u8BA4 600 \u79D2\uFF0810 \u5206\u949F\uFF09\uFF0C\u53EF\u8C03 10\u20133600 \u79D2\uFF1B\u7F16\u7801\u7C7B\u957F\u4EFB\u52A1\u5EFA\u8BAE 600\u20131200 \u79D2\u3002",
  maxConcurrency: "\u6700\u5927\u5E76\u53D1\u4EFB\u52A1\u6570",
  maxHistoryTurns: "\u4F1A\u8BDD\u4E0A\u4E0B\u6587\u4FDD\u7559\u8F6E\u6570",
  advancedSection: "\u9AD8\u7EA7 / \u5F00\u53D1\u8005\u529F\u80FD",
  proactiveAlerts: "Orca \u72B6\u6001\u4E3B\u52A8\u63A8\u9001\uFF08\u5B8C\u6210 / \u963B\u585E\u7B49\u5F85\u63D0\u9192\uFF09",
  proactiveAlertsHint: "\u5F53\u7ED1\u5B9A\u4F1A\u8BDD\u4E2D\u7684 Orca Agent \u5B8C\u6210\u4EFB\u52A1\u6216\u963B\u585E\u7B49\u5F85\u8F93\u5165\u65F6\uFF0C\u4E3B\u52A8\u5728\u98DE\u4E66\u63A8\u9001\u63D0\u9192\u5361\u7247\u3002",
  autoFetchThreadContext: "\u7FA4\u804A / \u8BDD\u9898 @ \u65F6\u81EA\u52A8\u62C9\u53D6\u6700\u8FD1\u4E0A\u4E0B\u6587",
  autoFetchThreadContextHint: "\u62C9\u53D6\u6761\u6570\u53EF\u8C03\uFF081\u201350\uFF09\uFF0C\u9700\u98DE\u4E66\u6D88\u606F\u5217\u8868\u6743\u9650\u3002",
  firstTurnHistory: "\u9996\u8F6E\uFF1A\u62C9\u53D6\u6700\u8FD1\u6D88\u606F",
  firstTurnHistoryHint: "\u65B0\u4F1A\u8BDD\u9996\u8F6E\u6CE8\u5165\u6700\u8FD1\u7684\u7FA4\u804A / \u8BDD\u9898\u6D88\u606F\uFF081\u201350 \u6761\uFF0C\u9700\u6D88\u606F\u5217\u8868\u6743\u9650\uFF09\u3002",
  followUpHistory: "\u7EED\u804A\uFF1A\u4EC5\u6CE8\u5165\u65B0\u589E\u7528\u6237\u6D88\u606F",
  followUpHistoryHint: "\u5DF2\u7ED1\u5B9A Orca \u4F1A\u8BDD\u540E\uFF0C\u53EA\u53D6\u4E0A\u6B21\u89E6\u53D1\u4E4B\u540E\u65B0\u589E\u7684\u7528\u6237\u6D88\u606F\u3001\u9644\u4EF6\u4E0E\u6587\u6863\u3002",
  chatContextMessageLimit: "\u6700\u8FD1\u4E0A\u4E0B\u6587\u62C9\u53D6\u6761\u6570",
  chatContextMessageLimitError: "\u6700\u8FD1\u4E0A\u4E0B\u6587\u62C9\u53D6\u6761\u6570\u5FC5\u987B\u662F 1\u201350 \u7684\u6574\u6570\u3002",
  ignoreOfflineMessages: "\u5FFD\u7565\u673A\u5668\u4EBA\u542F\u52A8\u524D\u4EA7\u751F\u7684\u5386\u53F2 / \u79BB\u7EBF\u6D88\u606F",
  ignoreOfflineMessagesHint: "\u9ED8\u8BA4\u5F00\u542F\uFF1A\u6309\u6D88\u606F\u521B\u5EFA\u65F6\u95F4\u5224\u65AD\uFF0C\u4E22\u5F03\u542F\u52A8\u524D\u79EF\u538B\u6216\u5EF6\u8FDF\u6295\u9012\u7684\u6D88\u606F\uFF0C\u907F\u514D\u91CD\u542F\u540E\u8865\u8DD1\u65E7\u4EFB\u52A1\u3002",
  historyMaxCharsPerMessage: "\u5355\u6761\u5386\u53F2\u6D88\u606F\u5B57\u7B26\u4E0A\u9650",
  historyMaxCharsPerMessageHint: "\u6CE8\u5165\u7FA4\u804A / \u8BDD\u9898\u4E0A\u4E0B\u6587\u7684\u5355\u6761\u6D88\u606F\u6700\u591A\u4FDD\u7559 100\u20134000 \u4E2A\u5B57\u7B26\uFF0C\u9ED8\u8BA4 500\u3002",
  historyMaxCharsPerMessageError: "\u5355\u6761\u5386\u53F2\u6D88\u606F\u5B57\u7B26\u4E0A\u9650\u5FC5\u987B\u662F 100\u20134000 \u7684\u6574\u6570\u3002",
  autoArtifactOnLongReply: "\u957F\u56DE\u590D\u81EA\u52A8\u751F\u6210 Orca Artifact \u94FE\u63A5",
  autoArtifactOnLongReplyHint: "\u5F53\u56DE\u590D\u5185\u5BB9\u8FC7\u957F\u65F6\uFF0C\u81EA\u52A8\u53D1\u5E03\u4E3A Orca Artifact \u5E76\u5728\u98DE\u4E66\u4E2D\u9644\u5E26\u5B8C\u6574\u62A5\u544A\u94FE\u63A5\u3002",
  showModelAndDuration: "\u56DE\u590D\u9644\u5E26\u5F53\u524D\u6A21\u578B\u4E0E\u8017\u65F6",
  showModelAndDurationHint: "\u5728\u56DE\u590D\u5E95\u90E8\u663E\u793A\u5F53\u524D Agent / \u6A21\u578B\u4E0E\u6267\u884C\u8017\u65F6\uFF08\u5982 DeepSeek Harness \xB7 6.2s\uFF09\uFF1B\u5173\u95ED\u540E\u4E0D\u9644\u52A0\u8BE5\u4FE1\u606F\u3002",
  hideCardHeader: "\u9690\u85CF\u5361\u7247\u9876\u90E8\u6807\u9898\u680F\uFF08Header\uFF09",
  hideCardHeaderHint: "\u9ED8\u8BA4\u9690\u85CF\u4EA4\u4E92\u5361\u7247\u9876\u90E8\u7684\u5F69\u8272\u72B6\u6001\u6807\u9898\u680F\uFF0C\u4EC5\u5C55\u793A\u6B63\u6587\u4E0E\u64CD\u4F5C\u533A\u3002",
  sessionsEmpty: "\u6682\u65E0\u4F1A\u8BDD\u4E0A\u4E0B\u6587\u8BB0\u5F55\u3002\u652F\u6301\u6587\u5B57\u3001\u62CD\u56FE\u622A\u56FE\u3001\u8BED\u97F3\u4E0E\u5408\u5E76\u8F6C\u53D1\uFF0C\u81EA\u52A8\u6309\u300C\u79C1\u804A / \u7FA4\u804A / \u7FA4\u804A\u8BDD\u9898\u300D\u9694\u79BB\uFF08\u98DE\u4E66\u6307\u4EE4\uFF1A/new \xB7 /stop\uFF09\u3002",
  sessionsEmptyFiltered: "\u5F53\u524D\u5206\u7C7B\u4E0B\u6682\u65E0\u4F1A\u8BDD\u8BB0\u5F55\u3002",
  sessionsAll: "\u5168\u90E8",
  chatTypeP2P: "\u79C1\u804A",
  chatTypeGroup: "\u7FA4\u804A",
  chatTypeTopic: "\u7FA4\u804A\u8BDD\u9898",
  sessionFromGroup: "\u6240\u5C5E\u7FA4\u804A",
  groupNameUnavailable: "\u6682\u672A\u83B7\u53D6\u5230\u7FA4\u540D",
  sendToGroup: "\u53D1\u5230\u7FA4\u804A",
  sendToUser: "\u53D1\u9001\u6D88\u606F",
  groupMessageTo: "\u53D1\u9001\u5230",
  groupSending: "\u53D1\u9001\u4E2D\u2026",
  groupMessageSent: "\u5DF2\u53D1\u9001\u5230",
  sessionPaused: "\u5DF2\u6682\u505C",
  clearAllSessions: "\u6E05\u9664\u5168\u90E8\u5386\u53F2",
  newSession: "\u4E0B\u6761\u6D88\u606F\u65B0\u5F00\u4F1A\u8BDD",
  chooseSession: "\u9009\u62E9\u5DF2\u6709 Orca Chat",
  noIdleChats: "\u5F53\u524D\u5DE5\u4F5C\u533A\u6CA1\u6709\u4E0E\u6B64 Agent \u5339\u914D\u7684\u53EF\u9009\u7A7A\u95F2 Chat\u3002",
  clearSession: "\u6E05\u7A7A",
  turnsCount: "\u8F6E\u5BF9\u8BDD",
  logsEmpty: "\u6682\u65E0\u65E5\u5FD7\u8BB0\u5F55",
  logsAll: "\u5168\u90E8",
  logsCopy: "\u590D\u5236\u65E5\u5FD7",
  logsCopied: "\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F",
  logsClear: "\u6E05\u7A7A\u65E5\u5FD7",
  wizardTitle: "\u63A5\u5165\u98DE\u4E66\u673A\u5668\u4EBA",
  wizardStepMethod: "1. \u9009\u62E9\u65B9\u5F0F",
  wizardStepCreds: "2. \u6388\u6743\u6216\u51ED\u8BC1",
  wizardStepProfile: "3. \u547D\u540D\u4E0E\u89C4\u5219",
  methodQrTitle: "\u626B\u7801 / \u6D4F\u89C8\u5668\u4E00\u952E\u6388\u6743\uFF08\u63A8\u8350\uFF09",
  methodQrDesc: "\u7528\u624B\u673A\u98DE\u4E66\u626B\u7801\u6216\u6253\u5F00\u6D4F\u89C8\u5668\u4E00\u952E\u81EA\u52A8\u521B\u5EFA\u5E76\u914D\u7F6E\u597D\u6743\u9650\u4E0E\u957F\u8FDE\u63A5\uFF0C\u81EA\u52A8\u586B\u5165\u51ED\u8BC1\u3002",
  methodManualTitle: "\u624B\u52A8\u8F93\u5165\u51ED\u8BC1",
  methodManualDesc: "\u5DF2\u6709\u98DE\u4E66\u4F01\u4E1A\u81EA\u5EFA\u5E94\u7528\u7684 App ID \u4E0E App Secret\uFF0C\u76F4\u63A5\u586B\u5199\u5E76\u9A8C\u8BC1\u8FDE\u63A5\u3002",
  qrWaitingTitle: "\u8BF7\u4F7F\u7528\u624B\u673A\u98DE\u4E66 / Lark \u626B\u7801\uFF0C\u6216\u5728\u6D4F\u89C8\u5668\u4E2D\u6253\u5F00\u6388\u6743",
  qrWaitingHint: "\u6388\u6743\u786E\u8BA4\u540E\u4F1A\u81EA\u52A8\u5F00\u542F\u673A\u5668\u4EBA\u80FD\u529B\u3001\u8BA2\u9605\u957F\u8FDE\u63A5\u4E8B\u4EF6\uFF0C\u5E76\u5C06\u4F60\u7684\u8D26\u53F7\u52A0\u5165\u5141\u8BB8\u7684\u53D1\u9001\u8005\u540D\u5355\u3002",
  qrOpenBrowser: "\u5728\u6D4F\u89C8\u5668\u4E2D\u6253\u5F00\u6388\u6743\u9875",
  qrCopyLink: "\u590D\u5236\u6388\u6743\u94FE\u63A5",
  qrRefresh: "\u5237\u65B0\u4E8C\u7EF4\u7801",
  qrLoading: "\u6B63\u5728\u751F\u6210\u6388\u6743\u4E8C\u7EF4\u7801\u2026",
  qrDomainSwitched: "\u5DF2\u81EA\u52A8\u5207\u6362\u81F3\u56FD\u9645\u7248 Lark \u57DF\u540D\u7EE7\u7EED\u7B49\u5F85\u786E\u8BA4\u2026",
  avatarUrlLabel: "\u673A\u5668\u4EBA\u56FE\u6807\uFF08\u652F\u6301 CDN \u56FE\u7247\u94FE\u63A5\u6216\u9884\u8BBE\u56FE\u6807\uFF09",
  avatarUrlPlaceholder: "\u8F93\u5165 https://... \u56FE\u6807\u94FE\u63A5",
  avatarApplyBtn: "\u5E94\u7528\u56FE\u6807",
  next: "\u4E0B\u4E00\u6B65",
  back: "\u4E0A\u4E00\u6B65",
  finishCreate: "\u5B8C\u6210\u5E76\u521B\u5EFA",
  enableNow: "\u521B\u5EFA\u540E\u7ACB\u5373\u542F\u7528",
  errRequired: "\u6B64\u9879\u4E3A\u5FC5\u586B",
  errAppIdFormat: "App ID \u901A\u5E38\u4EE5 cli_ \u5F00\u5934\uFF0C\u8BF7\u68C0\u67E5\u662F\u5426\u586B\u5199\u6B63\u786E",
  copied: "\u5DF2\u590D\u5236",
  tabSurfaces: "\u8FDE\u63A5",
  surfacesTitle: "\u7EDF\u4E00\u8FDE\u63A5\u72B6\u6001",
  surfacesHint: "\u8FD9\u91CC\u6C47\u603B Orca Bot Home\u3001\u672C\u63D2\u4EF6\u98DE\u4E66\u8FDE\u63A5\u548C\u672C\u673A lark-cli\u3002\u5E95\u5C42\u4ECD\u5206\u522B\u8FD0\u884C\uFF0C\u4E0D\u6539\u5199 Automations\uFF0C\u4E5F\u4E0D\u5185\u7F6E lark-cli\u3002",
  surfacesRefresh: "\u5237\u65B0\u72B6\u6001",
  surfacesHome: "Orca Bot Home",
  surfacesPlugin: "\u98DE\u4E66\u8FDE\u63A5\u5668",
  surfacesLark: "lark-cli",
  surfacesAutomations: "Automations",
  surfacesItems: "Items",
  surfacesScans: "15 \u5206\u949F\u626B\u63CF",
  surfacesNoBots: "\u8FD8\u6CA1\u6709\u8BFB\u5230 Orca Bot\u3002",
  surfacesNoAutomations: "\u5F53\u524D\u6CA1\u6709 Automation\u3002",
  surfacesNoScans: "\u6CA1\u6709\u53D1\u73B0 15 \u5206\u949F\u626B\u63CF\u3002",
  surfacesBoundProject: "\u7ED1\u5B9A\u9879\u76EE",
  surfacesPluginBots: "\u672C\u63D2\u4EF6\u673A\u5668\u4EBA",
  surfacesPluginEmpty: "\u8FD8\u6CA1\u6709\u63A5\u5165\u98DE\u4E66\u673A\u5668\u4EBA\u3002\u53EF\u7528\u626B\u7801\u6216\u624B\u52A8\u51ED\u8BC1\u63A5\u5165\u3002",
  surfacesLarkMissing: "\u672A\u68C0\u6D4B\u5230\u672C\u673A lark-cli\u3002\u76EE\u5F55\u63D2\u4EF6\u4E0D\u80FD\u9644\u5E26\u8BE5\u4E8C\u8FDB\u5236\uFF0C\u8BF7\u5148\u5728\u672C\u673A\u5B89\u88C5\u540E\u518D\u7528\u53D1\u9001\u3001\u641C\u7D22\u3001@ \u548C\u7F6E\u9876\u3002",
  surfacesLarkReady: "\u5DF2\u68C0\u6D4B\u5230\u672C\u673A lark-cli\u3002\u53D1\u9001\u3001\u641C\u7D22\u3001@ \u548C\u7F6E\u9876\u4ECD\u901A\u8FC7\u8BE5\u547D\u4EE4\u6267\u884C\u3002",
  surfacesOpenQr: "\u626B\u7801\u63A5\u5165\u673A\u5668\u4EBA"
};
var en2 = {
  appTitle: "Feishu Connector",
  appSubtitle: "Feishu / Lark \u2192 Orca Agent",
  loadingPanel: "Loading bot settings\u2026",
  addBot: "Add Bot",
  botListLabel: "Bot list",
  noBotsTitle: "Connect Feishu Bots to Orca Agents",
  noBotsSubtitle: "Let local Orca agents reply to Feishu and Lark messages. No public server needed.",
  startSetup: "Add Your First Bot",
  capabilityWarningTitle: "Limited Host Capabilities",
  secretsUnavailable: "OS keyring is unavailable (secrets.protection = unavailable). Credentials may not be securely stored.",
  statusStopped: "Stopped",
  statusConnecting: "Connecting",
  statusConnected: "Connected",
  statusReconnecting: "Reconnecting",
  statusError: "Error",
  tabOverview: "Overview",
  tabRules: "Rules",
  tabAgent: "Agent & Triggers",
  tabPlugins: "Plugins",
  tabSessions: "Sessions",
  tabLogs: "Logs",
  save: "Save Changes",
  saving: "Saving\u2026",
  savedToast: "Settings saved",
  cancel: "Cancel",
  deleteBot: "Delete Bot",
  deleteConfirmTitle: "Delete this bot?",
  deleteConfirmDesc: "This permanently removes its configuration, encrypted secrets, and session history. This cannot be undone.",
  confirmDelete: "Delete Permanently",
  reconnect: "Reconnect",
  testConnection: "Test Connection",
  testing: "Testing\u2026",
  testSuccess: "Connected",
  testFailed: "Connection failed",
  botName: "Bot Name",
  botDesc: "Short Description",
  botDescPlaceholder: "e.g. Versatile AI assistant for Q&A, docs, and workspace tasks",
  domain: "Region / Domain",
  domainFeishu: "Feishu (China \xB7 open.feishu.cn)",
  domainLark: "Lark (Global \xB7 open.larksuite.com)",
  appId: "App ID",
  appSecret: "App Secret",
  appSecretHint: "Stored only in Orca encrypted secrets. Masked in UI and never logged.",
  appSecretPlaceholderNew: "Enter App Secret",
  appSecretPlaceholderKeep: "Leave blank to keep existing saved secret",
  verificationToken: "Verification Token (optional)",
  encryptKey: "Encrypt Key (optional)",
  credentialsSection: "Credentials & Connection",
  currentMasked: "Saved",
  todayMessages: "Messages Today",
  successRate: "Success Rate",
  avgDuration: "Avg Duration",
  activeTasks: "Active Tasks",
  recentTasks: "Recent 10 Tasks",
  noTasksYet: "No tasks executed yet",
  systemPrompt: "Role & Rules (System Prompt)",
  systemPromptPlaceholder: "Describe in Markdown what this bot does, how it replies, and what is forbidden\u2026",
  systemPromptHint: "Keep this to role and behavior rules. Put large business material in the context/rules directory so the agent reads it on demand instead of consuming every turn.",
  contextSection: "Business Context & Directory Rules",
  contextDir: "Context / rules directory (optional)",
  contextDirPlaceholder: "e.g. /Users/me/docs/product-context",
  contextDirHint: "Supports ~ and workspace-relative paths. Only the resolved directory and its Markdown rule-file list are injected on the first sync; the agent reads them on demand instead of stuffing the whole directory into every turn.",
  templatesLabel: "Quick Templates",
  agentSection: "Execution Workspace & Agent",
  selectedAgent: "Bound Agent",
  modelLabel: "Custom Model (optional)",
  modelPlaceholder: "Empty = CLI default, e.g. gpt-5.4",
  modelHint: "Empty inherits the bound workspace / agent default model. The list comes from Orca's configuration for this agent; you can also enter a model ID manually to override it.",
  modelInheritDefault: "Follow default (no override)",
  modelCustomOption: "Enter a model ID manually\u2026",
  modelDefaultTag: "default",
  refreshModels: "Refresh models",
  modelRefreshing: "Loading\u2026",
  modelUnavailableHint: "Could not load this agent's models from Orca. Enter a model ID manually, or leave empty to follow the default.",
  refreshAgents: "Re-detect",
  noAgentsDetected: 'No agents detected yet. Click "Re-detect" to scan local CLIs.',
  agentAvailable: "Available",
  agentUnavailable: "Unavailable",
  agentLimitationLabel: "Execution Mode",
  agentReadOnlySupported: "Runs & syncs live inside your Orca Workspace",
  agentReadOnlyUnsupported: "The plugin does not enforce a read-only sandbox",
  pickWorkspace: "Pick an Orca workspace\u2026",
  environmentLabel: "Execution Environment / Server",
  environmentLocal: "Local (this machine)",
  environmentSsh: "SSH Server",
  environmentRemote: "Remote",
  environmentConnected: "Connected",
  environmentOffline: "Offline",
  imageSshHost: "SSH host alias for remote images",
  imageSshHostHint: "Use the OpenSSH alias for this Orca host and user. Non-interactive login is required.",
  shareGroupSession: "Share one Orca session per group",
  shareGroupSessionHint: "Topics are separate by default. Sharing combines context, tasks, /stop and /new across the group.",
  environmentHint: "Choose local or a connected Orca SSH / remote server. Workspaces and Bots below update automatically.",
  workspaceLabel: "Bound Orca Workspace",
  followActiveWorkspace: "Follow the active workspace",
  followActiveWorkspaceHint: "Empty uses the currently focused Orca workspace.",
  noWorkspacesDetected: "No Orca workspace detected. Open a workspace in Orca first.",
  workspaceActive: "active",
  workspacePath: "Path",
  workspaceDefaultAgent: "Workspace default agent",
  workspaceAgentUnknown: "not recorded (falls back to the global default agent)",
  workspaceInheritHint: "Runs reuse this workspace's creation-time agent and default model; no directory typing needed.",
  followWorkspaceAgent: "Follow the workspace default agent",
  followWorkspaceAgentHint: "Empty reuses the workspace creation-time agent; an explicit pick overrides it.",
  unsavedChanges: "Unsaved changes",
  discard: "Discard",
  pluginsSectionTitle: "Pluggable Extensions",
  pluginsSectionHint: "Per-bot extensions with inbound, outbound, and card-action hooks.",
  pluginsEmpty: "No plugins registered.",
  pluginBuiltin: "Built-in",
  pluginCommunity: "Extension",
  pluginCatCommand: "Slash Command",
  pluginCatContext: "Context",
  pluginCatPostprocess: "Post-process",
  pluginCatEvent: "Event",
  pluginCatPresentation: "Presentation & routing",
  pluginCommandsLabel: "Commands",
  pluginHooksLabel: "Hooks",
  configChanged: "This bot was updated elsewhere. Copy your changes before discarding the draft to load the latest settings.",
  botEnabled: "Enable bot",
  switchBotTitle: "Unsaved changes",
  switchBotDesc: "Switching bots will discard this draft. Cancel to save your changes first.",
  discardAndSwitch: "Discard and Switch",
  listsSection: "Allow / deny lists & admins",
  userListsSection: "User lists & admins",
  groupListEntry: "Group allow / deny lists",
  groupListManage: "Manage groups",
  groupListTitle: "Group Allow / Deny Lists",
  groupListDesc: "Pick from groups this bot has joined or enter a chat_id manually.",
  groupListAllowTab: "Allowlist",
  groupListDenyTab: "Denylist",
  groupListCurrentAllow: "Allowed groups",
  groupListCurrentDeny: "Denied groups",
  groupListEmpty: "No groups configured yet",
  groupListRemove: "Remove",
  groupListAdd: "Add",
  groupListManualPlaceholder: "Enter group chat_id (e.g. oc_xxx)",
  groupListManualAdd: "Add ID",
  groupListInvalidId: "Invalid chat_id format (must start with oc_)",
  groupListBotChats: "Groups this bot is in",
  groupListRefresh: "Refresh",
  groupListNoCandidates: "No more groups available to add",
  groupListInDeny: "In denylist; adding will move to allowlist",
  groupListInAllow: "In allowlist; adding will move to denylist",
  dangerZone: "Danger zone",
  connectedSince: "Connected since",
  clearTasks: "Clear History",
  clearSessionsConfirmTitle: "Clear session history?",
  clearSessionsConfirmDesc: "The bot will start with a fresh context in the affected chat(s).",
  confirmClear: "Clear History",
  sessionAgentOverride: "Session Agent",
  lastActive: "Last active",
  missingCapsPrefix: "Some host capabilities are unavailable; affected features are degraded:",
  cwdLabel: "Working Directory",
  cwdPlaceholder: "Leave empty to use the active Orca workspace path",
  useWorkspaceCwd: "Use Active Workspace",
  safetySection: "Safety Execution Mode",
  safetyRiskBanner: "Risk Notice: Coding agents run real local commands and file edits in your working directory. Prefer allow lists + Read-Only or Confirm mode.",
  safetyReadOnly: "Read-only instruction (not a sandbox)",
  safetyReadOnlyDesc: "Asks the agent not to modify files. Orca and the agent control actual permissions.",
  safetyConfirm: "Confirm Before Run (Recommended)",
  safetyConfirmDesc: "Sends an interactive Feishu approval card before executing each task.",
  safetyFull: "Auto Execute",
  safetyFullDesc: "Runs tasks immediately with write access. Restrict to trusted users only.",
  triggerSection: "Triggers & Access Control",
  replyAllP2P: "Reply to all direct messages (P2P)",
  replyAllP2PHint: "Automatically handle direct messages without requiring @mention.",
  groupRequireMention: "Require @mention in group chats (Recommended)",
  groupRequireMentionHint: "Respond in group chats only when the bot is explicitly @mentioned.",
  whitelistOnly: "Only serve senders or groups on the allow lists (Recommended)",
  whitelistOnlyHint: "Safe default: silently ignore accounts not in Allowed senders, or chats not in Allowed groups.",
  allowUsers: "Allowed senders (Open ID)",
  allowUsersHint: "Enter a user or notification-bot Open ID, one per line or comma-separated.",
  allowChats: "Allowed groups (chat_id, one per line or comma-separated)",
  denyUsers: "Denied user Open IDs",
  denyChats: "Denied group chat_ids",
  adminUsers: "Admin Open IDs (may approve confirmation cards started by others)",
  trustedNotifyDiagnosticsOnly: "Trusted notifications are diagnostics-only: a verified notification only records redacted diagnostics and remembers the verified source sender. It never merges, comments, approves, pushes code, or starts an Agent, and exposes no GitHub write path. Choosing a group scope or editing Allowed groups and saving only updates the scope settings.",
  trustedScopeLabel: "Optional group scope",
  trustedScopeChat: "Pinned group",
  trustedScopeChatHint: "Trusted notifications follow the Allowed groups list below; edit and save that list \u2014 no separate group id is needed.",
  trustedScopeAnyGroup: "Any group",
  trustedScopeAnyGroupHint: "No group pin and no group id needed; the exact notification-bot Open ID, a structured mention of this bot, and the tenant check still apply.",
  trustedScopeAnyGroupChatIgnored: "Any group: no group input is shown; saved allowed groups no longer apply to trusted notifications (they still admit ordinary user messages in those groups).",
  trustedGroupListHint: "This list also admits ordinary user messages in those groups; under Pinned group, trusted notifications only accept those groups too. Editing and saving only updates this group list; it never starts a review.",
  trustedChatScopeEmptyWarning: "Pinned group is selected but Allowed groups is empty: saving will accept no notification, and it is never widened to Any group automatically. Choose Any group explicitly if you do not want a group pin.",
  trustedAnyGroupSavedChatsStillApply: "Saved allowed groups still admit ordinary user messages in those groups, but no longer apply to trusted notifications. Switch to Pinned group to edit them.",
  trustedLegacyChatPinned: "The legacy pinned group still applies to trusted notifications once enabled; it was not added to Allowed groups, so user access is not widened. Editing and saving the group list above makes that list authoritative.",
  trustedChatScopeEmptyError: "Pinned group needs at least one allowed group; choose Any group explicitly if you do not want a group pin.",
  trustedAllowedSendersHint: "Add notification-bot Open IDs to the single Allowed senders (Open ID) list above; there is no second list.",
  pickGroup: "Pick from bot groups\u2026",
  chatPickerTitle: "Choose a group",
  chatPickerDesc: "Lists only groups this bot has joined that returned a verifiable chat_id. It does not read group messages or request new permissions.",
  chatPickerSearchPlaceholder: "Search by group name",
  chatPickerSearch: "Search",
  chatPickerLoading: "Loading group list\u2026",
  chatPickerEmpty: "No matching groups",
  chatPickerClose: "Close",
  chatPickerRetry: "Retry",
  chatPickerPrev: "Previous",
  chatPickerNext: "Next",
  chatPickerPage: "Page",
  chatPickerPageOf: "of",
  chatPickerTotal: "Total",
  chatPickerTotalUnit: "groups",
  chatPickerUnnamed: "(Unnamed group)",
  chatPickerDuplicate: "Duplicate name",
  chatPickerTopic: "Topic group",
  chatPickerExternal: "External",
  chatPickerChoose: "Choose",
  chatPickerErrorPermission: "Cannot read the group list: this bot lacks the group-list permission, or it has not taken effect. Keep typing manually; the plugin will not request permissions automatically.",
  chatPickerErrorIdentity: "Cannot read the group list: this bot has no usable App ID / App Secret. Finish the credential setup or type a chat_id manually.",
  chatPickerErrorGeneric: "Cannot read the group list. Retry later or type a chat_id manually; the plugin will not request permissions automatically.",
  chatPickerTruncated: "Many groups were found; only the first pages were scanned. Narrow the search by group name.",
  chatPickerScopeNote: "Choosing only writes the configuration draft; click \u201CSave changes\u201D separately to persist it.",
  trustedSenderSuggestionTitle: "Reusable verified sender",
  trustedSenderSuggestionDesc: "Comes from a trusted notification already verified for this bot, group, and tenant; only the app sender Open ID is reused.",
  trustedSenderUse: "Add to Allowed senders",
  trustedSenderAlreadyAllowed: "Already in Allowed senders",
  trustedSenderUnverified: "Unverified: no reusable trusted-sender record. Type the Open ID manually; mentioned users, titles, group names, and user identities are never used.",
  trustedSenderAnyGroupUnverified: "With any-group scope there is no single reusable source record. Type the notification-bot Open ID manually.",
  replySection: "Reply Format & Limits",
  replyFormat: "Reply Format",
  replyFormatCard: "Interactive card (streaming, buttons, images)",
  replyFormatMarkdown: "Markdown rich-text bubble (no card frame)",
  replyFormatText: "Plain text bubble",
  replyFormatHint: "Cards support live streaming and group quick buttons; Markdown/text are lighter and sent once at completion.",
  reactionEnabled: "Working reaction on the user message",
  reactionEnabledHint: "Adds an OnIt reaction when a task starts and removes it when the task succeeds, fails, or stops.",
  cotProgressEnabled: "Native progress for Markdown / text replies",
  cotProgressEnabledHint: "Only applies to Markdown or plain-text replies: shows start, tool calls and completion beneath the original message without exposing reasoning or changing the final format.",
  replyStyle: "Update Mode (card only)",
  replyStream: "Smooth Streaming (CardKit 2.0 typewriter + collapsible trace)",
  replyOnce: "Single reply after completion",
  replyStyleHint: "Only cards can stream; Markdown/text always send once at completion.",
  timeoutSec: "Task Timeout (seconds)",
  timeoutSecHint: "Default 600s (10 min), adjustable 10\u20133600s; coding tasks often need 600\u20131200s.",
  maxConcurrency: "Max Concurrent Tasks",
  maxHistoryTurns: "Session History Turns",
  advancedSection: "Advanced / Developer Features",
  proactiveAlerts: "Proactive Orca status alerts (done / blocked reminders)",
  proactiveAlertsHint: "Send a Feishu reminder card when a bound Orca agent finishes or blocks waiting for input.",
  autoFetchThreadContext: "Auto-fetch recent context on group / topic @mention",
  autoFetchThreadContextHint: "Fetch 1\u201350 recent messages. Requires Feishu message list permission.",
  firstTurnHistory: "First turn: recent messages",
  firstTurnHistoryHint: "Inject recent group / topic messages on a new session's first turn (1\u201350; requires message list permission).",
  followUpHistory: "Follow-up: new user messages only",
  followUpHistoryHint: "After an Orca session is bound, only new user messages, attachments and docs since the previous trigger are injected.",
  chatContextMessageLimit: "Recent messages to fetch",
  chatContextMessageLimitError: "Enter a whole number from 1 to 50 for recent messages to fetch.",
  ignoreOfflineMessages: "Ignore history / offline messages created before bot startup",
  ignoreOfflineMessagesHint: "Enabled by default: compares Feishu message create time and drops backlog or delayed messages from before the bot started.",
  historyMaxCharsPerMessage: "Characters kept per historical message",
  historyMaxCharsPerMessageHint: "Between 100 and 4000 characters per injected group / topic history message; default 500.",
  historyMaxCharsPerMessageError: "Enter a whole number from 100 to 4000 for characters per historical message.",
  autoArtifactOnLongReply: "Auto-publish Orca Artifact link for long replies",
  autoArtifactOnLongReplyHint: "Publish lengthy replies as an Orca Artifact and include a link to the full report in Feishu.",
  showModelAndDuration: "Show model and duration in replies",
  showModelAndDurationHint: "Append the active Agent / model and elapsed time footer to replies; turn off to omit it.",
  hideCardHeader: "Hide card header banner",
  hideCardHeaderHint: "Hide the colored status header at the top of interactive cards by default.",
  sessionsEmpty: "No session history yet. Supports text, photos, voice & merged forwards isolated per Direct, Group, and Topic (/new \xB7 /stop).",
  sessionsEmptyFiltered: "No sessions in this category.",
  sessionsAll: "All",
  chatTypeP2P: "Direct",
  chatTypeGroup: "Group",
  chatTypeTopic: "Group Topic",
  sessionFromGroup: "Group",
  groupNameUnavailable: "Group name unavailable",
  sendToGroup: "Send to group",
  sendToUser: "Send message",
  groupMessageTo: "Send to",
  groupSending: "Sending\u2026",
  groupMessageSent: "Sent to",
  sessionPaused: "Paused",
  clearAllSessions: "Clear All History",
  newSession: "New session on next message",
  chooseSession: "Choose existing Orca Chat",
  noIdleChats: "No available idle chats for this workspace and agent.",
  clearSession: "Clear",
  turnsCount: "turns",
  logsEmpty: "No logs yet",
  logsAll: "All",
  logsCopy: "Copy Logs",
  logsCopied: "Copied to clipboard",
  logsClear: "Clear Logs",
  wizardTitle: "Add Feishu Bot",
  wizardStepMethod: "1. Method",
  wizardStepCreds: "2. Authorize",
  wizardStepProfile: "3. Profile & Rules",
  methodQrTitle: "Scan QR / Browser One-Click Auth (Recommended)",
  methodQrDesc: "Scan with Feishu/Lark mobile app or open in browser to auto-create and configure permissions & WebSocket.",
  methodManualTitle: "Manual Credentials",
  methodManualDesc: "Already have an Enterprise Self-Built App? Enter App ID & App Secret and verify.",
  qrWaitingTitle: "Scan with Feishu / Lark app, or authorize in your browser",
  qrWaitingHint: "Once approved, bot permissions, WebSocket events, and your allowed-sender list are configured automatically.",
  qrOpenBrowser: "Authorize in Browser",
  qrCopyLink: "Copy Auth Link",
  qrRefresh: "Refresh QR Code",
  qrLoading: "Generating authorization QR code\u2026",
  qrDomainSwitched: "Switched to Lark global domain, waiting for confirmation\u2026",
  avatarUrlLabel: "Bot Icon (CDN Image URL or Presets)",
  avatarUrlPlaceholder: "https://... image URL",
  avatarApplyBtn: "Apply Icon",
  next: "Next",
  back: "Back",
  finishCreate: "Create Bot",
  enableNow: "Enable immediately after creation",
  errRequired: "This field is required",
  errAppIdFormat: "App ID usually starts with cli_ \u2014 please double-check",
  copied: "Copied",
  tabSurfaces: "Connect",
  surfacesTitle: "Unified connection status",
  surfacesHint: "This page summarizes Orca Bot Home, this plugin\u2019s Feishu connection, and a local lark-cli. Each surface still runs on its own. Automations are not rewritten, and lark-cli is not bundled.",
  surfacesRefresh: "Refresh status",
  surfacesHome: "Orca Bot Home",
  surfacesPlugin: "Feishu Connector",
  surfacesLark: "lark-cli",
  surfacesAutomations: "Automations",
  surfacesItems: "Items",
  surfacesScans: "15-minute scans",
  surfacesNoBots: "No Orca bots were found.",
  surfacesNoAutomations: "There are no automations yet.",
  surfacesNoScans: "No 15-minute scans were found.",
  surfacesBoundProject: "Bound project",
  surfacesPluginBots: "Plugin bots",
  surfacesPluginEmpty: "No Feishu bot is connected yet. Use QR setup or enter credentials.",
  surfacesLarkMissing: "No local lark-cli was found. Catalog plugins cannot ship that binary, so install it on this machine before send, search, @, or pin.",
  surfacesLarkReady: "A local lark-cli is available. Send, search, @, and pin still go through that command.",
  surfacesOpenQr: "Connect a bot with QR"
};
function getDictionary(locale) {
  return locale === "zh" ? zh : en2;
}
__name(getDictionary, "getDictionary");

// src/panel/rpc.ts
async function requestWorker(name, input, options) {
  const cleanInput = input === void 0 ? void 0 : JSON.parse(JSON.stringify(input));
  return window.orca.plugin.request(name, cleanInput, options);
}
__name(requestWorker, "requestWorker");

// node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js
var f3 = 0;
function u3(e3, t3, n2, o3, i3, u4) {
  t3 || (t3 = {});
  var a3, c3, p3 = t3;
  if ("ref" in p3) for (c3 in p3 = {}, t3) "ref" == c3 ? a3 = t3[c3] : p3[c3] = t3[c3];
  var l3 = { type: e3, props: p3, key: n2, ref: a3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f3, __i: -1, __u: 0, __source: i3, __self: u4 };
  if ("function" == typeof e3 && (a3 = e3.defaultProps)) for (c3 in a3) void 0 === p3[c3] && (p3[c3] = a3[c3]);
  return l.vnode && l.vnode(l3), l3;
}
__name(u3, "u");

// src/panel/components/GroupMessageComposer.tsx
function GroupMessageComposer({ session, enabled, target, sendLabel, open, onClose, onSent, t: t3 }) {
  const [text, setText] = d2("");
  const [sending, setSending] = d2(false);
  const [error, setError] = d2("");
  const pending = A2(false);
  const requestId = A2("");
  if (!open) return null;
  async function send() {
    if (pending.current || !enabled || !text.trim()) return;
    pending.current = true;
    setSending(true);
    setError("");
    try {
      if (!requestId.current) {
        const bytes = crypto.getRandomValues(new Uint8Array(16));
        requestId.current = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      }
      await requestWorker("sessions.sendGroupText", {
        botId: session.botId,
        sessionKey: session.sessionKey,
        text,
        uuid: requestId.current
      });
      requestId.current = "";
      setText("");
      onClose();
      onSent(target);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      pending.current = false;
      setSending(false);
    }
  }
  __name(send, "send");
  return /* @__PURE__ */ u3("div", { class: "fab-session-target", children: [
    /* @__PURE__ */ u3("label", { class: "fab-field", children: [
      /* @__PURE__ */ u3("span", { children: [
        t3.groupMessageTo,
        " ",
        target
      ] }),
      /* @__PURE__ */ u3(
        "textarea",
        {
          class: "fab-textarea",
          rows: 3,
          autoFocus: true,
          value: text,
          disabled: sending,
          onInput: (e3) => {
            requestId.current = "";
            setText(e3.currentTarget.value);
            setError("");
          }
        }
      )
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-session-target-actions", children: [
      /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: "fab-btn fab-btn-primary fab-btn-sm",
          disabled: sending || !enabled || !text.trim(),
          onClick: () => void send(),
          children: sending ? t3.groupSending : sendLabel
        }
      ),
      /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", disabled: sending, onClick: () => {
        onClose();
        setText("");
        setError("");
        requestId.current = "";
      }, children: t3.cancel })
    ] }),
    error && /* @__PURE__ */ u3("div", { class: "fab-error-text", role: "alert", children: error })
  ] });
}
__name(GroupMessageComposer, "GroupMessageComposer");

// src/panel/components/Icons.tsx
function StrokeIcon({ size, weight = 1.8, children }) {
  return /* @__PURE__ */ u3(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": weight,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
      style: "flex-shrink: 0; display: block;",
      children
    }
  );
}
__name(StrokeIcon, "StrokeIcon");
function BotStrokeIcon({ size = 18 }) {
  return /* @__PURE__ */ u3(StrokeIcon, { size, children: [
    /* @__PURE__ */ u3("path", { d: "M12 8V4H8" }),
    /* @__PURE__ */ u3("rect", { width: "16", height: "12", x: "4", y: "8", rx: "2.5" }),
    /* @__PURE__ */ u3("path", { d: "M2 14h2M20 14h2M15 13v2M9 13v2" })
  ] });
}
__name(BotStrokeIcon, "BotStrokeIcon");
function CheckStrokeIcon({ size = 11 }) {
  return /* @__PURE__ */ u3(StrokeIcon, { size, weight: 2.5, children: /* @__PURE__ */ u3("path", { d: "M20 6 9 17l-5-5" }) });
}
__name(CheckStrokeIcon, "CheckStrokeIcon");
function PlusStrokeIcon({ size = 16 }) {
  return /* @__PURE__ */ u3(StrokeIcon, { size, children: /* @__PURE__ */ u3("path", { d: "M5 12h14M12 5v14" }) });
}
__name(PlusStrokeIcon, "PlusStrokeIcon");
function RefreshStrokeIcon({ size = 15 }) {
  return /* @__PURE__ */ u3(StrokeIcon, { size, children: [
    /* @__PURE__ */ u3("path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }),
    /* @__PURE__ */ u3("path", { d: "M21 3v5h-5" }),
    /* @__PURE__ */ u3("path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }),
    /* @__PURE__ */ u3("path", { d: "M8 16H3v5" })
  ] });
}
__name(RefreshStrokeIcon, "RefreshStrokeIcon");
function UsersStrokeIcon({ size = 14 }) {
  return /* @__PURE__ */ u3(StrokeIcon, { size, children: [
    /* @__PURE__ */ u3("path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }),
    /* @__PURE__ */ u3("circle", { cx: "9", cy: "7", r: "4" }),
    /* @__PURE__ */ u3("path", { d: "M22 21v-2a4 4 0 0 0-3-3.87" }),
    /* @__PURE__ */ u3("path", { d: "M16 3.13a4 4 0 0 1 0 7.75" })
  ] });
}
__name(UsersStrokeIcon, "UsersStrokeIcon");
function ShieldStrokeIcon({ size = 14 }) {
  return /* @__PURE__ */ u3(StrokeIcon, { size, children: /* @__PURE__ */ u3("path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }) });
}
__name(ShieldStrokeIcon, "ShieldStrokeIcon");
function UserCheckStrokeIcon({ size = 14 }) {
  return /* @__PURE__ */ u3(StrokeIcon, { size, children: [
    /* @__PURE__ */ u3("path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }),
    /* @__PURE__ */ u3("circle", { cx: "9", cy: "7", r: "4" }),
    /* @__PURE__ */ u3("polyline", { points: "16 11 18 13 22 9" })
  ] });
}
__name(UserCheckStrokeIcon, "UserCheckStrokeIcon");
function UserXStrokeIcon({ size = 14 }) {
  return /* @__PURE__ */ u3(StrokeIcon, { size, children: [
    /* @__PURE__ */ u3("path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }),
    /* @__PURE__ */ u3("circle", { cx: "9", cy: "7", r: "4" }),
    /* @__PURE__ */ u3("line", { x1: "17", x2: "22", y1: "8", y2: "13" }),
    /* @__PURE__ */ u3("line", { x1: "22", x2: "17", y1: "8", y2: "13" })
  ] });
}
__name(UserXStrokeIcon, "UserXStrokeIcon");
function SendStrokeIcon({ size = 13 }) {
  return /* @__PURE__ */ u3(StrokeIcon, { size, children: [
    /* @__PURE__ */ u3("path", { d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" }),
    /* @__PURE__ */ u3("path", { d: "m21.854 2.147-10.94 10.939" })
  ] });
}
__name(SendStrokeIcon, "SendStrokeIcon");
function SlidersStrokeIcon({ size = 14 }) {
  return /* @__PURE__ */ u3(StrokeIcon, { size, children: [
    /* @__PURE__ */ u3("line", { x1: "21", x2: "14", y1: "4", y2: "4" }),
    /* @__PURE__ */ u3("line", { x1: "10", x2: "3", y1: "4", y2: "4" }),
    /* @__PURE__ */ u3("line", { x1: "21", x2: "12", y1: "12", y2: "12" }),
    /* @__PURE__ */ u3("line", { x1: "8", x2: "3", y1: "12", y2: "12" }),
    /* @__PURE__ */ u3("line", { x1: "21", x2: "16", y1: "20", y2: "20" }),
    /* @__PURE__ */ u3("line", { x1: "12", x2: "3", y1: "20", y2: "20" }),
    /* @__PURE__ */ u3("line", { x1: "14", x2: "14", y1: "2", y2: "6" }),
    /* @__PURE__ */ u3("line", { x1: "8", x2: "8", y1: "10", y2: "14" }),
    /* @__PURE__ */ u3("line", { x1: "16", x2: "16", y1: "18", y2: "22" })
  ] });
}
__name(SlidersStrokeIcon, "SlidersStrokeIcon");

// src/panel/components/SessionTarget.tsx
function SessionTarget({
  botId,
  sessionKey,
  t: t3,
  notify,
  extraActions
}) {
  const [options, setOptions] = d2(null);
  const [busy, setBusy] = d2(false);
  async function select(id) {
    setBusy(true);
    try {
      await requestWorker("sessions.select", { botId, sessionKey, id });
      setOptions(null);
      notify(t3.savedToast);
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }
  __name(select, "select");
  async function toggleList() {
    if (options !== null) {
      setOptions(null);
      return;
    }
    setBusy(true);
    try {
      setOptions(await requestWorker("sessions.options", { botId, sessionKey }));
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }
  __name(toggleList, "toggleList");
  return /* @__PURE__ */ u3("div", { class: "fab-session-target", children: [
    /* @__PURE__ */ u3("div", { class: "fab-session-target-actions", children: [
      /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: "fab-btn fab-btn-sm",
          disabled: busy,
          onClick: () => void select(null),
          children: t3.newSession
        }
      ),
      /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: `fab-btn fab-btn-sm ${options !== null ? "fab-btn-primary" : ""}`,
          disabled: busy,
          onClick: () => void toggleList(),
          children: t3.chooseSession
        }
      ),
      extraActions
    ] }),
    options !== null && (options.length > 0 ? /* @__PURE__ */ u3("div", { class: "fab-session-target-picker", children: /* @__PURE__ */ u3(
      "select",
      {
        class: "fab-select",
        "aria-label": t3.chooseSession,
        disabled: busy,
        value: "",
        onChange: (e3) => {
          if (e3.currentTarget.value) void select(e3.currentTarget.value);
        },
        children: [
          /* @__PURE__ */ u3("option", { value: "", children: [
            t3.chooseSession,
            "\u2026"
          ] }),
          options.map((o3) => /* @__PURE__ */ u3("option", { value: o3.id, children: [
            o3.title,
            " \xB7 ",
            o3.id.slice(0, 8)
          ] }, o3.id))
        ]
      }
    ) }) : /* @__PURE__ */ u3("div", { class: "fab-session-target-empty", children: t3.noIdleChats }))
  ] });
}
__name(SessionTarget, "SessionTarget");

// src/panel/components/SessionCard.tsx
function chatTypeLabel(chatType, t3) {
  switch (chatType) {
    case "topic":
      return t3.chatTypeTopic;
    case "group":
      return t3.chatTypeGroup;
    default:
      return t3.chatTypeP2P;
  }
}
__name(chatTypeLabel, "chatTypeLabel");
function sessionPrimaryTitle(sess) {
  if (sess.chatType === "topic") {
    if (sess.threadId) return sess.threadId;
    const parts = sess.sessionKey.split(":");
    return parts[2] || sess.sessionKey;
  }
  return sess.senderOpenId || sess.chatId || sess.sessionKey;
}
__name(sessionPrimaryTitle, "sessionPrimaryTitle");
function truncatePreview(text, maxLen = 140) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen)}\u2026`;
}
__name(truncatePreview, "truncatePreview");
function SessionCard({ session: sess, bot, t: t3, notify, onClear }) {
  const isGroup = sess.chatType === "group";
  const isTopic = sess.chatType === "topic";
  const hasGroup = (isGroup || isTopic) && Boolean(sess.chatId);
  const canSendMessage = Boolean(sess.chatId);
  const [groupName, setGroupName] = d2(null);
  const [composerOpen, setComposerOpen] = d2(false);
  const [sentTo, setSentTo] = d2("");
  h2(() => {
    if (!hasGroup) return;
    let current = true;
    void requestWorker("sessions.groupName", { botId: sess.botId, sessionKey: sess.sessionKey }).then(({ name }) => {
      if (current) setGroupName(name);
    }).catch(() => {
      if (current) setGroupName(null);
    });
    return () => {
      current = false;
    };
  }, [hasGroup, sess.botId, sess.sessionKey, bot.config.appId, bot.config.domain, bot.runtime.connectedAt]);
  const primaryLabel = isGroup ? groupName || t3.groupNameUnavailable : isTopic && groupName ? `${groupName} \xB7 ${sessionPrimaryTitle(sess)}` : sessionPrimaryTitle(sess);
  const primaryTitle = isGroup ? groupName || sess.chatId : isTopic && groupName ? `${groupName} (${sess.chatId}) \xB7 ${sess.sessionKey}` : sess.sessionKey;
  const recentTurns = sess.turns.slice(-2);
  const hasMoreTurns = sess.turns.length > recentTurns.length;
  return /* @__PURE__ */ u3("div", { class: "fab-session-card", children: [
    /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
      /* @__PURE__ */ u3("div", { class: "fab-scroll-row", style: "min-width: 0;", children: [
        /* @__PURE__ */ u3("span", { class: "fab-badge", children: chatTypeLabel(sess.chatType, t3) }),
        /* @__PURE__ */ u3("strong", { class: hasGroup ? "fab-group-name" : "fab-session-id", title: primaryTitle, children: primaryLabel }),
        /* @__PURE__ */ u3("span", { class: "fab-badge", children: [
          Math.floor(sess.turns.length / 2),
          " ",
          t3.turnsCount
        ] }),
        sess.paused && /* @__PURE__ */ u3("span", { class: "fab-badge fab-badge-danger", children: t3.sessionPaused }),
        sess.orcaSessionId && /* @__PURE__ */ u3("span", { class: "fab-badge", children: [
          "Orca: ",
          sess.orcaSessionId.slice(0, 8)
        ] }),
        sess.agentIdOverride && /* @__PURE__ */ u3("span", { class: "fab-badge", children: [
          t3.sessionAgentOverride,
          ": ",
          sess.agentIdOverride
        ] }),
        sess.modelOverride && /* @__PURE__ */ u3("span", { class: "fab-badge", children: [
          "Model: ",
          sess.modelOverride
        ] })
      ] }),
      /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: "fab-btn fab-btn-sm",
          onClick: onClear,
          children: t3.clearSession
        }
      )
    ] }),
    isGroup && /* @__PURE__ */ u3("div", { class: "fab-group-id", children: [
      "ID: ",
      sess.chatId
    ] }),
    recentTurns.length > 0 && /* @__PURE__ */ u3("div", { class: "fab-session-messages", children: [
      recentTurns.map((turn, idx) => /* @__PURE__ */ u3("div", { class: "fab-session-msg", children: [
        /* @__PURE__ */ u3("span", { class: `fab-session-msg-role fab-session-msg-role-${turn.role}`, children: turn.role === "user" ? "\u7528\u6237" : "\u56DE\u590D" }),
        /* @__PURE__ */ u3("span", { class: "fab-session-msg-text", title: turn.content, children: truncatePreview(turn.content) })
      ] }, `${turn.timestamp}-${idx}`)),
      hasMoreTurns && /* @__PURE__ */ u3("details", { class: "fab-session-more", children: [
        /* @__PURE__ */ u3("summary", { class: "fab-session-more-summary", children: [
          "\u67E5\u770B\u5168\u90E8 ",
          sess.turns.length,
          " \u6761\u6D88\u606F"
        ] }),
        /* @__PURE__ */ u3("div", { class: "fab-session-messages fab-session-messages-all", children: sess.turns.map((turn, idx) => /* @__PURE__ */ u3("div", { class: "fab-session-msg", children: [
          /* @__PURE__ */ u3("span", { class: `fab-session-msg-role fab-session-msg-role-${turn.role}`, children: turn.role === "user" ? "\u7528\u6237" : "\u56DE\u590D" }),
          /* @__PURE__ */ u3("span", { class: "fab-session-msg-text", children: truncatePreview(turn.content, 400) })
        ] }, `all-${turn.timestamp}-${idx}`)) })
      ] })
    ] }),
    /* @__PURE__ */ u3(
      SessionTarget,
      {
        botId: sess.botId,
        sessionKey: sess.sessionKey,
        t: t3,
        notify,
        extraActions: canSendMessage && !composerOpen ? /* @__PURE__ */ u3(S, { children: [
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-sm",
              disabled: !bot.config.enabled,
              onClick: () => {
                setSentTo("");
                setComposerOpen(true);
              },
              children: [
                /* @__PURE__ */ u3(SendStrokeIcon, { size: 13 }),
                hasGroup ? t3.sendToGroup : t3.sendToUser
              ]
            }
          ),
          sentTo && /* @__PURE__ */ u3("span", { class: "fab-hint", role: "status", children: [
            t3.groupMessageSent,
            " ",
            sentTo
          ] })
        ] }) : void 0
      }
    ),
    canSendMessage && /* @__PURE__ */ u3(
      GroupMessageComposer,
      {
        session: sess,
        enabled: bot.config.enabled,
        target: hasGroup ? groupName || sess.chatId : sessionPrimaryTitle(sess),
        sendLabel: hasGroup ? t3.sendToGroup : t3.sendToUser,
        open: composerOpen,
        onClose: () => setComposerOpen(false),
        onSent: setSentTo,
        t: t3
      }
    ),
    /* @__PURE__ */ u3("div", { class: "fab-session-meta", children: [
      isTopic && sess.chatId && /* @__PURE__ */ u3("span", { children: [
        t3.sessionFromGroup,
        ": ",
        groupName ? `${groupName} (${sess.chatId})` : sess.chatId,
        " \xB7",
        " "
      ] }),
      /* @__PURE__ */ u3("span", { children: [
        t3.lastActive,
        ": ",
        new Date(sess.updatedAt).toLocaleString()
      ] })
    ] })
  ] });
}
__name(SessionCard, "SessionCard");

// src/panel/components/Modal.tsx
function Modal({ title, onClose, children, dismissOnBackdrop, descriptionId, testId, style }) {
  const dialogRef = A2(null);
  _2(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return /* @__PURE__ */ u3(
    "dialog",
    {
      ref: dialogRef,
      class: "fab-modal-layer",
      "aria-label": title,
      "aria-describedby": descriptionId,
      "data-testid": testId,
      onCancel: (event) => {
        event.preventDefault();
        onClose();
      },
      onClick: (event) => {
        if (dismissOnBackdrop && event.target === event.currentTarget) onClose();
      },
      children: /* @__PURE__ */ u3("div", { class: "fab-modal", style, children })
    }
  );
}
__name(Modal, "Modal");

// src/panel/components/ChatAccessModal.tsx
function sameList(a3, b2) {
  return a3.length === b2.length && a3.every((v3, i3) => v3 === b2[i3]);
}
__name(sameList, "sameList");
function errorMessage(status, t3) {
  if (status === "permission_denied") return t3.chatPickerErrorPermission;
  if (status === "identity_unavailable") return t3.chatPickerErrorIdentity;
  return t3.chatPickerErrorGeneric;
}
__name(errorMessage, "errorMessage");
function ChatAvatar({ avatarDataUri }) {
  return avatarDataUri ? /* @__PURE__ */ u3("img", { src: avatarDataUri, alt: "", class: "fab-chat-access-avatar" }) : /* @__PURE__ */ u3("span", { class: "fab-chat-access-avatar-fallback", "aria-hidden": "true", children: /* @__PURE__ */ u3(UsersStrokeIcon, { size: 15 }) });
}
__name(ChatAvatar, "ChatAvatar");
function ChatAccessModal({
  botId,
  botName,
  allowChats,
  denyChats,
  t: t3,
  onClose,
  onSaved,
  notify
}) {
  const [tab, setTab] = d2(
    allowChats.length === 0 && denyChats.length > 0 ? "deny" : "allow"
  );
  const [allow, setAllow] = d2(allowChats);
  const [deny, setDeny] = d2(denyChats);
  const [botChats, setBotChats] = d2([]);
  const [status, setStatus] = d2("ok");
  const [loading, setLoading] = d2(true);
  const [query, setQuery] = d2("");
  const [manualId, setManualId] = d2("");
  const [saving, setSaving] = d2(false);
  const [reloadKey, setReloadKey] = d2(0);
  h2(() => {
    let active = true;
    setLoading(true);
    void requestWorker("bots.listChats", { botId, page: 1, pageSize: 50 }).then((res) => {
      if (!active) return;
      setStatus(res.status);
      setBotChats(res.status === "ok" && res.page ? res.page.items : []);
    }).catch(() => {
      if (!active) return;
      setStatus("error");
      setBotChats([]);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [botId, reloadKey]);
  const chatMap = T2(() => {
    const map = /* @__PURE__ */ new Map();
    for (const c3 of botChats) map.set(c3.chatId, c3);
    return map;
  }, [botChats]);
  const current = tab === "allow" ? allow : deny;
  const other = tab === "allow" ? deny : allow;
  const setCurrent = tab === "allow" ? setAllow : setDeny;
  const setOther = tab === "allow" ? setDeny : setAllow;
  const dirty = !sameList(allow, allowChats) || !sameList(deny, denyChats);
  const candidates = T2(() => {
    const q4 = query.trim().toLowerCase();
    return botChats.filter(
      (c3) => !current.includes(c3.chatId) && (!q4 || c3.name.toLowerCase().includes(q4) || c3.chatId.toLowerCase().includes(q4))
    );
  }, [botChats, current, query]);
  function addChat(chatId) {
    if (current.includes(chatId)) return;
    if (other.includes(chatId)) {
      setOther((list) => list.filter((id) => id !== chatId));
    }
    setCurrent((list) => [...list, chatId]);
  }
  __name(addChat, "addChat");
  function removeChat(chatId) {
    setCurrent((list) => list.filter((id) => id !== chatId));
  }
  __name(removeChat, "removeChat");
  function addManual() {
    const id = manualId.trim();
    if (!/^oc_[A-Za-z0-9]+$/.test(id)) {
      notify(t3.groupListInvalidId);
      return;
    }
    addChat(id);
    setManualId("");
  }
  __name(addManual, "addManual");
  async function handleSave() {
    setSaving(true);
    try {
      const { bot } = await requestWorker("bots.update", {
        id: botId,
        triggers: { allowChats: allow, denyChats: deny }
      });
      await onSaved(allow, deny, bot);
      notify(t3.savedToast);
      onClose();
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }
  __name(handleSave, "handleSave");
  return /* @__PURE__ */ u3(Modal, { title: t3.groupListTitle, onClose, testId: "chat-access-modal", style: { maxWidth: 580 }, children: [
    /* @__PURE__ */ u3("div", { class: "fab-card-header", style: "align-items: flex-start;", children: [
      /* @__PURE__ */ u3("div", { class: "fab-stack", style: "gap: 4px; min-width: 0;", children: [
        /* @__PURE__ */ u3("h3", { class: "fab-card-title", style: "display: inline-flex; align-items: center; gap: 6px;", children: [
          /* @__PURE__ */ u3(UsersStrokeIcon, { size: 15 }),
          t3.groupListTitle
        ] }),
        /* @__PURE__ */ u3("div", { class: "fab-hint", children: [
          botName,
          " \xB7 ",
          t3.groupListDesc
        ] })
      ] }),
      /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onClose, children: t3.chatPickerClose })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-session-target-actions", children: [
      /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: `fab-btn fab-btn-sm ${tab === "allow" ? "fab-btn-primary" : ""}`,
          onClick: () => setTab("allow"),
          children: [
            t3.groupListAllowTab,
            " (",
            allow.length,
            ")"
          ]
        }
      ),
      /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: `fab-btn fab-btn-sm ${tab === "deny" ? "fab-btn-primary" : ""}`,
          onClick: () => setTab("deny"),
          children: [
            t3.groupListDenyTab,
            " (",
            deny.length,
            ")"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-stack", style: "gap: 8px;", children: [
      /* @__PURE__ */ u3("div", { class: "fab-label", children: tab === "allow" ? t3.groupListCurrentAllow : t3.groupListCurrentDeny }),
      current.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-session-target-empty", children: t3.groupListEmpty }) : /* @__PURE__ */ u3("div", { class: "fab-chat-access-list", children: current.map((chatId) => {
        const info = chatMap.get(chatId);
        return /* @__PURE__ */ u3("div", { class: "fab-chat-access-row", children: [
          /* @__PURE__ */ u3(ChatAvatar, { avatarDataUri: info?.avatarDataUri }),
          /* @__PURE__ */ u3("div", { class: "fab-chat-access-info", children: [
            /* @__PURE__ */ u3("div", { class: "fab-chat-access-name", children: info?.name || (loading ? t3.chatPickerLoading : chatId) }),
            /* @__PURE__ */ u3("div", { class: "fab-chat-access-id", children: chatId })
          ] }),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-sm",
              onClick: () => removeChat(chatId),
              children: t3.groupListRemove
            }
          )
        ] }, chatId);
      }) })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-row-between", style: "gap: 8px;", children: [
      /* @__PURE__ */ u3(
        "input",
        {
          class: "fab-input",
          style: "flex: 1;",
          value: manualId,
          placeholder: t3.groupListManualPlaceholder,
          onInput: (e3) => setManualId(e3.currentTarget.value),
          onKeyDown: (e3) => {
            if (e3.key === "Enter") {
              e3.preventDefault();
              addManual();
            }
          }
        }
      ),
      /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: addManual, children: [
        /* @__PURE__ */ u3(PlusStrokeIcon, { size: 13 }),
        t3.groupListManualAdd
      ] })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-stack", style: "gap: 8px;", children: [
      /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
        /* @__PURE__ */ u3("span", { class: "fab-label", children: t3.groupListBotChats }),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn fab-btn-sm",
            disabled: loading,
            onClick: () => setReloadKey((k3) => k3 + 1),
            children: [
              /* @__PURE__ */ u3(RefreshStrokeIcon, { size: 13 }),
              t3.groupListRefresh
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u3(
        "input",
        {
          class: "fab-input",
          type: "search",
          value: query,
          placeholder: t3.chatPickerSearchPlaceholder,
          onInput: (e3) => setQuery(e3.currentTarget.value)
        }
      ),
      loading ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.chatPickerLoading }) : status !== "ok" ? /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-warn", children: errorMessage(status, t3) }) : candidates.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.groupListNoCandidates }) : /* @__PURE__ */ u3("div", { class: "fab-chat-access-list", children: candidates.map((c3) => {
        const inOther = other.includes(c3.chatId);
        return /* @__PURE__ */ u3("div", { class: "fab-chat-access-row", children: [
          /* @__PURE__ */ u3(ChatAvatar, { avatarDataUri: c3.avatarDataUri }),
          /* @__PURE__ */ u3("div", { class: "fab-chat-access-info", children: [
            /* @__PURE__ */ u3("div", { class: "fab-chat-access-name", children: c3.name || c3.chatId }),
            /* @__PURE__ */ u3("div", { class: "fab-chat-access-id", children: [
              c3.chatId,
              inOther ? ` \xB7 ${tab === "allow" ? t3.groupListInDeny : t3.groupListInAllow}` : ""
            ] })
          ] }),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-sm",
              onClick: () => addChat(c3.chatId),
              children: t3.groupListAdd
            }
          )
        ] }, c3.chatId);
      }) })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-row-between", style: "justify-content: flex-end; gap: 8px;", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onClose, children: t3.cancel }),
      /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: "fab-btn fab-btn-primary fab-btn-sm",
          disabled: !dirty || saving,
          onClick: () => void handleSave(),
          children: saving ? t3.saving : t3.save
        }
      )
    ] })
  ] });
}
__name(ChatAccessModal, "ChatAccessModal");

// src/panel/components/BackupModal.tsx
function BackupModal({
  onClose,
  onImported,
  notify,
  t: t3
}) {
  const [jsonText, setJsonText] = d2("");
  const [busy, setBusy] = d2(false);
  const [preview, setPreview] = d2(null);
  const [error, setError] = d2("");
  async function handleExport() {
    setBusy(true);
    setError("");
    try {
      const res = await requestWorker("backup.export", void 0);
      setJsonText(res.json);
      setPreview(null);
      notify(`\u5DF2\u5BFC\u51FA ${res.botCount} \u4E2A\u673A\u5668\u4EBA\u914D\u7F6E\uFF08\u5DF2\u5265\u79BB\u6240\u6709\u5BC6\u94A5\uFF09`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }
  __name(handleExport, "handleExport");
  async function handleDryRun() {
    setBusy(true);
    setError("");
    setPreview(null);
    try {
      const res = await requestWorker("backup.import", { json: jsonText, dryRun: true });
      if (!res.ok) {
        setError(res.error || "\u5907\u4EFD\u6821\u9A8C\u5931\u8D25");
      } else {
        setPreview({ added: res.added ?? [], updated: res.updated ?? [] });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }
  __name(handleDryRun, "handleDryRun");
  async function handleApply() {
    setBusy(true);
    setError("");
    try {
      const res = await requestWorker("backup.import", { json: jsonText, dryRun: false });
      if (!res.ok) {
        setError(res.error || "\u5BFC\u5165\u5931\u8D25");
      } else {
        await onImported();
        notify(`\u5BFC\u5165\u6210\u529F\uFF1A\u65B0\u589E ${res.added?.length ?? 0}\uFF0C\u66F4\u65B0 ${res.updated?.length ?? 0}`);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }
  __name(handleApply, "handleApply");
  return /* @__PURE__ */ u3(Modal, { title: "\u914D\u7F6E\u5907\u4EFD\u4E0E\u5BFC\u5165\uFF08\u8131\u654F\uFF09", onClose, testId: "backup-modal", style: { maxWidth: 580 }, children: [
    /* @__PURE__ */ u3("div", { class: "fab-card-header", style: "align-items: flex-start;", children: [
      /* @__PURE__ */ u3("div", { class: "fab-stack", style: "gap: 4px;", children: [
        /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: "\u914D\u7F6E\u5907\u4EFD\u4E0E\u5BFC\u5165\uFF08\u8131\u654F\uFF09" }),
        /* @__PURE__ */ u3("div", { class: "fab-hint", children: "\u5BFC\u51FA\u4E0D\u5305\u542B App Secret\u3001Verification Token\u3001Encrypt Key\uFF1B\u5BFC\u5165\u652F\u6301\u5148\u9884\u89C8\u53D8\u66F4\uFF0C\u65B0\u589E\u673A\u5668\u4EBA\u9700\u624B\u52A8\u8865\u586B\u5BC6\u94A5\u540E\u518D\u542F\u7528\u3002" })
      ] }),
      /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onClose, children: t3.chatPickerClose })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-session-target-actions", children: [
      /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", disabled: busy, onClick: () => void handleExport(), children: "\u5BFC\u51FA\u5F53\u524D\u914D\u7F6E" }),
      /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: "fab-btn fab-btn-sm",
          disabled: busy || !jsonText.trim(),
          onClick: () => void handleDryRun(),
          children: "\u9884\u89C8\u5BFC\u5165\uFF08Dry-Run\uFF09"
        }
      ),
      /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: "fab-btn fab-btn-primary fab-btn-sm",
          disabled: busy || !preview,
          onClick: () => void handleApply(),
          children: "\u786E\u8BA4\u5BFC\u5165"
        }
      )
    ] }),
    /* @__PURE__ */ u3(
      "textarea",
      {
        class: "fab-textarea",
        style: "min-height: 200px; font-family: var(--fab-mono); font-size: 11.5px;",
        placeholder: "\u70B9\u51FB\u300C\u5BFC\u51FA\u5F53\u524D\u914D\u7F6E\u300D\u751F\u6210\u5907\u4EFD JSON\uFF0C\u6216\u7C98\u8D34\u5DF2\u6709\u5907\u4EFD JSON \u540E\u70B9\u51FB\u300C\u9884\u89C8\u5BFC\u5165\u300D\u3002",
        value: jsonText,
        onInput: (e3) => {
          setJsonText(e3.currentTarget.value);
          setPreview(null);
          setError("");
        }
      }
    ),
    error && /* @__PURE__ */ u3("div", { class: "fab-error-text", role: "alert", children: error }),
    preview && /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-info", role: "status", children: [
      "\u9884\u89C8\u7ED3\u679C\uFF1A\u5C06\u65B0\u589E ",
      /* @__PURE__ */ u3("strong", { children: preview.added.length }),
      " \u4E2A",
      preview.added.length > 0 ? `\uFF08${preview.added.join("\u3001")}\uFF09` : "",
      "\uFF0C\u66F4\u65B0",
      " ",
      /* @__PURE__ */ u3("strong", { children: preview.updated.length }),
      " \u4E2A",
      preview.updated.length > 0 ? `\uFF08${preview.updated.join("\u3001")}\uFF09` : "",
      "\u3002"
    ] })
  ] });
}
__name(BackupModal, "BackupModal");

// src/panel/components/CheckboxRow.tsx
function CheckboxRow({ checked, onChange, label, hint }) {
  const toggle = /* @__PURE__ */ __name(() => onChange(!checked), "toggle");
  return /* @__PURE__ */ u3(
    "div",
    {
      class: "fab-checkbox-row",
      role: "checkbox",
      "aria-checked": checked,
      tabIndex: 0,
      onClick: toggle,
      onKeyDown: (e3) => {
        if (e3.key === " " || e3.key === "Enter") {
          e3.preventDefault();
          toggle();
        }
      },
      children: [
        /* @__PURE__ */ u3("span", { class: "fab-checkbox-box " + (checked ? "is-checked" : ""), "aria-hidden": "true", children: checked && /* @__PURE__ */ u3(CheckStrokeIcon, { size: 11 }) }),
        /* @__PURE__ */ u3("span", { class: "fab-checkbox-text", children: [
          /* @__PURE__ */ u3("span", { class: "fab-checkbox-label", children: label }),
          hint && /* @__PURE__ */ u3("span", { class: "fab-checkbox-hint", children: hint })
        ] })
      ]
    }
  );
}
__name(CheckboxRow, "CheckboxRow");

// src/panel/components/WorkspaceSelect.tsx
function workspaceLabel(workspace) {
  const name = workspace.name.replace(/^refs\/heads\//, "");
  const branch = workspace.branch?.replace(/^refs\/heads\//, "");
  const prefix = workspace.project ? `${workspace.project} / ` : "";
  return `${prefix}${name}${branch && branch !== name ? ` (${branch})` : ""}`;
}
__name(workspaceLabel, "workspaceLabel");
function WorkspaceSelect({ id, value, workspaces, t: t3, onChange }) {
  const selected = workspaces.find((workspace) => workspace.id === value);
  const activeSuffix = /* @__PURE__ */ __name((workspace) => workspace.isActive ? ` \xB7 ${t3.workspaceActive}` : "", "activeSuffix");
  return /* @__PURE__ */ u3(
    "select",
    {
      id,
      class: "fab-select",
      value,
      title: selected ? workspaceLabel(selected) + activeSuffix(selected) : t3.followActiveWorkspace,
      onChange: (e3) => onChange(e3.currentTarget.value),
      children: [
        /* @__PURE__ */ u3("option", { value: "", children: t3.followActiveWorkspace }),
        workspaces.map((workspace) => {
          const label = workspaceLabel(workspace);
          const suffix = activeSuffix(workspace);
          return /* @__PURE__ */ u3("option", { value: workspace.id, children: label + suffix }, workspace.id);
        })
      ]
    }
  );
}
__name(WorkspaceSelect, "WorkspaceSelect");

// src/panel/components/AddBotWizard.tsx
function AddBotWizard({
  t: t3,
  locale,
  agents,
  environments,
  workspaces,
  defaultWorkspaceId,
  defaultCwd,
  onClose,
  onTest,
  onCreate
}) {
  const [step, setStep] = d2(1);
  const [method, setMethod] = d2("qr");
  const [domain, setDomain] = d2("feishu");
  const [appId, setAppId] = d2("");
  const [appSecret, setAppSecret] = d2("");
  const [verificationToken, setVerificationToken] = d2("");
  const [encryptKey, setEncryptKey] = d2("");
  const [qrLoading, setQrLoading] = d2(false);
  const [qrInfo, setQrInfo] = d2(null);
  const [qrStatusMsg, setQrStatusMsg] = d2("");
  const [qrError, setQrError] = d2("");
  const [authorizedUserOpenId, setAuthorizedUserOpenId] = d2("");
  const [testing, setTesting] = d2(false);
  const [testResult, setTestResult] = d2(null);
  const [name, setName] = d2("");
  const [description, setDescription] = d2("");
  const [avatarDataUri, setAvatarDataUri] = d2(void 0);
  const [botOpenId, setBotOpenId] = d2(void 0);
  const [systemPrompt, setSystemPrompt] = d2(
    locale === "zh" ? DEFAULT_SYSTEM_PROMPT_ZH : DEFAULT_SYSTEM_PROMPT_EN
  );
  const [contextDir, setContextDir] = d2("");
  const [environment, setEnvironment] = d2("local");
  const [workspaceId, setWorkspaceId] = d2(defaultWorkspaceId);
  const [agentId, setAgentId] = d2("");
  const [model, setModel] = d2("");
  const [safetyMode, setSafetyMode] = d2("confirm");
  const [reactionEnabled, setReactionEnabled] = d2(true);
  const [enableNow, setEnableNow] = d2(true);
  const [submitting, setSubmitting] = d2(false);
  const [formError, setFormError] = d2("");
  const envWorkspaces = T2(
    () => workspaces.filter((w3) => (w3.environment || "local") === (environment || "local")),
    [workspaces, environment]
  );
  const selectedWorkspace = T2(
    () => envWorkspaces.find((w3) => w3.id === workspaceId) ?? workspaces.find((w3) => w3.id === workspaceId),
    [envWorkspaces, workspaces, workspaceId]
  );
  const startQrSession = /* @__PURE__ */ __name(async (targetDomain) => {
    if (qrInfo?.sessionId) {
      void requestWorker("bots.cancelQrAuth", { sessionId: qrInfo.sessionId }).catch(() => void 0);
    }
    setQrLoading(true);
    setQrError("");
    setQrStatusMsg("");
    setQrInfo(null);
    try {
      const res = await requestWorker("bots.startQrAuth", { domain: targetDomain });
      setQrInfo(res);
    } catch (err) {
      setQrError(err instanceof Error ? err.message : String(err));
    } finally {
      setQrLoading(false);
    }
  }, "startQrSession");
  h2(() => {
    if (step !== 2 || method !== "qr") return;
    void startQrSession(domain);
    return () => {
      setQrInfo((prev) => {
        if (prev?.sessionId) {
          void requestWorker("bots.cancelQrAuth", { sessionId: prev.sessionId }).catch(
            () => void 0
          );
        }
        return null;
      });
    };
  }, [step, method, domain]);
  h2(() => {
    const sub = window.orca.plugin.on("bridge.qrAuthUpdate", (evt) => {
      if (!qrInfo || evt.sessionId !== qrInfo.sessionId) return;
      if (evt.status === "domain_switched") {
        setQrStatusMsg(t3.qrDomainSwitched);
      } else if (evt.status === "error") {
        setQrError(evt.error);
      } else if (evt.status === "success") {
        setDomain(evt.domain);
        setAppId(evt.appId);
        setAppSecret(evt.appSecret);
        if (evt.userOpenId) setAuthorizedUserOpenId(evt.userOpenId);
        if (evt.botName) setName(evt.botName);
        else setName(`Feishu Bot (${evt.appId.slice(0, 10)})`);
        if (evt.avatarDataUri) setAvatarDataUri(evt.avatarDataUri);
        if (evt.botOpenId) setBotOpenId(evt.botOpenId);
        setFormError("");
        setStep(3);
      }
    });
    return () => sub.dispose();
  }, [qrInfo?.sessionId, t3.qrDomainSwitched]);
  const handleTest = /* @__PURE__ */ __name(async () => {
    if (!appId.trim() || !appSecret.trim()) {
      setFormError(t3.errRequired);
      return;
    }
    setFormError("");
    setTesting(true);
    setTestResult(null);
    try {
      const res = await onTest({ domain, appId: appId.trim(), appSecret: appSecret.trim() });
      setTestResult(res);
      if (res.ok) {
        if (res.botName && !name.trim()) setName(res.botName);
        if (res.avatarDataUri) setAvatarDataUri(res.avatarDataUri);
        if (res.botOpenId) setBotOpenId(res.botOpenId);
      }
    } catch (err) {
      setTestResult({
        ok: false,
        error: err instanceof Error ? err.message : String(err)
      });
    } finally {
      setTesting(false);
    }
  }, "handleTest");
  const handleNextFromStep2Manual = /* @__PURE__ */ __name(() => {
    if (!appId.trim() || !appSecret.trim()) {
      setFormError(t3.errRequired);
      return;
    }
    setFormError("");
    if (!name.trim()) {
      setName(testResult?.botName || `Feishu Bot (${appId.trim().slice(0, 10)})`);
    }
    setStep(3);
  }, "handleNextFromStep2Manual");
  const handleCreate = /* @__PURE__ */ __name(async () => {
    if (!name.trim() || !appId.trim() || !appSecret.trim()) {
      setFormError(t3.errRequired);
      return;
    }
    setFormError("");
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        domain,
        appId: appId.trim(),
        appSecret: appSecret.trim(),
        enabled: enableNow,
        systemPrompt,
        contextDir: contextDir.trim(),
        agentId,
        model: model.trim(),
        environment: environment || "local",
        workspaceId,
        cwd: workspaceId ? selectedWorkspace?.path ?? defaultCwd : "",
        reactionEnabled,
        safetyMode,
        ...avatarDataUri && avatarDataUri.length <= 24e3 ? { avatarDataUri } : {},
        ...botOpenId ? { botOpenId } : {},
        ...verificationToken.trim() ? { verificationToken: verificationToken.trim() } : {},
        ...encryptKey.trim() ? { encryptKey: encryptKey.trim() } : {},
        ...authorizedUserOpenId ? {
          triggers: {
            allowUsers: [authorizedUserOpenId],
            adminUsers: [authorizedUserOpenId]
          }
        } : {}
      };
      await onCreate(payload);
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }, "handleCreate");
  return /* @__PURE__ */ u3(Modal, { title: t3.wizardTitle, onClose, children: [
    /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
      /* @__PURE__ */ u3("strong", { style: "font-size: 14.5px", children: t3.wizardTitle }),
      /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onClose, children: "\u2715" })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-stepper", children: [
      /* @__PURE__ */ u3("div", { class: `fab-stepper-item ${step === 1 ? "is-active" : ""}`, children: t3.wizardStepMethod }),
      /* @__PURE__ */ u3("div", { class: `fab-stepper-item ${step === 2 ? "is-active" : ""}`, children: t3.wizardStepCreds }),
      /* @__PURE__ */ u3("div", { class: `fab-stepper-item ${step === 3 ? "is-active" : ""}`, children: t3.wizardStepProfile })
    ] }),
    step === 1 && /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("div", { class: "fab-choice-grid", children: [
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: `fab-choice-card ${method === "qr" ? "is-selected" : ""}`,
            onClick: () => setMethod("qr"),
            children: [
              /* @__PURE__ */ u3("strong", { children: t3.methodQrTitle }),
              /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.methodQrDesc })
            ]
          }
        ),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: `fab-choice-card ${method === "manual" ? "is-selected" : ""}`,
            onClick: () => setMethod("manual"),
            children: [
              /* @__PURE__ */ u3("strong", { children: t3.methodManualTitle }),
              /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.methodManualDesc })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-row-end", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: onClose, children: t3.cancel }),
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-primary", onClick: () => setStep(2), children: t3.next })
      ] })
    ] }),
    step === 2 && method === "qr" && /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.domain }),
        /* @__PURE__ */ u3(
          "select",
          {
            class: "fab-select",
            value: domain,
            onChange: (e3) => setDomain(e3.currentTarget.value || "feishu"),
            children: [
              /* @__PURE__ */ u3("option", { value: "feishu", children: t3.domainFeishu }),
              /* @__PURE__ */ u3("option", { value: "lark", children: t3.domainLark })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-qr-card", children: [
        /* @__PURE__ */ u3("strong", { children: t3.qrWaitingTitle }),
        /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.qrWaitingHint }),
        qrLoading && /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.qrLoading }),
        !qrLoading && qrInfo && /* @__PURE__ */ u3(S, { children: [
          /* @__PURE__ */ u3("img", { class: "fab-qr-img", src: qrInfo.qrDataUri, alt: "Feishu QR Code" }),
          /* @__PURE__ */ u3("div", { class: "fab-equal-actions", children: [
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn fab-btn-primary",
                disabled: !window.orca?.shell?.openExternal,
                onClick: () => {
                  if (window.orca?.shell?.openExternal) {
                    void window.orca.shell.openExternal(qrInfo.authUrl);
                  }
                },
                children: [
                  t3.qrOpenBrowser,
                  " \u2197"
                ]
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn",
                onClick: () => {
                  void navigator.clipboard?.writeText(qrInfo.authUrl);
                  setQrStatusMsg(t3.copied);
                },
                children: t3.qrCopyLink
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn",
                onClick: () => void startQrSession(domain),
                children: t3.qrRefresh
              }
            )
          ] })
        ] }),
        qrStatusMsg && /* @__PURE__ */ u3("div", { class: "fab-hint", children: qrStatusMsg }),
        qrError && /* @__PURE__ */ u3("div", { class: "fab-error-text", children: qrError })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setStep(1), children: t3.back }),
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setMethod("manual"), children: t3.methodManualTitle })
      ] })
    ] }),
    step === 2 && method === "manual" && /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.domain }),
        /* @__PURE__ */ u3(
          "select",
          {
            class: "fab-select",
            value: domain,
            onChange: (e3) => setDomain(e3.currentTarget.value || "feishu"),
            children: [
              /* @__PURE__ */ u3("option", { value: "feishu", children: t3.domainFeishu }),
              /* @__PURE__ */ u3("option", { value: "lark", children: t3.domainLark })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: [
          t3.appId,
          " *"
        ] }),
        /* @__PURE__ */ u3(
          "input",
          {
            class: "fab-input",
            type: "text",
            value: appId,
            placeholder: "cli_a1b2c3d4e5f6...",
            onInput: (e3) => setAppId(e3.currentTarget.value)
          }
        ),
        appId.trim().length > 0 && !appId.trim().startsWith("cli_") && /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.errAppIdFormat })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: [
          t3.appSecret,
          " *"
        ] }),
        /* @__PURE__ */ u3(
          "input",
          {
            class: "fab-input",
            type: "password",
            value: appSecret,
            placeholder: t3.appSecretPlaceholderNew,
            onInput: (e3) => setAppSecret(e3.currentTarget.value)
          }
        ),
        /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.appSecretHint })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
        /* @__PURE__ */ u3("div", { class: "fab-field", children: [
          /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.verificationToken }),
          /* @__PURE__ */ u3(
            "input",
            {
              class: "fab-input",
              type: "password",
              value: verificationToken,
              onInput: (e3) => setVerificationToken(e3.currentTarget.value)
            }
          )
        ] }),
        /* @__PURE__ */ u3("div", { class: "fab-field", children: [
          /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.encryptKey }),
          /* @__PURE__ */ u3(
            "input",
            {
              class: "fab-input",
              type: "password",
              value: encryptKey,
              onInput: (e3) => setEncryptKey(e3.currentTarget.value)
            }
          )
        ] })
      ] }),
      testResult && /* @__PURE__ */ u3("div", { class: `fab-alert ${testResult.ok ? "" : "fab-alert-danger"}`, children: testResult.ok ? /* @__PURE__ */ u3("div", { style: "display: flex; align-items: center; gap: 10px;", children: [
        /* @__PURE__ */ u3("div", { class: "fab-avatar", children: testResult.avatarDataUri ? /* @__PURE__ */ u3("img", { src: testResult.avatarDataUri, alt: testResult.botName || "" }) : /* @__PURE__ */ u3(BotStrokeIcon, { size: 17 }) }),
        /* @__PURE__ */ u3("div", { children: [
          /* @__PURE__ */ u3("strong", { children: t3.testSuccess }),
          /* @__PURE__ */ u3("div", { class: "fab-hint", children: testResult.botName })
        ] })
      ] }) : /* @__PURE__ */ u3("div", { children: [
        /* @__PURE__ */ u3("strong", { children: [
          t3.testFailed,
          ": "
        ] }),
        /* @__PURE__ */ u3("span", { children: testResult.error })
      ] }) }),
      formError && /* @__PURE__ */ u3("div", { class: "fab-error-text", children: formError }),
      /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn",
            disabled: testing || !appId.trim() || !appSecret.trim(),
            onClick: handleTest,
            children: testing ? t3.testing : t3.testConnection
          }
        ),
        /* @__PURE__ */ u3("div", { class: "fab-row-end", children: [
          /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setStep(1), children: t3.back }),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-primary",
              onClick: handleNextFromStep2Manual,
              children: t3.next
            }
          )
        ] })
      ] })
    ] }),
    step === 3 && /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("div", { style: "display: flex; align-items: center; gap: 12px;", children: [
        /* @__PURE__ */ u3("div", { class: "fab-avatar", style: "width: 40px; height: 40px;", children: avatarDataUri ? /* @__PURE__ */ u3("img", { src: avatarDataUri, alt: name || "Bot" }) : /* @__PURE__ */ u3(BotStrokeIcon, { size: 19 }) }),
        /* @__PURE__ */ u3("div", { class: "fab-field", style: "flex: 1;", children: [
          /* @__PURE__ */ u3("label", { class: "fab-label", children: [
            t3.botName,
            " *"
          ] }),
          /* @__PURE__ */ u3(
            "input",
            {
              class: "fab-input",
              type: "text",
              value: name,
              onInput: (e3) => setName(e3.currentTarget.value)
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.botDesc }),
        /* @__PURE__ */ u3(
          "input",
          {
            class: "fab-input",
            type: "text",
            value: description,
            placeholder: t3.botDescPlaceholder,
            onInput: (e3) => setDescription(e3.currentTarget.value)
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.environmentLabel }),
        /* @__PURE__ */ u3(
          "select",
          {
            class: "fab-select",
            value: environment,
            onChange: (e3) => {
              const nextEnv = e3.currentTarget.value || "local";
              setEnvironment(nextEnv);
              const nextList = workspaces.filter((w3) => (w3.environment || "local") === nextEnv);
              const first = nextList.find((w3) => w3.isActive) ?? nextList[0];
              setWorkspaceId(first?.id ?? "");
              setAgentId("");
            },
            children: (environments.length > 0 ? environments : [{ id: "local", name: "local", kind: "local", connected: true }]).map((env) => /* @__PURE__ */ u3("option", { value: env.id, children: env.id === "local" ? t3.environmentLocal : `${env.name} (${env.kind === "ssh" ? t3.environmentSsh : t3.environmentRemote} \xB7 ${env.connected ? t3.environmentConnected : t3.environmentOffline})` }, env.id))
          }
        ),
        /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.environmentHint })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", for: "fab-wizard-workspace", children: t3.workspaceLabel }),
        /* @__PURE__ */ u3(
          WorkspaceSelect,
          {
            id: "fab-wizard-workspace",
            workspaces: envWorkspaces,
            value: workspaceId,
            t: t3,
            onChange: setWorkspaceId
          }
        ),
        /* @__PURE__ */ u3("span", { class: "fab-hint", children: selectedWorkspace ? `${t3.workspacePath}: ${selectedWorkspace.path}` : t3.followActiveWorkspaceHint })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.selectedAgent }),
        /* @__PURE__ */ u3(
          "select",
          {
            class: "fab-select",
            value: agentId,
            onChange: (e3) => setAgentId(e3.currentTarget.value),
            children: [
              /* @__PURE__ */ u3("option", { value: "", children: [
                t3.followWorkspaceAgent,
                selectedWorkspace?.defaultAgentId ? ` (${agents.find((a3) => a3.id === selectedWorkspace.defaultAgentId)?.displayName ?? selectedWorkspace.defaultAgentId})` : ""
              ] }),
              agents.map((ag) => /* @__PURE__ */ u3("option", { value: ag.id, disabled: !ag.available, children: [
                ag.displayName,
                !ag.available ? ` (${t3.agentUnavailable})` : ""
              ] }, ag.id))
            ]
          }
        ),
        /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.workspaceInheritHint })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.modelLabel }),
        /* @__PURE__ */ u3(
          "input",
          {
            class: "fab-input",
            value: model,
            placeholder: t3.modelPlaceholder,
            onInput: (e3) => setModel(e3.currentTarget.value)
          }
        ),
        /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.modelHint })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.systemPrompt }),
        /* @__PURE__ */ u3(
          "textarea",
          {
            class: "fab-textarea",
            value: systemPrompt,
            placeholder: t3.systemPromptPlaceholder,
            onInput: (e3) => setSystemPrompt(e3.currentTarget.value)
          }
        ),
        /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.systemPromptHint })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.contextDir }),
        /* @__PURE__ */ u3(
          "input",
          {
            class: "fab-input",
            value: contextDir,
            placeholder: t3.contextDirPlaceholder,
            onInput: (e3) => setContextDir(e3.currentTarget.value)
          }
        ),
        /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.contextDirHint })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.safetySection }),
        /* @__PURE__ */ u3(
          "select",
          {
            class: "fab-select",
            value: safetyMode,
            onChange: (e3) => setSafetyMode(e3.currentTarget.value),
            children: [
              /* @__PURE__ */ u3("option", { value: "confirm", children: t3.safetyConfirm }),
              /* @__PURE__ */ u3("option", { value: "read-only", children: t3.safetyReadOnly }),
              /* @__PURE__ */ u3("option", { value: "full", children: t3.safetyFull })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-setting-list", children: [
        /* @__PURE__ */ u3(
          CheckboxRow,
          {
            checked: reactionEnabled,
            onChange: setReactionEnabled,
            label: t3.reactionEnabled,
            hint: t3.reactionEnabledHint
          }
        ),
        /* @__PURE__ */ u3(
          CheckboxRow,
          {
            checked: enableNow,
            onChange: setEnableNow,
            label: t3.enableNow
          }
        )
      ] }),
      formError && /* @__PURE__ */ u3("div", { class: "fab-error-text", children: formError }),
      /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setStep(2), children: t3.back }),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn fab-btn-primary",
            disabled: submitting,
            onClick: handleCreate,
            children: submitting ? t3.saving : t3.finishCreate
          }
        )
      ] })
    ] })
  ] });
}
__name(AddBotWizard, "AddBotWizard");

// src/panel/components/BotListScroll.tsx
function BotListScroll({ children, label }) {
  const viewport = A2(null);
  const track = A2(null);
  const [canGoBack, setCanGoBack] = d2(false);
  const [canGoForward, setCanGoForward] = d2(false);
  const updateEdges = /* @__PURE__ */ __name(() => {
    const el = viewport.current;
    if (!el) return;
    setCanGoBack(el.scrollLeft > 2);
    setCanGoForward(el.scrollWidth - el.clientWidth - el.scrollLeft > 2);
  }, "updateEdges");
  _2(() => {
    updateEdges();
    if (!viewport.current || !track.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateEdges);
    observer.observe(viewport.current);
    observer.observe(track.current);
    return () => observer.disconnect();
  }, []);
  return /* @__PURE__ */ u3("div", { class: "fab-bot-list-frame", children: [
    /* @__PURE__ */ u3(
      "div",
      {
        class: "fab-bot-list",
        role: "region",
        "aria-label": label,
        tabIndex: canGoBack || canGoForward ? 0 : void 0,
        ref: viewport,
        onScroll: updateEdges,
        onWheel: (e3) => {
          const el = e3.currentTarget;
          if (el.scrollWidth <= el.clientWidth || e3.ctrlKey || Math.abs(e3.deltaX) >= Math.abs(e3.deltaY)) return;
          if (e3.deltaY < 0 ? !canGoBack : !canGoForward) return;
          e3.preventDefault();
          const units = e3.deltaMode === 1 ? 16 : e3.deltaMode === 2 ? el.clientWidth : 1;
          el.scrollLeft += e3.deltaY * units;
        },
        children: /* @__PURE__ */ u3("div", { class: "fab-bot-list-track", ref: track, children })
      }
    ),
    canGoBack && /* @__PURE__ */ u3("span", { class: "fab-bot-list-fade is-left", "aria-hidden": "true" }),
    canGoForward && /* @__PURE__ */ u3("span", { class: "fab-bot-list-fade is-right", "aria-hidden": "true" })
  ] });
}
__name(BotListScroll, "BotListScroll");

// src/panel/pluginDocs.ts
var PLUGIN_STARTER_TEMPLATE = `export default {
  meta: {
    id: 'my-custom-plugin',
    name: '\u81EA\u5B9A\u4E49\u793A\u4F8B\u63D2\u4EF6',
    version: '1.0.0',
    author: 'Community',
    description: '\u6F14\u793A\u5B89\u5168\u7684\u659C\u6760\u547D\u4EE4\u62E6\u622A\u3001\u6D88\u606F\u589E\u5F3A\u4E0E\u539F\u5B50\u6301\u4E45\u5316\u5B58\u50A8\u3002',
    docs: '\u542F\u7528\u540E\u53D1\u9001 /hello \u540D\u5B57\u3002\u5173\u95ED\u201C\u4EA4\u7ED9 Agent\u201D\u65F6\u76F4\u63A5\u56DE\u590D\uFF1B\u5F00\u542F\u65F6\u7EE7\u7EED\u4EA4\u7ED9 Agent\u3002',
    category: 'command',
    defaultEnabled: false,
    commands: ['hello'],
    configSchema: [
      {
        key: 'greeting',
        label: '\u6253\u62DB\u547C\u524D\u7F00',
        type: 'string',
        defaultValue: '\u4F60\u597D'
      },
      {
        key: 'continueToAgent',
        label: '\u4EA4\u7ED9 Agent \u7EE7\u7EED\u5904\u7406',
        type: 'boolean',
        defaultValue: false
      }
    ]
  },

  async onCommand(ctx) {
    if (ctx.command !== 'hello') return { action: 'pass' }

    const prefix =
      typeof ctx.config.greeting === 'string' && ctx.config.greeting.trim()
        ? ctx.config.greeting.trim()
        : '\u4F60\u597D'
    const target = ctx.args.trim() || '\u4E16\u754C'
    const storageKey = ctx.bot.id + ':count'
    const count = await ctx.storage.update(storageKey, (prev) =>
      typeof prev === 'number' && Number.isFinite(prev) ? prev + 1 : 1
    )

    if (ctx.config.continueToAgent === true) {
      return {
        action: 'continue',
        reply: '\u5DF2\u89E6\u53D1 /hello\uFF0C\u6B63\u5728\u4EA4\u7ED9 Agent \u5904\u7406\u2026',
        modifiedText: '\u8BF7\u7528\u81EA\u7136\u3001\u7B80\u77ED\u7684\u8BED\u6C14\u5BF9 ' + target + ' \u8BF4\uFF1A' + prefix
      }
    }

    return {
      action: 'handled',
      reply: prefix + '\uFF0C' + target + '\uFF01\u8FD9\u662F\u5F53\u524D Bot \u7684\u7B2C ' + count + ' \u6B21\u95EE\u5019\u3002'
    }
  }
}
`;
var PLUGIN_STARTER_TEMPLATE_EN = `export default {
  meta: {
    id: 'my-custom-plugin',
    name: 'My Custom Plugin',
    version: '1.0.0',
    author: 'Community',
    description: 'Demonstrates safe slash-command interception, prompt enhancement, and atomic storage.',
    docs: 'Enable the plugin, then send /hello Name. It can reply directly or continue to the Agent.',
    category: 'command',
    defaultEnabled: false,
    commands: ['hello'],
    i18n: {
      zh: {
        name: '\u81EA\u5B9A\u4E49\u793A\u4F8B\u63D2\u4EF6',
        description: '\u6F14\u793A\u5B89\u5168\u7684\u659C\u6760\u547D\u4EE4\u62E6\u622A\u3001\u6D88\u606F\u589E\u5F3A\u4E0E\u539F\u5B50\u6301\u4E45\u5316\u5B58\u50A8\u3002',
        fields: {
          greeting: { label: '\u6253\u62DB\u547C\u524D\u7F00' },
          continueToAgent: { label: '\u4EA4\u7ED9 Agent \u7EE7\u7EED\u5904\u7406' }
        }
      }
    },
    configSchema: [
      {
        key: 'greeting',
        label: 'Greeting prefix',
        type: 'string',
        defaultValue: 'Hello'
      },
      {
        key: 'continueToAgent',
        label: 'Continue to Agent',
        type: 'boolean',
        defaultValue: false
      }
    ]
  },

  async onCommand(ctx) {
    if (ctx.command !== 'hello') return { action: 'pass' }

    const prefix =
      typeof ctx.config.greeting === 'string' && ctx.config.greeting.trim()
        ? ctx.config.greeting.trim()
        : 'Hello'
    const target = ctx.args.trim() || 'World'
    const storageKey = ctx.bot.id + ':count'
    const count = await ctx.storage.update(storageKey, (prev) =>
      typeof prev === 'number' && Number.isFinite(prev) ? prev + 1 : 1
    )

    if (ctx.config.continueToAgent === true) {
      return {
        action: 'continue',
        reply: 'Triggered /hello, forwarding to the Agent\u2026',
        modifiedText: 'Greet ' + target + ' naturally and briefly using: ' + prefix
      }
    }

    return {
      action: 'handled',
      reply: prefix + ', ' + target + '! This is call #' + count + ' for this Bot.'
    }
  }
}
`;
var PLUGIN_API_DOC_MD = `# \u63D2\u4EF6\u5F00\u53D1\u63A5\u53E3\u6587\u6863

\u5916\u90E8\u63D2\u4EF6\u662F\u8FD0\u884C\u5728 Worker \u8FDB\u7A0B\u91CC\u7684\u5355\u6587\u4EF6 ESM \u6A21\u5757\uFF0C\u5B89\u88C5\u76EE\u5F55\u4E3A\uFF1A

\`\`\`text
~/.feishu-connector/plugins/<name>.mjs
\`\`\`

> \u63D2\u4EF6\u6CA1\u6709\u6C99\u7BB1\uFF0C\u5BFC\u5165\u65F6\u9876\u5C42\u4EE3\u7801\u4F1A\u7ACB\u5373\u6267\u884C\uFF0C\u5E76\u62E5\u6709 Worker \u7684\u672C\u673A\u6743\u9650\u3002\u53EA\u5BFC\u5165\u53EF\u4FE1\u6E90\u7801\u3002\`password\` \u4EC5\u63A9\u7801\u663E\u793A\uFF0C\u4E0D\u662F\u52A0\u5BC6\u5BC6\u94A5\u5B58\u50A8\u3002

## \u4E00\u3001\u5B98\u65B9\u5185\u7F6E\u63D2\u4EF6

\u5F53\u524D\u6709 4 \u4E2A\u5B98\u65B9\u63D2\u4EF6\uFF0C\u5747\u9ED8\u8BA4\u5173\u95ED\u3001\u4E0D\u80FD\u5378\u8F7D\u4E14\u5916\u90E8\u63D2\u4EF6\u4E0D\u5F97\u5360\u7528\u76F8\u540C ID\uFF1A

- **\u81EA\u5B9A\u4E49\u659C\u6760\u547D\u4EE4\uFF08\`slash-custom\`\uFF09**\uFF1A\u914D\u7F6E \`/ping => pong\`\uFF08\u76F4\u63A5\u62E6\u622A\u56DE\u590D\uFF09\u6216 \`/review -> \u5BA1\u67E5\uFF1A{{args}}\`\uFF08\u5C55\u5F00\u53C2\u6570\u540E\u4EA4\u7ED9 Agent\uFF09\u3002
- **\u5BA1\u6279\u5361\u9690\u85CF\u5DE5\u4F5C\u76EE\u5F55\uFF08\`approval-card-privacy\`\uFF09**\uFF1A\u9690\u85CF\u786E\u8BA4\u5361\u4E0A\u7684\u5DE5\u4F5C\u533A\u3001\u8DEF\u5F84\u4E0E\u6A21\u578B\u5C55\u793A\u3002
- **\u7FA4\u804A\u56DE\u590D\u4F4D\u7F6E\uFF08\`group-reply-position\`\uFF09**\uFF1A\u63A7\u5236\u666E\u901A\u7FA4\u9876\u5C42 @ \u65F6\u5728\u8BDD\u9898\uFF08\`thread\`\uFF09\u8FD8\u662F\u7FA4\u804A\u76F4\u63A5\u5F15\u7528\uFF08\`group\`\uFF09\u56DE\u590D\u3002
- **\u53EF\u4FE1\u6765\u6E90\u901A\u77E5\uFF08\`trusted-source-notification\`\uFF09**\uFF1A\u6309\u7ED3\u6784\u5316\u4E8B\u4EF6\u5B57\u6BB5\u6821\u9A8C\u5176\u4ED6\u98DE\u4E66\u673A\u5668\u4EBA\u53D1\u9001\u7684 PR \u901A\u77E5\u3002

## \u4E8C\u3001\u8BA9 AI \u751F\u6210\u63D2\u4EF6\u65F6\u7684\u7EA6\u675F

\u628A\u672C\u9875\u63D0\u4F9B\u7ED9 AI\uFF0C\u5E76\u660E\u786E\u8981\u6C42\uFF1A

1. \u751F\u6210\u5355\u6587\u4EF6 \`.mjs\`\uFF0C\u53EA\u5BFC\u51FA \`export default { meta, ...hooks }\`\u3002
2. \u5916\u90E8\u63D2\u4EF6\u663E\u5F0F\u8BBE\u7F6E \`defaultEnabled: false\`\uFF0C\u4E14 \`meta.id\` \u4E0D\u4E0E\u5185\u7F6E\u63D2\u4EF6\u51B2\u7A81\u3002
3. \u53EA\u5B9E\u73B0\u771F\u6B63\u9700\u8981\u7684 Hook\uFF1B\u4E0D\u8981\u5199 \`meta.hooks\`\uFF0C\u5BBF\u4E3B\u4F1A\u81EA\u52A8\u4ECE\u51FD\u6570\u68C0\u6D4B\u3002
4. \u82E5\u6CE8\u518C\u4E86\u5B9A\u65F6\u5668\u6216\u8FDE\u63A5\uFF0C\u5B9E\u73B0 \`onLoad\` / \`onUnload\` \u786E\u4FDD\u70ED\u91CD\u8F7D\u4E0E\u9000\u51FA\u65F6\u91CA\u653E\u8D44\u6E90\u3002
5. \`commands\` \u53EA\u662F\u5C55\u793A\u5143\u6570\u636E\uFF1B\`onCommand\` \u5FC5\u987B\u5224\u65AD\u5C0F\u5199 \`ctx.command\`\uFF0C\u4E0D\u5339\u914D\u65F6\u8FD4\u56DE \`{ action: 'pass' }\`\u3002
6. \u5BF9\u914D\u7F6E\u3001\u53C2\u6570\u3001\u5361\u7247\u56DE\u8C03\u8F7D\u8377\u548C storage \u6570\u636E\u505A\u7C7B\u578B\u4E0E\u7A7A\u503C\u68C0\u67E5\uFF1B\u5E76\u53D1\u66F4\u65B0\u4F7F\u7528 \`ctx.storage.update(key, updater)\`\u3002
7. \u53EA\u6709\u5904\u7406\u539F\u59CB\u5E94\u7528/\u673A\u5668\u4EBA\u4E8B\u4EF6\u65F6\u624D\u4F7F\u7528 \`beforeMessageParse\`\uFF1B\u666E\u901A\u7528\u6237\u4E8B\u4EF6\u5FC5\u987B\u8FD4\u56DE \`{ action: 'pass' }\`\u3002
8. \u81EA\u5B9A\u4E49\u5361\u7247\u6309\u94AE \`value.action\` \u4E0D\u8981\u5360\u7528\u5BBF\u4E3B\u4FDD\u7559\u540D\uFF08\`approve\`\u3001\`reject\`\u3001\`followup\`\u3001\`fab_*\`\uFF09\uFF0C\u5E76\u5EFA\u8BAE\u5728 \`value\` \u4E2D\u643A\u5E26 \`botId: ctx.bot.id\`\uFF1B\`onCardAction\` \u9700\u5728 3 \u79D2\u5185\u8FD4\u56DE\uFF0C\u8017\u65F6\u4EFB\u52A1\u8C03\u7528 \`ctx.dispatchPrompt(...)\`\u3002
9. CLI \u5FC5\u987B\u4F7F\u7528 \`ctx.exec(command, args, options)\`\uFF0C\u7981\u6B62\u62FC\u63A5 shell \u547D\u4EE4\uFF1B\u4E0D\u6253\u5370\u5BC6\u94A5\u6216\u654F\u611F\u8DEF\u5F84\u3002

## \u4E09\u3001\u6700\u5C0F\u793A\u4F8B

\`\`\`js
export default {
  meta: {
    id: 'hello-command',
    name: 'Hello \u547D\u4EE4',
    description: '\u54CD\u5E94 /hello \u5E76\u539F\u5B50\u8BA1\u6570\u3002',
    docs: '\u542F\u7528\u540E\u53D1\u9001 /hello \u540D\u5B57\u3002',
    category: 'command',
    defaultEnabled: false,
    commands: ['hello'],
    configSchema: []
  },
  async onCommand(ctx) {
    if (ctx.command !== 'hello') return { action: 'pass' }
    const count = await ctx.storage.update(ctx.bot.id + ':count', (n) =>
      typeof n === 'number' ? n + 1 : 1
    )
    return {
      action: 'handled',
      reply: '\u4F60\u597D\uFF0C' + (ctx.args.trim() || '\u4E16\u754C') + '\uFF01\uFF08\u7B2C ' + count + ' \u6B21\uFF09'
    }
  }
}
\`\`\`

## \u56DB\u3001meta \u5B57\u6BB5

- \`id\`\uFF1A\u5FC5\u586B\uFF1B2\u201364 \u4F4D\uFF0C\u53EA\u80FD\u4F7F\u7528 \`[a-zA-Z0-9._-]\`\uFF0C\u4E0D\u5F97\u4E0E\u5185\u7F6E\u63D2\u4EF6\u6216\u5176\u4ED6\u5916\u90E8\u63D2\u4EF6\u51B2\u7A81\u3002
- \`name\` / \`nameEn\`\uFF1A\u5FC5\u586B\u4E2D\u6587\u540D\u4E0E\u53EF\u9009\u82F1\u6587\u540D\u3002
- \`version\` / \`author\`\uFF1A\u9ED8\u8BA4 \`1.0.0\` \u4E0E \`Community\`\u3002
- \`description\` / \`descriptionEn\` / \`docs\` / \`docsEn\` / \`i18n\`\uFF1A\u7B80\u4ECB\u3001Markdown \u8BF4\u660E\u4E0E\u591A\u8BED\u8A00\u5305\u3002
- \`category\`\uFF1A\`command\`\u3001\`context\`\u3001\`postprocess\`\u3001\`event\`\u3001\`presentation\`\uFF1B\u9ED8\u8BA4 \`command\`\u3002
- \`defaultEnabled\`\uFF1A\u5916\u90E8\u63D2\u4EF6\u5EFA\u8BAE\u663E\u5F0F\u8BBE\u4E3A \`false\`\u3002
- \`commands\`\uFF1A\u4EC5\u754C\u9762\u5C55\u793A\uFF0C\u4E0D\u81EA\u52A8\u8DEF\u7531\u547D\u4EE4\u3002
- \`configSchema\`\uFF1A\u58F0\u660E\u5F0F\u914D\u7F6E\u8868\u5355\uFF08\u652F\u6301 \`boolean\`\u3001\`string\`\u3001\`password\`\u3001\`number\`\u3001\`select\`\u3001\`radio\`\u3001\`textarea\`\u3001\`tags\`\u3001\`chat-picker\`\u3001\`kv\`\u3001\`notice\`\u3001\`divider\` \u53CA \`visibleWhen\`\uFF09\u3002

## \u4E94\u3001\u5168\u90E8 18 \u4E2A Hook \u4E0E\u6267\u884C\u987A\u5E8F

\`\`\`text
[\u751F\u547D\u5468\u671F] onLoad\uFF08\u52A0\u8F7D/\u91CD\u8F7D\uFF09 / onUnload\uFF08\u91CD\u8F7D\u66FF\u6362/\u5378\u8F7D/\u8FDB\u7A0B\u9000\u51FA\uFF09

[\u6D88\u606F\u4E0E Agent \u4E3B\u94FE\u8DEF]
beforeMessageParse\uFF08\u539F\u59CB im.message.receive_v1 \u4E8B\u4EF6\uFF09
\u2192 \u7528\u6237\u6D88\u606F\u89E3\u6790\u4E0E\u9ED8\u8BA4\u9ED1\u767D\u540D\u5355 / @ \u68C0\u67E5
\u2192 onAccessCheck\uFF08\u52A8\u6001\u9274\u6743/\u9650\u6D41\uFF1B\u663E\u5F0F\u9ED1\u540D\u5355\u4E0D\u53EF\u653E\u884C\uFF09
\u2192 resolveReplyTarget\uFF08\u51B3\u5B9A\u56DE\u590D\u5728\u8BDD\u9898\u8FD8\u662F\u7FA4\u804A\uFF09
\u2192 \u5185\u7F6E /new\u3001/stop\u3001/status\u3001/help\uFF08\u89E6\u53D1 command.builtin \u4E8B\u4EF6\uFF09
\u2192 onMessage\uFF08\u539F\u59CB\u6587\u672C\u4E0E\u9644\u4EF6\u6570\uFF09
\u2192 onCommand\uFF08\u81EA\u5B9A\u4E49 /\u547D\u4EE4\uFF09
\u2192 \u591A\u6A21\u6001\u89E3\u6790\uFF08\u8BED\u97F3 ASR\u3001\u56FE\u7247/\u6587\u4EF6\u4E0B\u8F7D\u3001\u5408\u5E76\u8F6C\u53D1\u3001\u98DE\u4E66\u4E91\u6587\u6863\u8BFB\u53D6\uFF09
\u2192 afterEnrich\uFF08\u68C0\u67E5\u6216\u6539\u5199\u591A\u6A21\u6001\u89E3\u6790\u7ED3\u679C\u4E0E\u672C\u5730\u6587\u4EF6\u8DEF\u5F84\uFF09
\u2192 \u62C9\u53D6\u8FD1\u671F\u804A\u5929\u4E0A\u4E0B\u6587\u4E0E\u5F15\u7528\u6D88\u606F
\u2192 beforePrompt\uFF08\u62FF\u5230 prompt\u3001recentChatContext\u3001quotedMessageContext\uFF09
\u2192 resolveAgentRoute\uFF08\u6309\u8F6E\u52A8\u6001\u8986\u76D6 agentId\u3001model\u3001workspaceId\u3001cwd\u3001systemPrompt\u3001safetyMode\u3001timeoutSec\uFF09
\u2192 beforeConfirm\uFF08\u4EC5 safetyMode === 'confirm' \u65F6\u5B9A\u5236\u786E\u8BA4\u5361\uFF09
\u2192 Agent \u6267\u884C\uFF08\u671F\u95F4\u8282\u6D41\u89E6\u53D1 onAgentStream\uFF09
\u2192 afterReply\uFF08\u6539\u5199\u6B63\u6587\u3001\u989D\u5916\u53D1\u6D88\u606F\u6216 suppress \u6291\u5236\u9ED8\u8BA4\u53D1\u9001\uFF09
\u2192 beforeBuildCard\uFF08\u5B9A\u5236\u56DE\u590D\u5361\u6807\u9898/\u6B63\u6587/Footer/\u8FFD\u95EE\u9879\uFF0C\u6216\u901A\u8FC7 extraElements \u6CE8\u5165\u81EA\u5B9A\u4E49\u4EA4\u4E92\u6309\u94AE/\u8868\u5355\uFF09
\u2192 \u53D1\u9001\u98DE\u4E66\u56DE\u590D
\u2192 afterSend\uFF08\u5F52\u6863\u7EDF\u8BA1\u3001\u8BFB\u53D6 sentMessageId\uFF09
\u2192 onError\uFF08\u4EC5 Agent \u6267\u884C\u5931\u8D25\u6216\u629B\u9519\u65F6\uFF09

[\u5F02\u6B65\u4EA4\u4E92\u4E0E\u4E8B\u4EF6\u603B\u7EBF]
onCardAction\uFF08\u81EA\u5B9A\u4E49\u5361\u7247\u6309\u94AE\u3001\u4E0B\u62C9\u83DC\u5355\u4E0E\u8868\u5355\u56DE\u8C03\uFF09
onEvent\uFF08\u8FDE\u63A5\u72B6\u6001\u3001\u64A4\u56DE\u3001\u8FC7\u6EE4\u3001\u5BA1\u6279\u3001\u4EFB\u52A1\u751F\u547D\u5468\u671F\u4E0E Orca \u72B6\u6001\u4E8B\u4EF6\uFF09
\`\`\`

\u5B98\u65B9\u5185\u7F6E\u63D2\u4EF6\u5148\u8FD0\u884C\uFF0C\u5916\u90E8\u63D2\u4EF6\u6309\u6587\u4EF6\u540D\u5347\u5E8F\u8FD0\u884C\u3002

## \u516D\u3001\u901A\u7528 ctx\uFF08PluginBaseContext\uFF09

\u9664 \`onLoad\`\u3001\`onUnload\`\u3001\`beforeMessageParse\`\u3001\`onAccessCheck\`\u3001\`onCardAction\`\u3001\`onEvent\` \u4F7F\u7528\u5404\u81EA\u7CBE\u7B80\u4E0A\u4E0B\u6587\u5916\uFF0C\u5176\u4F59 12 \u4E2A\u94FE\u8DEF Hook \u5747\u63D0\u4F9B\uFF1A

- \`locale\`\u3001\`bot\`\u3001\`stats\`\u3001\`runtime\`\u3001\`config\`
- \`sessionKey\`\u3001\`chatId\`\u3001\`chatType\`\u3001\`threadId?\`\u3001\`senderOpenId?\`\u3001\`messageId\`
- \`reply(text)\` / \`sendMarkdownCard(title, md, footer?)\` / \`sendCard(card)\` / \`patchCard(messageId, card)\` / \`sendMessage(chatId, text)\`
- \`addReaction(emojiType, messageId?)\` / \`removeReaction(reactionId, messageId?)\`
- \`sendFile(filePath, fileName?, chatId?)\` / \`sendImage(filePath, chatId?)\`\uFF08\u5185\u7F6E\u654F\u611F\u51ED\u636E\u8DEF\u5F84\u62E6\u622A\u4E0E\u5355\u53E5\u67C4\u9632 TOCTOU \u6821\u9A8C\uFF09
- \`storage\`\uFF1A\`get\`\u3001\`set\`\u3001\`update(key, updater)\`\uFF08\u539F\u5B50\u8BFB\u6539\u5199\uFF09\u3001\`delete\`\u3001\`keys\`\u3001\`getAll\`\u3001\`clear\`
- \`exec(command, args, options?)\`\uFF1A\u65E0 shell \u7684 CLI \u6267\u884C\uFF08\u8D85\u65F6 500\u201330000ms\uFF09
- \`log(level, message)\`\uFF1A\u5199\u5165 \`[plugin:<id>]\` \u65E5\u5FD7

## \u4E03\u3001\u5173\u952E Hook \u901F\u67E5

- **\`onAccessCheck\`**\uFF1A\u6536\u5230 \`defaultAllowed\`\u3001\`defaultReason\`\u3001\`isExplicitDeny\`\uFF1B\u8FD4\u56DE \`{ action: 'allow' | 'deny' | 'pass', reason?, reply? }\`\u3002
- **\`onMessage\` / \`onCommand\`**\uFF1A\u8FD4\u56DE \`{ action: 'pass' }\`\u3001\`{ action: 'handled', reply?, card? }\` \u6216 \`{ action: 'continue', reply?, card?, modifiedText?, extraContext? }\`\u3002
- **\`afterEnrich\`**\uFF1A\u6536\u5230 \`promptText\`\u3001\`voiceTranscript?\`\u3001\`downloadedImages\`\u3001\`downloadedFiles\`\u3001\`docImages\`\u3001\`docCount\`\u3001\`mergedCount?\`\u3001\`warnings\`\uFF1B\u8FD4\u56DE \`pass\`\u3001\`handled\` \u6216 \`{ action: 'continue', promptText?, extraContext? }\`\u3002
- **\`beforePrompt\`**\uFF1A\u6536\u5230 \`prompt\`\u3001\`recentChatContext?\`\u3001\`quotedMessageContext?\`\uFF1B\u8FD4\u56DE \`{ prompt?, extraContext?, abort?, reply?, card? }\`\u3002
- **\`resolveAgentRoute\`**\uFF1A\u8FD4\u56DE \`{ agentId?, model?, workspaceId?, cwd?, systemPrompt?, appendSystemPrompt?, safetyMode?, timeoutSec? }\`\uFF0C\u4EC5\u5BF9\u672C\u8F6E\u751F\u6548\u3002
- **\`onAgentStream\`**\uFF1A\u6D41\u5F0F\u8FDB\u5EA6\u56DE\u8C03\uFF0C\u6536\u5230 \`textPreview\`\u3001\`steps\`\u3001\`processNotes\`\u3001\`elapsedMs\`\u3002
- **\`afterReply\`**\uFF1A\u8FD4\u56DE \`{ replyText?, suppress?, extraReply?, extraCard? }\`\uFF08\u6D41\u5F0F\u5360\u4F4D\u5361\u5728 \`suppress: true\` \u65F6\u4F1A\u81EA\u52A8\u64A4\u56DE\u6216\u6536\u655B\u5173\u95ED\uFF09\u3002
- **\`beforeBuildCard\`**\uFF1A\u8FD4\u56DE \`{ title?, body?, footer?: string | null, suggestions?, extraElements? }\`\u3002\u53EF\u5728 \`extraElements\` \u4E2D\u8FFD\u52A0 Card 2.0 \`button\` / \`form\` \u7EC4\u4EF6\u3002
- **\`onCardAction\`**\uFF1A\u6536\u5230 \`action\`\u3001\`actionValue\`\u3001\`selectedOption?\`\u3001\`formValue?\`\u3001\`operatorOpenId?\`\u3001\`openMessageId?\`\u3001\`openChatId?\` \u53CA \`patchCard\`\u3001\`dispatchPrompt\`\uFF1B\u8FD4\u56DE \`{ handled: true, toast?, toastType?, card? }\`\u3002
- **\`onEvent\`**\uFF1A\u76D1\u542C \`bot.connected\`\u3001\`bot.disconnected\`\u3001\`bot.error\`\u3001\`message.recalled\`\u3001\`message.filtered\`\u3001\`command.builtin\`\u3001\`confirm.requested\`\u3001\`confirm.approved\`\u3001\`confirm.rejected\`\u3001\`confirm.expired\`\u3001\`task.started\`\u3001\`task.completed\`\u3001\`task.failed\`\u3001\`task.cancelled\`\u3001\`orca.status.changed\`\u3002
`;
var PLUGIN_API_DOC_MD_EN = `# Plugin SDK Documentation

External plugins are single-file ESM modules executed inside the Worker process under:

\`\`\`text
~/.feishu-connector/plugins/<name>.mjs
\`\`\`

> Plugins are not sandboxed. Top-level code runs immediately on import with the Worker's local privileges. Install reviewed, trusted source only. \`password\` fields mask the UI only and are not encrypted secret storage.

## 1. Official built-in plugins

Four official plugins ship built-in (disabled by default, non-removable, and protected against ID collisions):

- **Custom Slash Commands (\`slash-custom\`)**: \`/ping => pong\` (direct reply) or \`/review -> Review: {{args}}\` (expand & forward to Agent).
- **Approval Card Privacy (\`approval-card-privacy\`)**: Hides workspace, path, and model metadata on confirmation cards.
- **Group Reply Position (\`group-reply-position\`)**: Controls whether top-level group @mentions reply in \`thread\` or directly in \`group\`.
- **Trusted Source Notifications (\`trusted-source-notification\`)**: Verifies structured PR notifications sent by trusted Feishu bots.

## 2. Instructions for AI-generated plugins

Provide this guide to the AI and require it to:

1. Output a single \`.mjs\` file exporting \`export default { meta, ...hooks }\`.
2. Explicitly set \`defaultEnabled: false\` with a unique \`meta.id\` (\`[a-zA-Z0-9._-]{2,64}\`).
3. Implement only needed hooks; do not write \`meta.hooks\` (the host detects exported hook functions automatically).
4. Implement \`onLoad\` / \`onUnload\` if timers or background resources are allocated.
5. Check lowercase \`ctx.command\` inside \`onCommand\` and return \`{ action: 'pass' }\` when unmatched.
6. Validate \`ctx.config\`, arguments, card callback payloads, and stored values; use \`ctx.storage.update(key, updater)\` for concurrent state mutations.
7. Use \`beforeMessageParse\` only for raw bot/app events and return \`{ action: 'pass' }\` for normal user events.
8. Avoid reserved host card action names (\`approve\`, \`reject\`, \`followup\`, \`fab_*\`), include \`botId: ctx.bot.id\` in button \`value\` payloads, return from \`onCardAction\` within 3 seconds, and use \`ctx.dispatchPrompt(...)\` for follow-up Agent turns.
9. Use \`ctx.exec(command, args, options)\` without shell concatenation, and never log secrets or sensitive paths.

## 3. Minimal example

\`\`\`js
export default {
  meta: {
    id: 'hello-command',
    name: 'Hello Command',
    description: 'Handles /hello with an atomic counter.',
    docs: 'Enable it, then send /hello Name.',
    category: 'command',
    defaultEnabled: false,
    commands: ['hello'],
    configSchema: []
  },
  async onCommand(ctx) {
    if (ctx.command !== 'hello') return { action: 'pass' }
    const count = await ctx.storage.update(ctx.bot.id + ':count', (n) =>
      typeof n === 'number' ? n + 1 : 1
    )
    return {
      action: 'handled',
      reply: 'Hello, ' + (ctx.args.trim() || 'World') + '! (Call #' + count + ')'
    }
  }
}
\`\`\`

## 4. All 18 Hooks & Execution Order

\`\`\`text
[Lifecycle] onLoad (load/reload) / onUnload (reload replace / uninstall / worker shutdown)

[Inbound & Agent Pipeline]
beforeMessageParse (raw im.message.receive_v1 event)
\u2192 user message parsing & default allow/deny/@mention rules
\u2192 onAccessCheck (dynamic auth/rate-limiting; explicit deny-lists cannot be overridden)
\u2192 resolveReplyTarget (choose thread vs group reply placement)
\u2192 built-in /new, /stop, /status, /help (emits command.builtin event)
\u2192 onMessage (raw text & attachment count)
\u2192 onCommand (custom /commands)
\u2192 multimodal enrichment (voice ASR, image/file downloads, merged forwards, Feishu docs)
\u2192 afterEnrich (inspect or rewrite enriched promptText & local media paths)
\u2192 fetch recent chat history & quoted message context
\u2192 beforePrompt (receives prompt, recentChatContext, quotedMessageContext)
\u2192 resolveAgentRoute (per-turn agentId, model, workspaceId, cwd, systemPrompt, safetyMode, timeoutSec overrides)
\u2192 beforeConfirm (when safetyMode === 'confirm')
\u2192 Agent execution (throttled onAgentStream progress callbacks)
\u2192 afterReply (rewrite text, send extra replies, or suppress default delivery)
\u2192 beforeBuildCard (customize card title/body/footer/suggestions or append Card 2.0 extraElements)
\u2192 Feishu reply delivery
\u2192 afterSend (archival/metrics with sentMessageId)
\u2192 onError (failed Agent runs)

[Async Callbacks & Event Bus]
onCardAction (custom interactive card buttons, selects & Card 2.0 forms)
onEvent (connection, recall, filter, confirmation, task lifecycle & Orca status events)
\`\`\`

## 5. Base Context (\`PluginBaseContext\`)

Shared across the 12 regular message/Agent pipeline hooks:

- \`locale\`, \`bot\`, \`stats\`, \`runtime\`, \`config\`
- \`sessionKey\`, \`chatId\`, \`chatType\`, \`threadId?\`, \`senderOpenId?\`, \`messageId\`
- \`reply(text)\`, \`sendMarkdownCard(title, md, footer?)\`, \`sendCard(card)\`, \`patchCard(messageId, card)\`, \`sendMessage(chatId, text)\`
- \`addReaction(emojiType, messageId?)\`, \`removeReaction(reactionId, messageId?)\`
- \`sendFile(filePath, fileName?, chatId?)\`, \`sendImage(filePath, chatId?)\` (protected by credential path denylist & single-fd TOCTOU verification)
- \`storage\`: \`get\`, \`set\`, \`update(key, updater)\` (atomic mutex-serialized read-modify-write), \`delete\`, \`keys\`, \`getAll\`, \`clear\`
- \`exec(command, args, options?)\`: shell-free CLI execution (500\u201330000ms timeout)
- \`log(level, message)\`: scoped \`[plugin:<id>]\` logger

## 6. Key Hook Quick Reference

- **\`onAccessCheck\`**: receives \`defaultAllowed\`, \`defaultReason\`, \`isExplicitDeny\`; returns \`{ action: 'allow' | 'deny' | 'pass', reason?, reply? }\`.
- **\`afterEnrich\`**: receives \`promptText\`, \`voiceTranscript?\`, \`downloadedImages\`, \`downloadedFiles\`, \`docImages\`, \`docCount\`, \`mergedCount?\`, \`warnings\`; returns \`pass\`, \`handled\`, or \`{ action: 'continue', promptText?, extraContext? }\`.
- **\`resolveAgentRoute\`**: returns per-turn \`{ agentId?, model?, workspaceId?, cwd?, systemPrompt?, appendSystemPrompt?, safetyMode?, timeoutSec? }\`.
- **\`onAgentStream\`**: receives live \`textPreview\`, \`steps\`, \`processNotes\`, \`elapsedMs\`.
- **\`beforeBuildCard\`**: returns \`{ title?, body?, footer?: string | null, suggestions?, extraElements? }\` to append custom Card 2.0 interactive elements directly onto the reply card.
- **\`onCardAction\`**: receives \`action\`, \`actionValue\`, \`selectedOption?\`, \`formValue?\`, \`operatorOpenId?\`, \`openMessageId?\`, \`openChatId?\`, \`patchCard\`, and \`dispatchPrompt\`; returns \`{ handled: true, toast?, toastType?, card? }\`.
- **\`onEvent\`**: receives \`bot.connected\`, \`bot.disconnected\`, \`bot.error\`, \`message.recalled\`, \`message.filtered\`, \`command.builtin\`, \`confirm.requested\`, \`confirm.approved\`, \`confirm.rejected\`, \`confirm.expired\`, \`task.started\`, \`task.completed\`, \`task.failed\`, \`task.cancelled\`, and \`orca.status.changed\`.
`;

// src/panel/components/ChatPicker.tsx
var PAGE_SIZE = 10;
function errorMessage2(status, t3) {
  if (status === "permission_denied") return t3.chatPickerErrorPermission;
  if (status === "identity_unavailable") return t3.chatPickerErrorIdentity;
  return t3.chatPickerErrorGeneric;
}
__name(errorMessage2, "errorMessage");
function totalLabel(page, t3) {
  return `${t3.chatPickerPage} ${page.page} ${t3.chatPickerPageOf} ${page.totalPages} \xB7 ${t3.chatPickerTotal} ${page.total} ${t3.chatPickerTotalUnit}`;
}
__name(totalLabel, "totalLabel");
function ChatPicker({
  botId,
  botName,
  target,
  selectedChatId,
  t: t3,
  onClose,
  onSelect
}) {
  const [query, setQuery] = d2("");
  const [appliedQuery, setAppliedQuery] = d2("");
  const [page, setPage] = d2(1);
  const [result, setResult] = d2(null);
  const [status, setStatus] = d2("ok");
  const [loading, setLoading] = d2(true);
  const [reloadKey, setReloadKey] = d2(0);
  const requestSeq = A2(0);
  h2(() => {
    const timer = setTimeout(() => {
      setAppliedQuery(query.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);
  h2(() => {
    const seq = ++requestSeq.current;
    setLoading(true);
    void requestWorker("bots.listChats", {
      botId,
      ...appliedQuery ? { query: appliedQuery } : {},
      page,
      pageSize: PAGE_SIZE
    }).then((res) => {
      if (seq !== requestSeq.current) return;
      setStatus(res.status);
      if (res.status === "ok" && res.page) {
        setResult(res.page);
      } else {
        setResult(null);
      }
    }).catch(() => {
      if (seq !== requestSeq.current) return;
      setStatus("error");
      setResult(null);
    }).finally(() => {
      if (seq === requestSeq.current) setLoading(false);
    });
    return () => {
      requestSeq.current += 1;
    };
  }, [botId, appliedQuery, page, reloadKey]);
  const showError = !loading && status !== "ok";
  const pageData = result;
  return /* @__PURE__ */ u3(Modal, { title: t3.chatPickerTitle, onClose, testId: "chat-picker", style: { maxWidth: 560 }, children: [
    /* @__PURE__ */ u3("div", { class: "fab-card-header", style: "align-items: flex-start;", children: [
      /* @__PURE__ */ u3("div", { class: "fab-stack", style: "gap: 4px; min-width: 0;", children: [
        /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.chatPickerTitle }),
        /* @__PURE__ */ u3("div", { class: "fab-hint", children: [
          botName,
          " \xB7 ",
          t3.chatPickerDesc
        ] })
      ] }),
      /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onClose, "data-testid": "chat-picker-close", children: t3.chatPickerClose })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-field", children: /* @__PURE__ */ u3(
      "input",
      {
        class: "fab-input",
        type: "search",
        value: query,
        placeholder: t3.chatPickerSearchPlaceholder,
        "aria-label": t3.chatPickerSearchPlaceholder,
        "data-testid": "chat-picker-search",
        onInput: (e3) => setQuery(e3.currentTarget.value)
      }
    ) }),
    loading ? /* @__PURE__ */ u3("div", { class: "fab-hint", "data-testid": "chat-picker-loading", children: t3.chatPickerLoading }) : showError ? /* @__PURE__ */ u3("div", { class: "fab-stack", style: "gap: 10px;", "data-testid": "chat-picker-error", children: [
      /* @__PURE__ */ u3("div", { class: "fab-hint", role: "alert", children: errorMessage2(status, t3) }),
      /* @__PURE__ */ u3("div", { children: /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: "fab-btn fab-btn-sm",
          onClick: () => setReloadKey((value) => value + 1),
          "data-testid": "chat-picker-retry",
          children: t3.chatPickerRetry
        }
      ) })
    ] }) : !pageData || pageData.items.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", "data-testid": "chat-picker-empty", children: t3.chatPickerEmpty }) : /* @__PURE__ */ u3("div", { class: "fab-stack", style: "gap: 8px;", "data-testid": "chat-picker-list", children: pageData.items.map((item) => {
      const selected = selectedChatId === item.chatId;
      return /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: `fab-chat-choice${selected ? " is-selected" : ""}`,
          "data-testid": "chat-picker-item",
          "data-chat-id": item.chatId,
          onClick: () => onSelect(item.chatId),
          children: [
            /* @__PURE__ */ u3("span", { class: "fab-chat-choice-main", children: [
              /* @__PURE__ */ u3("span", { class: "fab-chat-choice-title", children: item.name || t3.chatPickerUnnamed }),
              /* @__PURE__ */ u3("span", { class: "fab-chat-choice-id", children: item.chatId }),
              item.description && /* @__PURE__ */ u3("span", { class: "fab-chat-choice-desc", children: item.description }),
              /* @__PURE__ */ u3("span", { class: "fab-chat-choice-badges", children: [
                item.duplicateName && /* @__PURE__ */ u3("span", { class: "fab-badge fab-badge-warn", children: t3.chatPickerDuplicate }),
                item.chatMode === "topic" && /* @__PURE__ */ u3("span", { class: "fab-badge", children: t3.chatPickerTopic }),
                item.external && /* @__PURE__ */ u3("span", { class: "fab-badge", children: t3.chatPickerExternal })
              ] })
            ] }),
            /* @__PURE__ */ u3("span", { class: "fab-btn fab-btn-sm fab-btn-primary", children: t3.chatPickerChoose })
          ]
        },
        item.chatId
      );
    }) }),
    !showError && pageData && pageData.total > 0 && /* @__PURE__ */ u3("div", { class: "fab-row-between", style: "gap: 8px; flex-wrap: wrap;", children: [
      /* @__PURE__ */ u3("span", { class: "fab-hint", "data-testid": "chat-picker-page", children: totalLabel(pageData, t3) }),
      /* @__PURE__ */ u3("div", { class: "fab-scroll-row", style: "gap: 6px;", children: [
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn fab-btn-sm",
            disabled: pageData.page <= 1 || loading,
            onClick: () => setPage((value) => Math.max(1, value - 1)),
            "data-testid": "chat-picker-prev",
            children: t3.chatPickerPrev
          }
        ),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn fab-btn-sm",
            disabled: !pageData.hasMore || loading,
            onClick: () => setPage((value) => value + 1),
            "data-testid": "chat-picker-next",
            children: t3.chatPickerNext
          }
        )
      ] })
    ] }),
    pageData?.truncated && /* @__PURE__ */ u3("div", { class: "fab-hint", "data-testid": "chat-picker-truncated", children: t3.chatPickerTruncated }),
    target === "allowChats" && /* @__PURE__ */ u3("div", { class: "fab-hint", "data-testid": "chat-picker-scope-note", children: t3.chatPickerScopeNote })
  ] });
}
__name(ChatPicker, "ChatPicker");

// src/panel/components/PluginsTab.tsx
function categoryLabel(cat, t3) {
  switch (cat) {
    case "command":
      return t3.pluginCatCommand;
    case "context":
      return t3.pluginCatContext;
    case "postprocess":
      return t3.pluginCatPostprocess;
    case "presentation":
      return t3.pluginCatPresentation;
    default:
      return t3.pluginCatEvent;
  }
}
__name(categoryLabel, "categoryLabel");
function PluginDocs({ label, text }) {
  return /* @__PURE__ */ u3("details", { class: "fab-plugin-docs", children: [
    /* @__PURE__ */ u3("summary", { class: "fab-plugin-docs-summary", children: [
      /* @__PURE__ */ u3("span", { class: "fab-details-chevron", "aria-hidden": "true" }),
      /* @__PURE__ */ u3("span", { children: label })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-plugin-docs-body", children: text.split("\n").map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return /* @__PURE__ */ u3("div", { class: "fab-plugin-docs-space" }, index);
      if (trimmed.startsWith("### ")) {
        return /* @__PURE__ */ u3("strong", { children: renderInlineMarkdown(trimmed.slice(4)) }, index);
      }
      if (trimmed.startsWith("## ")) {
        return /* @__PURE__ */ u3("strong", { children: renderInlineMarkdown(trimmed.slice(3)) }, index);
      }
      if (trimmed.startsWith("# ")) {
        return /* @__PURE__ */ u3("strong", { children: renderInlineMarkdown(trimmed.slice(2)) }, index);
      }
      return /* @__PURE__ */ u3("div", { children: renderInlineMarkdown(line) }, index);
    }) })
  ] });
}
__name(PluginDocs, "PluginDocs");
function PluginsTab({
  plugins,
  botId,
  botName,
  settings,
  onChange,
  onPluginsChanged,
  onOpenDocs,
  onOpenImport,
  notify,
  locale,
  t: t3
}) {
  const isEn = locale === "en";
  const [busy, setBusy] = d2(false);
  const [removeTarget, setRemoveTarget] = d2(null);
  const [chatPickerField, setChatPickerField] = d2(null);
  h2(() => setChatPickerField(null), [botId]);
  const getEnabled = /* @__PURE__ */ __name((p3) => {
    const s3 = settings[p3.id];
    return s3 !== void 0 ? Boolean(s3.enabled) : p3.defaultEnabled;
  }, "getEnabled");
  const getFieldValue = /* @__PURE__ */ __name((p3, field) => {
    const raw = settings[p3.id]?.config?.[field.key];
    if (raw !== void 0) return raw;
    return field.defaultValue ?? "";
  }, "getFieldValue");
  const togglePlugin = /* @__PURE__ */ __name((p3) => {
    const current = settings[p3.id];
    onChange({
      ...settings,
      [p3.id]: {
        enabled: !getEnabled(p3),
        ...current?.config ? { config: current.config } : {}
      }
    });
  }, "togglePlugin");
  const updateField = /* @__PURE__ */ __name((p3, key, value) => {
    const current = settings[p3.id];
    onChange({
      ...settings,
      [p3.id]: {
        enabled: getEnabled(p3),
        config: {
          ...current?.config ?? {},
          [key]: value
        }
      }
    });
  }, "updateField");
  const appendChatId = /* @__PURE__ */ __name((p3, field, chatId) => {
    const current = getFieldValue(p3, field);
    const values = Array.isArray(current) ? current.map(String) : String(current).split(/[\n,]+/);
    const normalized = values.map((value) => value.trim()).filter(Boolean);
    if (!normalized.includes(chatId)) normalized.push(chatId);
    updateField(p3, field.key, normalized);
    setChatPickerField(null);
  }, "appendChatId");
  const handleReload = /* @__PURE__ */ __name(async () => {
    setBusy(true);
    try {
      const res = await requestWorker("plugins.reload", void 0);
      onPluginsChanged(res.plugins);
      if (res.errors.length > 0) {
        notify(`${isEn ? "Reloaded with errors" : "\u5237\u65B0\u5B8C\u6210\uFF0C\u90E8\u5206\u63D2\u4EF6\u52A0\u8F7D\u5931\u8D25"}: ${res.errors[0]}`);
      } else {
        notify(isEn ? "External plugins reloaded" : "\u5DF2\u5237\u65B0\u5916\u90E8\u63D2\u4EF6");
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }, "handleReload");
  const handleRemove = /* @__PURE__ */ __name(async (p3) => {
    setBusy(true);
    try {
      const res = await requestWorker("plugins.remove", { id: p3.id });
      onPluginsChanged(res.plugins);
      const next = { ...settings };
      delete next[p3.id];
      onChange(next);
      notify(`${isEn ? "Removed plugin" : "\u5DF2\u5378\u8F7D\u63D2\u4EF6"}: ${p3.name}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }, "handleRemove");
  const builtins = plugins.filter((p3) => p3.builtin);
  const external = plugins.filter((p3) => !p3.builtin);
  const enabledBuiltins = builtins.filter((p3) => getEnabled(p3)).length;
  const renderPluginCard = /* @__PURE__ */ __name((p3) => {
    const enabled = getEnabled(p3);
    const pack = p3.i18n?.[locale];
    const title = pack?.name || isEn && p3.nameEn || p3.name;
    const desc = pack?.description || isEn && p3.descriptionEn || p3.description;
    return /* @__PURE__ */ u3("div", { class: "fab-card", children: [
      /* @__PURE__ */ u3("div", { class: "fab-card-header", children: [
        /* @__PURE__ */ u3("div", { style: "display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0;", children: [
          /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: title }),
          /* @__PURE__ */ u3("span", { class: "fab-badge", children: [
            "v",
            p3.version
          ] }),
          /* @__PURE__ */ u3("span", { class: "fab-badge fab-badge-primary", children: categoryLabel(p3.category, t3) }),
          /* @__PURE__ */ u3("span", { class: "fab-badge", children: p3.builtin ? t3.pluginBuiltin : t3.pluginCommunity })
        ] }),
        /* @__PURE__ */ u3("div", { style: "display: flex; align-items: center; gap: 10px; flex-shrink: 0;", children: [
          !p3.builtin && /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-danger fab-btn-sm",
              disabled: busy,
              onClick: () => setRemoveTarget(p3),
              children: isEn ? "Remove" : "\u5378\u8F7D"
            }
          ),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-switch",
              role: "switch",
              "aria-checked": enabled,
              "aria-label": title,
              onClick: () => togglePlugin(p3),
              children: /* @__PURE__ */ u3("span", { class: "fab-switch-thumb" })
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-hint", children: desc }),
      (p3.commands?.length || p3.hooks.length > 0 || p3.sourcePath) && /* @__PURE__ */ u3("div", { style: "display: flex; align-items: center; gap: 6px; flex-wrap: wrap;", children: [
        p3.commands?.map((cmd) => /* @__PURE__ */ u3("code", { children: [
          "/",
          cmd
        ] }, cmd)),
        p3.hooks.map((hk) => /* @__PURE__ */ u3("span", { class: "fab-badge", children: hk }, hk)),
        p3.sourcePath && /* @__PURE__ */ u3("span", { class: "fab-hint", style: "margin-left: auto;", title: p3.sourcePath, children: p3.sourcePath.split(/[/\\]/).pop() })
      ] }),
      enabled && p3.configSchema.length > 0 && /* @__PURE__ */ u3(
        "div",
        {
          class: "fab-stack",
          style: "padding-top: 10px; border-top: 1px solid var(--fab-line);",
          children: p3.configSchema.map((field) => {
            const fieldPack = pack?.fields?.[field.key];
            const label = fieldPack?.label || isEn && field.labelEn || field.label;
            const hint = fieldPack?.description || isEn && field.descriptionEn || field.description;
            const placeholder = fieldPack?.placeholder || field.placeholder;
            const val = getFieldValue(p3, field);
            if (field.visibleWhen) {
              const dependency = p3.configSchema.find(
                (candidate) => candidate.key === field.visibleWhen?.key
              );
              const dependencyValue = dependency ? getFieldValue(p3, dependency) : settings[p3.id]?.config?.[field.visibleWhen.key];
              if (dependencyValue !== field.visibleWhen.equals) return null;
            }
            if (field.type === "divider") {
              return /* @__PURE__ */ u3(
                "div",
                {
                  style: "padding-top: 6px; border-top: 1px dashed var(--fab-line); font-size: 11.5px; font-weight: 600; color: var(--orca-muted-foreground);",
                  children: label
                },
                field.key
              );
            }
            if (field.type === "notice") {
              return /* @__PURE__ */ u3("div", { class: "fab-alert", children: [
                /* @__PURE__ */ u3("div", { children: label }),
                hint && /* @__PURE__ */ u3("div", { class: "fab-hint", style: "margin-top: 2px;", children: hint })
              ] }, field.key);
            }
            if (field.type === "boolean") {
              return /* @__PURE__ */ u3("div", { class: "fab-setting-list", children: /* @__PURE__ */ u3(
                CheckboxRow,
                {
                  checked: Boolean(val),
                  onChange: (checked) => updateField(p3, field.key, checked),
                  label,
                  hint
                }
              ) }, field.key);
            }
            if (field.type === "select" && field.options) {
              return /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: label }),
                /* @__PURE__ */ u3(
                  "select",
                  {
                    class: "fab-select",
                    value: String(val),
                    onChange: (e3) => updateField(p3, field.key, e3.currentTarget.value),
                    children: field.options.map((opt) => /* @__PURE__ */ u3("option", { value: opt.value, children: isEn && opt.labelEn || opt.label }, opt.value))
                  }
                ),
                hint && /* @__PURE__ */ u3("span", { class: "fab-hint", children: hint })
              ] }, field.key);
            }
            if (field.type === "radio" && field.options) {
              return /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: label }),
                /* @__PURE__ */ u3("div", { class: "fab-scope-choice", role: "radiogroup", "aria-label": label, children: field.options.map((opt) => /* @__PURE__ */ u3(
                  "label",
                  {
                    class: `fab-scope-option ${String(val) === opt.value ? "is-active" : ""}`,
                    children: [
                      /* @__PURE__ */ u3(
                        "input",
                        {
                          type: "radio",
                          name: `plugin-${p3.id}-${field.key}`,
                          checked: String(val) === opt.value,
                          onChange: () => updateField(p3, field.key, opt.value)
                        }
                      ),
                      /* @__PURE__ */ u3("span", { children: /* @__PURE__ */ u3("strong", { children: isEn && opt.labelEn || opt.label }) })
                    ]
                  },
                  opt.value
                )) }),
                hint && /* @__PURE__ */ u3("span", { class: "fab-hint", children: hint })
              ] }, field.key);
            }
            if (field.type === "textarea") {
              return /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: label }),
                /* @__PURE__ */ u3(
                  "textarea",
                  {
                    class: "fab-textarea",
                    style: "min-height: 92px;",
                    value: String(val),
                    placeholder,
                    onInput: (e3) => updateField(p3, field.key, e3.currentTarget.value)
                  }
                ),
                hint && /* @__PURE__ */ u3("span", { class: "fab-hint", children: hint })
              ] }, field.key);
            }
            if (field.type === "tags") {
              const tagsText = Array.isArray(val) ? val.join(", ") : String(val);
              return /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: label }),
                /* @__PURE__ */ u3(
                  "input",
                  {
                    class: "fab-input",
                    value: tagsText,
                    placeholder: field.placeholder || "tag1, tag2",
                    onInput: (e3) => {
                      const arr = e3.currentTarget.value.split(/[\n,]+/).map((s3) => s3.trim()).filter(Boolean);
                      updateField(p3, field.key, arr);
                    }
                  }
                ),
                hint && /* @__PURE__ */ u3("span", { class: "fab-hint", children: hint })
              ] }, field.key);
            }
            if (field.type === "chat-picker") {
              const ids = Array.isArray(val) ? val.map(String) : String(val).split(/[\n,]+/);
              return /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: label }),
                /* @__PURE__ */ u3(
                  "textarea",
                  {
                    class: "fab-textarea",
                    style: "min-height: 72px;",
                    value: ids.join("\n"),
                    placeholder: placeholder || "oc_xxx",
                    onInput: (e3) => {
                      const next = e3.currentTarget.value.split(/[\n,]+/).map((value) => value.trim()).filter(Boolean);
                      updateField(p3, field.key, next);
                    }
                  }
                ),
                /* @__PURE__ */ u3("div", { children: /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "fab-btn fab-btn-sm",
                    onClick: () => setChatPickerField({ pluginId: p3.id, fieldKey: field.key }),
                    children: isEn ? "Choose joined group" : "\u9009\u62E9\u5DF2\u52A0\u5165\u7684\u7FA4"
                  }
                ) }),
                hint && /* @__PURE__ */ u3("span", { class: "fab-hint", children: hint })
              ] }, field.key);
            }
            if (field.type === "kv") {
              const kvObj = val && typeof val === "object" && !Array.isArray(val) ? val : {};
              const kvText = Object.entries(kvObj).map(([k3, v3]) => `${k3}=${v3}`).join("\n");
              return /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: label }),
                /* @__PURE__ */ u3(
                  "textarea",
                  {
                    class: "fab-textarea",
                    style: "min-height: 76px;",
                    value: kvText,
                    placeholder: field.placeholder || "key1=value1\nkey2=value2",
                    onInput: (e3) => {
                      const nextObj = {};
                      for (const line of e3.currentTarget.value.split("\n")) {
                        const idx = line.indexOf("=");
                        if (idx <= 0) continue;
                        const k3 = line.slice(0, idx).trim();
                        const v3 = line.slice(idx + 1).trim();
                        if (k3) nextObj[k3] = v3;
                      }
                      updateField(p3, field.key, nextObj);
                    }
                  }
                ),
                hint && /* @__PURE__ */ u3("span", { class: "fab-hint", children: hint })
              ] }, field.key);
            }
            if (field.type === "number") {
              return /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: label }),
                /* @__PURE__ */ u3(
                  "input",
                  {
                    class: "fab-input",
                    type: "number",
                    min: field.min,
                    max: field.max,
                    value: Number(val),
                    onInput: (e3) => updateField(p3, field.key, Number(e3.currentTarget.value))
                  }
                ),
                hint && /* @__PURE__ */ u3("span", { class: "fab-hint", children: hint })
              ] }, field.key);
            }
            return /* @__PURE__ */ u3("div", { class: "fab-field", children: [
              /* @__PURE__ */ u3("label", { class: "fab-label", children: label }),
              /* @__PURE__ */ u3(
                "input",
                {
                  class: "fab-input",
                  type: field.type === "password" ? "password" : "text",
                  value: String(val),
                  placeholder: field.placeholder,
                  onInput: (e3) => updateField(p3, field.key, e3.currentTarget.value)
                }
              ),
              hint && /* @__PURE__ */ u3("span", { class: "fab-hint", children: hint })
            ] }, field.key);
          })
        }
      ),
      (isEn && p3.docsEn || p3.docs) && /* @__PURE__ */ u3(
        PluginDocs,
        {
          label: isEn ? "Plugin docs" : "\u63D2\u4EF6\u6587\u6863",
          text: isEn && p3.docsEn || p3.docs
        }
      )
    ] }, p3.id);
  }, "renderPluginCard");
  return /* @__PURE__ */ u3(S, { children: [
    /* @__PURE__ */ u3("div", { class: "fab-card", style: "gap: 8px;", children: [
      /* @__PURE__ */ u3("div", { class: "fab-card-header", style: "flex-wrap: wrap; gap: 8px;", children: [
        /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.pluginsSectionTitle }),
        /* @__PURE__ */ u3("div", { style: "display: flex; align-items: center; gap: 6px; flex-wrap: wrap;", children: [
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-sm",
              onClick: onOpenDocs,
              children: isEn ? "API Docs" : "\u63A5\u53E3\u6587\u6863"
            }
          ),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-sm",
              disabled: busy,
              onClick: () => void handleReload(),
              children: isEn ? "Reload" : "\u5237\u65B0"
            }
          ),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-primary fab-btn-sm",
              onClick: onOpenImport,
              children: [
                "+ ",
                isEn ? "Import" : "\u5BFC\u5165\u63D2\u4EF6"
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.pluginsSectionHint })
    ] }),
    plugins.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-empty-inline", children: t3.pluginsEmpty }) : /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("details", { class: "fab-plugin-builtins", "data-testid": "builtin-plugins", children: [
        /* @__PURE__ */ u3("summary", { class: "fab-plugin-builtins-summary", children: [
          /* @__PURE__ */ u3("span", { class: "fab-details-chevron", "aria-hidden": "true" }),
          /* @__PURE__ */ u3("span", { class: "fab-card-title", children: isEn ? "Built-in plugins" : "\u5B98\u65B9\u5185\u7F6E\u63D2\u4EF6" }),
          /* @__PURE__ */ u3("span", { class: "fab-badge", children: builtins.length }),
          /* @__PURE__ */ u3("span", { class: "fab-hint", children: isEn ? `${enabledBuiltins}/${builtins.length} on` : `\u5DF2\u542F\u7528 ${enabledBuiltins}/${builtins.length}` }),
          /* @__PURE__ */ u3("span", { class: "fab-hint fab-plugin-section-hint", children: isEn ? "Off by default \xB7 cannot be removed" : "\u9ED8\u8BA4\u5173\u95ED \xB7 \u4E0D\u53EF\u5378\u8F7D" })
        ] }),
        /* @__PURE__ */ u3("div", { class: "fab-plugin-builtins-body fab-stack", children: builtins.map(renderPluginCard) })
      ] }),
      /* @__PURE__ */ u3("section", { class: "fab-plugin-section", children: [
        /* @__PURE__ */ u3("div", { class: "fab-plugin-section-header", children: [
          /* @__PURE__ */ u3("span", { class: "fab-card-title", children: isEn ? "External plugins" : "\u5916\u90E8\u63D2\u4EF6" }),
          /* @__PURE__ */ u3("span", { class: "fab-badge", children: external.length }),
          /* @__PURE__ */ u3("span", { class: "fab-hint fab-plugin-section-hint", children: isEn ? "Installed from .mjs files" : "\u4ECE .mjs \u6587\u4EF6\u5B89\u88C5" })
        ] }),
        external.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-empty-inline fab-plugin-empty", children: [
          /* @__PURE__ */ u3("div", { children: [
            /* @__PURE__ */ u3("strong", { children: isEn ? "No external plugins yet" : "\u8FD8\u6CA1\u6709\u5B89\u88C5\u5916\u90E8\u63D2\u4EF6" }),
            /* @__PURE__ */ u3("span", { class: "fab-hint", children: isEn ? "Install a .mjs plugin to add custom hooks or commands." : "\u5B89\u88C5\u4E00\u4E2A .mjs \u63D2\u4EF6\uFF0C\u6DFB\u52A0\u81EA\u5B9A\u4E49 hook \u6216\u547D\u4EE4\u3002" })
          ] }),
          /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onOpenImport, children: [
            "+ ",
            isEn ? "Import" : "\u5BFC\u5165\u63D2\u4EF6"
          ] })
        ] }) : /* @__PURE__ */ u3("div", { class: "fab-stack", children: external.map(renderPluginCard) })
      ] })
    ] }),
    removeTarget && /* @__PURE__ */ u3(
      Modal,
      {
        title: isEn ? "Remove external plugin?" : "\u5378\u8F7D\u5916\u90E8\u63D2\u4EF6\uFF1F",
        onClose: () => setRemoveTarget(null),
        dismissOnBackdrop: true,
        style: { maxWidth: 420 },
        children: [
          /* @__PURE__ */ u3("strong", { style: "font-size: 14.5px;", children: isEn ? "Remove external plugin?" : "\u5378\u8F7D\u5916\u90E8\u63D2\u4EF6\uFF1F" }),
          /* @__PURE__ */ u3("div", { class: "fab-hint", style: "margin-top: 8px;", children: isEn ? `This deletes the installed file for "${removeTarget.name}". Plugin data is kept.` : `\u5C06\u5220\u9664\u5DF2\u5B89\u88C5\u7684\u300C${removeTarget.name}\u300D\u63D2\u4EF6\u6587\u4EF6\uFF0C\u63D2\u4EF6\u6570\u636E\u4FDD\u7559\u3002` }),
          /* @__PURE__ */ u3("div", { class: "fab-row-end", style: "margin-top: 16px;", children: [
            /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setRemoveTarget(null), children: t3.cancel }),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn fab-btn-danger",
                disabled: busy,
                onClick: () => {
                  const target = removeTarget;
                  setRemoveTarget(null);
                  void handleRemove(target);
                },
                children: isEn ? "Remove" : "\u5378\u8F7D"
              }
            )
          ] })
        ]
      }
    ),
    chatPickerField && (() => {
      const plugin = plugins.find((item) => item.id === chatPickerField.pluginId);
      const field = plugin?.configSchema.find((item) => item.key === chatPickerField.fieldKey);
      if (!plugin || !field) return null;
      return /* @__PURE__ */ u3(
        ChatPicker,
        {
          botId,
          botName,
          target: "pluginChats",
          t: t3,
          onClose: () => setChatPickerField(null),
          onSelect: (chatId) => appendChatId(plugin, field, chatId)
        }
      );
    })()
  ] });
}
__name(PluginsTab, "PluginsTab");
function renderInlineMarkdown(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i3) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return /* @__PURE__ */ u3("strong", { children: part.slice(2, -2) }, i3);
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return /* @__PURE__ */ u3("code", { children: part.slice(1, -1) }, i3);
    }
    return part;
  });
}
__name(renderInlineMarkdown, "renderInlineMarkdown");
function PluginImportModal({
  onClose,
  onImported,
  notify,
  locale,
  t: t3
}) {
  const isEn = locale === "en";
  const [importMode, setImportMode] = d2("code");
  const [importPath, setImportPath] = d2("");
  const [importFileName, setImportFileName] = d2("my-custom-plugin.mjs");
  const [importCode, setImportCode] = d2("");
  const [importError, setImportError] = d2("");
  const [busy, setBusy] = d2(false);
  const handleImport = /* @__PURE__ */ __name(async () => {
    setImportError("");
    setBusy(true);
    try {
      const payload = importMode === "file" ? { sourcePath: importPath.trim() } : { fileName: importFileName.trim(), code: importCode };
      const res = await requestWorker("plugins.import", payload);
      onImported(res.plugins);
      notify(`${isEn ? "Installed plugin" : "\u5DF2\u5B89\u88C5\u63D2\u4EF6"}: ${res.plugin.name}`);
      onClose();
    } catch (err) {
      setImportError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }, "handleImport");
  return /* @__PURE__ */ u3(
    Modal,
    {
      title: isEn ? "Import / Install Plugin" : "\u5BFC\u5165 / \u5B89\u88C5\u5916\u90E8\u63D2\u4EF6",
      onClose,
      dismissOnBackdrop: true,
      style: { maxHeight: "min(86vh, 100%)" },
      children: [
        /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
          /* @__PURE__ */ u3("strong", { style: "font-size: 14.5px;", children: isEn ? "Import / Install Plugin" : "\u5BFC\u5165 / \u5B89\u88C5\u5916\u90E8\u63D2\u4EF6" }),
          /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onClose, children: "\u2715" })
        ] }),
        /* @__PURE__ */ u3("div", { class: "fab-choice-grid", children: [
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: `fab-choice-card ${importMode === "code" ? "is-selected" : ""}`,
              onClick: () => setImportMode("code"),
              children: [
                /* @__PURE__ */ u3("span", { class: "fab-choice-title", children: isEn ? "Paste ESM Code" : "\u7C98\u8D34\u4EE3\u7801\u5B89\u88C5" }),
                /* @__PURE__ */ u3("span", { class: "fab-choice-desc", children: isEn ? "Save directly into ~/.feishu-connector/plugins/" : "\u76F4\u63A5\u5199\u5165 ~/.feishu-connector/plugins/ \u5E76\u52A0\u8F7D" })
              ]
            }
          ),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: `fab-choice-card ${importMode === "file" ? "is-selected" : ""}`,
              onClick: () => setImportMode("file"),
              children: [
                /* @__PURE__ */ u3("span", { class: "fab-choice-title", children: isEn ? "Local File Path" : "\u672C\u5730\u6587\u4EF6\u5BFC\u5165" }),
                /* @__PURE__ */ u3("span", { class: "fab-choice-desc", children: isEn ? "Import a .mjs / .js plugin file" : "\u590D\u5236\u672C\u673A .mjs / .js \u63D2\u4EF6\u6587\u4EF6\u5E76\u5B89\u88C5" })
              ]
            }
          )
        ] }),
        importMode === "file" ? /* @__PURE__ */ u3("div", { class: "fab-field", children: [
          /* @__PURE__ */ u3("label", { class: "fab-label", children: isEn ? "Plugin File Path" : "\u63D2\u4EF6\u6587\u4EF6\u8DEF\u5F84" }),
          /* @__PURE__ */ u3(
            "input",
            {
              class: "fab-input",
              value: importPath,
              placeholder: "/path/to/my-plugin.mjs",
              onInput: (e3) => setImportPath(e3.currentTarget.value)
            }
          )
        ] }) : /* @__PURE__ */ u3(S, { children: [
          /* @__PURE__ */ u3("div", { class: "fab-field", children: [
            /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
              /* @__PURE__ */ u3("label", { class: "fab-label", children: isEn ? "File Name" : "\u6587\u4EF6\u540D (.mjs)" }),
              /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: "fab-btn fab-btn-ghost fab-btn-sm",
                  onClick: () => {
                    setImportFileName("my-custom-plugin.mjs");
                    setImportCode(isEn ? PLUGIN_STARTER_TEMPLATE_EN : PLUGIN_STARTER_TEMPLATE);
                  },
                  children: isEn ? "Fill Starter Template" : "\u586B\u5165\u6700\u5C0F\u793A\u4F8B"
                }
              )
            ] }),
            /* @__PURE__ */ u3(
              "input",
              {
                class: "fab-input",
                value: importFileName,
                onInput: (e3) => setImportFileName(e3.currentTarget.value)
              }
            )
          ] }),
          /* @__PURE__ */ u3("div", { class: "fab-field", children: [
            /* @__PURE__ */ u3("label", { class: "fab-label", children: isEn ? "Plugin Code (ESM)" : "\u63D2\u4EF6\u6E90\u7801 (ESM)" }),
            /* @__PURE__ */ u3(
              "textarea",
              {
                class: "fab-textarea",
                style: "min-height: 180px;",
                value: importCode,
                placeholder: "export default { meta: { id: '...', name: '...', ... }, onCommand(ctx) { ... } }",
                onInput: (e3) => setImportCode(e3.currentTarget.value)
              }
            )
          ] })
        ] }),
        importError && /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-danger", children: importError }),
        /* @__PURE__ */ u3("div", { class: "fab-row-end", children: [
          /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: onClose, children: t3.cancel }),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-primary",
              disabled: busy || (importMode === "file" ? !importPath.trim() : !importCode.trim()),
              onClick: () => void handleImport(),
              children: isEn ? "Install" : "\u5B89\u88C5\u5E76\u542F\u7528"
            }
          )
        ] })
      ]
    }
  );
}
__name(PluginImportModal, "PluginImportModal");
function PluginDocsModal({
  onClose,
  notify,
  locale,
  t: t3
}) {
  const isEn = locale === "en";
  const docMd = isEn ? PLUGIN_API_DOC_MD_EN : PLUGIN_API_DOC_MD;
  const copyDocs = /* @__PURE__ */ __name(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(docMd);
        notify(t3.copied);
        return;
      }
    } catch {
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = docMd;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      notify(ok ? t3.copied : "Clipboard unavailable");
    } catch {
      notify("Clipboard unavailable");
    }
  }, "copyDocs");
  return /* @__PURE__ */ u3(
    Modal,
    {
      title: isEn ? "Plugin SDK Docs" : "\u63D2\u4EF6\u5F00\u53D1\u63A5\u53E3\u6587\u6863",
      onClose,
      dismissOnBackdrop: true,
      style: { maxWidth: 600, maxHeight: "min(84vh, 100%)", overflow: "hidden", padding: 18 },
      children: [
        /* @__PURE__ */ u3("div", { class: "fab-row-between", style: "flex-shrink: 0;", children: [
          /* @__PURE__ */ u3("strong", { style: "font-size: 14.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;", children: isEn ? "Plugin SDK Docs" : "\u63D2\u4EF6\u5F00\u53D1\u63A5\u53E3\u6587\u6863" }),
          /* @__PURE__ */ u3("div", { style: "display: flex; gap: 6px; flex-shrink: 0;", children: [
            /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: () => void copyDocs(), children: isEn ? "Copy MD" : "\u590D\u5236 MD" }),
            /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onClose, children: "\u2715" })
          ] })
        ] }),
        /* @__PURE__ */ u3("div", { style: "flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 14px; border-radius: 10px; border: 1px solid var(--fab-line); background: var(--fab-surface-subtle); font-size: 12.5px; line-height: 1.65;", children: docMd.split(/(```[\s\S]*?```)/g).map((part, idx) => {
          if (part.startsWith("```") && part.endsWith("```")) {
            const code = part.replace(/^```[a-zA-Z]*\n?/, "").replace(/\n?```$/, "");
            return /* @__PURE__ */ u3(
              "pre",
              {
                style: "margin: 8px 0; padding: 10px; border-radius: 8px; background: var(--orca-background); border: 1px solid var(--fab-line); font-family: var(--fab-mono); font-size: 11.5px; overflow-x: auto; white-space: pre;",
                children: code
              },
              idx
            );
          }
          return part.split("\n").map((line, li) => {
            const trimmed = line.trim();
            if (!trimmed) return /* @__PURE__ */ u3("div", { style: "height: 6px;" }, `${idx}-${li}`);
            if (trimmed.startsWith("# ")) {
              return /* @__PURE__ */ u3("h3", { style: "margin: 0 0 8px; font-size: 15px; font-weight: 700;", children: trimmed.slice(2) }, `${idx}-${li}`);
            }
            if (trimmed.startsWith("## ")) {
              return /* @__PURE__ */ u3("h4", { style: "margin: 12px 0 4px; font-size: 13.2px; font-weight: 650;", children: trimmed.slice(3) }, `${idx}-${li}`);
            }
            if (trimmed.startsWith("### ")) {
              return /* @__PURE__ */ u3("h5", { style: "margin: 9px 0 3px; font-size: 12.5px; font-weight: 650;", children: renderInlineMarkdown(trimmed.slice(4)) }, `${idx}-${li}`);
            }
            return /* @__PURE__ */ u3(
              "div",
              {
                style: `margin: 3px 0; word-break: break-word; ${trimmed.startsWith("- ") ? "padding-left: 10px;" : ""}`,
                children: renderInlineMarkdown(trimmed)
              },
              `${idx}-${li}`
            );
          });
        }) })
      ]
    }
  );
}
__name(PluginDocsModal, "PluginDocsModal");

// src/panel/components/ScrollRow.tsx
function ScrollRow({ children, className = "", align = "start" }) {
  const ref = A2(null);
  const [fadeLeft, setFadeLeft] = d2(false);
  const [fadeRight, setFadeRight] = d2(false);
  const syncFade = q2(() => {
    const el = ref.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setFadeLeft(el.scrollLeft > 2);
    setFadeRight(maxScroll - el.scrollLeft > 2);
  }, []);
  h2(() => {
    syncFade();
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => syncFade());
    ro.observe(el);
    return () => ro.disconnect();
  }, [syncFade, children]);
  const handleWheel = /* @__PURE__ */ __name((e3) => {
    const el = ref.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e3.deltaY) > Math.abs(e3.deltaX)) {
      e3.preventDefault();
      el.scrollLeft += e3.deltaY;
      syncFade();
    }
  }, "handleWheel");
  const maskClass = fadeLeft && fadeRight ? "is-fade-both" : fadeLeft ? "is-fade-left" : fadeRight ? "is-fade-right" : "";
  return /* @__PURE__ */ u3(
    "div",
    {
      ref,
      class: `fab-scroll-strip ${align === "end" ? "is-align-end" : ""} ${maskClass} ${className}`.trim(),
      onScroll: syncFade,
      onWheel: handleWheel,
      children
    }
  );
}
__name(ScrollRow, "ScrollRow");

// src/panel/components/SurfacesPanel.tsx
function statusText(bot, t3) {
  switch (bot.runtime.state) {
    case "connected":
      return t3.statusConnected;
    case "connecting":
      return t3.statusConnecting;
    case "reconnecting":
      return t3.statusReconnecting;
    case "error":
      return t3.statusError;
    default:
      return t3.statusStopped;
  }
}
__name(statusText, "statusText");
function SurfacesPanel({
  t: t3,
  surfaces,
  pluginBots,
  loading,
  onRefresh,
  onOpenQr
}) {
  return /* @__PURE__ */ u3("div", { class: "fab-surfaces", children: [
    /* @__PURE__ */ u3("div", { class: "fab-card", children: [
      /* @__PURE__ */ u3("div", { class: "fab-card-header", children: [
        /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.surfacesTitle }),
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onRefresh, disabled: loading, children: [
          /* @__PURE__ */ u3(RefreshStrokeIcon, {}),
          /* @__PURE__ */ u3("span", { children: t3.surfacesRefresh })
        ] })
      ] }),
      /* @__PURE__ */ u3("p", { class: "fab-card-desc", children: t3.surfacesHint }),
      surfaces?.errors?.length ? /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-warn", role: "status", children: surfaces.errors.join(" \xB7 ") }) : null
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-card", children: [
      /* @__PURE__ */ u3("div", { class: "fab-card-header", children: /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.surfacesHome }) }),
      surfaces?.bots.length ? surfaces.bots.map((bot) => /* @__PURE__ */ u3("div", { class: "fab-setting-row", children: /* @__PURE__ */ u3("div", { class: "fab-checkbox-text", children: [
        /* @__PURE__ */ u3("strong", { children: bot.name }),
        /* @__PURE__ */ u3("div", { class: "fab-muted", children: [
          bot.agent || "\u2014",
          " \xB7 ",
          bot.paused ? t3.statusStopped : t3.statusConnected,
          " \xB7 ",
          bot.homeChats
        ] }),
        /* @__PURE__ */ u3("div", { class: "fab-muted", children: [
          t3.surfacesBoundProject,
          ": ",
          bot.boundProject || bot.folder || "\u2014"
        ] })
      ] }) }, bot.id)) : /* @__PURE__ */ u3("div", { class: "fab-empty-inline", children: t3.surfacesNoBots }),
      /* @__PURE__ */ u3("div", { class: "fab-row-between fab-surfaces-heading", children: /* @__PURE__ */ u3("strong", { children: t3.surfacesAutomations }) }),
      surfaces?.automations.length ? surfaces.automations.map((item) => /* @__PURE__ */ u3("div", { class: "fab-setting-row", children: /* @__PURE__ */ u3("div", { class: "fab-checkbox-text", children: [
        /* @__PURE__ */ u3("strong", { children: item.name }),
        /* @__PURE__ */ u3("div", { class: "fab-muted", children: [
          item.enabled ? t3.statusConnected : t3.statusStopped,
          " \xB7 ",
          item.rrule || "\u2014"
        ] }),
        /* @__PURE__ */ u3("div", { class: "fab-muted", children: [
          item.workspaceId || item.projectId || "\u2014",
          item.lastRunStatus ? ` \xB7 ${item.lastRunStatus}` : ""
        ] })
      ] }) }, item.id)) : /* @__PURE__ */ u3("div", { class: "fab-empty-inline", children: t3.surfacesNoAutomations }),
      /* @__PURE__ */ u3("div", { class: "fab-row-between fab-surfaces-heading", children: /* @__PURE__ */ u3("strong", { children: t3.surfacesItems }) }),
      surfaces?.items.length ? surfaces.items.map((item) => /* @__PURE__ */ u3("div", { class: "fab-setting-row", children: /* @__PURE__ */ u3("div", { class: "fab-checkbox-text", children: [
        /* @__PURE__ */ u3("strong", { children: item.automationId }),
        /* @__PURE__ */ u3("div", { class: "fab-muted", children: item.lastRunStatus || "\u2014" })
      ] }) }, item.automationId)) : /* @__PURE__ */ u3("div", { class: "fab-empty-inline", children: t3.surfacesNoAutomations }),
      /* @__PURE__ */ u3("div", { class: "fab-row-between fab-surfaces-heading", children: /* @__PURE__ */ u3("strong", { children: t3.surfacesScans }) }),
      surfaces?.scans.length ? surfaces.scans.map((item) => /* @__PURE__ */ u3("div", { class: "fab-setting-row", children: /* @__PURE__ */ u3("div", { class: "fab-checkbox-text", children: [
        /* @__PURE__ */ u3("strong", { children: item.name }),
        /* @__PURE__ */ u3("div", { class: "fab-muted", children: item.rrule })
      ] }) }, item.id)) : /* @__PURE__ */ u3("div", { class: "fab-empty-inline", children: t3.surfacesNoScans })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-card", children: [
      /* @__PURE__ */ u3("div", { class: "fab-card-header", children: /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.surfacesPlugin }) }),
      /* @__PURE__ */ u3("div", { class: "fab-row-between fab-surfaces-heading", children: [
        /* @__PURE__ */ u3("strong", { children: t3.surfacesPluginBots }),
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onOpenQr, children: t3.surfacesOpenQr })
      ] }),
      pluginBots.length ? pluginBots.map((bot) => /* @__PURE__ */ u3("div", { class: "fab-setting-row", children: /* @__PURE__ */ u3("div", { class: "fab-checkbox-text", children: [
        /* @__PURE__ */ u3("strong", { children: bot.config.name }),
        /* @__PURE__ */ u3("div", { class: "fab-muted", children: [
          statusText(bot, t3),
          " \xB7 ",
          bot.config.workspaceId || bot.config.cwd || "\u2014"
        ] })
      ] }) }, bot.config.id)) : /* @__PURE__ */ u3("div", { class: "fab-empty-inline", children: t3.surfacesPluginEmpty })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-card", children: [
      /* @__PURE__ */ u3("div", { class: "fab-card-header", children: /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.surfacesLark }) }),
      /* @__PURE__ */ u3("p", { class: "fab-card-desc", children: surfaces?.larkCli.installed ? t3.surfacesLarkReady : t3.surfacesLarkMissing }),
      surfaces?.larkCli.installed ? /* @__PURE__ */ u3("div", { class: "fab-setting-row", children: /* @__PURE__ */ u3("div", { class: "fab-checkbox-text", children: [
        /* @__PURE__ */ u3("strong", { children: surfaces.larkCli.binaryPath }),
        /* @__PURE__ */ u3("div", { class: "fab-muted", children: surfaces.larkCli.version || "\u2014" })
      ] }) }) : null,
      (surfaces?.larkCli.actions ?? []).map((action) => /* @__PURE__ */ u3("div", { class: "fab-setting-row", children: /* @__PURE__ */ u3("div", { class: "fab-checkbox-text", children: [
        /* @__PURE__ */ u3("strong", { children: action.id }),
        /* @__PURE__ */ u3("div", { class: "fab-muted", children: action.command })
      ] }) }, action.id))
    ] })
  ] });
}
__name(SurfacesPanel, "SurfacesPanel");

// src/panel/App.tsx
function parseIdList(raw) {
  return raw.split(/[\n,]+/).map((s3) => s3.trim()).filter((s3, idx, arr) => s3.length > 0 && arr.indexOf(s3) === idx);
}
__name(parseIdList, "parseIdList");
function formatIdList(list) {
  return list.join("\n");
}
__name(formatIdList, "formatIdList");
function statusLabel(state, t3) {
  switch (state) {
    case "connected":
      return t3.statusConnected;
    case "connecting":
      return t3.statusConnecting;
    case "reconnecting":
      return t3.statusReconnecting;
    case "error":
      return t3.statusError;
    default:
      return t3.statusStopped;
  }
}
__name(statusLabel, "statusLabel");
function editableConfigKey(config) {
  const { enabled: _enabled, updatedAt: _updatedAt, avatarDataUri: _avatar, botOpenId: _openId, ...settings } = config;
  return JSON.stringify(settings);
}
__name(editableConfigKey, "editableConfigKey");
function PanelToast({ message }) {
  const [layer, setLayer] = d2(null);
  _2(() => {
    const dialogs = document.querySelectorAll(".fab-modal-layer[open]");
    setLayer(dialogs.item(dialogs.length - 1));
  });
  const notice = /* @__PURE__ */ u3("div", { class: "fab-toast", role: "status", "aria-live": "polite", children: message });
  return layer?.open && layer.isConnected ? $2(notice, layer) : notice;
}
__name(PanelToast, "PanelToast");
function App() {
  const [locale, setLocale] = d2(detectInitialLocale);
  const t3 = T2(() => getDictionary(locale), [locale]);
  const [snapshot, setSnapshot] = d2(null);
  const [surfaces, setSurfaces] = d2(null);
  const [surfacesLoading, setSurfacesLoading] = d2(false);
  const [loading, setLoading] = d2(true);
  const [loadError, setLoadError] = d2("");
  const [selectedBotId, setSelectedBotId] = d2(null);
  const [pendingBotId, setPendingBotId] = d2(null);
  const [activeTab, setActiveTab] = d2("surfaces");
  const [showWizard, setShowWizard] = d2(false);
  const [showChatAccessModal, setShowChatAccessModal] = d2(false);
  const [showBackupModal, setShowBackupModal] = d2(false);
  const [checkingUpdate, setCheckingUpdate] = d2(false);
  const [showPluginDocs, setShowPluginDocs] = d2(false);
  const [showPluginImport, setShowPluginImport] = d2(false);
  const [confirmDeleteId, setConfirmDeleteId] = d2(null);
  const [confirmClearSessions, setConfirmClearSessions] = d2(null);
  const [toast, setToast] = d2("");
  const [logFilter, setLogFilter] = d2("all");
  const [sessionFilter, setSessionFilter] = d2("all");
  const [draftName, setDraftName] = d2("");
  const [draftDesc, setDraftDesc] = d2("");
  const [draftDomain, setDraftDomain] = d2("feishu");
  const [draftAppId, setDraftAppId] = d2("");
  const [draftAppSecret, setDraftAppSecret] = d2("");
  const [draftVerificationToken, setDraftVerificationToken] = d2("");
  const [draftEncryptKey, setDraftEncryptKey] = d2("");
  const [draftSystemPrompt, setDraftSystemPrompt] = d2("");
  const [draftAgentId, setDraftAgentId] = d2("");
  const [draftModel, setDraftModel] = d2("");
  const [savedHarnessAgentId, setSavedHarnessAgentId] = d2("");
  const [orcaModels, setOrcaModels] = d2([]);
  const [modelsAgentId, setModelsAgentId] = d2("");
  const [modelsEnabled, setModelsEnabled] = d2(false);
  const [modelsLoading, setModelsLoading] = d2(false);
  const [modelsError, setModelsError] = d2("");
  const [customModelMode, setCustomModelMode] = d2(false);
  const [modelsRefreshTick, setModelsRefreshTick] = d2(0);
  const [draftImageSshHost, setDraftImageSshHost] = d2("");
  const [draftShareGroupSession, setDraftShareGroupSession] = d2(false);
  const [draftEnvironment, setDraftEnvironment] = d2("local");
  const [draftWorkspaceId, setDraftWorkspaceId] = d2("");
  const [draftCwd, setDraftCwd] = d2("");
  const [draftContextDir, setDraftContextDir] = d2("");
  const [draftReplyAllP2P, setDraftReplyAllP2P] = d2(true);
  const [draftGroupMention, setDraftGroupMention] = d2(true);
  const [draftWhitelistOnly, setDraftWhitelistOnly] = d2(true);
  const [draftAllowUsers, setDraftAllowUsers] = d2("");
  const [draftAllowChats, setDraftAllowChats] = d2("");
  const [draftDenyUsers, setDraftDenyUsers] = d2("");
  const [draftDenyChats, setDraftDenyChats] = d2("");
  const [draftAdminUsers, setDraftAdminUsers] = d2("");
  const [draftReplyFormat, setDraftReplyFormat] = d2("card");
  const [draftReactionEnabled, setDraftReactionEnabled] = d2(true);
  const [draftCotProgressEnabled, setDraftCotProgressEnabled] = d2(false);
  const [draftReplyStyle, setDraftReplyStyle] = d2("stream");
  const [draftSafetyMode, setDraftSafetyMode] = d2("confirm");
  const [draftTimeoutSec, setDraftTimeoutSec] = d2(DEFAULT_TASK_TIMEOUT_SEC);
  const [draftMaxConcurrency, setDraftMaxConcurrency] = d2(2);
  const [draftMaxHistoryTurns, setDraftMaxHistoryTurns] = d2(10);
  const [draftProactiveAlerts, setDraftProactiveAlerts] = d2(true);
  const [draftHistoryContextEnabled, setDraftHistoryContextEnabled] = d2(true);
  const [draftHistoryMaxMessages, setDraftHistoryMaxMessages] = d2(
    String(DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT)
  );
  const [draftFollowUpHistoryEnabled, setDraftFollowUpHistoryEnabled] = d2(true);
  const [draftFollowUpHistoryMaxMessages, setDraftFollowUpHistoryMaxMessages] = d2(
    String(DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT)
  );
  const [draftHistoryMaxCharsPerMessage, setDraftHistoryMaxCharsPerMessage] = d2(
    String(DEFAULT_HISTORY_MAX_CHARS_PER_MESSAGE)
  );
  const [draftIgnoreOfflineMessages, setDraftIgnoreOfflineMessages] = d2(true);
  const [draftAutoArtifactOnLongReply, setDraftAutoArtifactOnLongReply] = d2(true);
  const [draftShowModelAndDuration, setDraftShowModelAndDuration] = d2(true);
  const [draftHideCardHeader, setDraftHideCardHeader] = d2(true);
  const [draftPlugins, setDraftPlugins] = d2({});
  const [saving, setSaving] = d2(false);
  const [refreshingAgents, setRefreshingAgents] = d2(false);
  const [testingBot, setTestingBot] = d2(false);
  const [botTestResult, setBotTestResult] = d2(null);
  const [saveError, setSaveError] = d2("");
  const [draftBase, setDraftBase] = d2(null);
  const logBoxRef = A2(null);
  const previousEffectiveAgentRef = A2("");
  const showToast = /* @__PURE__ */ __name((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => prev === msg ? "" : prev);
    }, 2400);
  }, "showToast");
  const selectedBot = T2(() => {
    if (!snapshot || snapshot.bots.length === 0) return null;
    return snapshot.bots.find((b2) => b2.config.id === selectedBotId) ?? snapshot.bots[0] ?? null;
  }, [snapshot, selectedBotId]);
  function loadDraft(c3) {
    setDraftBase(c3);
    setDraftName(c3.name);
    setDraftDesc(c3.description);
    setDraftDomain(c3.domain);
    setDraftAppId(c3.appId);
    setDraftAppSecret("");
    setDraftVerificationToken("");
    setDraftEncryptKey("");
    setDraftSystemPrompt(c3.systemPrompt);
    setDraftAgentId(c3.agentId);
    setDraftModel(c3.model ?? "");
    setCustomModelMode(false);
    {
      const env = c3.environment || "local";
      const workspaces = snapshot?.workspaces ?? [];
      const envWorkspacesForSaved = workspaces.filter((w3) => (w3.environment || "local") === env);
      const wanted = c3.workspaceId || (env === "local" ? snapshot?.defaultWorkspaceId ?? "" : "");
      const workspaceForSaved = envWorkspacesForSaved.find((w3) => w3.id === wanted) ?? workspaces.find((w3) => w3.id === wanted);
      setSavedHarnessAgentId(c3.agentId || workspaceForSaved?.defaultAgentId || "");
    }
    setDraftImageSshHost(c3.imageSshHost ?? "");
    setDraftShareGroupSession(c3.shareGroupSession ?? false);
    setDraftEnvironment(c3.environment || "local");
    setDraftWorkspaceId(c3.workspaceId ?? "");
    setDraftCwd(c3.cwd);
    setDraftContextDir(c3.contextDir ?? "");
    setDraftReplyAllP2P(c3.triggers.replyAllP2P);
    setDraftGroupMention(c3.triggers.groupRequireMention);
    setDraftWhitelistOnly(c3.triggers.whitelistOnly);
    setDraftAllowUsers(formatIdList(c3.triggers.allowUsers));
    setDraftAllowChats(formatIdList(c3.triggers.allowChats));
    setDraftDenyUsers(formatIdList(c3.triggers.denyUsers));
    setDraftDenyChats(formatIdList(c3.triggers.denyChats));
    setDraftAdminUsers(formatIdList(c3.triggers.adminUsers));
    setDraftReplyFormat(c3.replyFormat ?? "card");
    setDraftReactionEnabled(c3.reactionEnabled ?? true);
    setDraftCotProgressEnabled(c3.cotProgressEnabled ?? false);
    setDraftReplyStyle(c3.replyStyle);
    setDraftSafetyMode(c3.safetyMode);
    setDraftTimeoutSec(c3.timeoutSec);
    setDraftMaxConcurrency(c3.maxConcurrency);
    setDraftMaxHistoryTurns(c3.maxHistoryTurns);
    setDraftProactiveAlerts(c3.proactiveAlerts ?? true);
    setDraftHistoryContextEnabled(c3.historyContextEnabled ?? c3.autoFetchThreadContext ?? true);
    setDraftHistoryMaxMessages(
      String(c3.historyMaxMessages ?? c3.chatContextMessageLimit ?? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT)
    );
    setDraftFollowUpHistoryEnabled(c3.followUpHistoryEnabled ?? c3.autoFetchThreadContext ?? true);
    setDraftFollowUpHistoryMaxMessages(
      String(
        c3.followUpHistoryMaxMessages ?? c3.chatContextMessageLimit ?? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT
      )
    );
    setDraftHistoryMaxCharsPerMessage(String(c3.historyMaxCharsPerMessage ?? DEFAULT_HISTORY_MAX_CHARS_PER_MESSAGE));
    setDraftIgnoreOfflineMessages(c3.ignoreOfflineMessages ?? true);
    setDraftAutoArtifactOnLongReply(c3.autoArtifactOnLongReply ?? true);
    setDraftShowModelAndDuration(c3.showModelAndDuration ?? true);
    setDraftHideCardHeader(c3.hideCardHeader ?? true);
    setDraftPlugins(c3.plugins ? JSON.parse(JSON.stringify(c3.plugins)) : {});
    setBotTestResult(null);
    setSaveError("");
  }
  __name(loadDraft, "loadDraft");
  const isDirty = T2(() => {
    if (!draftBase) return false;
    const c3 = draftBase;
    return draftName !== c3.name || draftDesc !== c3.description || draftDomain !== c3.domain || draftAppId !== c3.appId || draftAppSecret.length > 0 || draftVerificationToken.length > 0 || draftEncryptKey.length > 0 || draftSystemPrompt !== c3.systemPrompt || draftAgentId !== c3.agentId || draftModel !== (c3.model ?? "") || draftEnvironment !== (c3.environment || "local") || draftImageSshHost !== (c3.imageSshHost ?? "") || draftShareGroupSession !== (c3.shareGroupSession ?? false) || draftWorkspaceId !== (c3.workspaceId ?? "") || draftCwd !== c3.cwd || draftContextDir !== (c3.contextDir ?? "") || draftReplyAllP2P !== c3.triggers.replyAllP2P || draftGroupMention !== c3.triggers.groupRequireMention || draftWhitelistOnly !== c3.triggers.whitelistOnly || draftAllowUsers !== formatIdList(c3.triggers.allowUsers) || draftAllowChats !== formatIdList(c3.triggers.allowChats) || draftDenyUsers !== formatIdList(c3.triggers.denyUsers) || draftDenyChats !== formatIdList(c3.triggers.denyChats) || draftAdminUsers !== formatIdList(c3.triggers.adminUsers) || draftReplyFormat !== (c3.replyFormat ?? "card") || draftReactionEnabled !== (c3.reactionEnabled ?? true) || draftCotProgressEnabled !== (c3.cotProgressEnabled ?? false) || draftReplyStyle !== c3.replyStyle || draftSafetyMode !== c3.safetyMode || draftTimeoutSec !== c3.timeoutSec || draftMaxConcurrency !== c3.maxConcurrency || draftMaxHistoryTurns !== c3.maxHistoryTurns || draftProactiveAlerts !== (c3.proactiveAlerts ?? true) || draftHistoryContextEnabled !== (c3.historyContextEnabled ?? c3.autoFetchThreadContext ?? true) || draftHistoryMaxMessages !== String(c3.historyMaxMessages ?? c3.chatContextMessageLimit ?? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT) || draftFollowUpHistoryEnabled !== (c3.followUpHistoryEnabled ?? c3.autoFetchThreadContext ?? true) || draftFollowUpHistoryMaxMessages !== String(
      c3.followUpHistoryMaxMessages ?? c3.chatContextMessageLimit ?? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT
    ) || draftHistoryMaxCharsPerMessage !== String(c3.historyMaxCharsPerMessage ?? DEFAULT_HISTORY_MAX_CHARS_PER_MESSAGE) || draftIgnoreOfflineMessages !== (c3.ignoreOfflineMessages ?? true) || draftAutoArtifactOnLongReply !== (c3.autoArtifactOnLongReply ?? true) || draftShowModelAndDuration !== (c3.showModelAndDuration ?? true) || draftHideCardHeader !== (c3.hideCardHeader ?? true) || JSON.stringify(draftPlugins) !== JSON.stringify(c3.plugins ?? {});
  }, [
    draftBase,
    draftName,
    draftDesc,
    draftDomain,
    draftAppId,
    draftAppSecret,
    draftVerificationToken,
    draftEncryptKey,
    draftSystemPrompt,
    draftAgentId,
    draftModel,
    draftImageSshHost,
    draftShareGroupSession,
    draftEnvironment,
    draftWorkspaceId,
    draftCwd,
    draftContextDir,
    draftReplyAllP2P,
    draftGroupMention,
    draftWhitelistOnly,
    draftAllowUsers,
    draftAllowChats,
    draftDenyUsers,
    draftDenyChats,
    draftAdminUsers,
    draftReplyFormat,
    draftReactionEnabled,
    draftCotProgressEnabled,
    draftReplyStyle,
    draftSafetyMode,
    draftTimeoutSec,
    draftMaxConcurrency,
    draftMaxHistoryTurns,
    draftProactiveAlerts,
    draftHistoryContextEnabled,
    draftHistoryMaxMessages,
    draftFollowUpHistoryEnabled,
    draftFollowUpHistoryMaxMessages,
    draftHistoryMaxCharsPerMessage,
    draftIgnoreOfflineMessages,
    draftAutoArtifactOnLongReply,
    draftShowModelAndDuration,
    draftHideCardHeader,
    draftPlugins
  ]);
  const selectedConfig = selectedBot?.config;
  const configChanged = !!draftBase && !!selectedConfig && editableConfigKey(draftBase) !== editableConfigKey(selectedConfig);
  _2(() => {
    if (!selectedConfig) {
      setDraftBase(null);
    } else if (draftBase?.id !== selectedConfig.id || !isDirty && !saving && configChanged) {
      loadDraft(selectedConfig);
    }
  }, [selectedConfig, draftBase, isDirty, saving, configChanged]);
  h2(() => {
    let mounted = true;
    const load = /* @__PURE__ */ __name(async () => {
      try {
        setLoading(true);
        const data = await requestWorker("bridge.getState", void 0);
        if (!mounted) return;
        setSnapshot(data);
        if (data.bots.length > 0) {
          setSelectedBotId((prev) => prev ?? data.bots[0].config.id);
        }
        setLoadError("");
      } catch (err) {
        if (!mounted) return;
        setLoadError(err instanceof Error ? err.message : String(err));
      } finally {
        if (mounted) setLoading(false);
      }
    }, "load");
    const loadSurfaces = /* @__PURE__ */ __name(async () => {
      try {
        setSurfacesLoading(true);
        const data = await requestWorker("connector.getSurfaces", void 0);
        if (!mounted) return;
        setSurfaces(data);
      } catch {
        if (!mounted) return;
      } finally {
        if (mounted) setSurfacesLoading(false);
      }
    }, "loadSurfaces");
    void load();
    void loadSurfaces();
    if (!window.orca?.plugin) return;
    const disposables = [
      window.orca.plugin.on("bridge.botUpdated", ({ bot }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          const exists = prev.bots.some((b2) => b2.config.id === bot.config.id);
          const bots = exists ? prev.bots.map((b2) => b2.config.id === bot.config.id ? bot : b2) : [...prev.bots, bot];
          return { ...prev, bots };
        });
      }),
      window.orca.plugin.on("bridge.botDeleted", ({ id }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            bots: prev.bots.filter((b2) => b2.config.id !== id),
            sessions: prev.sessions.filter((s3) => s3.botId !== id),
            recentTasks: prev.recentTasks.filter((item) => item.botId !== id)
          };
        });
      }),
      window.orca.plugin.on("bridge.botRuntime", ({ id, runtime, stats }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            bots: prev.bots.map((b2) => b2.config.id === id ? { ...b2, runtime, stats } : b2)
          };
        });
      }),
      window.orca.plugin.on("bridge.log", ({ entry }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          const next = [...prev.logs, entry].slice(-300);
          return { ...prev, logs: next };
        });
      }),
      window.orca.plugin.on("bridge.taskUpdated", ({ task }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          const others = prev.recentTasks.filter((item) => item.id !== task.id);
          return { ...prev, recentTasks: [task, ...others].slice(0, 50) };
        });
      }),
      window.orca.plugin.on("bridge.sessionsUpdated", ({ botId, sessions }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          const others = prev.sessions.filter((s3) => s3.botId !== botId);
          return { ...prev, sessions: [...sessions, ...others] };
        });
      }),
      window.orca.plugin.on("bridge.agentsUpdated", ({ agents }) => {
        setSnapshot((prev) => prev ? { ...prev, agents } : prev);
      }),
      window.orca.plugin.on("bridge.pluginsUpdated", ({ plugins }) => {
        setSnapshot((prev) => prev ? { ...prev, plugins } : prev);
      })
    ];
    return () => {
      mounted = false;
      for (const d3 of disposables) d3.dispose();
    };
  }, []);
  const handleSaveBotRef = A2(async () => void 0);
  h2(() => {
    const onKeyDown = /* @__PURE__ */ __name((e3) => {
      if ((e3.metaKey || e3.ctrlKey) && e3.key.toLowerCase() === "s") {
        e3.preventDefault();
        if (selectedBot && isDirty && !saving && !document.querySelector(".fab-modal-layer[open]")) {
          void handleSaveBotRef.current();
        }
      }
    }, "onKeyDown");
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedBot, isDirty, saving]);
  h2(() => {
    if (activeTab === "logs" && logBoxRef.current) {
      logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight;
    }
  }, [activeTab, snapshot?.logs.length]);
  const handleSelectBot = /* @__PURE__ */ __name((id) => {
    if (saving || id === selectedBot?.config.id) return;
    if (isDirty) {
      setPendingBotId(id);
    } else {
      setSelectedBotId(id);
    }
  }, "handleSelectBot");
  const closeDiscardDialog = /* @__PURE__ */ __name(() => {
    setPendingBotId(null);
  }, "closeDiscardDialog");
  const handleCreateBot = /* @__PURE__ */ __name(async (input) => {
    const { bot } = await requestWorker("bots.create", input);
    if (!isDirty) setSelectedBotId(bot.config.id);
    showToast(t3.savedToast);
  }, "handleCreateBot");
  const handleSaveBot = /* @__PURE__ */ __name(async () => {
    if (!selectedBot || !isDirty || saving) return;
    if (configChanged) {
      setSaveError(t3.configChanged);
      return;
    }
    if (!draftName.trim() || !draftAppId.trim()) {
      setSaveError(t3.errRequired);
      return;
    }
    const historyMaxMessages = draftHistoryMaxMessages === "" ? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT : Number(draftHistoryMaxMessages);
    const followUpHistoryMaxMessages = draftFollowUpHistoryMaxMessages === "" ? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT : Number(draftFollowUpHistoryMaxMessages);
    if (!Number.isInteger(historyMaxMessages) || historyMaxMessages < 1 || historyMaxMessages > MAX_CHAT_CONTEXT_MESSAGE_LIMIT || !Number.isInteger(followUpHistoryMaxMessages) || followUpHistoryMaxMessages < 1 || followUpHistoryMaxMessages > MAX_CHAT_CONTEXT_MESSAGE_LIMIT) {
      setSaveError(t3.chatContextMessageLimitError);
      return;
    }
    const historyMaxCharsPerMessage = draftHistoryMaxCharsPerMessage === "" ? DEFAULT_HISTORY_MAX_CHARS_PER_MESSAGE : Number(draftHistoryMaxCharsPerMessage);
    if (!Number.isInteger(historyMaxCharsPerMessage) || historyMaxCharsPerMessage < MIN_HISTORY_MAX_CHARS_PER_MESSAGE || historyMaxCharsPerMessage > MAX_HISTORY_MAX_CHARS_PER_MESSAGE) {
      setSaveError(t3.historyMaxCharsPerMessageError);
      return;
    }
    setSaveError("");
    setSaving(true);
    try {
      const payload = {
        id: selectedBot.config.id,
        name: draftName.trim(),
        description: draftDesc.trim(),
        domain: draftDomain,
        appId: draftAppId.trim(),
        appSecret: draftAppSecret.trim() || void 0,
        verificationToken: draftVerificationToken.trim() || void 0,
        encryptKey: draftEncryptKey.trim() || void 0,
        systemPrompt: draftSystemPrompt,
        agentId: draftAgentId,
        model: draftModel.trim(),
        environment: draftEnvironment || "local",
        imageSshHost: draftImageSshHost.trim(),
        shareGroupSession: draftShareGroupSession,
        workspaceId: draftWorkspaceId,
        cwd: draftWorkspaceId ? selectedWorkspace?.path ?? draftCwd.trim() : "",
        contextDir: draftContextDir.trim(),
        triggers: {
          replyAllP2P: draftReplyAllP2P,
          groupRequireMention: draftGroupMention,
          whitelistOnly: draftWhitelistOnly,
          allowUsers: parseIdList(draftAllowUsers),
          denyUsers: parseIdList(draftDenyUsers),
          adminUsers: parseIdList(draftAdminUsers)
        },
        replyFormat: draftReplyFormat,
        reactionEnabled: draftReactionEnabled,
        cotProgressEnabled: draftCotProgressEnabled,
        replyStyle: draftReplyStyle,
        safetyMode: draftSafetyMode,
        timeoutSec: Math.min(
          MAX_TASK_TIMEOUT_SEC,
          Math.max(MIN_TASK_TIMEOUT_SEC, Number(draftTimeoutSec) || DEFAULT_TASK_TIMEOUT_SEC)
        ),
        maxConcurrency: Math.min(10, Math.max(1, Number(draftMaxConcurrency) || 2)),
        maxHistoryTurns: Math.min(50, Math.max(1, Number(draftMaxHistoryTurns) || 10)),
        proactiveAlerts: draftProactiveAlerts,
        autoFetchThreadContext: draftHistoryContextEnabled,
        chatContextMessageLimit: historyMaxMessages,
        historyContextEnabled: draftHistoryContextEnabled,
        historyMaxMessages,
        followUpHistoryEnabled: draftFollowUpHistoryEnabled,
        followUpHistoryMaxMessages,
        historyMaxCharsPerMessage,
        ignoreOfflineMessages: draftIgnoreOfflineMessages,
        autoArtifactOnLongReply: draftAutoArtifactOnLongReply,
        showModelAndDuration: draftShowModelAndDuration,
        hideCardHeader: draftHideCardHeader,
        plugins: draftPlugins
      };
      const { bot } = await requestWorker("bots.update", payload);
      setSnapshot((prev) => prev && {
        ...prev,
        bots: prev.bots.map(
          (item) => item.config.id === bot.config.id && item.config.updatedAt < bot.config.updatedAt ? bot : item
        )
      });
      loadDraft(bot.config);
      showToast(t3.savedToast);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }, "handleSaveBot");
  handleSaveBotRef.current = handleSaveBot;
  const handleDiscard = /* @__PURE__ */ __name(() => {
    if (selectedConfig) loadDraft(selectedConfig);
  }, "handleDiscard");
  const handleToggleBot = /* @__PURE__ */ __name(async (bot) => {
    try {
      await requestWorker("bots.toggle", {
        id: bot.config.id,
        enabled: !bot.config.enabled
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err));
    }
  }, "handleToggleBot");
  const handleReconnectBot = /* @__PURE__ */ __name(async () => {
    if (!selectedBot) return;
    try {
      await requestWorker("bots.reconnect", { id: selectedBot.config.id });
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err));
    }
  }, "handleReconnectBot");
  const handleRefreshAgents = /* @__PURE__ */ __name(async () => {
    setRefreshingAgents(true);
    try {
      const { agents } = await requestWorker("agents.refresh", void 0);
      setSnapshot((prev) => prev ? { ...prev, agents } : prev);
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err));
    } finally {
      setRefreshingAgents(false);
    }
  }, "handleRefreshAgents");
  const handleTestSelectedBot = /* @__PURE__ */ __name(async () => {
    if (!selectedBot) return;
    setTestingBot(true);
    setBotTestResult(null);
    try {
      const res = await requestWorker("bots.testConnection", {
        domain: draftDomain,
        appId: draftAppId.trim(),
        appSecret: draftAppSecret.trim() || void 0,
        botId: selectedBot.config.id
      });
      setBotTestResult(res);
    } catch (err) {
      setBotTestResult({ ok: false, error: err instanceof Error ? err.message : String(err) });
    } finally {
      setTestingBot(false);
    }
  }, "handleTestSelectedBot");
  const handleConfirmDelete = /* @__PURE__ */ __name(async () => {
    if (!confirmDeleteId) return;
    try {
      await requestWorker("bots.delete", { id: confirmDeleteId });
      if (selectedBotId === confirmDeleteId) setSelectedBotId(null);
      setConfirmDeleteId(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err));
    }
  }, "handleConfirmDelete");
  const handleConfirmClearSessions = /* @__PURE__ */ __name(async () => {
    if (!confirmClearSessions) return;
    try {
      await requestWorker("sessions.clear", confirmClearSessions);
      setConfirmClearSessions(null);
      showToast(t3.savedToast);
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err));
    }
  }, "handleConfirmClearSessions");
  const missingCapabilities = T2(() => {
    const caps = snapshot?.capabilities;
    if (!caps) return [];
    const missing = [];
    if (!caps.hasStorage) missing.push("storage:own");
    if (!caps.hasSecrets) missing.push("secrets:own");
    if (!caps.hasNotifications) missing.push("notifications:show");
    if (!caps.hasWorkspaceRead) missing.push("workspace:read");
    return missing;
  }, [snapshot?.capabilities]);
  const envWorkspaces = T2(() => {
    if (!snapshot) return [];
    const targetEnv = draftEnvironment || "local";
    return snapshot.workspaces.filter((w3) => (w3.environment || "local") === targetEnv);
  }, [snapshot, draftEnvironment]);
  const selectedWorkspace = T2(() => {
    if (!snapshot) return void 0;
    const wanted = draftWorkspaceId || (draftEnvironment === "local" ? snapshot.defaultWorkspaceId : "");
    return envWorkspaces.find((w3) => w3.id === wanted) ?? snapshot.workspaces.find((w3) => w3.id === wanted);
  }, [snapshot, envWorkspaces, draftEnvironment, draftWorkspaceId]);
  const effectiveAgentId = draftAgentId || selectedWorkspace?.defaultAgentId || "";
  const agentDisplayName = /* @__PURE__ */ __name((id) => snapshot?.agents.find((a3) => a3.id === id)?.displayName ?? id, "agentDisplayName");
  const selectedAgentInfo = T2(() => {
    if (!snapshot || !effectiveAgentId) return void 0;
    return snapshot.agents.find((a3) => a3.id === effectiveAgentId);
  }, [snapshot, effectiveAgentId]);
  h2(() => {
    const previous = previousEffectiveAgentRef.current;
    previousEffectiveAgentRef.current = effectiveAgentId;
    if (!draftBase || previous === effectiveAgentId) return;
    setDraftModel(effectiveAgentId === savedHarnessAgentId ? draftBase.model ?? "" : "");
    setCustomModelMode(false);
  }, [effectiveAgentId, draftBase, savedHarnessAgentId]);
  h2(() => {
    const agentId = effectiveAgentId.trim();
    if (!agentId) {
      setOrcaModels([]);
      setModelsAgentId("");
      setModelsEnabled(false);
      setModelsError("");
      setModelsLoading(false);
      return;
    }
    let cancelled = false;
    setModelsLoading(true);
    setModelsError("");
    void requestWorker("agents.models", {
      agentId,
      environment: draftEnvironment || "local",
      ...modelsRefreshTick > 0 ? { force: true } : {}
    }).then((res) => {
      if (cancelled) return;
      setModelsAgentId(res.agentId || agentId);
      setOrcaModels(res.models);
      setModelsEnabled(res.enabled);
    }).catch((err) => {
      if (cancelled) return;
      setModelsAgentId(agentId);
      setOrcaModels([]);
      setModelsEnabled(false);
      setModelsError(err instanceof Error ? err.message : String(err));
    }).finally(() => {
      if (!cancelled) setModelsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedBot?.config.id, effectiveAgentId, draftEnvironment, modelsRefreshTick]);
  const modelsReady = modelsAgentId === effectiveAgentId && modelsEnabled && orcaModels.length > 0;
  const draftModelInList = draftModel === "" || orcaModels.some((m3) => m3.id === draftModel);
  const showCustomModelInput = !modelsReady || customModelMode || !draftModelInList;
  const modelSelectValue = showCustomModelInput ? "__custom_model__" : draftModel;
  const modelsChecked = modelsAgentId === effectiveAgentId && !modelsLoading;
  const botSessions = T2(() => {
    if (!snapshot || !selectedBot) return [];
    return snapshot.sessions.filter((s3) => s3.botId === selectedBot.config.id);
  }, [snapshot, selectedBot]);
  const sessionCounts = T2(() => {
    const counts = { all: botSessions.length, p2p: 0, group: 0, topic: 0 };
    for (const s3 of botSessions) {
      if (s3.chatType === "topic") counts.topic += 1;
      else if (s3.chatType === "group") counts.group += 1;
      else counts.p2p += 1;
    }
    return counts;
  }, [botSessions]);
  const filteredSessions = T2(() => {
    if (sessionFilter === "all") return botSessions;
    return botSessions.filter((s3) => s3.chatType === sessionFilter);
  }, [botSessions, sessionFilter]);
  const botTasks = T2(() => {
    if (!snapshot || !selectedBot) return [];
    return snapshot.recentTasks.filter((x3) => x3.botId === selectedBot.config.id).slice(0, 10);
  }, [snapshot, selectedBot]);
  const filteredLogs = T2(() => {
    if (!snapshot) return [];
    return snapshot.logs.filter((entry) => {
      if (selectedBot && entry.botId && entry.botId !== selectedBot.config.id) return false;
      if (logFilter !== "all" && entry.level !== logFilter) return false;
      return true;
    });
  }, [snapshot, selectedBot, logFilter]);
  const copyLogs = /* @__PURE__ */ __name(async () => {
    const text = filteredLogs.map(
      (l3) => `[${new Date(l3.timestamp).toLocaleTimeString()}][${l3.level}][${l3.scope}] ${l3.message}`
    ).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast(t3.logsCopied);
    } catch {
      showToast("Clipboard unavailable");
    }
  }, "copyLogs");
  if (loading) {
    return /* @__PURE__ */ u3("div", { class: "fab-shell fab-loading-screen", children: /* @__PURE__ */ u3("div", { class: "fab-load-track", role: "progressbar", "aria-label": t3.loadingPanel }) });
  }
  const saveKey = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "\u2318S" : "Ctrl+S";
  const hasBots = !!snapshot && snapshot.bots.length > 0 && !!selectedBot;
  const brand = /* @__PURE__ */ u3("div", { class: "fab-brand", children: [
    /* @__PURE__ */ u3("span", { class: "fab-brand-icon-wrap", children: /* @__PURE__ */ u3("img", { src: "./icon.png", width: "28", height: "28", alt: "" }) }),
    /* @__PURE__ */ u3("div", { class: "fab-brand-text", children: [
      /* @__PURE__ */ u3("div", { class: "fab-brand-title", children: t3.appTitle }),
      /* @__PURE__ */ u3("div", { class: "fab-brand-sub", children: t3.appSubtitle })
    ] })
  ] });
  const langButton = /* @__PURE__ */ u3(
    "button",
    {
      type: "button",
      class: "fab-btn fab-btn-ghost fab-btn-sm",
      onClick: () => setLocale((l3) => l3 === "zh" ? "en" : "zh"),
      title: "Switch Language",
      children: locale === "zh" ? "EN" : "\u4E2D\u6587"
    }
  );
  return /* @__PURE__ */ u3("div", { class: "fab-shell", children: [
    !hasBots && /* @__PURE__ */ u3("header", { class: "fab-topbar", children: [
      brand,
      langButton
    ] }),
    (snapshot?.capabilities.secretsProtection === "unavailable" || missingCapabilities.length > 0) && /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-danger fab-alert-banner", children: [
      /* @__PURE__ */ u3("strong", { children: [
        t3.capabilityWarningTitle,
        ": "
      ] }),
      snapshot?.capabilities.secretsProtection === "unavailable" && /* @__PURE__ */ u3("span", { children: [
        t3.secretsUnavailable,
        " "
      ] }),
      missingCapabilities.length > 0 && /* @__PURE__ */ u3("span", { children: [
        t3.missingCapsPrefix,
        " ",
        missingCapabilities.join(", ")
      ] })
    ] }),
    loadError && /* @__PURE__ */ u3("div", { class: "fab-loading", children: /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-danger", children: loadError }) }),
    snapshot && snapshot.bots.length === 0 && /* @__PURE__ */ u3("div", { class: "fab-empty", children: /* @__PURE__ */ u3("div", { class: "fab-empty-inner", style: "max-width: 720px; align-items: stretch; text-align: left;", children: [
      /* @__PURE__ */ u3(
        SurfacesPanel,
        {
          t: t3,
          surfaces,
          pluginBots: snapshot.bots,
          loading: surfacesLoading,
          onRefresh: () => {
            void requestWorker("connector.getSurfaces", void 0).then(setSurfaces).catch(() => void 0);
          },
          onOpenQr: () => setShowWizard(true)
        }
      ),
      /* @__PURE__ */ u3("h1", { children: t3.noBotsTitle }),
      /* @__PURE__ */ u3("p", { children: t3.noBotsSubtitle }),
      /* @__PURE__ */ u3(
        "button",
        {
          type: "button",
          class: "fab-btn fab-btn-primary fab-btn-lg",
          onClick: () => setShowWizard(true),
          children: [
            /* @__PURE__ */ u3(PlusStrokeIcon, {}),
            t3.startSetup
          ]
        }
      )
    ] }) }),
    hasBots && snapshot && selectedBot && /* @__PURE__ */ u3("div", { class: "fab-main", children: [
      /* @__PURE__ */ u3("aside", { class: "fab-sidebar", "aria-label": "Bots", children: [
        /* @__PURE__ */ u3("div", { class: "fab-sidebar-brand", children: brand }),
        /* @__PURE__ */ u3(BotListScroll, { label: t3.botListLabel, children: snapshot.bots.map((bot) => {
          const isSelected = bot.config.id === selectedBot.config.id;
          return /* @__PURE__ */ u3("div", { class: `fab-bot-row ${isSelected ? "is-selected" : ""}`, children: [
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-bot-select",
                "aria-current": isSelected ? "true" : void 0,
                disabled: saving,
                onClick: () => handleSelectBot(bot.config.id),
                children: [
                  /* @__PURE__ */ u3("span", { class: "fab-avatar", "aria-hidden": "true", children: [
                    bot.config.avatarDataUri ? /* @__PURE__ */ u3("img", { src: bot.config.avatarDataUri, alt: "" }) : /* @__PURE__ */ u3(BotStrokeIcon, { size: 17 }),
                    /* @__PURE__ */ u3("span", { class: `fab-connection-dot ${bot.runtime.state}` })
                  ] }),
                  /* @__PURE__ */ u3("span", { class: "fab-bot-meta", children: [
                    /* @__PURE__ */ u3("span", { class: "fab-bot-name", children: bot.config.name }),
                    /* @__PURE__ */ u3("span", { class: "fab-bot-status-line", children: statusLabel(bot.runtime.state, t3) })
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-switch",
                role: "switch",
                "aria-checked": bot.config.enabled,
                "aria-label": `${t3.botEnabled}: ${bot.config.name}`,
                disabled: saving,
                onClick: () => handleToggleBot(bot),
                children: /* @__PURE__ */ u3("span", { class: "fab-switch-thumb" })
              }
            )
          ] }, bot.config.id);
        }) }),
        /* @__PURE__ */ u3("div", { class: "fab-sidebar-foot", children: [
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-block fab-add-bot",
              "aria-label": t3.addBot,
              title: t3.addBot,
              disabled: saving,
              onClick: () => setShowWizard(true),
              children: [
                /* @__PURE__ */ u3(PlusStrokeIcon, {}),
                /* @__PURE__ */ u3("span", { class: "fab-add-bot-label", children: t3.addBot })
              ]
            }
          ),
          langButton
        ] })
      ] }),
      /* @__PURE__ */ u3("section", { class: `fab-detail${isDirty ? " has-savebar" : ""}`, children: [
        /* @__PURE__ */ u3("div", { class: "fab-detail-header", children: [
          /* @__PURE__ */ u3("div", { class: "fab-detail-title-group", children: [
            /* @__PURE__ */ u3("div", { class: "fab-avatar fab-avatar-lg", "aria-hidden": "true", children: [
              selectedBot.config.avatarDataUri ? /* @__PURE__ */ u3("img", { src: selectedBot.config.avatarDataUri, alt: "" }) : /* @__PURE__ */ u3(BotStrokeIcon, { size: 22 }),
              /* @__PURE__ */ u3("span", { class: `fab-connection-dot ${selectedBot.runtime.state}` })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-detail-title-text", children: [
              /* @__PURE__ */ u3("h2", { class: "fab-detail-title", children: selectedBot.config.name }),
              /* @__PURE__ */ u3("div", { class: "fab-detail-meta", children: [
                /* @__PURE__ */ u3("span", { class: `fab-connection-label ${selectedBot.runtime.state}`, role: "status", title: selectedBot.runtime.state === "connected" && selectedBot.runtime.connectedAt ? `${t3.connectedSince} ${new Date(selectedBot.runtime.connectedAt).toLocaleString()}` : void 0, children: statusLabel(selectedBot.runtime.state, t3) }),
                /* @__PURE__ */ u3("span", { class: "fab-detail-desc", children: selectedBot.config.description || `${selectedBot.config.domain.toUpperCase()} \xB7 ${selectedBot.config.appId}` })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-sm fab-reconnect",
              "aria-label": t3.reconnect,
              title: t3.reconnect,
              disabled: saving,
              onClick: handleReconnectBot,
              children: [
                /* @__PURE__ */ u3(RefreshStrokeIcon, {}),
                /* @__PURE__ */ u3("span", { class: "fab-reconnect-label", children: t3.reconnect })
              ]
            }
          )
        ] }),
        saveError && /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-danger fab-alert-inline", role: "alert", children: saveError }),
        /* @__PURE__ */ u3("nav", { class: "fab-tabs", role: "tablist", children: [
          ["surfaces", t3.tabSurfaces],
          ["overview", t3.tabOverview],
          ["rules", t3.tabRules],
          ["agent", t3.tabAgent],
          ["plugins", t3.tabPlugins],
          ["sessions", `${t3.tabSessions} (${botSessions.length})`],
          ["logs", t3.tabLogs]
        ].map(([tabId, label]) => /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": activeTab === tabId,
            class: `fab-tab ${activeTab === tabId ? "is-active" : ""}`,
            onClick: () => setActiveTab(tabId),
            children: label
          },
          tabId
        )) }),
        /* @__PURE__ */ u3("div", { class: "fab-tab-body", inert: saving, "aria-busy": saving, children: [
          activeTab === "surfaces" && snapshot && /* @__PURE__ */ u3(
            SurfacesPanel,
            {
              t: t3,
              surfaces,
              pluginBots: snapshot.bots,
              loading: surfacesLoading,
              onRefresh: () => {
                setSurfacesLoading(true);
                void requestWorker("connector.getSurfaces", void 0).then(setSurfaces).catch(() => void 0).finally(() => setSurfacesLoading(false));
              },
              onOpenQr: () => setShowWizard(true)
            }
          ),
          activeTab === "overview" && /* @__PURE__ */ u3(S, { children: [
            selectedBot.runtime.lastError && /* @__PURE__ */ u3("div", { class: `fab-alert ${selectedBot.runtime.state === "error" ? "fab-alert-danger" : "fab-alert-warn"}`, children: [
              /* @__PURE__ */ u3("strong", { children: [
                statusLabel(selectedBot.runtime.state, t3),
                ": "
              ] }),
              selectedBot.runtime.lastError
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-kpi-grid", children: [
              /* @__PURE__ */ u3("div", { class: "fab-kpi", children: [
                /* @__PURE__ */ u3("div", { class: "fab-kpi-label", children: t3.todayMessages }),
                /* @__PURE__ */ u3("div", { class: "fab-kpi-value", children: selectedBot.stats.todayMessages })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-kpi", children: [
                /* @__PURE__ */ u3("div", { class: "fab-kpi-label", children: t3.successRate }),
                /* @__PURE__ */ u3("div", { class: "fab-kpi-value", children: selectedBot.stats.totalTasks === 0 ? "\u2014" : `${Math.round(selectedBot.stats.successTasks / selectedBot.stats.totalTasks * 100)}%` })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-kpi", children: [
                /* @__PURE__ */ u3("div", { class: "fab-kpi-label", children: t3.avgDuration }),
                /* @__PURE__ */ u3("div", { class: "fab-kpi-value", children: selectedBot.stats.totalTasks === 0 ? "\u2014" : `${(selectedBot.stats.avgDurationMs / 1e3).toFixed(1)}s` })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-kpi", children: [
                /* @__PURE__ */ u3("div", { class: "fab-kpi-label", children: t3.activeTasks }),
                /* @__PURE__ */ u3("div", { class: "fab-kpi-value", children: selectedBot.runtime.activeTasks })
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: [
                /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.recentTasks }),
                botTasks.length > 0 && /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "fab-btn fab-btn-ghost fab-btn-sm",
                    onClick: async () => {
                      await requestWorker("history.clear", {
                        botId: selectedBot.config.id
                      });
                      setSnapshot(
                        (prev) => prev ? {
                          ...prev,
                          recentTasks: prev.recentTasks.filter(
                            (x3) => x3.botId !== selectedBot.config.id
                          )
                        } : prev
                      );
                    },
                    children: t3.clearTasks
                  }
                )
              ] }),
              botTasks.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-empty-inline", children: t3.noTasksYet }) : /* @__PURE__ */ u3("div", { class: "fab-task-list", children: botTasks.map((task) => /* @__PURE__ */ u3("div", { class: "fab-task-row", children: [
                /* @__PURE__ */ u3("span", { class: `fab-task-dot ${task.status}` }),
                /* @__PURE__ */ u3("div", { class: "fab-task-main", children: [
                  /* @__PURE__ */ u3("div", { class: "fab-task-title", children: task.promptPreview }),
                  /* @__PURE__ */ u3(
                    "div",
                    {
                      class: "fab-task-meta",
                      title: task.errorSummary ? task.errorSummary : void 0,
                      children: [
                        new Date(task.createdAt).toLocaleTimeString(),
                        " \xB7",
                        " ",
                        chatTypeLabel(task.chatType, t3),
                        task.threadId ? ` (${task.threadId.slice(-6)})` : "",
                        task.errorSummary ? ` \xB7 ${task.errorSummary}` : ""
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("span", { class: "fab-badge", children: [
                  task.status,
                  " \xB7 ",
                  (task.durationMs / 1e3).toFixed(1),
                  "s"
                ] })
              ] }, task.id)) })
            ] }),
            /* @__PURE__ */ u3("details", { class: "fab-details", children: [
              /* @__PURE__ */ u3("summary", { class: "fab-details-summary", children: [
                /* @__PURE__ */ u3("span", { class: "fab-details-chevron", "aria-hidden": "true" }),
                /* @__PURE__ */ u3("span", { class: "fab-card-title", children: t3.credentialsSection })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-details-body fab-stack", children: [
                /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                  /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                    /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.botName }),
                    /* @__PURE__ */ u3(
                      "input",
                      {
                        class: "fab-input",
                        value: draftName,
                        onInput: (e3) => setDraftName(e3.currentTarget.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                    /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.domain }),
                    /* @__PURE__ */ u3(
                      "select",
                      {
                        class: "fab-select",
                        value: draftDomain,
                        onChange: (e3) => setDraftDomain(e3.currentTarget.value),
                        children: [
                          /* @__PURE__ */ u3("option", { value: "feishu", children: t3.domainFeishu }),
                          /* @__PURE__ */ u3("option", { value: "lark", children: t3.domainLark })
                        ]
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.botDesc }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      value: draftDesc,
                      placeholder: t3.botDescPlaceholder,
                      onInput: (e3) => setDraftDesc(e3.currentTarget.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                  /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                    /* @__PURE__ */ u3("label", { class: "fab-label-nowrap", children: t3.appId }),
                    /* @__PURE__ */ u3(
                      "input",
                      {
                        class: "fab-input",
                        value: draftAppId,
                        onInput: (e3) => setDraftAppId(e3.currentTarget.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                    /* @__PURE__ */ u3("label", { class: "fab-label-nowrap", children: t3.appSecret }),
                    /* @__PURE__ */ u3(
                      "input",
                      {
                        class: "fab-input",
                        type: "password",
                        value: draftAppSecret,
                        placeholder: selectedBot.secrets.hasAppSecret ? `************ (${selectedBot.secrets.appSecretMasked})` : t3.appSecretPlaceholderNew,
                        onInput: (e3) => setDraftAppSecret(e3.currentTarget.value)
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                  /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                    /* @__PURE__ */ u3("label", { class: "fab-label-nowrap", children: t3.verificationToken }),
                    /* @__PURE__ */ u3(
                      "input",
                      {
                        class: "fab-input",
                        type: "password",
                        value: draftVerificationToken,
                        placeholder: selectedBot.secrets.hasVerificationToken ? `************ (${selectedBot.secrets.verificationTokenMasked})` : t3.appSecretPlaceholderKeep,
                        onInput: (e3) => setDraftVerificationToken(e3.currentTarget.value)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                    /* @__PURE__ */ u3("label", { class: "fab-label-nowrap", children: t3.encryptKey }),
                    /* @__PURE__ */ u3(
                      "input",
                      {
                        class: "fab-input",
                        type: "password",
                        value: draftEncryptKey,
                        placeholder: selectedBot.secrets.hasEncryptKey ? `************ (${selectedBot.secrets.encryptKeyMasked})` : t3.appSecretPlaceholderKeep,
                        onInput: (e3) => setDraftEncryptKey(e3.currentTarget.value)
                      }
                    )
                  ] })
                ] }),
                botTestResult && /* @__PURE__ */ u3("div", { class: `fab-alert ${botTestResult.ok ? "" : "fab-alert-danger"}`, children: botTestResult.ok ? `${t3.testSuccess}: ${botTestResult.botName ?? ""}` : `${t3.testFailed}: ${botTestResult.error ?? ""}` }),
                /* @__PURE__ */ u3("div", { class: "fab-row-between", children: /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "fab-btn fab-btn-sm",
                    disabled: testingBot,
                    onClick: handleTestSelectedBot,
                    children: testingBot ? t3.testing : t3.testConnection
                  }
                ) })
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-danger-zone", children: [
              /* @__PURE__ */ u3("div", { class: "fab-danger-text", children: [
                /* @__PURE__ */ u3("div", { class: "fab-danger-title", children: t3.dangerZone }),
                /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.deleteConfirmDesc })
              ] }),
              /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: "fab-btn fab-btn-danger fab-btn-sm",
                  onClick: () => setConfirmDeleteId(selectedBot.config.id),
                  children: t3.deleteBot
                }
              )
            ] })
          ] }),
          activeTab === "rules" && /* @__PURE__ */ u3(S, { children: [
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.systemPrompt }) }),
              /* @__PURE__ */ u3(
                "textarea",
                {
                  class: "fab-textarea",
                  style: "min-height: 260px;",
                  value: draftSystemPrompt,
                  placeholder: t3.systemPromptPlaceholder,
                  onInput: (e3) => setDraftSystemPrompt(e3.currentTarget.value)
                }
              ),
              /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.systemPromptHint })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.contextSection }) }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.contextDir }),
                /* @__PURE__ */ u3(
                  "input",
                  {
                    class: "fab-input",
                    value: draftContextDir,
                    placeholder: t3.contextDirPlaceholder,
                    onInput: (e3) => setDraftContextDir(e3.currentTarget.value)
                  }
                ),
                /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.contextDirHint })
              ] })
            ] })
          ] }),
          activeTab === "agent" && /* @__PURE__ */ u3(S, { children: [
            /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-warn", children: t3.safetyRiskBanner }),
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: [
                /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.agentSection }),
                /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "fab-btn fab-btn-sm",
                    disabled: refreshingAgents,
                    onClick: handleRefreshAgents,
                    children: refreshingAgents ? t3.testing : t3.refreshAgents
                  }
                )
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.environmentLabel }),
                /* @__PURE__ */ u3(
                  "select",
                  {
                    class: "fab-select",
                    value: draftEnvironment,
                    onChange: (e3) => {
                      const nextEnv = e3.currentTarget.value || "local";
                      setDraftImageSshHost("");
                      setDraftEnvironment(nextEnv);
                      const nextList = snapshot.workspaces.filter(
                        (w3) => (w3.environment || "local") === nextEnv
                      );
                      const first = nextList.find((w3) => w3.isActive) ?? nextList[0];
                      setDraftWorkspaceId(first?.id ?? "");
                      setDraftCwd(first?.path ?? "");
                      setDraftAgentId("");
                    },
                    children: (snapshot.environments?.length ? snapshot.environments : [{ id: "local", name: "local", kind: "local", connected: true }]).map((env) => /* @__PURE__ */ u3("option", { value: env.id, children: env.id === "local" ? t3.environmentLocal : `${env.name} (${env.kind === "ssh" ? t3.environmentSsh : t3.environmentRemote} \xB7 ${env.connected ? t3.environmentConnected : t3.environmentOffline})` }, env.id))
                  }
                ),
                /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.environmentHint })
              ] }),
              draftEnvironment !== "local" && /* @__PURE__ */ u3("label", { class: "fab-field", children: [
                /* @__PURE__ */ u3("span", { class: "fab-label", children: t3.imageSshHost }),
                /* @__PURE__ */ u3("input", { class: "fab-input", value: draftImageSshHost, onInput: (e3) => setDraftImageSshHost(e3.currentTarget.value) }),
                /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.imageSshHostHint })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", for: "fab-bot-workspace", children: t3.workspaceLabel }),
                envWorkspaces.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.noWorkspacesDetected }) : /* @__PURE__ */ u3(
                  WorkspaceSelect,
                  {
                    id: "fab-bot-workspace",
                    workspaces: envWorkspaces,
                    value: draftWorkspaceId,
                    t: t3,
                    onChange: (id) => {
                      setDraftWorkspaceId(id);
                      if (id) setDraftAgentId("");
                      const ws = envWorkspaces.find((w3) => w3.id === id);
                      setDraftCwd(ws?.path ?? "");
                    }
                  }
                ),
                draftWorkspaceId && selectedWorkspace ? /* @__PURE__ */ u3("div", { class: "fab-hint", style: "margin-top: 6px;", children: [
                  /* @__PURE__ */ u3("div", { children: [
                    t3.workspacePath,
                    ": ",
                    /* @__PURE__ */ u3("code", { children: selectedWorkspace.path })
                  ] }),
                  /* @__PURE__ */ u3("div", { children: [
                    t3.workspaceDefaultAgent,
                    ":",
                    " ",
                    selectedWorkspace.defaultAgentId ? agentDisplayName(selectedWorkspace.defaultAgentId) : t3.workspaceAgentUnknown
                  ] }),
                  /* @__PURE__ */ u3("div", { children: t3.workspaceInheritHint })
                ] }) : /* @__PURE__ */ u3("div", { class: "fab-hint", style: "margin-top: 6px;", children: [
                  /* @__PURE__ */ u3("div", { children: t3.followActiveWorkspaceHint }),
                  selectedWorkspace && /* @__PURE__ */ u3("div", { children: [
                    t3.workspacePath,
                    ": ",
                    /* @__PURE__ */ u3("code", { children: selectedWorkspace.path }),
                    " \xB7 ",
                    t3.workspaceDefaultAgent,
                    ":",
                    " ",
                    selectedWorkspace.defaultAgentId ? agentDisplayName(selectedWorkspace.defaultAgentId) : t3.workspaceAgentUnknown
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.selectedAgent }),
                snapshot.agents.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.noAgentsDetected }) : /* @__PURE__ */ u3(
                  "select",
                  {
                    class: "fab-select",
                    value: draftAgentId,
                    onChange: (e3) => setDraftAgentId(e3.currentTarget.value),
                    children: [
                      /* @__PURE__ */ u3("option", { value: "", children: [
                        t3.followWorkspaceAgent,
                        selectedWorkspace?.defaultAgentId ? ` (${agentDisplayName(selectedWorkspace.defaultAgentId)})` : ""
                      ] }),
                      snapshot.agents.map((ag) => /* @__PURE__ */ u3("option", { value: ag.id, disabled: !ag.available, children: [
                        ag.displayName,
                        " \u2014",
                        " ",
                        ag.available ? `${t3.agentAvailable}${ag.version ? ` (${ag.version})` : ""}` : `${t3.agentUnavailable}${ag.reason ? `: ${ag.reason}` : ""}`
                      ] }, ag.id))
                    ]
                  }
                ),
                /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.followWorkspaceAgentHint })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("div", { class: "fab-field-header", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.modelLabel }),
                  /* @__PURE__ */ u3(
                    "button",
                    {
                      type: "button",
                      class: "fab-btn fab-btn-ghost fab-btn-sm",
                      disabled: modelsLoading || !effectiveAgentId.trim(),
                      onClick: () => setModelsRefreshTick((n2) => n2 + 1),
                      title: modelsError || t3.refreshModels,
                      children: modelsLoading ? t3.modelRefreshing : t3.refreshModels
                    }
                  )
                ] }),
                modelsReady ? /* @__PURE__ */ u3(
                  "select",
                  {
                    class: "fab-select",
                    value: modelSelectValue,
                    onChange: (e3) => {
                      const val = e3.currentTarget.value;
                      if (val === "__custom_model__") {
                        setCustomModelMode(true);
                        return;
                      }
                      setCustomModelMode(false);
                      setDraftModel(val);
                    },
                    children: [
                      /* @__PURE__ */ u3("option", { value: "", children: t3.modelInheritDefault }),
                      orcaModels.map((model) => /* @__PURE__ */ u3("option", { value: model.id, children: [
                        model.label && model.label !== model.id ? `${model.label} (${model.id})` : model.id,
                        model.isDefault ? ` \xB7 ${t3.modelDefaultTag}` : ""
                      ] }, model.id)),
                      /* @__PURE__ */ u3("option", { value: "__custom_model__", children: t3.modelCustomOption })
                    ]
                  }
                ) : /* @__PURE__ */ u3(
                  "input",
                  {
                    class: "fab-input",
                    value: draftModel,
                    placeholder: t3.modelPlaceholder,
                    onInput: (e3) => {
                      setCustomModelMode(true);
                      setDraftModel(e3.currentTarget.value);
                    }
                  }
                ),
                modelsReady && showCustomModelInput && /* @__PURE__ */ u3(
                  "input",
                  {
                    class: "fab-input",
                    value: draftModel,
                    placeholder: t3.modelPlaceholder,
                    onInput: (e3) => setDraftModel(e3.currentTarget.value)
                  }
                ),
                /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.modelHint }),
                !modelsLoading && effectiveAgentId.trim() && modelsChecked && !modelsEnabled && /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.modelUnavailableHint })
              ] }),
              selectedAgentInfo && /* @__PURE__ */ u3("div", { class: "fab-alert", children: [
                /* @__PURE__ */ u3("strong", { children: [
                  t3.agentLimitationLabel,
                  ": "
                ] }),
                /* @__PURE__ */ u3("span", { children: selectedAgentInfo.capabilities.supportsReadOnly ? `${t3.agentReadOnlySupported} (${selectedAgentInfo.capabilities.readOnlyMechanism ?? ""})` : t3.agentReadOnlyUnsupported }),
                selectedAgentInfo.capabilities.limitationNote && /* @__PURE__ */ u3("div", { class: "fab-hint", style: "margin-top: 4px;", children: selectedAgentInfo.capabilities.limitationNote })
              ] }),
              /* @__PURE__ */ u3("fieldset", { class: "fab-field fab-safety-field", children: [
                /* @__PURE__ */ u3("legend", { class: "fab-label", children: t3.safetySection }),
                /* @__PURE__ */ u3("div", { class: "fab-choice-grid fab-choice-grid-3", children: [
                  ["confirm", t3.safetyConfirm, t3.safetyConfirmDesc],
                  ["read-only", t3.safetyReadOnly, t3.safetyReadOnlyDesc],
                  ["full", t3.safetyFull, t3.safetyFullDesc]
                ].map(([mode, label, desc]) => /* @__PURE__ */ u3("label", { class: "fab-safety-option", children: [
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-sr-only",
                      type: "radio",
                      name: "fab-safety-mode",
                      value: mode,
                      checked: draftSafetyMode === mode,
                      "aria-labelledby": `fab-safety-title-${mode}`,
                      "aria-describedby": `fab-safety-desc-${mode}`,
                      onChange: () => setDraftSafetyMode(mode)
                    }
                  ),
                  /* @__PURE__ */ u3("span", { class: `fab-choice-card ${mode === "full" ? "is-risky" : ""}`, children: [
                    /* @__PURE__ */ u3("span", { class: "fab-choice-heading", children: [
                      /* @__PURE__ */ u3("span", { class: "fab-choice-title", id: `fab-safety-title-${mode}`, children: label }),
                      /* @__PURE__ */ u3("span", { class: "fab-choice-check", "aria-hidden": "true", children: /* @__PURE__ */ u3(CheckStrokeIcon, {}) })
                    ] }),
                    /* @__PURE__ */ u3("span", { class: "fab-choice-desc", id: `fab-safety-desc-${mode}`, children: desc })
                  ] })
                ] }, mode)) })
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.triggerSection }) }),
              /* @__PURE__ */ u3("div", { class: "fab-setting-list", children: [
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftReplyAllP2P,
                    onChange: setDraftReplyAllP2P,
                    label: t3.replyAllP2P,
                    hint: t3.replyAllP2PHint
                  }
                ),
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftGroupMention,
                    onChange: setDraftGroupMention,
                    label: t3.groupRequireMention,
                    hint: t3.groupRequireMentionHint
                  }
                ),
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftWhitelistOnly,
                    onChange: setDraftWhitelistOnly,
                    label: t3.whitelistOnly,
                    hint: t3.whitelistOnlyHint
                  }
                )
              ] }),
              /* @__PURE__ */ u3("details", { class: "fab-details fab-details-flat", children: [
                /* @__PURE__ */ u3("summary", { class: "fab-details-summary", children: [
                  /* @__PURE__ */ u3("span", { class: "fab-details-chevron", "aria-hidden": "true" }),
                  /* @__PURE__ */ u3(ShieldStrokeIcon, { size: 14 }),
                  /* @__PURE__ */ u3("span", { class: "fab-label", children: t3.listsSection })
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-details-body fab-stack", children: [
                  /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
                    /* @__PURE__ */ u3("span", { class: "fab-checkbox-text", children: [
                      /* @__PURE__ */ u3("span", { class: "fab-checkbox-label", style: "display: inline-flex; align-items: center; gap: 6px;", children: [
                        /* @__PURE__ */ u3(UsersStrokeIcon, { size: 14 }),
                        t3.groupListEntry
                      ] }),
                      /* @__PURE__ */ u3("span", { class: "fab-checkbox-hint", children: [
                        t3.groupListAllowTab,
                        " ",
                        selectedBot.config.triggers.allowChats.length,
                        " \xB7 ",
                        t3.groupListDenyTab,
                        " ",
                        selectedBot.config.triggers.denyChats.length
                      ] })
                    ] }),
                    /* @__PURE__ */ u3(
                      "button",
                      {
                        type: "button",
                        class: "fab-btn fab-btn-sm",
                        onClick: () => setShowChatAccessModal(true),
                        children: [
                          /* @__PURE__ */ u3(UsersStrokeIcon, { size: 13 }),
                          t3.groupListManage
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                    /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                      /* @__PURE__ */ u3("label", { class: "fab-label", style: "display: inline-flex; align-items: center; gap: 6px;", children: [
                        /* @__PURE__ */ u3(UserCheckStrokeIcon, { size: 13 }),
                        t3.allowUsers
                      ] }),
                      /* @__PURE__ */ u3(
                        "textarea",
                        {
                          class: "fab-textarea",
                          style: "min-height: 64px;",
                          value: draftAllowUsers,
                          onInput: (e3) => setDraftAllowUsers(e3.currentTarget.value)
                        }
                      )
                    ] }),
                    /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                      /* @__PURE__ */ u3("label", { class: "fab-label", style: "display: inline-flex; align-items: center; gap: 6px;", children: [
                        /* @__PURE__ */ u3(UserXStrokeIcon, { size: 13 }),
                        t3.denyUsers
                      ] }),
                      /* @__PURE__ */ u3(
                        "textarea",
                        {
                          class: "fab-textarea",
                          style: "min-height: 64px;",
                          value: draftDenyUsers,
                          onInput: (e3) => setDraftDenyUsers(e3.currentTarget.value)
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                    /* @__PURE__ */ u3("label", { class: "fab-label", style: "display: inline-flex; align-items: center; gap: 6px;", children: [
                      /* @__PURE__ */ u3(ShieldStrokeIcon, { size: 13 }),
                      t3.adminUsers
                    ] }),
                    /* @__PURE__ */ u3(
                      "textarea",
                      {
                        class: "fab-textarea",
                        style: "min-height: 50px;",
                        value: draftAdminUsers,
                        onInput: (e3) => setDraftAdminUsers(e3.currentTarget.value)
                      }
                    )
                  ] })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.replySection }) }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.replyFormat }),
                /* @__PURE__ */ u3(
                  "select",
                  {
                    class: "fab-select",
                    value: draftReplyFormat,
                    onChange: (e3) => setDraftReplyFormat(e3.currentTarget.value),
                    children: [
                      /* @__PURE__ */ u3("option", { value: "card", children: t3.replyFormatCard }),
                      /* @__PURE__ */ u3("option", { value: "markdown", children: t3.replyFormatMarkdown }),
                      /* @__PURE__ */ u3("option", { value: "text", children: t3.replyFormatText })
                    ]
                  }
                ),
                /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.replyFormatHint })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-setting-list", children: [
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftReactionEnabled,
                    onChange: setDraftReactionEnabled,
                    label: t3.reactionEnabled,
                    hint: t3.reactionEnabledHint
                  }
                ),
                draftReplyFormat === "card" && /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftHideCardHeader,
                    onChange: setDraftHideCardHeader,
                    label: t3.hideCardHeader,
                    hint: t3.hideCardHeaderHint
                  }
                ),
                draftReplyFormat !== "card" && /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftCotProgressEnabled,
                    onChange: setDraftCotProgressEnabled,
                    label: t3.cotProgressEnabled,
                    hint: t3.cotProgressEnabledHint
                  }
                )
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                draftReplyFormat === "card" && /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.replyStyle }),
                  /* @__PURE__ */ u3(
                    "select",
                    {
                      class: "fab-select",
                      value: draftReplyStyle,
                      onChange: (e3) => setDraftReplyStyle(e3.currentTarget.value),
                      children: [
                        /* @__PURE__ */ u3("option", { value: "stream", children: t3.replyStream }),
                        /* @__PURE__ */ u3("option", { value: "once", children: t3.replyOnce })
                      ]
                    }
                  ),
                  /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.replyStyleHint })
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.timeoutSec }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      type: "number",
                      min: MIN_TASK_TIMEOUT_SEC,
                      max: MAX_TASK_TIMEOUT_SEC,
                      value: draftTimeoutSec,
                      onInput: (e3) => setDraftTimeoutSec(Number(e3.currentTarget.value))
                    }
                  ),
                  /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.timeoutSecHint })
                ] })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.maxConcurrency }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      type: "number",
                      min: 1,
                      max: 10,
                      value: draftMaxConcurrency,
                      onInput: (e3) => setDraftMaxConcurrency(Number(e3.currentTarget.value))
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.maxHistoryTurns }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      type: "number",
                      min: 1,
                      max: 50,
                      value: draftMaxHistoryTurns,
                      onInput: (e3) => setDraftMaxHistoryTurns(Number(e3.currentTarget.value))
                    }
                  )
                ] })
              ] })
            ] }),
            /* @__PURE__ */ u3("details", { class: "fab-details", children: [
              /* @__PURE__ */ u3("summary", { class: "fab-details-summary", children: [
                /* @__PURE__ */ u3("span", { class: "fab-details-chevron", "aria-hidden": "true" }),
                /* @__PURE__ */ u3(SlidersStrokeIcon, { size: 14 }),
                /* @__PURE__ */ u3("span", { class: "fab-card-title", children: t3.advancedSection })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-details-body", children: /* @__PURE__ */ u3("div", { class: "fab-setting-list", children: [
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftShareGroupSession,
                    onChange: setDraftShareGroupSession,
                    label: t3.shareGroupSession,
                    hint: t3.shareGroupSessionHint
                  }
                ),
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftProactiveAlerts,
                    onChange: setDraftProactiveAlerts,
                    label: t3.proactiveAlerts,
                    hint: t3.proactiveAlertsHint
                  }
                ),
                /* @__PURE__ */ u3("div", { class: "fab-chat-context-row", children: [
                  /* @__PURE__ */ u3(
                    CheckboxRow,
                    {
                      checked: draftHistoryContextEnabled,
                      onChange: setDraftHistoryContextEnabled,
                      label: t3.firstTurnHistory,
                      hint: t3.firstTurnHistoryHint
                    }
                  ),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input fab-chat-context-limit",
                      type: "number",
                      min: 1,
                      max: MAX_CHAT_CONTEXT_MESSAGE_LIMIT,
                      step: 1,
                      "aria-label": t3.firstTurnHistory,
                      title: t3.firstTurnHistory,
                      placeholder: String(DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT),
                      value: draftHistoryMaxMessages,
                      onInput: (e3) => setDraftHistoryMaxMessages(e3.currentTarget.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-chat-context-row", children: [
                  /* @__PURE__ */ u3(
                    CheckboxRow,
                    {
                      checked: draftFollowUpHistoryEnabled,
                      onChange: setDraftFollowUpHistoryEnabled,
                      label: t3.followUpHistory,
                      hint: t3.followUpHistoryHint
                    }
                  ),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input fab-chat-context-limit",
                      type: "number",
                      min: 1,
                      max: MAX_CHAT_CONTEXT_MESSAGE_LIMIT,
                      step: 1,
                      "aria-label": t3.followUpHistory,
                      title: t3.followUpHistory,
                      placeholder: String(DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT),
                      value: draftFollowUpHistoryMaxMessages,
                      onInput: (e3) => setDraftFollowUpHistoryMaxMessages(e3.currentTarget.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-setting-row", children: [
                  /* @__PURE__ */ u3("span", { class: "fab-checkbox-text", children: [
                    /* @__PURE__ */ u3("span", { class: "fab-checkbox-label", children: t3.historyMaxCharsPerMessage }),
                    /* @__PURE__ */ u3("span", { class: "fab-checkbox-hint", children: t3.historyMaxCharsPerMessageHint })
                  ] }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input fab-setting-number",
                      type: "number",
                      min: MIN_HISTORY_MAX_CHARS_PER_MESSAGE,
                      max: MAX_HISTORY_MAX_CHARS_PER_MESSAGE,
                      step: 1,
                      "aria-label": t3.historyMaxCharsPerMessage,
                      title: t3.historyMaxCharsPerMessage,
                      value: draftHistoryMaxCharsPerMessage,
                      onInput: (e3) => setDraftHistoryMaxCharsPerMessage(e3.currentTarget.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftIgnoreOfflineMessages,
                    onChange: setDraftIgnoreOfflineMessages,
                    label: t3.ignoreOfflineMessages,
                    hint: t3.ignoreOfflineMessagesHint
                  }
                ),
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftAutoArtifactOnLongReply,
                    onChange: setDraftAutoArtifactOnLongReply,
                    label: t3.autoArtifactOnLongReply,
                    hint: t3.autoArtifactOnLongReplyHint
                  }
                ),
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftShowModelAndDuration,
                    onChange: setDraftShowModelAndDuration,
                    label: t3.showModelAndDuration,
                    hint: t3.showModelAndDurationHint
                  }
                ),
                /* @__PURE__ */ u3(
                  "div",
                  {
                    class: "fab-row-between",
                    style: "padding: 12px 14px; gap: 12px; flex-wrap: wrap;",
                    children: /* @__PURE__ */ u3("div", { class: "fab-session-target-actions", style: "gap: 8px;", children: [
                      /* @__PURE__ */ u3(
                        "button",
                        {
                          type: "button",
                          class: "fab-btn fab-btn-sm",
                          onClick: () => setShowBackupModal(true),
                          children: "\u914D\u7F6E\u5907\u4EFD / \u5BFC\u5165"
                        }
                      ),
                      /* @__PURE__ */ u3(
                        "button",
                        {
                          type: "button",
                          class: "fab-btn fab-btn-sm",
                          disabled: checkingUpdate,
                          onClick: () => {
                            setCheckingUpdate(true);
                            void requestWorker("bridge.checkUpdate", void 0).then((info) => {
                              if (info.error) {
                                showToast(`\u68C0\u67E5\u66F4\u65B0\u5931\u8D25\uFF1A${info.error}`);
                              } else if (info.hasUpdate && info.latestVersion) {
                                showToast(`\u53D1\u73B0\u65B0\u7248\u672C v${info.latestVersion}\uFF08\u5F53\u524D v${info.currentVersion}\uFF09`);
                              } else {
                                showToast(`\u5DF2\u662F\u6700\u65B0\u7248\u672C\uFF08v${info.currentVersion}\uFF09`);
                              }
                            }).catch((err) => showToast(err instanceof Error ? err.message : String(err))).finally(() => setCheckingUpdate(false));
                          },
                          children: checkingUpdate ? "\u68C0\u67E5\u4E2D\u2026" : "\u68C0\u67E5\u66F4\u65B0"
                        }
                      )
                    ] })
                  }
                )
              ] }) })
            ] })
          ] }),
          activeTab === "plugins" && /* @__PURE__ */ u3(
            PluginsTab,
            {
              plugins: snapshot.plugins ?? [],
              botId: selectedBot.config.id,
              botName: selectedBot.config.name,
              settings: draftPlugins,
              onChange: setDraftPlugins,
              onPluginsChanged: (plugins) => setSnapshot((prev) => prev ? { ...prev, plugins } : prev),
              onOpenDocs: () => setShowPluginDocs(true),
              onOpenImport: () => setShowPluginImport(true),
              notify: showToast,
              locale,
              t: t3
            }
          ),
          activeTab === "sessions" && /* @__PURE__ */ u3("div", { class: "fab-card", children: [
            /* @__PURE__ */ u3("div", { class: "fab-card-header", style: "gap: 10px;", children: [
              /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.tabSessions }),
              /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: "fab-btn fab-btn-danger fab-btn-sm",
                  disabled: botSessions.length === 0,
                  onClick: () => setConfirmClearSessions({ botId: selectedBot.config.id }),
                  children: t3.clearAllSessions
                }
              )
            ] }),
            botSessions.length > 0 && /* @__PURE__ */ u3(ScrollRow, { children: [
              ["all", `${t3.sessionsAll} (${sessionCounts.all})`],
              ["p2p", `${t3.chatTypeP2P} (${sessionCounts.p2p})`],
              ["group", `${t3.chatTypeGroup} (${sessionCounts.group})`],
              ["topic", `${t3.chatTypeTopic} (${sessionCounts.topic})`]
            ].map(([kind, label]) => /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: `fab-btn fab-btn-sm ${sessionFilter === kind ? "fab-btn-primary" : ""}`,
                onClick: () => setSessionFilter(kind),
                children: label
              },
              kind
            )) }),
            botSessions.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.sessionsEmpty }) : filteredSessions.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.sessionsEmptyFiltered }) : /* @__PURE__ */ u3("div", { class: "fab-session-list", children: filteredSessions.map((sess) => /* @__PURE__ */ u3(
              SessionCard,
              {
                session: sess,
                bot: selectedBot,
                t: t3,
                notify: showToast,
                onClear: () => setConfirmClearSessions({ botId: sess.botId, sessionKey: sess.sessionKey })
              },
              `${sess.botId}:${sess.sessionKey}`
            )) })
          ] }),
          activeTab === "logs" && /* @__PURE__ */ u3("div", { class: "fab-card", children: [
            /* @__PURE__ */ u3("div", { class: "fab-card-header", style: "gap: 10px;", children: [
              /* @__PURE__ */ u3(ScrollRow, { children: ["all", "info", "warn", "error"].map((lvl) => /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: `fab-btn fab-btn-sm ${logFilter === lvl ? "fab-btn-primary" : ""}`,
                  onClick: () => setLogFilter(lvl),
                  children: lvl === "all" ? t3.logsAll : lvl.toUpperCase()
                },
                lvl
              )) }),
              /* @__PURE__ */ u3("div", { class: "fab-row-end", style: "flex-shrink: 0;", children: [
                /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: copyLogs, children: t3.logsCopy }),
                /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "fab-btn fab-btn-sm",
                    onClick: async () => {
                      await requestWorker("logs.clear", {
                        botId: selectedBot.config.id
                      });
                      setSnapshot(
                        (prev) => prev ? {
                          ...prev,
                          logs: prev.logs.filter((l3) => l3.botId !== selectedBot.config.id)
                        } : prev
                      );
                    },
                    children: t3.logsClear
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-log-box", ref: logBoxRef, children: filteredLogs.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.logsEmpty }) : filteredLogs.map((entry) => /* @__PURE__ */ u3(
              "div",
              {
                class: `fab-log-line fab-log-level-${entry.level}`,
                children: [
                  /* @__PURE__ */ u3("span", { class: "fab-log-time", children: new Date(entry.timestamp).toLocaleTimeString() }),
                  /* @__PURE__ */ u3("span", { children: [
                    "[",
                    entry.level.toUpperCase(),
                    "][",
                    entry.scope,
                    "] ",
                    entry.message
                  ] })
                ]
              },
              entry.id
            )) })
          ] })
        ] }),
        isDirty && /* @__PURE__ */ u3("div", { class: "fab-savebar", children: [
          /* @__PURE__ */ u3("span", { class: "fab-savebar-text", role: "status", children: saving ? t3.saving : t3.unsavedChanges }),
          /* @__PURE__ */ u3("div", { class: "fab-savebar-actions", children: [
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn fab-btn-ghost fab-btn-sm",
                disabled: saving,
                onClick: handleDiscard,
                children: t3.discard
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn fab-btn-primary fab-btn-sm",
                disabled: saving,
                "aria-keyshortcuts": saveKey === "\u2318S" ? "Meta+S" : "Control+S",
                onClick: handleSaveBot,
                children: [
                  /* @__PURE__ */ u3(CheckStrokeIcon, { size: 14 }),
                  t3.save,
                  /* @__PURE__ */ u3("kbd", { class: "fab-kbd", "aria-hidden": "true", children: saveKey })
                ]
              }
            )
          ] })
        ] })
      ] })
    ] }),
    showBackupModal && /* @__PURE__ */ u3(
      BackupModal,
      {
        t: t3,
        notify: showToast,
        onClose: () => setShowBackupModal(false),
        onImported: async () => {
          const next = await requestWorker("bridge.getState", void 0);
          setSnapshot(next);
        }
      }
    ),
    showChatAccessModal && selectedBot && /* @__PURE__ */ u3(
      ChatAccessModal,
      {
        botId: selectedBot.config.id,
        botName: selectedBot.config.name,
        allowChats: selectedBot.config.triggers.allowChats,
        denyChats: selectedBot.config.triggers.denyChats,
        t: t3,
        onClose: () => setShowChatAccessModal(false),
        onSaved: (allow, deny, bot) => {
          setDraftAllowChats(formatIdList(allow));
          setDraftDenyChats(formatIdList(deny));
          setSnapshot((prev) => prev && {
            ...prev,
            bots: prev.bots.map(
              (item) => item.config.id === bot.config.id ? bot : item
            )
          });
        },
        notify: showToast
      }
    ),
    showWizard && /* @__PURE__ */ u3(
      AddBotWizard,
      {
        t: t3,
        locale,
        agents: snapshot?.agents ?? [],
        environments: snapshot?.environments ?? [],
        workspaces: snapshot?.workspaces ?? [],
        defaultWorkspaceId: snapshot?.defaultWorkspaceId ?? "",
        defaultCwd: snapshot?.defaultCwd ?? "",
        onClose: () => setShowWizard(false),
        onTest: (input) => requestWorker("bots.testConnection", input),
        onCreate: handleCreateBot
      }
    ),
    showPluginDocs && /* @__PURE__ */ u3(
      PluginDocsModal,
      {
        onClose: () => setShowPluginDocs(false),
        notify: showToast,
        locale,
        t: t3
      }
    ),
    showPluginImport && /* @__PURE__ */ u3(
      PluginImportModal,
      {
        onClose: () => setShowPluginImport(false),
        onImported: (plugins) => setSnapshot((prev) => prev ? { ...prev, plugins } : prev),
        notify: showToast,
        locale,
        t: t3
      }
    ),
    pendingBotId && /* @__PURE__ */ u3(
      Modal,
      {
        title: t3.switchBotTitle,
        descriptionId: "fab-discard-desc",
        onClose: closeDiscardDialog,
        style: { maxWidth: 380 },
        children: [
          /* @__PURE__ */ u3("strong", { children: t3.switchBotTitle }),
          /* @__PURE__ */ u3("div", { class: "fab-hint", id: "fab-discard-desc", children: t3.switchBotDesc }),
          /* @__PURE__ */ u3("div", { class: "fab-row-end", children: [
            /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: closeDiscardDialog, children: t3.cancel }),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn fab-btn-danger",
                onClick: () => {
                  if (snapshot?.bots.some((bot) => bot.config.id === pendingBotId)) {
                    setSelectedBotId(pendingBotId);
                  }
                  closeDiscardDialog();
                },
                children: t3.discardAndSwitch
              }
            )
          ] })
        ]
      }
    ),
    confirmDeleteId && /* @__PURE__ */ u3(
      Modal,
      {
        title: t3.deleteConfirmTitle,
        onClose: () => setConfirmDeleteId(null),
        style: { maxWidth: 380 },
        children: [
          /* @__PURE__ */ u3("strong", { children: t3.deleteConfirmTitle }),
          /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.deleteConfirmDesc }),
          /* @__PURE__ */ u3("div", { class: "fab-row-end", children: [
            /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setConfirmDeleteId(null), children: t3.cancel }),
            /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-danger", onClick: handleConfirmDelete, children: t3.confirmDelete })
          ] })
        ]
      }
    ),
    confirmClearSessions && /* @__PURE__ */ u3(
      Modal,
      {
        title: t3.clearSessionsConfirmTitle,
        onClose: () => setConfirmClearSessions(null),
        style: { maxWidth: 380 },
        children: [
          /* @__PURE__ */ u3("strong", { children: t3.clearSessionsConfirmTitle }),
          /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.clearSessionsConfirmDesc }),
          /* @__PURE__ */ u3("div", { class: "fab-row-end", children: [
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn",
                onClick: () => setConfirmClearSessions(null),
                children: t3.cancel
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn fab-btn-danger",
                onClick: handleConfirmClearSessions,
                children: t3.confirmClear
              }
            )
          ] })
        ]
      }
    ),
    toast && /* @__PURE__ */ u3(PanelToast, { message: toast })
  ] });
}
__name(App, "App");

// src/panel/index.tsx
function renderFatal(reason) {
  const root2 = document.getElementById("root");
  if (!root2) return;
  const pre = document.createElement("pre");
  pre.style.cssText = "box-sizing:border-box;margin:0;padding:16px;width:100%;height:100%;overflow:auto;font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;color:#b42318;background:var(--orca-background,#fff)";
  pre.textContent = `Feishu Connector panel failed to render

${String(reason)}`;
  root2.replaceChildren(pre);
}
__name(renderFatal, "renderFatal");
if (typeof window !== "undefined") {
  window.addEventListener("error", (event) => {
    if (event.target && event.target !== window) return;
    renderFatal(event.error ?? event.message);
  });
  try {
    if (window.orca) {
      window.orca.on("theme", ({ colorScheme }) => {
        document.documentElement.dataset.theme = colorScheme;
      });
      if (window.orca.document) {
        void window.orca.document.get().catch(() => void 0);
      }
    }
  } catch {
  }
}
var root = document.getElementById("root");
if (root) {
  try {
    R(/* @__PURE__ */ u3(App, {}), root);
  } catch (err) {
    renderFatal(err);
  }
}
