import type { Metadata } from "next";
import { ArchitectureView } from "@/components/views/architecture-view";

export const metadata: Metadata = { title: "System Architecture" };

export default function ArchitecturePage() {
  return <ArchitectureView />;
}
