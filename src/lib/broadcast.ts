const channel = new BroadcastChannel('markdown-editor-sync');

export interface BroadcastMessage {
  type: 'document-updated';
  docId: string;
  timestamp: number;
}

export function postSyncMessage(message: BroadcastMessage) {
  channel.postMessage(message);
}

export function useSyncChannel(onMessage: (event: MessageEvent<BroadcastMessage>) => void) {
  channel.onmessage = onMessage;
}
