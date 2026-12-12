/**
 * Prefixos de nacionalidade de matrícula (marcas da OACI) por país.
 * Formato: prefixo + sufixo. Usado para gerar matrículas no estilo de cada país.
 */
const PREFIX: Record<string, string> = {
  BR: "PR-", PT: "CS-", US: "N", CA: "C-", MX: "XA-", AR: "LV-", CL: "CC-", CO: "HK-", PE: "OB-",
  EC: "HC-", BO: "CP-", UY: "CX-", PY: "ZP-", VE: "YV-", PA: "HP-", CR: "TI-", GT: "TG-", CU: "CU-",
  DO: "HI", GB: "G-", IE: "EI-", FR: "F-", DE: "D-", ES: "EC-", IT: "I-", NL: "PH-", BE: "OO-",
  CH: "HB-", AT: "OE-", PL: "SP-", CZ: "OK-", HU: "HA-", RO: "YR-", GR: "SX-", TR: "TC-", RU: "RA-",
  UA: "UR-", SE: "SE-", NO: "LN-", DK: "OY-", FI: "OH-", IS: "TF-", AE: "A6-", QA: "A7-", SA: "HZ-",
  IL: "4X-", EG: "SU-", MA: "CN-", ZA: "ZS-", KE: "5Y-", ET: "ET-", NG: "5N-", IN: "VT-", PK: "AP-",
  CN: "B-", HK: "B-", TW: "B-", JP: "JA", KR: "HL", SG: "9V-", MY: "9M-", TH: "HS-", ID: "PK-",
  PH: "RP-C", VN: "VN-", AU: "VH-", NZ: "ZK-", AO: "D2-", MZ: "C9-", CV: "D4-",
};

const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function makeRegistration(country: string, n: number, salt: string): string {
  const p = PREFIX[country] ?? "XA-";
  // gera um sufixo determinístico a partir do número sequencial e da sigla da companhia
  let h = n * 7919 + salt.charCodeAt(0) * 31 + (salt.charCodeAt(1) || 0);
  const letter = () => {
    h = (h * 1103515245 + 12345) & 0x7fffffff;
    return L[h % 26];
  };
  if (p === "N") return `N${100 + (n * 37) % 900}${salt.slice(0, 2).toUpperCase()}`;
  if (p === "JA") return `JA${String(10 + (n % 90)).padStart(2, "0")}${salt.slice(0, 2).toUpperCase()}`;
  if (p === "B-") return `B-${String(1000 + ((n * 613) % 9000))}`;
  if (p === "HL") return `HL${String(7000 + ((n * 97) % 999))}`;
  if (p === "RP-C") return `RP-C${String(1000 + ((n * 211) % 9000))}`;
  if (p === "HI") return `HI${String(1000 + ((n * 131) % 9000))}`;
  return `${p}${letter()}${letter()}${letter()}`;
}
