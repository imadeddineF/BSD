import hashlib
import itertools
import sys
import unicodedata

ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

# frequences des lettres en francais (%)
FREQ_FR = [7.64, 0.90, 3.26, 3.67, 14.72, 1.07, 0.87, 0.74, 7.53, 0.61, 0.07, 5.46, 2.97,
           7.10, 5.80, 2.52, 1.36, 6.69, 7.95, 7.24, 6.31, 1.84, 0.05, 0.43, 0.13, 0.33]


def normaliser(texte):
    # majuscules + on enleve les accents (é -> E)
    texte = texte.replace("œ", "oe").replace("Œ", "OE")
    texte = unicodedata.normalize("NFD", texte)
    texte = "".join(c for c in texte if unicodedata.category(c) != "Mn")
    return texte.upper()


def lettres(texte):
    # TP1 : seulement A-Z, sans espaces ni accents
    return "".join(c for c in normaliser(texte) if c in ALPHA)


# ---- TP1 : Cesar ----

def cesar(texte, k):
    return "".join(chr((ord(c) - 65 + k) % 26 + 65) for c in lettres(texte))


def cesar_dechiffrer(texte, k):
    return cesar(texte, -k)


def cesar_force_brute(texte):
    return [(k, cesar_dechiffrer(texte, k)) for k in range(1, 26)]


# ---- TP1 : Substitution ----

def verif_cle_subst(cle):
    cle = lettres(cle)
    if len(cle) != 26 or len(set(cle)) != 26:
        raise ValueError("la cle doit contenir les 26 lettres une seule fois")
    return cle


def subst(texte, cle):
    cle = verif_cle_subst(cle)
    return "".join(cle[ord(c) - 65] for c in lettres(texte))


def subst_dechiffrer(texte, cle):
    cle = verif_cle_subst(cle)
    return "".join(ALPHA[cle.index(c)] for c in lettres(texte))


# ---- TP1 : Transposition par colonnes ----

def ordre_colonnes(mot):
    # numero des colonnes dans l'ordre alphabetique du mot-cle
    # (si une lettre est en double, la plus a gauche passe en premier)
    return sorted(range(len(mot)), key=lambda i: (mot[i], i))


def transpo(texte, mot):
    texte = lettres(texte)
    mot = lettres(mot)
    n = len(mot)
    while len(texte) % n != 0:
        texte += "X"
    lignes = [texte[i:i + n] for i in range(0, len(texte), n)]
    return "".join("".join(l[col] for l in lignes) for col in ordre_colonnes(mot))


def transpo_dechiffrer(texte, mot):
    texte = lettres(texte)
    mot = lettres(mot)
    n = len(mot)
    if len(texte) % n != 0:
        raise ValueError("longueur du texte pas multiple de la longueur du mot-cle")
    h = len(texte) // n
    colonnes = [""] * n
    for j, col in enumerate(ordre_colonnes(mot)):
        colonnes[col] = texte[j * h:(j + 1) * h]
    return "".join(colonnes[c][r] for r in range(h) for c in range(n))


# ---- TP2 : Vigenere ----

def vigenere(texte, cle, sens):
    texte = normaliser(texte)
    cle = [c for c in normaliser(cle) if c in ALPHA]
    if not cle:
        raise ValueError("cle vide")

    res = ""
    i = 0
    for c in texte:
        if c in ALPHA:
            k = ord(cle[i % len(cle)]) - 65
            res += chr((ord(c) - 65 + sens * k) % 26 + 65)
            i += 1  # la cle avance seulement sur les lettres
        else:
            res += c
    return res


def chiffrer(texte, cle):
    return vigenere(texte, cle, 1)


def dechiffrer(texte, cle):
    return vigenere(texte, cle, -1)


def casser(texte, L):
    lettres = [c for c in normaliser(texte) if c in ALPHA]
    cle = ""
    for col in range(L):
        colonne = lettres[col::L]
        compte = [colonne.count(a) for a in ALPHA]
        top = compte.index(max(compte))  # lettre la plus frequente = un E chiffre
        cle += ALPHA[(top - 4) % 26]     # E = 4
    return cle


def khi2(texte):
    lettres = [c for c in normaliser(texte) if c in ALPHA]
    n = len(lettres)
    total = 0
    for j in range(26):
        attendu = n * FREQ_FR[j] / 100
        total += (lettres.count(ALPHA[j]) - attendu) ** 2 / attendu
    return total


def casser_sans_longueur(texte, lmax=10, seuil=150):
    # on teste L = 2..lmax, on garde le plus petit L qui donne du francais
    essais = []
    for L in range(2, lmax + 1):
        cle = casser(texte, L)
        essais.append((L, cle, khi2(dechiffrer(texte, cle))))

    for L, cle, score in essais:
        if score < seuil:
            return cle, essais
    return min(essais, key=lambda e: e[2])[1], essais


# ---- TP3 : RSA jouet ----

def puissance_mod(m, e, n):
    # sans pow(m, e, n) : on multiplie e fois par m, en restant modulo n
    r = 1
    for _ in range(e):
        r = (r * m) % n
    return r


def verif_e(e, phi):
    # aucun nombre de 2 a e ne doit diviser a la fois e et phi
    return e >= 2 and all(e % k != 0 or phi % k != 0 for k in range(2, e + 1))


def trouver_d(e, phi):
    # on essaie d = 1, 2, 3... jusqu'a avoir (e * d) mod phi = 1
    d = 1
    while (e * d) % phi != 1:
        d += 1
    return d


def rsa_cles(p, q, e):
    n = p * q
    phi = (p - 1) * (q - 1)
    if n <= 25:
        raise ValueError("il faut n > 25 (une lettre = un nombre de 0 a 25)")
    if not verif_e(e, phi):
        raise ValueError("e et phi ont un diviseur commun")
    return n, phi, trouver_d(e, phi)


def rsa_chiffrer(nombres, e, n):
    return [puissance_mod(m, e, n) for m in nombres]


def rsa_dechiffrer(nombres, d, n):
    return [puissance_mod(c, d, n) for c in nombres]


def mot_en_nombres(mot):
    return [ord(c) - 65 for c in lettres(mot)]  # A = 0 ... Z = 25


def nombres_en_mot(nombres):
    return "".join(ALPHA[m] if m < 26 else "?" for m in nombres)


def factoriser(n):
    # on essaie 2, 3, 4... ; inutile d'aller au-dela de racine de n
    p = 2
    while p * p <= n:
        if n % p == 0:
            return p, n // p
        p += 1
    raise ValueError("n n'a pas de diviseur : il est premier")


def rsa_casser(n, e):
    # avec seulement (n, e) : on retrouve p et q, puis phi et d
    p, q = factoriser(n)
    phi = (p - 1) * (q - 1)
    if not verif_e(e, phi):
        raise ValueError("e et phi ont un diviseur commun")
    return p, q, phi, trouver_d(e, phi)


# ---- TP3 : Empreintes SHA-256 ----

def sha_texte(texte):
    return hashlib.sha256(texte.encode("utf-8")).hexdigest()


def sha_fichier(chemin):
    # lu par blocs, pour ne pas charger un gros fichier d'un coup
    h = hashlib.sha256()
    with open(chemin, "rb") as f:
        for bloc in iter(lambda: f.read(65536), b""):
            h.update(bloc)
    return h.hexdigest()


def fichiers_identiques(f1, f2):
    return sha_fichier(f1) == sha_fichier(f2)


def trouver_mot_de_passe(empreinte, longueur=4):
    # force brute : AAAA, AAAB ... ZZZZ (26^4 = 456 976 essais)
    empreinte = empreinte.strip().lower()
    for essai in itertools.product(ALPHA, repeat=longueur):
        mot = "".join(essai)
        if sha_texte(mot) == empreinte:
            return mot
    return None


def lire_nombres(texte):
    return [int(x) for x in texte.replace(",", " ").split()]


def lire(arg):
    if arg.startswith("@"):
        with open(arg[1:], encoding="utf-8") as f:
            return f.read()
    return arg


USAGE = """usage :
  python3 cryptobox.py cesar K "texte"            (K negatif pour dechiffrer)
  python3 cryptobox.py brute "texte"              (force brute Cesar, 25 cles)
  python3 cryptobox.py subst CLE26 "texte"
  python3 cryptobox.py unsubst CLE26 "texte"
  python3 cryptobox.py transpo MOT "texte"
  python3 cryptobox.py untranspo MOT "texte"
  python3 cryptobox.py chiffrer CLE "texte"
  python3 cryptobox.py dechiffrer CLE "texte"
  python3 cryptobox.py casser "texte" [L]
  python3 cryptobox.py rsacles P Q E
  python3 cryptobox.py rsachiffrer N E MOT          (ou des nombres : "9" ou "1 2 3")
  python3 cryptobox.py rsadechiffrer N D "c1 c2 ..."
  python3 cryptobox.py rsacasser N E "c1 c2 ..."   (cle publique seulement)
  python3 cryptobox.py sha "texte"
  python3 cryptobox.py shafichier fichier
  python3 cryptobox.py comparer fichier1 fichier2
  python3 cryptobox.py motdepasse EMPREINTE        (4 lettres majuscules)
(mettre @fichier.txt a la place du texte pour lire un fichier)"""


def main():
    args = sys.argv[1:]
    if len(args) < 2:
        print(USAGE)
        return

    cmd = args[0]
    tp1 = {"subst": subst, "unsubst": subst_dechiffrer,
           "transpo": transpo, "untranspo": transpo_dechiffrer}

    if cmd == "cesar" and len(args) == 3:
        print(cesar(lire(args[2]), int(args[1])))

    elif cmd == "brute":
        for k, m in cesar_force_brute(lire(args[1])):
            print(k, m)

    elif cmd in tp1 and len(args) == 3:
        print(tp1[cmd](lire(args[2]), args[1]))

    elif cmd in ("chiffrer", "dechiffrer") and len(args) == 3:
        texte = lire(args[2])
        if cmd == "chiffrer":
            print(chiffrer(texte, args[1]))
        else:
            print(dechiffrer(texte, args[1]))

    elif cmd == "casser":
        texte = lire(args[1])
        if len(args) == 3:
            cle = casser(texte, int(args[2]))
        else:
            cle, essais = casser_sans_longueur(texte)
            for L, c, score in essais:
                print(L, c, round(score, 1))
            print()
        print("cle :", cle)
        print()
        print(dechiffrer(texte, cle))

    elif cmd == "rsacles" and len(args) == 4:
        p, q, e = (int(x) for x in args[1:])
        n, phi, d = rsa_cles(p, q, e)
        print("n =", n, " phi =", phi, " d =", d)
        print("cle publique (n, e) = (%d, %d)   cle privee (n, d) = (%d, %d)" % (n, e, n, d))

    elif cmd == "rsachiffrer" and len(args) >= 4:
        n, e = int(args[1]), int(args[2])
        texte = " ".join(args[3:])
        # que des chiffres : on chiffre ces nombres, sinon les lettres du mot
        if texte.replace(",", " ").replace(" ", "").isdigit():
            nombres = lire_nombres(texte)
        else:
            nombres = mot_en_nombres(texte)
        print(*rsa_chiffrer(nombres, e, n))

    elif cmd == "rsadechiffrer" and len(args) >= 4:
        n, d = int(args[1]), int(args[2])
        m = rsa_dechiffrer(lire_nombres(" ".join(args[3:])), d, n)
        print(*m)
        print(nombres_en_mot(m))

    elif cmd == "rsacasser" and len(args) >= 4:
        n, e = int(args[1]), int(args[2])
        p, q, phi, d = rsa_casser(n, e)
        print("p =", p, " q =", q, " phi =", phi, " d =", d)
        m = rsa_dechiffrer(lire_nombres(" ".join(args[3:])), d, n)
        print(*m)
        print(nombres_en_mot(m))

    elif cmd == "sha":
        print(sha_texte(" ".join(args[1:])))

    elif cmd == "shafichier" and len(args) == 2:
        print(sha_fichier(args[1]))

    elif cmd == "comparer" and len(args) == 3:
        for chemin in args[1:]:
            print(sha_fichier(chemin), chemin)
        print("identiques" if fichiers_identiques(args[1], args[2]) else "modifies")

    elif cmd == "motdepasse" and len(args) == 2:
        mdp = trouver_mot_de_passe(args[1])
        print(mdp if mdp else "aucun mot de 4 lettres ne donne cette empreinte")

    else:
        print(USAGE)


if __name__ == "__main__":
    main()
