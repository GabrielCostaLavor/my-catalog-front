import SelectWorkspaceContent from "@/domains/auth/components/select-workspace-content";
import { BaseContextProvider } from "@/shared/contexts/base-context";

export default function SelectWorkspace() {
  return (
    <BaseContextProvider>
      <SelectWorkspaceContent />
    </BaseContextProvider>
  );
}
