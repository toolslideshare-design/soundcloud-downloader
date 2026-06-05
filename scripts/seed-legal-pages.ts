import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { LEGAL_PAGE_DEFINITIONS } from "../src/lib/cms/legal-constants";
import { generateDefaultLegalPage } from "../src/lib/cms/legal-templates";

async function main() {
  const dir = path.join(process.cwd(), "data", "legal");
  await mkdir(dir, { recursive: true });

  for (const definition of LEGAL_PAGE_DEFINITIONS) {
    const page = generateDefaultLegalPage(definition.id);
    await writeFile(
      path.join(dir, definition.filename),
      `${JSON.stringify(page, null, 2)}\n`,
      "utf8",
    );
    console.log(`Created ${definition.filename}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
