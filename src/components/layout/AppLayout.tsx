import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ManualApplicationForm } from '../form/ManualApplicationForm';
import { ConflictBanner } from '../applications/ConflictBanner';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppLayout() {
  const { isFormOpen, closeForm } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-svh bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="min-h-svh lg:pl-64">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
        <ConflictBanner />

        <main className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <Outlet />
        </main>
      </div>

      <ManualApplicationForm open={isFormOpen} onClose={closeForm} />
    </div>
  );
}
