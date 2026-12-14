import fs from "fs";
import path from "path";

function fileExistsSyncSafe(filePath: string) {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
}
export async function downloadHARWithRetries(
  harUrl: string,
  destPath: string,
  retries = 5,
  delay = 5000,
) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(harUrl);

      if (!response.ok) {
        throw new Error(`Failed to fetch HAR. Status: ${response.status}`);
      }

      const harText = await response.text();

      fs.writeFileSync(destPath, harText, "utf8");

      console.log(`HAR file downloaded to ${destPath}`);
      return;
    } catch (err) {
      // console.warn(` Retry ${i + 1} failed. Retrying in ${delay}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw new Error("Failed to download HAR file after multiple retries.");
}
type TagValidationOptions = {
  mustContain?: {
    events?: string[];
    url?: string[];
  };
};

export async function checkAdobeTagsFromUrl(
  harUrl: string,
  options: TagValidationOptions = {},
) {
  const tempPath = path.join(
    __dirname,
    "temp",
    `adobe-session-${Date.now()}.har`,
  );

  try {
    fs.mkdirSync(path.join(__dirname, "temp"), { recursive: true });
    await downloadHARWithRetries(harUrl, tempPath);
    console.log("HAR URL:", harUrl);
    console.log("Temp file:", tempPath);

    const data = fs.readFileSync(tempPath, "utf8");
    const har = JSON.parse(data);

    interface HarEntry {
      request: {
        method: string;
        url: string;
      };
    }

    const adobeCalls = har.log.entries.filter(
    (entry: HarEntry | null) =>
      entry?.request?.method === "GET" &&
      entry.request?.url?.includes("b/ss"),
    );
    if (adobeCalls.length === 0) {
      console.log(" No Adobe Analytics GET requests found.");
      return;
    }

    let tagMatched = false;

    for (const [index, entry] of adobeCalls.entries()) {
      const decodedUrl = decodeURIComponent(entry.request.url);
      const parsed = new URL(decodedUrl);

      const eventsParam = parsed.searchParams.get("events") || "";

      const hasRequiredEvents = (options.mustContain?.events || []).every(
        (event) => eventsParam.includes(event),
      );

      const hasRequiredUrlParts = (options.mustContain?.url || []).every(
        (part) => decodedUrl.toLowerCase().includes(part.toLowerCase()),
      );

      if (hasRequiredEvents && hasRequiredUrlParts) {
        tagMatched = true;
        console.log(`Matched Adobe Analytics tag in request #${index + 1}`);
        console.log(`URL: ${decodedUrl}`);
        break;
      }
    }

    if (!tagMatched) {
       const errorMsg = `No matching Adobe Analytics requests found. 
      Expected Events: ${(options.mustContain?.events || []).join(", ")}
      Expected URL Parts: ${(options.mustContain?.url || []).join(", ")}
      Found ${adobeCalls.length} Adobe requests but none matched all criteria.`;
        throw new Error(errorMsg); 
    }
  }  catch (err) {
      throw err;
  }  finally {
    try {
      if (fileExistsSyncSafe(tempPath)) {
        fs.unlinkSync(tempPath);
      }
    } catch (e) {
      console.warn(`Failed to delete temp file: ${(e as Error).message}`);
    }
  }
}
