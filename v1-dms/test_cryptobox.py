import os
import tempfile
import unittest
from cryptobox import (chiffrer, dechiffrer, casser, normaliser, cesar, cesar_dechiffrer,
                       subst, subst_dechiffrer, transpo, transpo_dechiffrer,
                       puissance_mod, verif_e, rsa_cles, rsa_chiffrer, rsa_dechiffrer,
                       mot_en_nombres, nombres_en_mot, rsa_casser, sha_texte, sha_fichier,
                       fichiers_identiques, trouver_mot_de_passe)

TEXTE = (
    "Le chiffre de Vigenère est un système de chiffrement par substitution "
    "polyalphabétique. Pendant longtemps, on l'a cru incassable, et on le "
    "surnommait le chiffre indéchiffrable. Pourtant, quand le texte est assez "
    "long, les fréquences des lettres trahissent la clé : dans chaque colonne, "
    "la lettre la plus fréquente correspond presque toujours à un E, parce que "
    "le E est de loin la lettre la plus utilisée dans la langue française. "
    "Il suffit alors de calculer le décalage entre cette lettre et le E pour "
    "retrouver chaque lettre de la clé, puis de vérifier que le texte déchiffré "
    "est bien lisible. Cette méthode a été décrite par Charles Babbage puis "
    "publiée par Friedrich Kasiski au dix-neuvième siècle."
)


class TestsTP1(unittest.TestCase):
    def test_cesar(self):
        self.assertEqual(cesar("BONJOUR", 3), "ERQMRXU")
        self.assertEqual(cesar_dechiffrer("ERQMRXU", 3), "BONJOUR")

    def test_subst(self):
        cle = "QWERTYUIOPASDFGHJKLZXCVBNM"
        self.assertEqual(subst("ATTAQUE", cle), "QZZQJXT")
        self.assertEqual(subst_dechiffrer("QZZQJXT", cle), "ATTAQUE")

    def test_transpo(self):
        self.assertEqual(transpo("RENDEZVOUSAMIDI", "PORTE"), "ESIEVMRZANOIDUD")
        self.assertEqual(transpo_dechiffrer("ESIEVMRZANOIDUD", "PORTE"), "RENDEZVOUSAMIDI")
        self.assertEqual(transpo("BONJOUR", "FRUIT"), "BUJXOROXNX")  # complete avec des X


class Tests(unittest.TestCase):
    def test_exemples(self):
        self.assertEqual(chiffrer("ATTAQUE A L'AUBE", "CLE"), "CEXCBYG L P'CFFG")
        self.assertEqual(chiffrer("LA CLE, 14H", "TP"), "EP VAX, 14W")
        self.assertEqual(dechiffrer("EP VAX, 14W", "TP"), "LA CLE, 14H")

    def test_accents(self):
        self.assertEqual(normaliser("Clé à l'école"), "CLE A L'ECOLE")

    def test_casseur(self):
        for cle in ["SOLEIL", "BSD", "CRYPTO"]:
            self.assertEqual(casser(chiffrer(TEXTE, cle), len(cle)), cle)


class TestsTP3(unittest.TestCase):
    def test_cles(self):
        self.assertEqual(rsa_cles(5, 11, 3), (55, 40, 27))
        self.assertEqual(rsa_cles(61, 53, 17), (3233, 3120, 2753))
        self.assertFalse(verif_e(4, 40))  # 2 divise 4 et 40
        with self.assertRaises(ValueError):
            rsa_cles(2, 3, 5)  # n = 6, trop petit pour 26 lettres

    def test_rsa(self):
        self.assertEqual(puissance_mod(9, 3, 55), 14)
        self.assertEqual(rsa_dechiffrer([14], 27, 55), [9])
        self.assertEqual(rsa_chiffrer(mot_en_nombres("BSD"), 3, 55), [1, 2, 27])
        self.assertEqual(rsa_chiffrer([65], 17, 3233), [2790])
        c = rsa_chiffrer(mot_en_nombres("KIOSQUES"), 17, 3233)
        self.assertEqual(nombres_en_mot(rsa_dechiffrer(c, 2753, 3233)), "KIOSQUES")

    def test_casser(self):
        self.assertEqual(rsa_casser(3233, 17), (53, 61, 3120, 2753))

    def test_sha(self):
        self.assertEqual(sha_texte("abc"),
                         "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")
        self.assertEqual(sha_texte(""),
                         "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")
        self.assertEqual(sha_texte("BSD"),
                         "49d9777da612e1f4e9269fa9f93ea324a66f9dcc7722ad812de124ef3f266d93")

    def test_fichiers(self):
        with tempfile.TemporaryDirectory() as dossier:
            chemins = [os.path.join(dossier, nom) for nom in ("a.txt", "b.txt", "c.txt")]
            for chemin, contenu in zip(chemins, [b"abc", b"abc", b"abd"]):
                with open(chemin, "wb") as f:
                    f.write(contenu)
            self.assertEqual(sha_fichier(chemins[0]), sha_texte("abc"))
            self.assertTrue(fichiers_identiques(chemins[0], chemins[1]))
            self.assertFalse(fichiers_identiques(chemins[0], chemins[2]))

    def test_mot_de_passe(self):
        self.assertEqual(trouver_mot_de_passe(sha_texte("BSDX")), "BSDX")


if __name__ == "__main__":
    unittest.main()
