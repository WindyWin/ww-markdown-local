import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronsRight } from "lucide-react";
import FileExplorer from "./FileExplorer";

export function CollapsibleFileExplorer() {
  return (
    <Collapsible defaultOpen>
      <CollapsibleTrigger>
        <ChevronsRight />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <FileExplorer />
      </CollapsibleContent>
    </Collapsible>
  );
}
