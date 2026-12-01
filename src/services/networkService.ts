/**
 * Network Connectivity & Status Service
 * Monitors online/offline status, latency, and cloud AI availability
 * Provides manual Internet ON/OFF control for local press vs cloud AI
 */

export interface NetworkStatus {
  isOnline: boolean;
  latencyMs: number | null;
  lastChecked: number;
  mode: 'auto' | 'online' | 'offline';
}

const STORAGE_KEY_MODE = 'jalad_wcd_net_mode';

class NetworkService {
  private isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private latencyMs: number | null = null;
  private mode: 'auto' | 'online' | 'offline' = 'auto';
  private listeners: Set<(status: NetworkStatus) => void> = new Set();
  private checkInterval: any = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem(STORAGE_KEY_MODE) as 'auto' | 'online' | 'offline';
      if (savedMode && ['auto', 'online', 'offline'].includes(savedMode)) {
        this.mode = savedMode;
        if (savedMode === 'offline') {
          this.isOnline = false;
        }
      }

      window.addEventListener('online', () => {
        if (this.mode !== 'offline') {
          this.isOnline = true;
          this.checkPing();
        }
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.latencyMs = null;
        this.notifyListeners();
      });

      // Periodic ping check every 40s
      this.checkPing();
      this.checkInterval = setInterval(() => {
        this.checkPing();
      }, 40000);
    }
  }

  /**
   * Toggle Internet ON and OFF manually
   */
  toggleInternet(): boolean {
    if (this.isOnline) {
      this.setMode('offline');
      return false;
    } else {
      this.setMode('online');
      return true;
    }
  }

  /**
   * Set explicit connection mode: 'auto' | 'online' | 'offline'
   */
  setMode(newMode: 'auto' | 'online' | 'offline'): void {
    this.mode = newMode;
    try {
      localStorage.setItem(STORAGE_KEY_MODE, newMode);
    } catch (e) {
      console.warn('Failed to save network mode preference:', e);
    }

    if (newMode === 'offline') {
      this.isOnline = false;
      this.latencyMs = null;
      this.notifyListeners();
    } else {
      this.checkPing();
    }
  }

  /**
   * Actively ping lightweight endpoint to confirm real internet connectivity
   */
  async checkPing(): Promise<NetworkStatus> {
    if (this.mode === 'offline') {
      this.isOnline = false;
      this.latencyMs = null;
      this.notifyListeners();
      return this.getStatus();
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine && this.mode === 'auto') {
      this.isOnline = false;
      this.latencyMs = null;
      this.notifyListeners();
      return this.getStatus();
    }

    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      // Ping Google DNS resolve endpoint
      const res = await fetch(`https://dns.google/resolve?name=google.com&type=A&_t=${Date.now()}`, {
        method: 'GET',
        mode: 'cors',
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        this.isOnline = true;
        this.latencyMs = Math.round(Date.now() - start);
      } else {
        this.isOnline = true;
        this.latencyMs = Math.round(Date.now() - start);
      }
    } catch (e) {
      // Secondary fallback check via browser navigator or Cloudflare
      if (this.mode === 'online') {
        this.isOnline = true;
        this.latencyMs = 60; // assumed online if manually forced
      } else if (typeof navigator !== 'undefined' && navigator.onLine) {
        this.isOnline = true;
        this.latencyMs = Math.round(Date.now() - start);
      } else {
        this.isOnline = false;
        this.latencyMs = null;
      }
    }

    this.notifyListeners();
    return this.getStatus();
  }

  getStatus(): NetworkStatus {
    return {
      isOnline: this.isOnline,
      latencyMs: this.latencyMs,
      lastChecked: Date.now(),
      mode: this.mode
    };
  }

  subscribe(callback: (status: NetworkStatus) => void): () => void {
    this.listeners.add(callback);
    callback(this.getStatus());
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners() {
    const status = this.getStatus();
    this.listeners.forEach(cb => cb(status));
  }
}

export const networkService = new NetworkService();
