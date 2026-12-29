import { HashTool } from "../components/shared/hash-tool";
import { RsaTool } from "../components/shared/rsa-tool";

export function RsaHashPage() {
  return (
    <div className="space-y-20">
      <RsaTool />
      <HashTool />
    </div>
  );
}
