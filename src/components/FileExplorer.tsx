"use client";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useAddDocument,
  useAddFolder,
  useDeleteDocument,
  useDeleteFolder,
  useDocuments,
  useFolders,
  useUpdateDocument,
  useUpdateFolder,
} from "@/lib/queries";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  ChevronRight,
  Edit,
  File as FileIcon,
  Folder as FolderIcon,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "./ui/button";

type FocusableItem = {
  id: string;
  name: string;
  type: "file" | "folder";
};

function FileExplorer() {
  const [focusedItem, setFocusedItem] = useState<FocusableItem | null>(null);
  const [renamingItem, setRenamingItem] = useState<FocusableItem | null>(null);

  const addFolder = useAddFolder();
  const addDocument = useAddDocument();
  const deleteFolder = useDeleteFolder();
  const deleteDocument = useDeleteDocument();
  const updateFolder = useUpdateFolder();
  const updateDocument = useUpdateDocument();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F2" && focusedItem) {
        setRenamingItem(focusedItem);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusedItem]);

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["folders"] });
    queryClient.invalidateQueries({ queryKey: ["docs"] });
    toast.success("File explorer refreshed");
  };

  const handleAddFolder = (parentId?: string | null) => {
    const name = prompt("Enter folder name:");
    if (name) {
      addFolder.mutate({
        name,
        parentId: parentId ?? focusedItem?.id ?? "",
      });
    }
  };

  const handleAddDocument = async (folderId?: string | null) => {
    const name = prompt("Enter document name:");
    if (name) {
      const newDocs = await addDocument.mutateAsync({
        name,
        folderId: folderId ?? focusedItem?.id ?? "",
        content: "",
      });
      toast.success("Document added");
      navigate({ to: "/docs/$id", params: { id: newDocs.id } });
    }
  };

  const handleRenameSubmit = (newName: string) => {
    if (!renamingItem) return;

    if (renamingItem.type === "folder") {
      updateFolder.mutate({ id: renamingItem.id, name: newName });
    } else {
      updateDocument.mutate({ id: renamingItem.id, name: newName });
    }
    setRenamingItem(null);
  };

  return (
    <div
      className="p-2 h-full"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setFocusedItem(null);
        }
      }}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: <explanation>
      tabIndex={0}
    >
      <TooltipProvider>
        <div className="flex gap-2 mb-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={() => handleAddDocument()}
                size="icon"
                variant="outline"
                className="flex-1"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>New File</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={() => handleAddFolder()}
                size="icon"
                variant="outline"
                className="flex-1"
              >
                <FolderIcon className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>New Folder</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={handleRefresh}
                size="icon"
                variant="outline"
                className="flex-1"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
      <RecursiveFileTree
        parentId={""}
        focusedItem={focusedItem}
        setFocusedItem={setFocusedItem}
        renamingItem={renamingItem}
        setRenamingItem={setRenamingItem}
        onAddFolder={handleAddFolder}
        onAddDocument={handleAddDocument}
        onDeleteFolder={deleteFolder.mutate}
        onDeleteDocument={deleteDocument.mutate}
        onRenameSubmit={handleRenameSubmit}
      />
    </div>
  );
}

function RecursiveFileTree({
  parentId,
  focusedItem,
  setFocusedItem,
  renamingItem,
  setRenamingItem,
  onAddFolder,
  onAddDocument,
  onDeleteFolder,
  onDeleteDocument,
  onRenameSubmit,
}: {
  parentId: string | null;
  focusedItem: FocusableItem | null;
  setFocusedItem: (item: FocusableItem | null) => void;
  renamingItem: FocusableItem | null;
  setRenamingItem: (item: FocusableItem | null) => void;
  onAddFolder: (parentId: string) => void;
  onAddDocument: (folderId: string) => void;
  onDeleteFolder: (id: string) => void;
  onDeleteDocument: (id: string) => void;
  onRenameSubmit: (newName: string) => void;
}) {
  const foldersQuery = useFolders(parentId);
  const documentsQuery = useDocuments(parentId);
  const navigate = useNavigate();

  if (foldersQuery.isLoading || documentsQuery.isLoading) {
    return <div>Loading...</div>;
  }

  const handleRename = (item: FocusableItem) => {
    setFocusedItem(item);
    setRenamingItem(item);
  };

  const handleItemClick = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>,
    item: FocusableItem
  ) => {
    e.stopPropagation();
    setFocusedItem(item);
  };

  return (
    <div className={parentId !== null ? "pl-4" : ""}>
      {foldersQuery.data?.map((folder) => {
        const item = { id: folder.id, name: folder.name, type: "folder" as const };
        const isRenaming = renamingItem?.id === folder.id;
        return (
          <ContextMenu key={folder.id}>
            <ContextMenuTrigger>
              <Collapsible key={folder.id} defaultOpen>
                <CollapsibleTrigger
                  className={`flex items-center gap-2 w-full text-left p-1 rounded ${
                    focusedItem?.id === folder.id
                      ? "bg-gray-700"
                      : "hover:bg-gray-800"
                  }`}
                  onClick={(e) => handleItemClick(e, item)}
                >
                  <ChevronRight className="h-4 w-4 transform transition-transform collapsible-chevron" />
                  <FolderIcon className="h-4 w-4" />
                  {isRenaming ? (
                    <input
                      type="text"
                      defaultValue={folder.name}
                      onBlur={(e) => onRenameSubmit(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter")
                          onRenameSubmit(e.currentTarget.value);
                        if (e.key === "Escape") setRenamingItem(null);
                      }}
                      // biome-ignore lint/a11y/noAutofocus: <explanation>
                      autoFocus
                      className="bg-transparent border border-gray-500 rounded px-1 flex-1"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span>{folder.name}</span>
                  )}
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <RecursiveFileTree
                    parentId={folder.id}
                    focusedItem={focusedItem}
                    setFocusedItem={setFocusedItem}
                    renamingItem={renamingItem}
                    setRenamingItem={setRenamingItem}
                    onAddFolder={onAddFolder}
                    onAddDocument={onAddDocument}
                    onDeleteFolder={onDeleteFolder}
                    onDeleteDocument={onDeleteDocument}
                    onRenameSubmit={onRenameSubmit}
                  />
                </CollapsibleContent>
              </Collapsible>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem onClick={() => onAddFolder(folder.id)}>
                <Plus className="h-4 w-4 mr-2" /> New Folder
              </ContextMenuItem>
              <ContextMenuItem onClick={() => onAddDocument(folder.id)}>
                <Plus className="h-4 w-4 mr-2" /> New File
              </ContextMenuItem>
              <ContextMenuItem onClick={() => handleRename(item)}>
                <Edit className="h-4 w-4 mr-2" /> Rename
              </ContextMenuItem>
              <ContextMenuItem onClick={() => onDeleteFolder(folder.id)}>
                <Trash2 className="h-4 w-4 mr-2" /> Delete
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        );
      })}
      {documentsQuery.data?.map((doc) => {
        const item = { id: doc.id, name: doc.name, type: "file" as const };
        const isRenaming = renamingItem?.id === doc.id;
        return (
          <ContextMenu key={doc.id}>
            <ContextMenuTrigger>
              <div
                key={doc.id}
                className={`flex items-center gap-2 p-1 rounded cursor-pointer ${
                  focusedItem?.id === doc.id
                    ? "bg-gray-700"
                    : "hover:bg-gray-800"
                }`}
                onClick={(e) => {
                  handleItemClick(e, item);
                  navigate({ to: "/docs/$id", params: { id: doc.id } });
                }}
              >
                <FileIcon className="h-4 w-4" />
                {isRenaming ? (
                  <input
                    type="text"
                    defaultValue={doc.name}
                    onBlur={(e) => onRenameSubmit(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter")
                        onRenameSubmit(e.currentTarget.value);
                      if (e.key === "Escape") setRenamingItem(null);
                    }}
                    // biome-ignore lint/a11y/noAutofocus: <explanation>
                    autoFocus
                    className="bg-transparent border border-gray-500 rounded px-1 flex-1"
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span>{doc.name}</span>
                )}
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem onClick={() => handleRename(item)}>
                <Edit className="h-4 w-4 mr-2" /> Rename
              </ContextMenuItem>
              <ContextMenuItem onClick={() => onDeleteDocument(doc.id)}>
                <Trash2 className="h-4 w-4 mr-2" /> Delete
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        );
      })}
    </div>
  );
}

export default FileExplorer;

// Add this to styles.css for the chevron animation
/*
[data-state=open] > .collapsible-chevron {
  transform: rotate(90deg);
}
*/
