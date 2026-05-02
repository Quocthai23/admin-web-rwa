import {
  createBrowserRouter,
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';
import { Skeleton } from 'antd';
import {
  AccountDeactivePage,
  Error400Page,
  Error403Page,
  Error404Page,
  Error500Page,
  Error503Page,
  ErrorPage,
  OtpAuthPage,
  PasswordResetPage,
  SignInPage,
  SignUpPage,
  VerifyEmailPage,
  WelcomePage,
  SupportDashboardPage,
  AdminUsersDashboardPage,
  AdminPaymentDashboardPage,
  AdminAssetsDashboardPage,
  AdminOnboardingDashboardPage,
  AdminKycDashboardPage,
  AdminCommissionsDashboardPage,
  AdminRedemptionsDashboardPage,
} from '../pages';
import { DashboardLayout, GuestLayout } from '../layouts';
import { FC, ReactNode, useEffect } from 'react';
import { ProtectedRoute } from '../utils/ProtectedRoute';
import { useAuth } from '../contexts/AuthContext';
// Custom scroll restoration function
export const ScrollToTop: FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    }); // Scroll to the top when the location changes
  }, [pathname]);

  return null; // This component doesn't render anything
};

type PageProps = {
  children: ReactNode;
};

// Create an HOC to wrap your route components with ScrollToTop
const PageWrapper = ({ children }: PageProps) => {
  return (
    <>
      <ScrollToTop />
      {children}
    </>
  );
};

const RootPage: FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  console.log(
    '[RootPage] isLoading:',
    isLoading,
    'isAuthenticated:',
    isAuthenticated
  );

  if (isLoading) {
    console.log('[RootPage] Still loading...');
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          padding: 24,
          backgroundColor: '#fafafa',
        }}
      >
        <Skeleton active paragraph={{ rows: 4 }} />
      </div>
    );
  }

  const redirectTo = isAuthenticated
    ? '/dashboards/admin-users'
    : '/auth/signin';
  console.log('[RootPage] Redirecting to:', redirectTo);

  return <Navigate to={redirectTo} replace />;
};

// Create the router
const router = createBrowserRouter([
  {
    path: '/',
    element: <PageWrapper children={<GuestLayout />} />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <RootPage />,
      },
    ],
  },
  {
    path: '/dashboards',
    element: (
      <ProtectedRoute>
        <PageWrapper children={<DashboardLayout />} />
      </ProtectedRoute>
    ),
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Navigate to="admin-users" replace />,
      },
      {
        path: 'admin-users',
        element: <AdminUsersDashboardPage />,
      },
      {
        path: 'admin-assets',
        element: <AdminAssetsDashboardPage />,
      },
      {
        path: 'admin-onboarding',
        element: <AdminOnboardingDashboardPage />,
      },
      {
        path: 'admin-kyc',
        element: <AdminKycDashboardPage />,
      },
      {
        path: 'admin-payment',
        element: <AdminPaymentDashboardPage />,
      },
      {
        path: 'admin-commissions',
        element: <AdminCommissionsDashboardPage />,
      },
      {
        path: 'admin-redemptions',
        element: <AdminRedemptionsDashboardPage />,
      },
      {
        path: 'support',
        element: <SupportDashboardPage />,
      },
    ],
  },
  {
    path: '/auth',
    element: <Outlet />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: 'signup',
        element: (
          <ProtectedRoute requireAuth={false}>
            <SignUpPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'signin',
        element: (
          <ProtectedRoute requireAuth={false}>
            <SignInPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'welcome',
        element: <WelcomePage />,
      },
      {
        path: 'verify-email',
        element: <VerifyEmailPage />,
      },
      {
        path: 'password-reset',
        element: <PasswordResetPage />,
      },
      {
        path: 'otp-auth',
        element: <OtpAuthPage />,
      },
      {
        path: 'account-delete',
        element: <AccountDeactivePage />,
      },
    ],
  },
  {
    path: 'errors',
    element: <Outlet />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '400',
        element: <Error400Page />,
      },
      {
        path: '403',
        element: <Error403Page />,
      },
      {
        path: '404',
        element: <Error404Page />,
      },
      {
        path: '500',
        element: <Error500Page />,
      },
      {
        path: '503',
        element: <Error503Page />,
      },
    ],
  },
]);

// eslint-disable-next-line react-refresh/only-export-components
export default router;
