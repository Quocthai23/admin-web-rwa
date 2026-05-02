import {
  PATH_AUTH,
  PATH_DASHBOARD,
  PATH_ERROR,
  PATH_LANDING,
  PATH_DOCS,
  PATH_GITHUB,
} from './routes.ts';
import { chainIds, SUPPORTED_CHAINS, DEFAULT_CHAIN_ID } from './chains.ts';

const DASHBOARD_ITEMS = [
  { title: 'support', path: PATH_DASHBOARD.support },
  { title: 'feedback', path: PATH_DASHBOARD.feedback },
  { title: 'admin users', path: PATH_DASHBOARD.adminUsers },
  { title: 'admin payment', path: PATH_DASHBOARD.adminPayment },
  { title: 'admin assets', path: PATH_DASHBOARD.adminAssets },
];

const AUTHENTICATION_ITEMS = [
  { title: 'sign in', path: PATH_AUTH.signin },
  { title: 'sign up', path: PATH_AUTH.signup },
  { title: 'welcome', path: PATH_AUTH.welcome },
  { title: 'verify email', path: PATH_AUTH.verifyEmail },
  { title: 'OTP verification', path: PATH_AUTH.otpAuth },
  { title: 'password reset', path: PATH_AUTH.passwordReset },
  { title: 'account deleted', path: PATH_AUTH.accountDelete },
];

const ERROR_ITEMS = [
  { title: '400', path: PATH_ERROR.error400 },
  { title: '403', path: PATH_ERROR.error403 },
  { title: '404', path: PATH_ERROR.error404 },
  { title: '500', path: PATH_ERROR.error500 },
  { title: '503', path: PATH_ERROR.error503 },
];

export {
  PATH_DASHBOARD,
  PATH_AUTH,
  PATH_ERROR,
  PATH_LANDING,
  PATH_DOCS,
  PATH_GITHUB,
  DASHBOARD_ITEMS,
  AUTHENTICATION_ITEMS,
  ERROR_ITEMS,
  chainIds,
  SUPPORTED_CHAINS,
  DEFAULT_CHAIN_ID,
};
