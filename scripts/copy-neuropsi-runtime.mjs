import { mkdir, copyFile } from "node:fs/promises";

await mkdir("dist/neuropsi", { recursive: true });
await copyFile("server/neuropsi/decision_engine.py", "dist/neuropsi/decision_engine.py");
