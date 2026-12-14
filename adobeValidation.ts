import fs from "fs";
import path from "path";
import { checkAdobeTagsFromUrl } from "./adobeHarValidator";

function getPaths(app: string) {
  return {
    harDir: path.join(__dirname, `../../apps/${app}/har-urls`),
    configPath: path.join(
      __dirname,
      `../../apps/${app}/test-data/adobe-tag-config.json`,
    ),
  };
}

function getEnvList(varName: string): string[] {
  const value = process.env[varName];
  return value ? value.split(",").map((v) => v.trim()) : [];
}

export interface AdobeHarFile {
  configFile: string;
  harFile: string;
}

export function getAdobeHarFiles(app: string): AdobeHarFile[] {
  const { harDir, configPath } = getPaths(app);

  const fileConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));

  if (!fs.existsSync(harDir)) {
    return [];
  }

  const allFilesInDir = fs
    .readdirSync(harDir)
    .filter((file) => file.endsWith(".txt"));

  const filesFromEnv = getEnvList("FILES_TO_VALIDATE");
  console.log(allFilesInDir);
  return (filesFromEnv.length > 0
    ? filesFromEnv
    : Object.keys(fileConfig))
    .map(configFile => {
      const harFile = allFilesInDir.find(f => f.endsWith(configFile));
      return harFile ? { configFile, harFile } : null;
    })
    .filter((item): item is AdobeHarFile => item !== null);
}

export async function validateAdobeHarFile(
  app: string,
  configFile: string,
  harFile: string,
): Promise<void> {
  const { harDir, configPath } = getPaths(app);

  const fileConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));

  const harUrlPath = path.join(harDir, harFile);
  const harUrl = fs.readFileSync(harUrlPath, "utf8").trim();

  const config = fileConfig[configFile];

  console.log(`Validating Adobe tags for: ${harFile}`);


  await checkAdobeTagsFromUrl(harUrl, {
    mustContain: {
      events: config.events,
      url: config.urlParts,
    },
  });

  console.log(`Adobe tag check passed for ${harFile}`);
}