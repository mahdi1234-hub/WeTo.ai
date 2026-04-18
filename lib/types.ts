export type SessionUser = {
  sub: string;
  email: string;
  name: string;
};

export type ChatSummary = {
  roomId: string;
  title: string;
  participants: string[];
  preview: string;
  lastMessageAt: number;
  favorite?: boolean;
};

export type ChatMessage = {
  id: string;
  roomId: string;
  author: { id: string; email: string; name: string };
  text: string;
  type: "text" | "emoji" | "gif";
  gifUrl?: string;
  createdAt: number;
};
