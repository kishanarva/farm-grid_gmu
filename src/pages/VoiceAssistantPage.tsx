import React from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { FarmGridAIChat } from '../farmgrid-ai';

export const VoiceAssistantPage: React.FC = () => {
  return (
    <DashboardLayout title="FarmGrid AI Assistant">
      <div data-no-translate="true" className="w-full">
        <FarmGridAIChat
          apiBaseUrl=""
          enableVoice={true}
          embedded={true}
          className="!h-[calc(100vh-140px)] min-h-[600px]"
        />
      </div>
    </DashboardLayout>
  );
};
