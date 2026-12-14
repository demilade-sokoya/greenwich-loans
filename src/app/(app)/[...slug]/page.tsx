import { ManifestPage } from "@/shell/ManifestPage";

// Every signed-in route in routeManifest.ts without a page of its own lands here and shows <ToBeBuilt>.
export default function Page() {
  return <ManifestPage />;
}
