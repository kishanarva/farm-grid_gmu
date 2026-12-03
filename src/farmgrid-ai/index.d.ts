import React from 'react';

export interface FarmGridAIChatProps {
  apiBaseUrl?: string;
  storagePrefix?: string;
  enableVoice?: boolean;
  embedded?: boolean;
  compact?: boolean;
  className?: string;
}

export const FarmGridAIChat: React.FC<FarmGridAIChatProps>;
export const FarmGridAIWidget: React.FC<FarmGridAIChatProps>;
