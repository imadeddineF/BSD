# CryptoBox

Groupe 47. Fait en Python 3, sans bibliothèque externe.

- `cryptobox.py` : tout l'outil (TP1 : César, substitution, transposition ; TP2 : Vigenère et casseur)
- `test_cryptobox.py` : quelques tests
- `sujet/` : les textes chiffrés du TP2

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
