import { createHash } from "node:crypto";
import { resolve } from "node:path";

const draftProtocol = 1;

export function editorIdentity(root, output) {
  return createHash("sha256")
    .update(JSON.stringify([resolve(root), resolve(output), draftProtocol]))
    .digest("hex");
}
