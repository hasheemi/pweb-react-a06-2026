import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { UndoProvider } from './hooks/useUndoDelete';
import AppRoutes from './routes';

export default function App() {
  return (
    <AppProvider>
      <UndoProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </UndoProvider>
    </AppProvider>
  );
}
