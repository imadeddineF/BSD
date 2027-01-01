import os
import sys

import cv2

from cryptobox import ALPHA, dechiffrer, khi2, normaliser

ICI = os.path.dirname(os.path.abspath(__file__))
DOSSIER = os.path.join(ICI, "empreintes")
MESSAGE = os.path.join(ICI, "sujet", "message.txt")
SEUIL = 0.60


def chemin(nom):
    # chaque team a son dossier : team35_ORCHIDEE.png est dans empreintes/team35/
    if nom.startswith("team"):
        return os.path.join(DOSSIER, nom.split("_")[0], nom)
    return os.path.join(DOSSIER, nom)


def lire(nom):
    img = cv2.imread(chemin(nom), 0)  # niveaux de gris
    if img is None:
        sys.exit("image introuvable : " + nom)
    return img


def comparer(trace, empreinte):
    # programme de score de l'enonce, on garde juste en plus l'angle et la
    # position du meilleur resultat pour annoter l'empreinte
    t = cv2.resize(trace, None, fx=0.5, fy=0.5)
    e = cv2.resize(empreinte, None, fx=0.5, fy=0.5)
    h, w = t.shape
    meilleur = (-1, 0, (0, 0))
    for angle in range(-60, 61, 3):
        M = cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1)
        r = cv2.warpAffine(t, M, (w, h), borderMode=cv2.BORDER_REPLICATE)
        centre = r[h // 4:3 * h // 4, w // 4:3 * w // 4]  # sans le fond gris
        res = cv2.matchTemplate(e, centre, cv2.TM_CCOEFF_NORMED)
        _, score, _, pos = cv2.minMaxLoc(res)
        meilleur = max(meilleur, (score, angle, pos))
    return meilleur


def suspects():
    # une image par team : team15_MUSCADE.png -> cle MUSCADE
    noms = sorted(f for d in os.listdir(DOSSIER) if os.path.isdir(os.path.join(DOSSIER, d))
                  for f in os.listdir(os.path.join(DOSSIER, d))
                  if f.startswith(d + "_") and f.endswith(".png"))
    if not noms:
        sys.exit("aucune empreinte teamXX_CLE.png dans " + DOSSIER)
    return noms


def cle(nom):
    return nom[:-4].split("_")[1]


def message():
    with open(MESSAGE, encoding="utf-8") as f:
        return f.read()


def enquete():
    trace = lire("trace.png")
    scores = sorted(((comparer(trace, lire(nom))[0], nom) for nom in suspects()), reverse=True)

    print("seuil :", SEUIL)
    for score, nom in scores:
        print(f"{nom:22} {score:.3f}  {'COUPABLE' if score > SEUIL else ''}")
    print()

    if scores[0][0] <= SEUIL:
        print("aucun score au-dessus du seuil : faux doigt, reponse INCONNU")
        return
    nom = scores[0][1]
    print("coupable :", nom, "cle", cle(nom))
    print(dechiffrer(message(), cle(nom)))


def annoter(nom):
    # bonus : on encadre sur l'empreinte l'endroit d'ou vient la trace
    trace = lire("trace.png")
    score, angle, (x, y) = comparer(trace, lire(nom))
    cote = trace.shape[0] // 2  # taille du centre de la trace, en vraie taille
    img = cv2.cvtColor(lire(nom), cv2.COLOR_GRAY2BGR)
    cv2.rectangle(img, (2 * x, 2 * y), (2 * x + cote, 2 * y + cote), (0, 0, 255), 3)
    cv2.putText(img, f"score {score:.3f}, angle {angle}", (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)
    sortie = os.path.join(os.path.dirname(chemin(nom)), "annote_" + nom)
    cv2.imwrite(sortie, img)
    print(sortie)


def casser(texte, crib="LECODEEST"):
    # sans l'empreinte du coupable : on sait que le texte contient
    # "LE CODE EST". On le fait glisser sur le chiffre ; a la bonne place,
    # chiffre - clair donne un morceau de la cle, qui se repete tous les L.
    # Avec 9 lettres connues on peut verifier une cle de 8 lettres au plus.
    lettres = [c for c in normaliser(texte) if c in ALPHA]
    candidats = []
    for pos in range(len(lettres) - len(crib) + 1):
        flux = [(ord(lettres[pos + j]) - ord(crib[j])) % 26 for j in range(len(crib))]
        for L in range(2, len(crib)):
            if all(flux[j] == flux[j % L] for j in range(len(crib))):
                k = "".join(ALPHA[flux[(i - pos) % L]] for i in range(L))
                candidats.append((khi2(dechiffrer(texte, k)), k))
    return min(candidats)[1] if candidats else None


def main():
    args = sys.argv[1:]
    if not args:
        enquete()
    elif args[0] == "annoter" and len(args) == 2:
        annoter(args[1])
    elif args[0] == "casser":
        k = casser(message())
        if k is None:
            sys.exit("aucune cle trouvee")
        print("cle :", k)
        print(dechiffrer(message(), k))
    else:
        print("usage : python3 enquete.py [annoter teamXX_CLE.png | casser]")


if __name__ == "__main__":
    main()
