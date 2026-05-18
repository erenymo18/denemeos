import { SpacePlaceholder } from "@/components/shell/SpacePlaceholder";
import { SPACE_BY_ID } from "@/lib/spaces";

export function DashboardSpace() {
  return <SpacePlaceholder space={SPACE_BY_ID.dashboard} />;
}
