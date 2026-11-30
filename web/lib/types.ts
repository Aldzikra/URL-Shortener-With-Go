export type User = {
  id: string;
  username: string;
  email: string;
  created_at?: string;
  updated_at?: string;
};

export type AuthSession = {
  token: string;
  user: User;
};

export type LinkItem = {
  id: string;
  original_url: string;
  short_code: string;
  short_url: string;
  clicks: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
};

export type LinkStatus = "active" | "paused" | "expired";
