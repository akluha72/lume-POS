
import React from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import CustomerView from './views/CustomerView';
import CashierView from './views/CashierView';
import KitchenView from './views/KitchenView';
import AdminView from './views/AdminView';
import LoginPage from './components/LoginPage';
import { BrewProvider, useBrewStore } from './store';
import { UserRole } from './types';

// Fix: Making children optional in the props type to resolve TypeScript errors at usage sites.
// In some environments, the JSX transformer requires children to be optional if they are passed as nested elements
// rather than as an explicit 'children' attribute.
const ProtectedRoute = ({ children, roles }: { children?: React.ReactNode, roles?: UserRole[] }) => {
  const { currentUser } = useBrewStore();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(currentUser.role)) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const HomeRedirect = () => {
  const { currentUser } = useBrewStore();
  if (!currentUser) return <Navigate to="/login" replace />;
  
  switch (currentUser.role) {
    case UserRole.ADMIN: return <Navigate to="/admin" replace />;
    case UserRole.CASHIER: return <Navigate to="/cashier" replace />;
    case UserRole.KITCHEN: return <Navigate to="/kitchen" replace />;
    default: return <Navigate to="/login" replace />;
  }
};

const Navigation = () => {
  const { currentUser, logout } = useBrewStore();
  const location = useLocation();
  const isCustomer = location.pathname.startsWith('/customer');

  if (isCustomer) return null;

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-xl font-bold text-yellow-300">LUME`</Link>
            {currentUser && (
              <div className="hidden md:flex space-x-1">
                {(currentUser.role === UserRole.CASHIER || currentUser.role === UserRole.ADMIN) && (
                  <Link to="/cashier" className="text-gray-600 hover:text-amber-800 px-3 py-2 text-sm font-medium">Point of Sale</Link>
                )}
                {(currentUser.role === UserRole.KITCHEN || currentUser.role === UserRole.ADMIN) && (
                  <Link to="/kitchen" className="text-gray-600 hover:text-amber-800 px-3 py-2 text-sm font-medium">Kitchen Display</Link>
                )}
                {currentUser.role === UserRole.ADMIN && (
                  <Link to="/admin" className="text-gray-600 hover:text-amber-800 px-3 py-2 text-sm font-medium">Analytics</Link>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-4">
            {currentUser ? (
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-gray-800">{currentUser.name}</p>
                  <p className="text-[10px] text-amber-700 uppercase tracking-tighter">{currentUser.role}</p>
                </div>
                <button 
                  onClick={() => logout()}
                  className="text-xs font-bold text-red-600 hover:text-red-800 px-3 py-1.5 border border-red-100 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              location.pathname !== '/login' && (
                <Link to="/login" className="text-sm font-bold text-amber-800 border-2 border-amber-800 px-4 py-1.5 rounded-full hover:bg-amber-800 hover:text-white transition-all">
                  Staff Login
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const App: React.FC = () => {
  return (
    <BrewProvider>
      <HashRouter>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Navigation />
          <main className="flex-1 overflow-auto">
            <Routes>
              {/* Intelligent Root Redirect */}
              <Route path="/" element={<HomeRedirect />} />
              
              {/* Public Customer View (Unprotected) */}
              <Route path="/customer" element={<CustomerView />} />
              
              {/* Login Page */}
              <Route path="/login" element={<LoginPage />} />

              {/* Protected Staff Routes */}
              <Route path="/cashier" element={
                <ProtectedRoute roles={[UserRole.CASHIER, UserRole.ADMIN]}>
                  <CashierView />
                </ProtectedRoute>
              } />
              <Route path="/kitchen" element={
                <ProtectedRoute roles={[UserRole.KITCHEN, UserRole.ADMIN]}>
                  <KitchenView />
                </ProtectedRoute>
              } />
              <Route path="/admin" element={
                <ProtectedRoute roles={[UserRole.ADMIN]}>
                  <AdminView />
                </ProtectedRoute>
              } />

              {/* Catch All */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </BrewProvider>
  );
};

export default App;
