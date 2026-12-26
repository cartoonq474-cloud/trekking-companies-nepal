import fs from "node:fs";
import path from "node:path";
import { loadDataset } from "../src/lib/data/repository";
import { buildOpenDatasetExports, toCsv } from "../src/lib/data/research";

function main() {
  const dataset = loadDataset();
  const { operators, packages } = buildOpenDatasetExports(dataset);

  const outDir = path.join(process.cwd(), "public", "datasets");
  fs.mkdirSync(outDir, { recursive: true });

  const opsCsvPath = path.join(outDir, "tcn-operators-2027.csv");
  const opsJsonPath = path.join(outDir, "tcn-operators-2027.json");
  const pkgCsvPath = path.join(outDir, "tcn-packages-2027.csv");
  const pkgJsonPath = path.join(outDir, "tcn-packages-2027.json");

  fs.writeFileSync(opsCsvPath, toCsv(operators), "utf8");
  fs.writeFileSync(opsJsonPath, `${JSON.stringify(operators, null, 2)}\n`, "utf8");
  fs.writeFileSync(pkgCsvPath, toCsv(packages), "utf8");
  fs.writeFileSync(pkgJsonPath, `${JSON.stringify(packages, null, 2)}\n`, "utf8");

  console.log("=== TCN Open Data Export Summary ===");
  console.log(`Operators exported: ${operators.length} (${opsCsvPath}, ${opsJsonPath})`);
  console.log(`Packages exported:  ${packages.length} (${pkgCsvPath}, ${pkgJsonPath})`);
}

main();
