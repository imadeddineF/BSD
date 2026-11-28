import unittest
from cryptobox import (chiffrer, dechiffrer, casser, normaliser, cesar, cesar_dechiffrer,
                       subst, subst_dechiffrer, transpo, transpo_dechiffrer)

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


if __name__ == "__main__":
    unittest.main()
