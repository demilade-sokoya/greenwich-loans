"use client";

import { notFound, usePathname } from "next/navigation";
import { Suspense } from "react";
import { matchRoute } from "@/app/routeManifest";
import { ToBeBuilt } from "@/components/ToBeBuilt";

function Current() {
  const route = matchRoute(usePathname());
  if (!route) notFound();
  return <ToBeBuilt ids={route.ids} name={route.name} />;
}

/** The page for any route in the manifest that has no page of its own yet. Unknown paths 404. */
export function ManifestPage() {
  return (
    <Suspense fallback={null}>
      <Current />
    </Suspense>
  );
}
