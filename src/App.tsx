import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { TripsHubPage } from './pages/TripsHubPage';
import { TripLayout } from './components/Layout/TripLayout';
import { ItineraryView } from './pages/trip/ItineraryView';
import { StayTransportView } from './pages/trip/StayTransportView';
import { PrepGuideView } from './pages/trip/PrepGuideView';
import { ExploreView } from './pages/trip/ExploreView';
import { PackingView } from './pages/trip/PackingView';
import { BudgetView } from './pages/trip/BudgetView';
import { AppUpdateProvider } from './context/AppUpdateContext';

export function App() {
  return (
    <AppUpdateProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<TripsHubPage />} />
          <Route path="/trip/:tripId" element={<TripLayout />}>
            <Route index element={<ItineraryView />} />
            <Route path="stay" element={<StayTransportView />} />
            <Route path="prep" element={<PrepGuideView />} />
            <Route path="explore" element={<ExploreView />} />
            <Route path="packing" element={<PackingView />} />
            <Route path="budget" element={<BudgetView />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AppUpdateProvider>
  );
}

export default App;
