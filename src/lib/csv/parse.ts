import Papa from "papaparse";
import type { RawCsvRow } from "./normalize";

export function parseCsv(text: string): RawCsvRow[] {
  const result = Papa.parse<RawCsvRow>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });
  return result.data;
}
