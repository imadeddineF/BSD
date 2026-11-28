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

    else:
        print(USAGE)


if __name__ == "__main__":
    main()
