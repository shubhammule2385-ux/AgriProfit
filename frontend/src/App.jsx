import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { LanguageProvider } from './context/LanguageContext';
import ToastContainer from './components/ui/ToastContainer';
import LandingPage from './pages/LandingPage';
import FarmerRegistrationPage from './pages/FarmerRegistrationPage';
import LoginPage from './pages/LoginPage';
import FarmerDashboardPage from './pages/FarmerDashboardPage';
import AddProductPage from './pages/AddProductPage';
import MarketPriceComparisonPage from './pages/MarketPriceComparisonPage';
import ProfitComparisonPage from './pages/ProfitComparisonPage';
import ProfitHistoryPage from './pages/ProfitHistoryPage';
import FarmerProfilePage from './pages/FarmerProfilePage';

export default function App() {
  return (
    <AppProvider>
      <LanguageProvider>
        <BrowserRouter>
          <ToastContainer />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/register" element={<FarmerRegistrationPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<FarmerDashboardPage />} />
            <Route path="/add-product" element={<AddProductPage />} />
            <Route path="/edit-product/:id" element={<AddProductPage />} />
            <Route path="/market-prices" element={<MarketPriceComparisonPage />} />
            <Route path="/profit-comparison" element={<ProfitComparisonPage />} />
            <Route path="/profit-history" element={<ProfitHistoryPage />} />
            <Route path="/profit-history/:id" element={<ProfitHistoryPage />} />
            <Route path="/profile" element={<FarmerProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </AppProvider>
  );
}
