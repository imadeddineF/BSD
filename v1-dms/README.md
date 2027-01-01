# CryptoBox

Groupe 47. Fait en Python 3, sans bibliothèque externe (sauf OpenCV pour l'enquête, imposé par l'énoncé).

- `cryptobox.py` : tout l'outil (TP1 : César, substitution, transposition ; TP2 : Vigenère et casseur ; TP3 : RSA jouet et SHA-256)
- `enquete.py` : l'enquête « L'interro a fuité » (comparaison d'empreintes + Vigenère)
- `test_cryptobox.py` : quelques tests
- `sujet/` : les textes chiffrés (TP2 et message de l'enquête)
- `empreintes/` : la trace (`trace.png`) et un dossier par team (`team35/team35_ORCHIDEE.png`)

Tests : `python3 -m unittest`

# TP1 - César, substitution, transposition

## Utilisation

```
python3 cryptobox.py cesar 3 BONJOUR              # ERQMRXU
python3 cryptobox.py cesar -3 ERQMRXU             # BONJOUR
python3 cryptobox.py brute ERQMRXU                # les 25 cles
python3 cryptobox.py subst QWERTYUIOPASDFGHJKLZXCVBNM ATTAQUE     # QZZQJXT
python3 cryptobox.py unsubst QWERTYUIOPASDFGHJKLZXCVBNM QZZQJXT   # ATTAQUE
python3 cryptobox.py transpo PORTE RENDEZVOUSAMIDI      # ESIEVMRZANOIDUD
python3 cryptobox.py untranspo PORTE ESIEVMRZANOIDUD    # RENDEZVOUSAMIDI
```

Le texte est d'abord mis en majuscules, sans accents ni espaces (A à Z seulement).

## Comment ça marche

**César** : `C = (M + k) mod 26`, et pour déchiffrer on fait la même chose avec `-k`. La force brute essaie juste k = 1 à 25 et affiche tout. On repère la bonne clé à l'œil, c'est la seule qui donne un texte lisible.

**Substitution** : la clé est un alphabet de 26 lettres (vérifié : 26 lettres, toutes différentes). Pour chiffrer, A devient `cle[0]`, B devient `cle[1]`... Pour déchiffrer, on cherche la position de la lettre dans la clé : `ALPHA[cle.index(c)]`.

**Transposition par colonnes** :
- chiffrer : on écrit le message en lignes de la longueur du mot-clé, on complète la dernière ligne avec des X, puis on lit les colonnes de haut en bas dans l'ordre alphabétique des lettres du mot-clé (si une lettre apparaît deux fois, celle de gauche passe d'abord).
- déchiffrer : chaque colonne fait `len(texte) / len(mot)` lettres. On redécoupe le texte en colonnes dans le même ordre alphabétique, on les remet à leur place, puis on relit ligne par ligne.

Exemple avec PORTE : l'ordre alphabétique est E(5) O(2) P(1) R(3) T(4).

```
P O R T E
R E N D E
Z V O U S
A M I D I
```
Colonne E = ESI, O = EVM, P = RZA, R = NOI, T = DUD, ce qui donne ESIEVMRZANOIDUD.

## Le challenge (binôme 47)

Message : `CJFXMVWXAF`, chiffré dans l'ordre César (k inconnu), substitution (`ZXSNGVLTHMUCKQYAEWOFIJPRBD`), transposition (`FRUIT`). On retire les couches à l'envers :

```
$ python3 cryptobox.py untranspo FRUIT CJFXMVWXAF
CMAFWJVFXX
$ python3 cryptobox.py unsubst ZXSNGVLTHMUCKQYAEWOFIJPRBD CMAFWJVFXX
LJPTRVFTBB
$ python3 cryptobox.py brute LJPTRVFTBB
1 KIOSQUESAA      <- la seule lisible
2 JHNRPTDRZZ
3 IGMQOSCQYY
...
```

k = 1, message `KIOSQUES` (+ les X de remplissage). Flag : **BSD{KIOSQUES}**

# TP2 - Vigenère

## Utilisation

```
python3 cryptobox.py chiffrer CLE "ATTAQUE A L'AUBE"
python3 cryptobox.py dechiffrer TP "EP VAX, 14W"
python3 cryptobox.py casser @sujet/casseur.txt 10
python3 cryptobox.py casser @sujet/bonus.txt
```

`@fichier` permet de lire le texte dans un fichier. Si on ne donne pas la longueur à `casser`, il essaie de 2 à 10.

Tests : `python3 -m unittest`

## Partie A

Chaque lettre est décalée de la valeur de la lettre de clé (A=0, B=1...) :
- chiffrer : `(p + k) mod 26`
- déchiffrer : `(c - k) mod 26`

Avant ça on met le texte en majuscules et on enlève les accents (`unicodedata.normalize("NFD")` sépare la lettre de l'accent, puis on supprime l'accent). Les espaces, chiffres et la ponctuation sont recopiés sans changement, et on n'avance dans la clé que quand on chiffre une lettre. Par exemple pour `LA CLE, 14H` avec `TP`, le H est chiffré avec le P.

## Partie B

En français la lettre la plus fréquente est le E. Pour une clé de longueur L :

1. on garde seulement les lettres du texte
2. on fait L colonnes : `lettres[0::L]`, `lettres[1::L]`... Chaque colonne a été chiffrée avec la même lettre de clé, c'est donc juste un César
3. dans chaque colonne on cherche la lettre la plus fréquente, qui correspond à un E
4. décalage = lettre - E (mod 26), ce qui donne la lettre de la clé
5. on met les L lettres bout à bout et on déchiffre pour vérifier

Ça marche pour n'importe quel texte français assez long, pas seulement celui du sujet (le test `test_casseur` le vérifie sur un autre texte).

### Bonus (longueur inconnue)

On essaie L de 2 à 10. Pour chaque L on casse puis on déchiffre, et on compare les fréquences obtenues avec celles du français avec un khi-deux :

`somme de (observé - attendu)² / attendu`

Plus c'est petit, plus ça ressemble à du français. On prend le plus petit L qui passe sous le seuil, parce qu'un multiple de la bonne longueur marche aussi.

```
2 YD 11736.7
3 AFS 6436.9
4 ODYD 11514.7
5 HSSAO 22642.9
6 AFSKYD 100.4    <- lisible
7 YOOSOSD 20117.8
...
```

## Résultats

- Étape 1 : `LCZILXYU` avec la clé `FAPNSG` donne **GCKVTRTU**
- Étape 2 (L = 10) : clé **QYIRUEIUPN**
- Bonus : clé **AFSKYD**, longueur 6

# TP3 - RSA jouet et empreintes SHA-256

## Utilisation

```
python3 cryptobox.py rsacles 5 11 3                  # n = 55, phi = 40, d = 27
python3 cryptobox.py rsachiffrer 55 3 9              # 14
python3 cryptobox.py rsadechiffrer 55 27 14          # 9
python3 cryptobox.py rsachiffrer 55 3 BSD            # 1 2 27
python3 cryptobox.py rsacasser 4343 23 "857 3112 2571 2275 3152 3249 2571 1542"
python3 cryptobox.py sha abc
python3 cryptobox.py shafichier sujet/bonus.txt
python3 cryptobox.py comparer fichier1 fichier2      # identiques ou modifies
python3 cryptobox.py motdepasse 8052c48d...          # force brute AAAA -> ZZZZ
```

`rsachiffrer` chiffre des nombres si on lui donne des chiffres (`9`, `1 2 3`), sinon les lettres d'un mot (A = 0 ... Z = 25, une lettre = un nombre). `rsadechiffrer` et `rsacasser` affichent les nombres puis le mot.

## Partie A : RSA jouet

Tout est codé à la main, sans `pow(m, e, n)` ni bibliothèque RSA.

- **Clés** (`rsa_cles`) : `n = p × q`, `φ = (p − 1)(q − 1)`. On refuse `n <= 25`, sinon deux lettres pourraient donner le même nombre.
- **Vérifier e** (`verif_e`) : on essaie k = 2 à e ; si un k divise à la fois e et φ, la clé n'est pas valable (d n'existerait pas).
- **Trouver d** (`trouver_d`) : on essaie d = 1, 2, 3... jusqu'à `(e × d) mod φ = 1`.
- **puissance_mod(m, e, n)** : `r = 1`, puis e fois `r = (r × m) mod n`. On réduit modulo n à chaque tour pour que les nombres restent petits (sinon 9^27 aurait déjà 26 chiffres). C'est lent pour un vrai RSA (e et d ont des centaines de chiffres), mais ici d vaut au plus quelques milliers.
- **Chiffrer** : `c = m^e mod n`. **Déchiffrer** : `m = c^d mod n`. Ça marche parce que `e × d = 1 mod φ`, donc `m^(e×d) = m mod n` (théorème d'Euler).

**Casser RSA** (`rsa_casser`) : avec seulement `(n, e)`, on cherche un diviseur de n en essayant 2, 3, 4... (`factoriser`). Pas besoin d'aller plus loin que √n : si n = p × q avec p ≤ q, alors p ≤ √n. On a alors p, q, donc φ, puis d comme avant. Ici n = 4343 se casse en 42 essais. Un vrai n fait 2048 bits (environ 617 chiffres) : personne ne sait le factoriser, c'est ce qui protège RSA.

## Partie B : empreintes SHA-256

On utilise `hashlib`, la bibliothèque standard de Python.

- **Texte** (`sha_texte`) : le texte est encodé en UTF-8 puis haché. `abc`, le texte vide et `BSD` donnent bien les empreintes de l'énoncé (vérifié dans `test_sha`).
- **Fichier** (`sha_fichier`) : ouvert en binaire (`"rb"`) et lu par blocs de 64 Ko, pour qu'un gros fichier ne soit pas chargé d'un coup en mémoire.
- **Comparer** (`fichiers_identiques`) : deux fichiers sont identiques si leurs empreintes sont égales. Changer un seul octet change toute l'empreinte (`abc` et `abd` n'ont rien en commun).

**Bonus, mot de passe** (`trouver_mot_de_passe`) : SHA-256 ne se déchiffre pas, mais on peut tout essayer. On génère AAAA, AAAB... ZZZZ avec `itertools.product`, soit 26⁴ = 456 976 mots, on hache chacun et on garde celui qui a la même empreinte. Tout le parcours prend environ 0,2 s : un mot de passe de 4 lettres ne protège rien.

## Le challenge (groupe 47)

**Flag RSA**, avec la clé privée n = 17869, d = 14077 :

```
$ python3 cryptobox.py rsadechiffrer 17869 14077 "3125 9151 8206 13913 13323 9151 10919 230"
5 25 17 13 18 25 24 11
FZRNSZYL
```

**Flag casse RSA**, avec seulement la clé publique n = 4343, e = 23 :

```
$ python3 cryptobox.py rsacasser 4343 23 "857 3112 2571 2275 3152 3249 2571 1542"
p = 43  q = 101  phi = 4200  d = 3287
13 4 3 2 23 14 3 7
NEDCXODH
```

Vérification : 23 × 3287 = 75601 = 18 × 4200 + 1.

**Bonus, mot de passe** :

```
$ python3 cryptobox.py motdepasse 8052c48dbe9c171dee9a554ccb7b4cd1abad8052a41eff115f496e82347949b9
CAPA
```

## Résultats

- Flag RSA : **BSD{FZRNSZYL}**
- Flag casse RSA : **BSD{NEDCXODH}**
- Bonus : **BSD{CAPA}**

# Enquête - L'interro a fuité

## Utilisation

```
pip3 install -r requirements.txt            # OpenCV
python3 enquete.py                          # scores de tous les suspects, coupable, message déchiffré
python3 enquete.py annoter team35_ORCHIDEE.png   # bonus : image annotée dans empreintes/team35/
```

Les suspects sont les images `empreintes/teamXX/teamXX_CLE.png` (un dossier par team) : le nom de l'image donne la clé (`team35_ORCHIDEE.png` -> `ORCHIDEE`). On a rassemblé notre carnet (teams 15, 34, 36, 47, 48) et les carnets partagés par les autres teams sur Discord : 25 empreintes.

## Comment ça marche

1. **Score** (`comparer`) : c'est le programme de l'énoncé. On réduit la trace et l'empreinte de moitié, on tourne la trace de -60° à +60° par pas de 3°, on garde seulement le centre de la trace (le fond gris de la clé USB fausserait le score) et on le cherche dans l'empreinte avec `cv2.matchTemplate` (`TM_CCOEFF_NORMED`, score entre -1 et 1). On garde le meilleur score, et en plus l'angle et la position pour l'annotation.
2. **Décision** : on trie les suspects par score. Seuil utilisé : **0,60**. Si le meilleur dépasse 0,60, c'est le coupable ; on prend le plus haut (pas juste le premier au-dessus du seuil), à cause du faux jumeau. Si personne ne dépasse 0,60, c'est un faux doigt : réponse `INCONNU`.
3. **Déchiffrement** : la clé du coupable déchiffre `sujet/message.txt` avec le Vigenère du TP2 (`dechiffrer` de `cryptobox.py`).

## Tableau des scores (seuil 0,60)

| Suspect | Score | |
|---|---|---|
| Team 35 · ORCHIDEE | **0.691** | **coupable** |
| Team 15 · MUSCADE | 0.351 | faux jumeau |
| Team 26 · MYRTILLE | 0.341 | |
| Team 23 · CERISIER | 0.334 | |
| Team 48 · TILLEUL | 0.325 | |
| Team 9 · CANNELLE | 0.324 | |
| Team 34 · GLYCINE | 0.324 | |
| Team 10 · LAVANDE | 0.317 | |
| Team 2 · SAFRAN | 0.313 | |
| Team 39 · BOULEAU | 0.313 | |
| Team 20 · POIVRIER | 0.306 | |
| Team 44 · EBENE | 0.305 | |
| Team 42 · SEQUOIA | 0.304 | |
| Team 47 · HETRE (nous) | 0.304 | |
| Team 24 · NOYER | 0.304 | |
| Team 22 · PECHER | 0.302 | |
| Team 5 · MENTHE | 0.301 | |
| Team 13 · GINGEMBRE | 0.300 | |
| Team 21 · AMANDE | 0.299 | |
| Team 51 · CUMIN | 0.296 | |
| Team 3 · TAMARIN | 0.296 | |
| Team 38 · ERABLE | 0.293 | |
| Team 40 · PEUPLIER | 0.287 | |
| Team 49 · PIMENT | 0.285 | |
| Team 36 · SAPIN | 0.263 | |

```
$ python3 enquete.py
seuil : 0.6
team35_ORCHIDEE.png    0.691  COUPABLE
team15_MUSCADE.png     0.351
...
coupable : team35_ORCHIDEE.png cle ORCHIDEE
NON, JE NE VOUS DONNERAI PAS LE VRAI SUJET.
BELLE ENQUETE QUAND MEME ! LE CODE EST
FRAISE.
```

## Le piège rencontré : le faux jumeau

Notre carnet ne contenait pas le coupable : les 5 scores étaient tous sous 0,60 (le meilleur, MUSCADE, à 0,351). Sans les carnets des autres teams, on aurait conclu « faux doigt » et répondu `INCONNU`, ce qui était faux.

Le faux jumeau est **Team 15 · MUSCADE** : à l'œil, son empreinte ressemble beaucoup à celle d'ORCHIDEE (même boucle, même sens des crêtes), et c'est le deuxième score. Mais le score ne regarde pas la forme générale : il compare la trace pixel par pixel, à la bonne position et au bon angle. Les crêtes de MUSCADE ne tombent pas exactement au même endroit, donc le score reste à 0,351, loin du seuil. ORCHIDEE, lui, passe à **0,691** (angle -33°) : c'est le seul au-dessus de 0,60, et l'écart avec le deuxième (0,34) ne laisse aucun doute. Ce n'est pas un faux doigt, puisqu'un suspect dépasse le seuil.

## Empreinte du coupable annotée (bonus)

Le cadre rouge montre où la trace a été prise sur l'empreinte d'ORCHIDEE (position et angle du meilleur score de `matchTemplate`, remis à la taille réelle) :

![Empreinte ORCHIDEE annotée](empreintes/team35/annote_team35_ORCHIDEE.png)

## Résultat

Coupable : **Team 35, clé ORCHIDEE**. Code : **BSD{FRAISE}**

Vérification indépendante : `python3 enquete.py casser` retrouve la même clé sans empreinte, en cherchant « LE CODE EST » dans le chiffré. Mais seule la comparaison d'empreintes prouve que la trace appartient bien à ORCHIDEE.
