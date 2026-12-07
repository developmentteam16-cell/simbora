"use client";
import { useState } from "react";
import { business } from "./business";

type BusinessSettings = typeof business & { name: string; address: string; websiteName: string };
export function useBusinessSettings(): BusinessSettings {
  const [settings] = useState<BusinessSettings>({ ...business, name: "Sembora Group", address: "", websiteName: "Sembora Group" });
  return settings;
}
