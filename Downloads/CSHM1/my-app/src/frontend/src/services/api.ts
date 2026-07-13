/**
 * Centralized API service for the Hotel PMS frontend.
 *
 * Uses fetch with a configurable API_BASE_URL (defaults to
 * http://localhost:8000/api/). Reads the JWT from localStorage and attaches
 * it as a Bearer token in the Authorization header on every request. Handles
 * JSON parsing, error normalization, and redirects to /login on 401.
 *
 * Each service function returns realistic mock data via the mockData module
 * when USE_MOCK is true. Swapping to live endpoints is trivial: set USE_MOCK
 * to false (or wire it to an env var) and the same functions will call the
 * real backend through the request wrapper.
 */

import {
  type AddChargeInput,
  type CheckInInput,
  getChargesForBooking,
  getFolioSummaries,
  listActiveBookings,
  listBookings,
  listCharges,
  listRooms,
  addCharge as mockAddCharge,
  checkIn as mockCheckIn,
  checkout as mockCheckout,
  extendStay as mockExtendStay,
  getDashboardStats as mockGetDashboardStats,
  getSettings as mockGetSettings,
  saveSettings as mockSaveSettings,
} from "@/services/mockData";
import type {
  AuthUser,
  Booking,
  DashboardStats,
  FolioSummary,
  HotelSettings,
  POSCharge,
  Room,
} from "@/types/domain";

/** Base URL for the backend API. Swap to env var when wiring live endpoints. */
export const API_BASE_URL = "http://localhost:8000/api/";

/** Toggle mock mode. When true, service functions return in-memory mock data. */
export const USE_MOCK = true;

/** localStorage key holding the JWT token. */
export const TOKEN_KEY = "hotel-pms.token";

/** localStorage key holding the serialized AuthUser. */
export const USER_KEY = "hotel-pms.user";

// ---------------------------------------------------------------------------
// Token helpers
// ---------------------------------------------------------------------------

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* ignore */
  }
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  } catch {
    /* ignore */
  }
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (typeof parsed?.name === "string" && typeof parsed?.email === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: AuthUser): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* ignore */
  }
}

// ---------------------------------------------------------------------------
// Request wrapper
// ---------------------------------------------------------------------------

/** Normalized API error with status code + message. */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * Core request wrapper. Attaches the Bearer token, parses JSON, normalizes
 * errors, and redirects to /login on 401. Returns parsed JSON or throws.
 */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (err) {
    throw new ApiError(
      err instanceof Error ? err.message : "Network request failed",
      0,
    );
  }

  if (response.status === 401) {
    clearToken();
    if (
      typeof window !== "undefined" &&
      window.location.pathname !== "/login"
    ) {
      window.location.assign("/login");
    }
    throw new ApiError("Session expired. Please sign in again.", 401);
  }

  let body: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    body = await response.json();
  } else {
    body = await response.text();
  }

  if (!response.ok) {
    const message =
      typeof body === "object" && body !== null && "message" in body
        ? String((body as { message: unknown }).message)
        : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return body as T;
}

/** Small delay to simulate network latency in mock mode. */
function delay(ms = 250): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Auth API
// ---------------------------------------------------------------------------

export const authApi = {
  /**
   * Sign in with email + password. In mock mode, accepts any non-empty
   * credentials and returns a fake JWT + AuthUser derived from the email.
   */
  async login(
    email: string,
    password: string,
  ): Promise<{ token: string; user: AuthUser }> {
    if (USE_MOCK) {
      await delay(400);
      if (!email.trim() || !password) {
        throw new ApiError("Email and password are required.", 401);
      }
      const name = email
        .split("@")[0]
        .replace(/[._-]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
      const user: AuthUser = { name, email: email.trim() };
      // Fake JWT — three base64-ish segments separated by dots.
      const token = `mock.${btoa(JSON.stringify({ sub: email, iat: Date.now() }))}.signature`;
      return { token, user };
    }
    const result = await request<{ token: string; user: AuthUser }>(
      "auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
    );
    return result;
  },
};

// ---------------------------------------------------------------------------
// Dashboard API
// ---------------------------------------------------------------------------

export const dashboardApi = {
  async getStats(): Promise<DashboardStats> {
    if (USE_MOCK) {
      await delay();
      return mockGetDashboardStats();
    }
    return request<DashboardStats>("dashboard/stats");
  },

  async getFolios(): Promise<FolioSummary[]> {
    if (USE_MOCK) {
      await delay();
      return getFolioSummaries();
    }
    return request<FolioSummary[]>("dashboard/folios");
  },
};

// ---------------------------------------------------------------------------
// Rooms API
// ---------------------------------------------------------------------------

export const roomsApi = {
  async getAll(): Promise<Room[]> {
    if (USE_MOCK) {
      await delay();
      return listRooms();
    }
    return request<Room[]>("rooms");
  },
};

// ---------------------------------------------------------------------------
// Bookings API
// ---------------------------------------------------------------------------

export const bookingsApi = {
  async getAll(): Promise<Booking[]> {
    if (USE_MOCK) {
      await delay();
      return listBookings();
    }
    return request<Booking[]>("bookings");
  },

  async getActive(): Promise<Booking[]> {
    if (USE_MOCK) {
      await delay();
      return listActiveBookings();
    }
    return request<Booking[]>("bookings/active");
  },

  async checkIn(data: CheckInInput): Promise<Booking> {
    if (USE_MOCK) {
      await delay(500);
      return mockCheckIn(data);
    }
    return request<Booking>("bookings/check-in", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async checkout(roomId: string): Promise<Booking> {
    if (USE_MOCK) {
      await delay(500);
      return mockCheckout(roomId);
    }
    return request<Booking>(`bookings/checkout/${roomId}`, {
      method: "POST",
    });
  },

  async extendStay(roomId: string, checkOut: string): Promise<Booking> {
    if (USE_MOCK) {
      await delay(500);
      return mockExtendStay(roomId, checkOut);
    }
    return request<Booking>(`bookings/extend/${roomId}`, {
      method: "PATCH",
      body: JSON.stringify({ checkOut }),
    });
  },
};

// ---------------------------------------------------------------------------
// Charges (POS) API
// ---------------------------------------------------------------------------

export const chargesApi = {
  async getAll(): Promise<POSCharge[]> {
    if (USE_MOCK) {
      await delay();
      return listCharges();
    }
    return request<POSCharge[]>("charges");
  },

  async getForBooking(bookingId: string): Promise<POSCharge[]> {
    if (USE_MOCK) {
      await delay();
      return getChargesForBooking(bookingId);
    }
    return request<POSCharge[]>(`charges/${bookingId}`);
  },

  async add(data: AddChargeInput): Promise<POSCharge> {
    if (USE_MOCK) {
      await delay(400);
      return mockAddCharge(data);
    }
    return request<POSCharge>("charges", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

// ---------------------------------------------------------------------------
// Settings API
// ---------------------------------------------------------------------------

export const settingsApi = {
  async get(): Promise<HotelSettings> {
    if (USE_MOCK) {
      await delay();
      return mockGetSettings();
    }
    return request<HotelSettings>("settings");
  },

  async save(data: Partial<HotelSettings>): Promise<HotelSettings> {
    if (USE_MOCK) {
      await delay(400);
      return mockSaveSettings(data);
    }
    return request<HotelSettings>("settings", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};
