import { useState, useEffect, useRef, useCallback } from 'react'
import { Routes, Route, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import BookingPage from './components/booking/BookingPage'
import BookingSuccessPage from './components/booking/BookingSuccessPage'
import './App.css'
import Header from './components/header/Header'
import Main from './components/main/Main'
import Register from './components/register/Register'
import Login from './components/login/Login'
import UserAccount from './components/user-account/UserAccount'
import OAuth2Callback from './components/oauth2/OAuth2Callback'
import VerifyEmail from './components/verify-email/VerifyEmail'
import ForgotPassword from './components/forgot-password/ForgotPassword'
import ResetPassword from './components/reset-password/ResetPassword'
import ContactUs from './components/contact-us/ContactUs'
import Footer from './components/footer/Footer'
import UserManagementPage from './components/admin/user-management/UserManagementPage'
import { clearUserRole, isAdmin } from './utils/authRole'

// Component to handle GitHub Pages 404 redirects from index.html
// Also handles direct access to routes without base path (for email verification links)
// Handles both OAuth2 callbacks and email verification links
function RedirectHandler() {
  const location = useLocation();
  const navigate = useNavigate();
  const hasRedirectedRef = useRef(false);
  
  useEffect(() => {
    // Only redirect once to prevent loops
    if (hasRedirectedRef.current) return;

    const pathname = location.pathname;
    const search = location.search;
    const params = new URLSearchParams(search);
    const spaPath = params.get('__spa_path');

    // GitHub Pages 404.html preserves the intended SPA route in __spa_path
    if (spaPath) {
      hasRedirectedRef.current = true;
      params.delete('__spa_path');
      const remaining = params.toString();
      navigate(spaPath + (remaining ? `?${remaining}` : '') + location.hash, { replace: true });
      return;
    }

    const hasToken = search.includes('token=');
    const hasCode = search.includes('code=');
    const hasEmail = search.includes('email=');
    const hasRole = search.includes('role=');
    const isIndexPage = pathname === '/index.html';
    const basePath = import.meta.env.BASE_URL || '/trans-mgmt-ui';
    
    // Handle direct access to /verify-email without base path (from email links)
    if (pathname === '/verify-email' && hasToken && !pathname.startsWith(basePath)) {
      console.log('RedirectHandler: Detected direct access to /verify-email, redirecting with base path');
      hasRedirectedRef.current = true;
      navigate('/verify-email' + search + location.hash, { replace: true });
      return;
    }

    // Password reset link from email (same SPA basename pattern as verify-email)
    if (pathname === '/reset-password' && hasToken && !pathname.startsWith(basePath)) {
      console.log('RedirectHandler: Detected direct access to /reset-password, redirecting with base path');
      hasRedirectedRef.current = true;
      navigate('/reset-password' + search + location.hash, { replace: true });
      return;
    }
    
    // Handle direct access to /oauth2/callback without base path
    if (pathname === '/oauth2/callback' && !pathname.startsWith(basePath)) {
      console.log('RedirectHandler: Detected direct access to /oauth2/callback, redirecting with base path');
      hasRedirectedRef.current = true;
      navigate('/oauth2/callback' + search + location.hash, { replace: true });
      return;
    }
    
    if (isIndexPage && hasToken) {
      // Legacy fallback: token-only links from old 404 redirects (verify-email only)
      if (hasEmail || hasRole || hasCode) {
        console.log('RedirectHandler: Detected OAuth2 callback, redirecting to /oauth2/callback');
        hasRedirectedRef.current = true;
        navigate('/oauth2/callback' + search + location.hash, { replace: true });
      } else {
        console.log('RedirectHandler: Detected email verification token, redirecting to /verify-email');
        hasRedirectedRef.current = true;
        navigate('/verify-email' + search + location.hash, { replace: true });
      }
    } else if (isIndexPage && hasCode) {
      // OAuth2 code exchange
      console.log('RedirectHandler: Detected OAuth2 code, redirecting to /oauth2/callback');
      hasRedirectedRef.current = true;
      navigate('/oauth2/callback' + search + location.hash, { replace: true });
    } else if (isIndexPage && !hasToken && !hasCode) {
      // If on index.html without params, redirect to home
      hasRedirectedRef.current = true;
      navigate('/', { replace: true });
    }
  }, [location, navigate]);
  
  // Show loading while redirecting
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Redirecting...</p>
      </div>
    </div>
  );
}

interface MainSiteLayoutProps {
  isAuthenticated: boolean
  onLogout: () => void
}

/** Standard site chrome (Mic_User bar + navbar + footer). */
function MainSiteLayout({ isAuthenticated, onLogout }: MainSiteLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Header isAuthenticated={isAuthenticated} onLogout={onLogout} />
      <main className="flex-1 pt-[5.75rem]">
        <Outlet />
      </main>
      <Footer isAuthenticated={isAuthenticated} />
    </div>
  )
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(localStorage.getItem('token') && localStorage.getItem('userEmail')),
  )

  const handleLogin = useCallback(() => {
    setIsAuthenticated(true)
  }, [])

  const handleLogout = () => {
    setIsAuthenticated(false)
    // Clear token and email from localStorage
    localStorage.removeItem('token')
    localStorage.removeItem('userEmail')
    clearUserRole()
    console.log('User logged out')
  }

  return (
    <Routes>
      <Route
        element={
          <MainSiteLayout
            isAuthenticated={isAuthenticated}
            onLogout={handleLogout}
          />
        }
      >
        <Route path="/book" element={<BookingPage />} />
        <Route path="/book/success" element={<BookingSuccessPage />} />
        <Route path="/" element={<Main isAuthenticated={isAuthenticated} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login onLoginSuccess={handleLogin} />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route
          path="/oauth2/callback"
          element={<OAuth2Callback onLoginSuccess={handleLogin} />}
        />
        <Route
          path="/user-account"
          element={
            isAuthenticated ? (
              <UserAccount isAuthenticated={isAuthenticated} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/admin/users"
          element={
            !isAuthenticated ? (
              <Navigate to="/login" replace />
            ) : isAdmin() ? (
              <UserManagementPage />
            ) : (
              <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-slate-900">Access denied</h1>
                <p className="mt-4 text-slate-600">
                  You do not have permission to view this page. Admin access is required.
                </p>
              </div>
            )
          }
        />
        <Route
          path="/about"
          element={
            <div className="p-8">
              <h1 className="text-3xl font-bold">About</h1>
              <p className="mt-4">About page coming soon...</p>
            </div>
          }
        />
        <Route path="/contact" element={<ContactUs variant="page" />} />
        <Route path="/index.html" element={<RedirectHandler />} />
      </Route>
    </Routes>
  )
}

export default App
