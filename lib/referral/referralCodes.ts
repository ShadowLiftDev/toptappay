import { appConfig } from "@/src/config/appConfig";

export function makeReferralCode(prefix?: string): string {
  const p = (prefix || appConfig.orgPrefix || "TTP").toUpperCase();
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `${p}-${out}`;
}