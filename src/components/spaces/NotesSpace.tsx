import { SpacePlaceholder } from "@/components/shell/SpacePlaceholder";
import { SPACE_BY_ID } from "@/lib/spaces";

export function NotesSpace() {
  return <SpacePlaceholder space={SPACE_BY_ID.notes} />;
}
