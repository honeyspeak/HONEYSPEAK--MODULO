export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __honeyspeakDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

export interface PWAInstallSnapshot {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isBrave: boolean;
  isInIframe: boolean;
  isDevPreviewHost: boolean;
}

type Listener = (snapshot: PWAInstallSnapshot) => void;

let initialized = false;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let isInstalled = false;
let isIOS = false;
let isAndroid = false;
let isBrave = false;
let isInIframe = false;
let isDevPreviewHost = false;

const listeners = new Set<Listener>();

function getSnapshot(): PWAInstallSnapshot {
  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    isAndroid,
    isBrave,
    isInIframe,
    isDevPreviewHost,
  };
}

function notify() {
  const snap = getSnapshot();
  listeners.forEach((fn) => fn(snap));
}

export function initPWAInstallStore(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  isInstalled =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;

  const ua = window.navigator.userAgent.toLowerCase();
  isIOS = /iphone|ipad|ipod/.test(ua);
  isAndroid = /android/.test(ua);

  try {
    isInIframe = window.self !== window.top;
  } catch {
    isInIframe = true;
  }

  isDevPreviewHost = window.location.hostname.startsWith('ais-dev-');

  const navBrave = (
    window.navigator as unknown as { brave?: { isBrave?: () => Promise<boolean> } }
  ).brave;
  if (navBrave?.isBrave) {
    navBrave
      .isBrave()
      .then((res) => {
        if (res) {
          isBrave = true;
          notify();
        }
      })
      .catch(() => {});
  } else if (ua.includes('brave')) {
    isBrave = true;
  }

  if (window.__honeyspeakDeferredPrompt) {
    deferredPrompt = window.__honeyspeakDeferredPrompt;
    window.__honeyspeakDeferredPrompt = null;
  }

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    window.__honeyspeakDeferredPrompt = null;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    isInstalled = true;
    deferredPrompt = null;
    window.__honeyspeakDeferredPrompt = null;
    notify();
  });
}

export function subscribePWAInstall(listener: Listener): () => void {
  initPWAInstallStore();
  listeners.add(listener);
  listener(getSnapshot());
  return () => {
    listeners.delete(listener);
  };
}

export function getPWAInstallSnapshot(): PWAInstallSnapshot {
  initPWAInstallStore();
  return getSnapshot();
}

export async function triggerPWAInstall(): Promise<boolean> {
  if (!deferredPrompt) return false;
  try {
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      isInstalled = true;
      deferredPrompt = null;
      notify();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function buildInstallUrl(): string {
  if (typeof window === 'undefined') return '/?install=1';
  const url = new URL(window.location.origin + window.location.pathname);
  if (url.hostname.startsWith('ais-dev-')) {
    url.hostname = url.hostname.replace(/^ais-dev-/, 'ais-pre-');
  }
  url.searchParams.set('install', '1');
  return url.toString();
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below (iframes frequently block navigator.clipboard)
    }
  }
  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }
  return false;
}
