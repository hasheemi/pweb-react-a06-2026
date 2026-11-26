import { Route, Routes } from 'react-router-dom';
import { WarRoomPage } from './components/applications/WarRoomPage';
import { OfferComparatorPage } from './components/compare/OfferComparatorPage';
import { ApplicationDetailPage } from './components/detail/ApplicationDetailPage';
import { ExplorePage } from './components/explore/ExplorePage';
import { AppLayout } from './components/layout/AppLayout';
import { NotFoundPage } from './components/NotFoundPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<ExplorePage />} />
        <Route path="applications" element={<WarRoomPage />} />
        <Route path="applications/:id" element={<ApplicationDetailPage />} />
        <Route path="compare" element={<OfferComparatorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
