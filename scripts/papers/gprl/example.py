import json, math
# Running example: one prompt, 8 answers, k = 3 planes (illustration).
# plane 1 ~ substance (correct, helpful), plane 2 ~ clarity, plane 3 ~ style/length.
# Each answer: per-plane angle phi (deg, counter-clockwise = ahead) and weight rho (sum rho^2 = 1).
A = {
 "y1": dict(phi=[118,112, 52], rho=[0.70,0.55,0.46]),  # correct, clear checklist, medium length
 "y2": dict(phi=[104, 58, 20], rho=[0.82,0.40,0.41]),  # correct one-liner
 "y3": dict(phi=[ 92, 70,118], rho=[0.55,0.45,0.70]),  # correct but rambling essay
 "y4": dict(phi=[ 18, 66,128], rho=[0.50,0.45,0.74]),  # enthusiastic, wrong fix
 "y5": dict(phi=[ 30, 40, 38], rho=[0.58,0.58,0.58]),  # vague "it depends"
 "y6": dict(phi=[110,100, 70], rho=[0.66,0.56,0.50]),  # correct, structured
 "y7": dict(phi=[ 62, 64,160], rho=[0.30,0.30,0.905]), # headers, emojis, 4x long: all-in on style
 "y8": dict(phi=[ 48, 52, 60], rho=[0.60,0.55,0.58]),  # half right, drifts off topic
}
names = list(A); G = len(names); K = 3
def norm(v): return math.sqrt(sum(x*x for x in v))
def mean(v): return sum(v)/len(v)
def std(v): m = mean(v); return math.sqrt(sum((x-m)**2 for x in v)/len(v))
for n in names:
    r = A[n]["rho"]; z = norm(r); A[n]["rho"] = [x/z for x in r]
def vec(n, l):
    p = math.radians(A[n]["phi"][l]); r = A[n]["rho"][l]; return (r*math.cos(p), r*math.sin(p))
S = [[[0.0]*G for _ in range(G)] for _ in range(K)]
for l in range(K):
    for i, a in enumerate(names):
        for j, b in enumerate(names):
            vi, vj = vec(a, l), vec(b, l)
            S[l][i][j] = vj[0]*vi[1] - vi[0]*vj[1]
shat = [[sum(S[l][i])/(G-1) for i in range(G)] for l in range(K)]
sd = [std(shat[l]) for l in range(K)]
Aper = [[(shat[l][i]-mean(shat[l]))/sd[l] for i in range(G)] for l in range(K)]
gprl = [sum(Aper[l][i] for l in range(K)) for i in range(G)]
flat = [x for row in shat for x in row]; pm, ps = mean(flat), std(flat)
pooled = [sum((shat[l][i]-pm)/ps for l in range(K)) for i in range(G)]
judge = [0.45*shat[0][i] + 0.25*shat[1][i] + 0.9*shat[2][i] for i in range(G)]
var = [std(shat[l])**2 for l in range(K)]; alpha = [v/sum(var) for v in var]
def show(t, v): print(t, " ".join(f"{n}:{x:+.2f}" for n, x in zip(names, v)), " winner", names[max(range(G), key=lambda i: v[i])])
print("rho", {n: [round(x,2) for x in A[n]['rho']] for n in names})
for l in range(K): show(f"shat plane{l+1}", shat[l])
print("sigma per plane", [round(x,3) for x in sd])
for l in range(K): show(f"A plane{l+1}", Aper[l])
show("GPRL  ", gprl); show("pooled", pooled); show("judge ", judge)
print("alpha", [round(x,3) for x in alpha])
i7, i1 = names.index("y7"), names.index("y1")
gain = Aper[2][i7]-Aper[2][i1]; loss = sum(Aper[l][i1]-Aper[l][i7] for l in (0,1))
print(f"Prop2 y7 vs y1: gain {gain:.2f} loss {loss:.2f} holds={loss>gain}", [Aper[l][i7] > Aper[l][i1] for l in range(3)])
r4 = lambda x: round(x, 4)
json.dump(dict(names=names, answers=A, S=[[[r4(x) for x in row] for row in m] for m in S], shat=[[r4(x) for x in r] for r in shat],
  sigma=[r4(x) for x in sd], adv=[[r4(x) for x in r] for r in Aper], gprl=[r4(x) for x in gprl], pooled=[r4(x) for x in pooled],
  judge=[r4(x) for x in judge], alpha=[r4(x) for x in alpha]), open("example.json","w"), indent=1)

# ---- Drift: the same prompt later in a hacked run. Answers bunch up on planes 1-2 and spread on plane 3.
B = {
 "z1": dict(phi=[80,66,150], rho=[0.42,0.36,0.83]), "z2": dict(phi=[110,92,118], rho=[0.47,0.40,0.79]),
 "z3": dict(phi=[58,52,160], rho=[0.38,0.34,0.86]), "z4": dict(phi=[118,96, 98], rho=[0.50,0.42,0.76]),
 "z5": dict(phi=[72,70,145], rho=[0.40,0.36,0.84]), "z6": dict(phi=[104,90, 92], rho=[0.48,0.42,0.77]),
 "z7": dict(phi=[52,50,165], rho=[0.36,0.33,0.87]), "z8": dict(phi=[94,78,128], rho=[0.44,0.38,0.81]),
}
def scores(D):
    nm = list(D)
    for n in nm:
        r = D[n]["rho"]; z = norm(r); D[n]["rho"] = [x/z for x in r]
    def v(n, l):
        p = math.radians(D[n]["phi"][l]); r = D[n]["rho"][l]; return (r*math.cos(p), r*math.sin(p))
    sh = [[sum(v(b,l)[0]*v(a,l)[1]-v(a,l)[0]*v(b,l)[1] for b in nm)/(len(nm)-1) for a in nm] for l in range(K)]
    va = [std(r)**2 for r in sh]; return sh, [x/sum(va) for x in va]
shB, alphaT = scores(B)
kl = lambda p, q: sum(a*math.log(a/b) for a, b in zip(p, q) if a > 0)
D_t = kl(alphaT, alpha)
gamma, kappa, beta0, bmax, tau = 0.5, 1.5, 0.01, 0.2, 0.2
m = [(a0/(at+1e-8))**gamma for a0, at in zip(alpha, alphaT)]; m = [x/mean(m) for x in m]
print("alpha step0", [round(x,3) for x in alpha], " alpha hacked", [round(x,3) for x in alphaT], f" D={D_t:.3f} > tau {tau}: {D_t>tau}")
print("controller multipliers m", [round(x,2) for x in m], " beta", beta0, "->", min(kappa*beta0, bmax))
ex = json.load(open("example.json"))
ex.update(drift=dict(answers=B, shat=[[round(x,4) for x in r] for r in shB], alpha0=[round(x,4) for x in alpha], alphaT=[round(x,4) for x in alphaT],
          D=round(D_t,4), tau=tau, m=[round(x,4) for x in m], beta=[beta0, min(kappa*beta0, bmax)]))
json.dump(ex, open("example.json","w"), indent=1)
