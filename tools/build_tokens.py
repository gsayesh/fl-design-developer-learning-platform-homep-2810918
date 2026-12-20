"""Single source of truth for the design tokens: writes tokens.json (W3C DTCG) and css/tokens.css."""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent

INK = {"1000":"#050608","950":"#090A0D","900":"#0E1014","850":"#13161B","800":"#191D23","750":"#20252D","700":"#2A3039",
       "600":"#3B434E","500":"#5A6370","400":"#808997","300":"#A7AFBB","200":"#CBD0D8","100":"#E7EAEE","50":"#F5F7F9"}
EMBER = {"200":"#FFD2AB","300":"#FFB377","400":"#FF9547","500":"#FF7A1F","600":"#E4620B","700":"#B34A06","900":"#3A1D08"}
HUES = {"green":{"300":"#7CE8B0","400":"#3DD68C","500":"#26B573"},"red":{"300":"#FF959C","400":"#FF6470","500":"#E5484D"},
        "yellow":{"400":"#F2C94C"},"blue":{"300":"#9CCBFF","400":"#62B0FF"},"violet":{"400":"#B69CFF"},"teal":{"400":"#5ED3C3"}}

def rgba(h, a):
    h = h.lstrip("#"); r, g, b = (int(h[i:i+2], 16) for i in (0, 2, 4))
    return f"rgba({r}, {g}, {b}, {a})"

prim = {"ink": INK, "ember": EMBER, **HUES}
SEM = {  # name: (reference or literal, description)
 "bg-canvas":("ink.950","Page background"), "bg-sunken":("ink.1000","Wells: code, terminal, inputs"),
 "bg-surface":("ink.900","Cards, panels"), "bg-raised":("ink.850","Raised cards, menus"),
 "bg-overlay":("ink.800","Popovers, tooltips, hover"), "bg-hover":("ink.750","Row and control hover"),
 "border-subtle":("ink.800","Dividers inside surfaces"), "border-default":("ink.700","Cards, inputs"),
 "border-strong":("ink.600","Hover and active borders"),
 "text-primary":("ink.100","Headings, body on dark"), "text-secondary":("ink.300","Supporting copy"),
 "text-tertiary":("ink.400","Meta, captions, labels"), "text-disabled":("ink.500","Disabled, placeholder"),
 "text-on-accent":("ink.1000","Text on accent fills"),
 "accent":("ember.500","Primary actions, current step"), "accent-hover":("ember.400","Hover"),
 "accent-pressed":("ember.600","Pressed"), "accent-text":("ember.300","Accent text and links on dark"),
 "accent-subtle":(rgba(EMBER["500"],0.12),"Accent tint fill"), "accent-border":(rgba(EMBER["500"],0.36),"Accent outline"),
 "success":("green.400","Passed, done"), "success-subtle":(rgba(HUES["green"]["400"],0.12),"Success tint"),
 "warning":("yellow.400","Hints, caution"), "warning-subtle":(rgba(HUES["yellow"]["400"],0.12),"Warning tint"),
 "danger":("red.400","Failed, destructive"), "danger-subtle":(rgba(HUES["red"]["400"],0.12),"Danger tint"),
 "info":("blue.400","Info, links"), "info-subtle":(rgba(HUES["blue"]["400"],0.12),"Info tint"),
 "diff-add-fg":("green.300","Added line text"), "diff-add-bg":(rgba(HUES["green"]["400"],0.10),"Added line fill"),
 "diff-del-fg":("red.300","Removed line text"), "diff-del-bg":(rgba(HUES["red"]["400"],0.10),"Removed line fill"),
 "syntax-plain":("ink.200","Identifiers, punctuation"), "syntax-comment":("ink.400","Comments"),
 "syntax-keyword":("violet.400","Keywords"), "syntax-function":("blue.400","Functions"),
 "syntax-string":("green.300","Strings"), "syntax-number":("ember.300","Numbers, constants"),
 "syntax-type":("teal.400","Types, builtins"),
}
FONT = {"font-sans":"'Geist', 'Inter', system-ui, sans-serif", "font-mono":"'JetBrains Mono', 'Geist Mono', ui-monospace, monospace"}
TYPE = {  # name: (size px, line-height, tracking em, weight, family)
 "display":(88,0.94,-0.045,600,"sans"), "h1":(56,1.02,-0.04,600,"sans"), "h2":(40,1.08,-0.032,600,"sans"),
 "h3":(24,1.25,-0.02,600,"sans"), "h4":(18,1.35,-0.012,600,"sans"), "body-lg":(18,1.6,-0.006,400,"sans"),
 "body":(16,1.6,-0.003,400,"sans"), "body-sm":(14,1.55,0,400,"sans"), "caption":(12,1.45,0.005,500,"sans"),
 "label":(12,1.3,0.08,500,"mono"), "code":(13,1.7,0,400,"mono"), "code-sm":(12,1.6,0,400,"mono"),
}
SPACE = {"0":0,"0-5":2,"1":4,"2":8,"3":12,"4":16,"5":20,"6":24,"8":32,"10":40,"12":48,"16":64,"20":80,"24":96,"32":128}
RADIUS = {"xs":4,"sm":6,"md":8,"lg":12,"xl":16,"full":999}
SHADOW = {
 "shadow-1":"0 1px 0 0 rgba(255,255,255,0.04) inset, 0 1px 2px 0 rgba(0,0,0,0.5)",
 "shadow-2":"0 1px 0 0 rgba(255,255,255,0.05) inset, 0 8px 24px -8px rgba(0,0,0,0.7)",
 "shadow-3":"0 1px 0 0 rgba(255,255,255,0.06) inset, 0 24px 64px -16px rgba(0,0,0,0.85)",
 "shadow-glow":f"0 0 0 1px {rgba(EMBER['500'],0.4)}, 0 12px 48px -12px {rgba(EMBER['500'],0.45)}",
 "focus-ring":f"0 0 0 2px {INK['950']}, 0 0 0 4px {EMBER['400']}",
}
MOTION = {"duration-fast":"120ms","duration-base":"200ms","duration-slow":"400ms","duration-reveal":"800ms",
          "ease-standard":"cubic-bezier(0.2, 0.8, 0.2, 1)","ease-out":"cubic-bezier(0.16, 1, 0.3, 1)","ease-in-out":"cubic-bezier(0.65, 0, 0.35, 1)"}
LAYOUT = {"container":"1200px","gutter":"24px","columns":"12","bp-sm":"480px","bp-md":"768px","bp-lg":"1024px","bp-xl":"1280px"}
SIZE = {"control-sm":"32px","control-md":"40px","control-lg":"48px","border-width":"1px"}
Z = {"z-base":0,"z-raised":10,"z-sticky":100,"z-overlay":1000,"z-modal":1100,"z-toast":1200}

def resolve(v):
    if re.fullmatch(r"[a-z]+\.\d+", v):
        f, s = v.split("."); return prim[f][s]
    return v

# ---------- CSS ----------
L = ["/* Design tokens. Generated by tools/build_tokens.py: edit the source, not this file.",
     "   Primitives -> semantic aliases. Components only ever use the semantic layer. */", ":root {", "  color-scheme: dark;", "",
     "  /* 1. Primitive colour */"]
for fam, steps in prim.items():
    L.append("  " + " ".join(f"--{fam}-{k}: {v};" for k, v in steps.items()))
L += ["", "  /* 2. Semantic colour */"]
for k, (v, d) in SEM.items():
    ref = f"var(--{v.replace('.', '-')})" if re.fullmatch(r"[a-z]+\.\d+", v) else v
    L.append(f"  --{k}: {ref};".ljust(52) + f"/* {d} */")
L += ["", "  /* 3. Typography */"] + [f"  --{k}: {v};" for k, v in FONT.items()]
for k, (sz, lh, tr, wt, famy) in TYPE.items():
    L.append(f"  --text-{k}: {wt} {sz}px/{lh} var(--font-{famy}); --tracking-{k}: {tr}em;")
L += ["", "  /* 4. Space (4px base) */", "  " + " ".join(f"--space-{k}: {v}px;" for k, v in SPACE.items())]
L += ["", "  /* 5. Radius */", "  " + " ".join(f"--radius-{k}: {v}px;" for k, v in RADIUS.items())]
L += ["", "  /* 6. Elevation and focus */"] + [f"  --{k}: {v};" for k, v in SHADOW.items()]
L += ["", "  /* 7. Motion */"] + [f"  --{k}: {v};" for k, v in MOTION.items()]
L += ["", "  /* 8. Layout, sizing, layers */"] + [f"  --{k}: {v};" for k, v in {**LAYOUT, **SIZE}.items()]
L += ["  " + " ".join(f"--{k}: {v};" for k, v in Z.items()), "}", ""]
(ROOT / "css").mkdir(exist_ok=True)
(ROOT / "css" / "tokens.css").write_text("\n".join(L))

# ---------- DTCG JSON ----------
def col(v, d=None):
    o = {"$type": "color", "$value": v}
    if d: o["$description"] = d
    return o
J = {"$description": "Design tokens in W3C Design Tokens (DTCG) format. primitive.* are raw values; semantic.* alias them. Import into Figma Variables with a tokens plugin (e.g. Tokens Studio) or map 1:1 to css/tokens.css.",
     "primitive": {"color": {fam: {k: col(v) for k, v in steps.items()} for fam, steps in prim.items()}},
     "semantic": {"color": {}}}
for k, (v, d) in SEM.items():
    grp, name = k.split("-", 1) if "-" in k else (k, "default")
    val = "{primitive.color." + v + "}" if re.fullmatch(r"[a-z]+\.\d+", v) else v
    J["semantic"]["color"].setdefault(grp, {})[name] = col(val, d)
J["font"] = {"family": {"sans": {"$type": "fontFamily", "$value": ["Geist", "Inter", "system-ui", "sans-serif"]},
                        "mono": {"$type": "fontFamily", "$value": ["JetBrains Mono", "Geist Mono", "ui-monospace", "monospace"]}}}
J["typography"] = {k: {"$type": "typography", "$value": {"fontFamily": "{font.family." + famy + "}", "fontSize": f"{sz}px", "fontWeight": wt,
                   "lineHeight": lh, "letterSpacing": f"{tr}em"}} for k, (sz, lh, tr, wt, famy) in TYPE.items()}
J["space"] = {k: {"$type": "dimension", "$value": f"{v}px"} for k, v in SPACE.items()}
J["radius"] = {k: {"$type": "dimension", "$value": f"{v}px"} for k, v in RADIUS.items()}
J["elevation"] = {k: {"$type": "shadow", "$value": v, "$description": "CSS box-shadow list"} for k, v in SHADOW.items()}
J["motion"] = {k: {"$type": "duration" if k.startswith("duration") else "cubicBezier",
                   "$value": v if k.startswith("duration") else [float(x) for x in re.findall(r"-?[\d.]+", v)]} for k, v in MOTION.items()}
J["layout"] = {k: {"$type": "dimension" if v.endswith("px") else "number", "$value": v if v.endswith("px") else int(v)} for k, v in LAYOUT.items()}
J["size"] = {k: {"$type": "dimension", "$value": v} for k, v in SIZE.items()}
J["z"] = {k[2:]: {"$type": "number", "$value": v} for k, v in Z.items()}
(ROOT / "tokens.json").write_text(json.dumps(J, indent=2) + "\n")

# ---------- contrast report ----------
def lum(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def cr(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True); return (la + 0.05) / (lb + 0.05)
bg, sf = INK["950"], INK["850"]
for k in ("text-primary","text-secondary","text-tertiary","text-disabled","accent","accent-text","success","warning","danger","info","syntax-comment","syntax-keyword"):
    v = resolve(SEM[k][0]); print(f"{k:16s} {v}  on canvas {cr(v,bg):5.2f}  on raised {cr(v,sf):5.2f}")
print("on-accent", f"{cr(INK['1000'], EMBER['500']):.2f}", "| tokens:", sum(len(s) for s in prim.values()) + len(SEM) + len(TYPE) + len(SPACE) + len(RADIUS) + len(SHADOW) + len(MOTION) + len(LAYOUT) + len(SIZE) + len(Z) + 2)
