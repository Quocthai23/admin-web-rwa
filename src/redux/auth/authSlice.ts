import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { tokenStorage } from '../../services/auth/tokenStorage';
import { authService } from '../../services/auth/authService';

// Dummy user type for mock mode
export interface User {
  email: string;
  userName: string;
  roles: string[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  loginModalOpen: boolean;
}

const mapStoredUser = (value: unknown): User | null => {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const user = value as Record<string, unknown>;
  const email = (user.email as string | undefined) || '';
  const firstName = (user.firstName as string | undefined) || '';
  const lastName = (user.lastName as string | undefined) || '';
  const userName =
    `${firstName} ${lastName}`.trim() ||
    (user.userName as string | undefined) ||
    (email ? email.split('@')[0] : '');

  return {
    email,
    userName,
    roles: Array.isArray(user.roles) ? (user.roles as string[]) : [],
  };
};

const initialState: AuthState = {
  user: tokenStorage.isAuthenticated()
    ? mapStoredUser(tokenStorage.getUser())
    : null,
  token: tokenStorage.getAccessToken(),
  isAuthenticated: tokenStorage.isAuthenticated(),
  isLoading: false,
  error: null,
  loginModalOpen: false,
};

// Dummy response types
interface AuthResponse {
  token: string;
  email: string;
  userName: string;
  roles: string[];
}

interface LoginRequest {
  email: string;
  password: string;
}

// Async thunks
export const loginUser = createAsyncThunk<AuthResponse, LoginRequest>(
  'auth/login',
  async (credentials) => {
    const response = await authService.login({
      email: credentials.email,
      password: credentials.password,
    });

    const firstName = response.user?.firstName || '';
    const lastName = response.user?.lastName || '';
    const userName =
      `${firstName} ${lastName}`.trim() ||
      response.user?.email?.split('@')[0] ||
      credentials.email.split('@')[0];

    return {
      token: response.token,
      email: response.user?.email || credentials.email,
      userName,
      roles: response.user?.roles || [],
    };
  }
);

export const logoutUser = createAsyncThunk<void, void>(
  'auth/logout',
  async () => {
    await authService.logout();
  }
);

export const refreshToken = createAsyncThunk<string, void>(
  'auth/refreshToken',
  async () => {
    const response = await authService.refreshToken();
    return response.accessToken;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    setToken: (state, action: PayloadAction<string | null>) => {
      state.token = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    clearAuth: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      tokenStorage.clearAuth();
    },
    setLoginModalOpen: (state, action: PayloadAction<boolean>) => {
      state.loginModalOpen = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = {
          email: action.payload.email,
          userName: action.payload.userName,
          roles: action.payload.roles,
        };
        state.loginModalOpen = false;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.error = action.payload as string;
      });

    // Logout
    builder
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        // Still clear auth even if logout API fails
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.error = action.payload as string;
      });

    // Refresh Token
    builder
      .addCase(refreshToken.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.isLoading = false;
        state.token = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(refreshToken.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
      });
  },
});

export const { setUser, setToken, clearAuth, setLoginModalOpen, clearError } =
  authSlice.actions;

export default authSlice.reducer;
