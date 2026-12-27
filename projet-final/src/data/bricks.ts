import type { ComponentType } from "react";
import { FingerprintIcon } from "../components/icons/fingerprint-icon";
import { FrequencyIcon } from "../components/icons/frequency-icon";
import type { IconProps } from "../components/icons/icon";
import { PadlockIcon } from "../components/icons/padlock-icon";
import { ShiftIcon } from "../components/icons/shift-icon";

export type Brick = {
  session: number;
  title: string;
  description: string;
  status: "current" | "planned";
  icon: ComponentType<IconProps>;
};

export const bricks: Brick[] = [
  {
    session: 1,
    title: "Chiffrements classiques",
    description: "César et sa force brute, substitution, transposition par colonnes.",
    status: "current",
    icon: ShiftIcon,
  },
  {
    session: 2,
    title: "Vigenère",
    description: "Chiffrer, déchiffrer, puis retrouver la clé grâce aux fréquences des lettres.",
    status: "planned",
    icon: FrequencyIcon,
  },
  {
    session: 3,
    title: "RSA et SHA-256",
    description: "Fabriquer des clés, casser un petit n, vérifier qu'un fichier n'a pas changé.",
    status: "planned",
    icon: PadlockIcon,
  },
  {
    session: 4,
    title: "Biométrie",
    description: "Comparer une trace partielle à des empreintes digitales et trouver à qui elle est.",
    status: "planned",
    icon: FingerprintIcon,
  },
];
