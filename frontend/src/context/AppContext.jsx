import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  calculateProfitComparison,
  getCropImage,
} from '../data/demoData';
import {
  createProductApi,
  deleteProductApi,
  fetchMyProductsApi,
  updateProductApi,
} from '../utils/productApi';

const AppContext = createContext(null);

const STORAGE_KEY_TOKEN = 'agriprofit_auth_token_v1';
const STORAGE_KEY_FARMER = 'agriprofit_auth_farmer_v1';

function readStoredFarmer() {
  try {
    const token = localStorage.getItem(STORAGE_KEY_TOKEN);
    const saved = localStorage.getItem(STORAGE_KEY_FARMER);
    if (!token || !saved) return null;
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

function normalizeProduct(doc) {
  const locationParts = [doc.village, doc.district, doc.state].filter(Boolean);
  const quality = doc.quality || 'Grade A';
  return {
    id: doc.id,
    farmerId: doc.farmerId,
    cropKey: doc.cropName,
    cropName: doc.cropName,
    variety: quality,
    quantity: doc.quantity,
    unit: doc.unit || 'quintal',
    quality,
    grade: quality,
    harvestDate: doc.harvestDate ? String(doc.harvestDate).slice(0, 10) : '',
    state: doc.state || '',
    district: doc.district || '',
    village: doc.village || '',
    location: locationParts.join(', '),
    expectedPrice: doc.expectedPrice ?? '',
    status: doc.status || 'available',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    image: getCropImage(doc.cropName),
  };
}

export function AppProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_TOKEN) || '';
    } catch {
      return '';
    }
  });

  const [farmer, setFarmer] = useState(readStoredFarmer);
  const [crops, setCrops] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState('');
  const [selectedCropId, setSelectedCropId] = useState('');
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      if (token && farmer) {
        localStorage.setItem(STORAGE_KEY_TOKEN, token);
        localStorage.setItem(STORAGE_KEY_FARMER, JSON.stringify(farmer));
      } else {
        localStorage.removeItem(STORAGE_KEY_TOKEN);
        localStorage.removeItem(STORAGE_KEY_FARMER);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [token, farmer]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logout = useCallback(() => {
    setToken('');
    setFarmer(null);
    setCrops([]);
    setSelectedCropId('');
    setProductsError('');
    showToast('You have been logged out.', 'info');
  }, [showToast]);

  const refreshProducts = useCallback(async () => {
    if (!token) {
      setCrops([]);
      setSelectedCropId('');
      setProductsError('');
      setProductsLoading(false);
      return [];
    }

    setProductsLoading(true);
    setProductsError('');
    try {
      const data = await fetchMyProductsApi(token);
      const list = Array.isArray(data.products)
        ? data.products.map(normalizeProduct)
        : [];
      setCrops(list);
      setSelectedCropId((prev) => {
        if (prev && list.some((c) => c.id === prev)) return prev;
        return list[0]?.id || '';
      });
      return list;
    } catch (err) {
      if (err.status === 401) {
        setToken('');
        setFarmer(null);
        setCrops([]);
        setSelectedCropId('');
        showToast('Session expired. Please sign in again.', 'error');
      } else {
        const msg = err.message || 'Could not load your products.';
        setProductsError(msg);
      }
      return [];
    } finally {
      setProductsLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const setAuthSession = useCallback(
    (authToken, farmerProfile) => {
      setToken(authToken);
      setFarmer(farmerProfile);
      showToast(`Welcome back, ${farmerProfile.fullName}!`, 'success');
    },
    [showToast]
  );

  const updateFarmerState = useCallback((updatedProfile) => {
    setFarmer((prev) => ({ ...(prev || {}), ...updatedProfile }));
  }, []);

  const addCrop = useCallback(
    async (payload) => {
      const data = await createProductApi(token, payload);
      const created = normalizeProduct(data.product);
      await refreshProducts();
      setSelectedCropId(created.id);
      showToast(data.message || 'Product added successfully', 'success');
      return created;
    },
    [token, refreshProducts, showToast]
  );

  const updateCrop = useCallback(
    async (id, payload) => {
      const data = await updateProductApi(token, id, payload);
      const updated = normalizeProduct(data.product);
      await refreshProducts();
      setSelectedCropId(updated.id);
      showToast(data.message || 'Product updated successfully', 'success');
      return updated;
    },
    [token, refreshProducts, showToast]
  );

  const removeCrop = useCallback(
    async (cropId) => {
      const data = await deleteProductApi(token, cropId);
      await refreshProducts();
      showToast(data.message || 'Product deleted successfully', 'info');
    },
    [token, refreshProducts, showToast]
  );

  const selectedCrop =
    crops.find((c) => c.id === selectedCropId) || crops[0] || null;

  const totalEstimatedProfit = crops.reduce((sum, crop) => {
    const comparison = calculateProfitComparison(crop);
    return sum + (comparison[0]?.netProfit || 0);
  }, 0);

  return (
    <AppContext.Provider
      value={{
        token,
        farmer,
        isAuthenticated: Boolean(token && farmer),
        setAuthSession,
        updateFarmerState,
        logout,
        crops,
        productsLoading,
        productsError,
        refreshProducts,
        selectedCrop,
        selectedCropId,
        setSelectedCropId,
        totalEstimatedProfit,
        addCrop,
        updateCrop,
        removeCrop,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
