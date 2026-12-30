import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { RequireRole } from './components/RequireRole';
import { AdminLayout } from './layouts/AdminLayout';
import { CustomerLayout } from './layouts/CustomerLayout';
import { DriverLayout } from './layouts/DriverLayout';
import { MerchantLayout } from './layouts/MerchantLayout';
import { AboutDemo } from './pages/AboutDemo';
import { Login } from './pages/Login';
import { NotFound } from './pages/NotFound';
import { AdminAccounts } from './pages/admin/AdminAccounts';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminFinance } from './pages/admin/AdminFinance';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminSettings } from './pages/admin/AdminSettings';
import { CartPage } from './pages/customer/CartPage';
import { Checkout } from './pages/customer/Checkout';
import { Home } from './pages/customer/Home';
import { OrderPage } from './pages/customer/OrderPage';
import { Orders } from './pages/customer/Orders';
import { RegisterCustomer } from './pages/customer/RegisterCustomer';
import { Shop } from './pages/customer/Shop';
import { Shops } from './pages/customer/Shops';
import { DriverDeliveries } from './pages/driver/DriverDeliveries';
import { DriverHistory } from './pages/driver/DriverHistory';
import { DriverProfile } from './pages/driver/DriverProfile';
import { RegisterDriver } from './pages/driver/RegisterDriver';
import { MerchantOrders } from './pages/merchant/MerchantOrders';
import { MerchantOverview } from './pages/merchant/MerchantOverview';
import { MerchantProducts } from './pages/merchant/MerchantProducts';
import { MerchantSales } from './pages/merchant/MerchantSales';
import { MerchantSettings } from './pages/merchant/MerchantSettings';
import { RegisterBusiness } from './pages/merchant/RegisterBusiness';

export function App() {
  const { pathname } = useLocation();
  // Braces matter: newer browsers return a promise from scrollTo, which React would treat as a clean-up function.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route index element={<Home />} />
        <Route path="shops" element={<Shops />} />
        <Route path="shop/:shopId" element={<Shop />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<RequireRole role="customer"><Checkout /></RequireRole>} />
        <Route path="orders" element={<RequireRole role="customer"><Orders /></RequireRole>} />
        <Route path="orders/:orderId" element={<RequireRole role="customer"><OrderPage /></RequireRole>} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<RegisterCustomer />} />
        <Route path="sell" element={<RegisterBusiness />} />
        <Route path="drive" element={<RegisterDriver />} />
        <Route path="about-demo" element={<AboutDemo />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="merchant" element={<RequireRole role="merchant"><MerchantLayout /></RequireRole>}>
        <Route index element={<MerchantOverview />} />
        <Route path="orders" element={<MerchantOrders />} />
        <Route path="products" element={<MerchantProducts />} />
        <Route path="sales" element={<MerchantSales />} />
        <Route path="settings" element={<MerchantSettings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="driver" element={<RequireRole role="driver"><DriverLayout /></RequireRole>}>
        <Route index element={<DriverDeliveries />} />
        <Route path="history" element={<DriverHistory />} />
        <Route path="profile" element={<DriverProfile />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin" element={<RequireRole role="admin"><AdminLayout /></RequireRole>}>
        <Route index element={<AdminOverview />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="businesses" element={<AdminAccounts key="businesses" kind="businesses" />} />
        <Route path="drivers" element={<AdminAccounts key="drivers" kind="drivers" />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="finance" element={<AdminFinance />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
