import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DashboardProvider } from './context/DashboardContext';
import { Layout } from './components/Layout';
import { Overview } from './pages/Overview';
import { ModuleDetail } from './pages/ModuleDetail';
import './App.css';

function App() {
  return (
    <DashboardProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/module/:id" element={<ModuleDetail />} />
            {/* Catch-all route to redirect back to overview */}
            <Route path="*" element={<Overview />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </DashboardProvider>
  );
}

export default App;
