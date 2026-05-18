import { SpacePlaceholder } from "@/components/shell/SpacePlaceholder";
import { SPACE_BY_ID } from "@/lib/spaces";

export function WorkspaceSpace() {
  return <SpacePlaceholder space={SPACE_BY_ID.workspace} />;
}
