const SUSPECTS = [
  "team15_MUSCADE.png",
  "team34_GLYCINE.png",
  "team36_SAPIN.png",
  "team47_HETRE.png",
  "team48_TILLEUL.png",
];

export const fingerprintExamples = [
  {
    label: "Exemple avec coupable",
    trace: "trace-exemple.png",
    suspects: SUSPECTS,
    message: "YIGUIG-ZHLW H PT SMIPBFXOIJLI, ZEECI 12, H 18L. TGTVVMVD SE VCI.",
  },
  {
    label: "Trace du TP 4",
    trace: "trace-tp.png",
    suspects: SUSPECTS,
    message:
      "BFP, QM QI ZCLU KWQRIFRK WIV PI JICP AXNIH. SGSTH IRELGAM TYEBU OLUH ! PI QFFL MVX JFRKZM.",
  },
];

export type FingerprintExample = (typeof fingerprintExamples)[number];

export async function fetchExampleFile(name: string) {
  const response = await fetch(`/exemple/${name}`);
  if (!response.ok) throw new Error(`Impossible de charger ${name}.`);
  return new File([await response.blob()], name);
}
