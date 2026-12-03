import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { SidebarVoiceProvider } from './context/SidebarVoiceContext';
import { syncFromSupabase } from './utils/session';
import { LandingPage } from './pages/LandingPage';
import { EquipmentListingPage } from './pages/EquipmentListingPage';
import { EquipmentDetailsPage } from './pages/EquipmentDetailsPage';
import { AuthPortalPage } from './pages/AuthPortalPage';
import { FarmerDashboardPage } from './pages/FarmerDashboardPage';
import { RequestResourcePage } from './pages/RequestResourcePage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { SmartPriorityQueuePage } from './pages/SmartPriorityQueuePage';
import { ExplainableAIPage } from './pages/ExplainableAIPage';
import { ConflictDetectionPage } from './pages/ConflictDetectionPage';
import { ScheduleHealingPage } from './pages/ScheduleHealingPage';
import { MasterSchedulePage } from './pages/MasterSchedulePage';
import { AIInsightsPage } from './pages/AIInsightsPage';
import { VoiceAssistantPage } from './pages/VoiceAssistantPage';
import { WeatherAnalysisPage } from './pages/WeatherAnalysisPage';
import { BookingsPage } from './pages/BookingsPage';
import { BookingStatusPage } from './pages/BookingStatusPage';
import { PaymentsPage } from './pages/PaymentsPage';

export function App() {
  useEffect(() => {
    void syncFromSupabase();
  }, []);

  return (
    <LanguageProvider>
      <BrowserRouter>
        <SidebarVoiceProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/equipment" element={<EquipmentListingPage />} />
            <Route path="/equipment/:id" element={<EquipmentDetailsPage />} />
            <Route path="/farmer-equipment" element={<EquipmentListingPage inDashboard />} />
            <Route path="/farmer-equipment/:id" element={<EquipmentDetailsPage inDashboard />} />
            <Route path="/auth" element={<AuthPortalPage />} />
            <Route path="/farmer-dashboard" element={<FarmerDashboardPage />} />
            <Route path="/request-resource" element={<RequestResourcePage />} />
            <Route path="/owner-dashboard" element={<OwnerDashboardPage />} />
            <Route path="/admin-dashboard" element={<AdminDashboardPage />} />
            <Route path="/priority-queue" element={<SmartPriorityQueuePage />} />
            <Route path="/explainable-ai" element={<ExplainableAIPage />} />
            <Route path="/conflict-detection" element={<ConflictDetectionPage />} />
            <Route path="/schedule-healing" element={<ScheduleHealingPage />} />
            <Route path="/master-schedule" element={<MasterSchedulePage />} />
            <Route path="/ai-insights" element={<AIInsightsPage />} />
            <Route path="/voice-assistant" element={<VoiceAssistantPage />} />
            <Route path="/weather-analysis" element={<WeatherAnalysisPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/booking-status" element={<BookingStatusPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SidebarVoiceProvider>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;

