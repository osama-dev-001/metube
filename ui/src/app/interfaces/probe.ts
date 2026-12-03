export interface ProbeQuality {
  height: number;
  label: string;
  format_id: string;
  ext: string;
  size?: number;
  is_estimate: boolean;
}

export interface ProbeAudio {
  format_id: string;
  ext: string;
  size?: number;
  is_estimate: boolean;
}

export interface ProbeResult {
  status: string;
  msg?: string;
  title?: string;
  uploader?: string;
  duration?: number;
  thumbnail?: string;
  webpage_url?: string;
  qualities?: ProbeQuality[];
  audio?: ProbeAudio | null;
}
