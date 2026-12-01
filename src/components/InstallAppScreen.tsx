import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Share,
  Smartphone,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { buildInstallUrl, copyTextSafely } from '../services/pwaInstallStore';

interface InstallAppScreenProps {
  onContinueToApp: () => void;
}

export function InstallAppScreen({ onContinueToApp }: InstallAppScreenProps) {
  const { isInstallable, isInstalled, isIOS, isBrave, isInIframe, install } = usePWAInstall();
  const [copiedUrl, setCopiedUrl] = useState(false);

  const installUrl = buildInstallUrl();

  const handleInstallClick = async () => {
    const accepted = await install();
    if (accepted) {
      onContinueToApp();
    }
  };

  const handleCopyUrl = async () => {
    const ok = await copyTextSafely(installUrl);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2400);
    }
  };

  return (
    <section className="w-full max-w-lg mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="bg-white rounded-3xl border border-[#663399]/16 p-6 sm:p-9 shadow-sm text-center space-y-6">
        <div className="flex flex-col items-center gap-3">
          <img
            src="/icon.svg"
            alt="Ícono de HoneySpeak"
            className="w-24 h-24 rounded-3xl shadow-md"
          />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#663399]">
              Happy English · App para familias
            </p>
            <h1 className="font-display text-3xl font-extrabold text-[#2A1442] tracking-tight">
              Instalar HoneySpeak
            </h1>
            <p className="text-sm text-[#594372] max-w-sm mx-auto">
              Agrega HoneySpeak a la pantalla de inicio de tu celular para abrirla a pantalla completa, sin barras del navegador.
            </p>
          </div>
        </div>

        {isInstalled ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
            <p className="font-display text-base font-bold text-emerald-900 inline-flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
              ¡HoneySpeak ya está instalada!
            </p>
            <p className="text-xs text-emerald-800">
              Ya puedes entrar a practicar inglés con tu peque.
            </p>
          </div>
        ) : isInIframe ? (
          <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/80 p-5 text-left space-y-4">
            <div className="space-y-1">
              <p className="font-display text-sm font-extrabold text-[#2A1442]">
                Paso previo: ábrela fuera de la vista previa
              </p>
              <p className="text-xs text-[#42285E] leading-relaxed">
                Los celulares bloquean la instalación cuando la página está dentro de la vista previa de AI Studio. Ábrela en su propia pestaña y ahí sí aparecerá la opción de instalar <strong>HoneySpeak</strong>.
              </p>
            </div>

            <a
              href={installUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[54px] px-5 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display text-sm sm:text-base font-bold shadow-md inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Abrir HoneySpeak en pestaña nueva</span>
            </a>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={installUrl}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Enlace directo de instalación"
                className="flex-1 min-w-0 min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#663399]/20 text-xs text-[#2A1442]"
              />
              <button
                type="button"
                onClick={() => void handleCopyUrl()}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>
        ) : isInstallable ? (
          <button
            type="button"
            onClick={() => void handleInstallClick()}
            className="w-full min-h-[60px] px-6 py-4 rounded-2xl bg-[#663399] hover:bg-[#552882] active:scale-[0.98] text-white font-display text-lg font-bold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-3 transition-all"
          >
            <span className="w-9 h-9 rounded-full bg-[#FFD600] text-[#2A1442] flex items-center justify-center shrink-0">
              <Download className="w-5 h-5" aria-hidden="true" />
            </span>
            <span>Instalar HoneySpeak ahora</span>
          </button>
        ) : (
          <div className="rounded-2xl bg-[#FFFDF2] border border-[#FFD600]/70 p-4 sm:p-5 text-left space-y-3">
            <p className="font-display text-sm font-bold text-[#2A1442] inline-flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#663399]" aria-hidden="true" />
              {isIOS
                ? 'Cómo instalar en iPhone o iPad (Safari):'
                : isBrave
                  ? 'Cómo instalar en Brave (Android):'
                  : 'Cómo instalar en tu celular (Chrome / Brave):'}
            </p>

            {isIOS ? (
              <ol className="space-y-2 text-xs sm:text-sm text-[#42285E] list-decimal pl-5">
                <li>
                  Asegúrate de abrir este enlace en <strong>Safari</strong> (no dentro de WhatsApp).
                </li>
                <li>
                  Toca el botón{' '}
                  <span className="inline-flex items-center gap-1 font-bold text-[#663399]">
                    <Share className="w-3.5 h-3.5 inline" aria-hidden="true" /> Compartir
                  </span>{' '}
                  en la barra inferior.
                </li>
                <li>
                  Toca <strong>“Agregar a pantalla de inicio”</strong> y luego{' '}
                  <strong>Agregar</strong>.
                </li>
              </ol>
            ) : isBrave ? (
              <ol className="space-y-2 text-xs sm:text-sm text-[#42285E] list-decimal pl-5">
                <li>
                  Toca los <strong>3 puntos (⋮)</strong> en la esquina inferior derecha de Brave.
                </li>
                <li>
                  Elige <strong>“Agregar a la pantalla principal”</strong> o{' '}
                  <strong>“Instalar aplicación”</strong>.
                </li>
                <li>
                  Si Brave pregunta, elige <strong>Instalar</strong>. Verás el ícono morado de la abejita <strong>HoneySpeak</strong> junto a tus apps.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 text-xs sm:text-sm text-[#42285E] list-decimal pl-5">
                <li>
                  Si abriste el enlace desde WhatsApp, primero toca <strong>⋮ → Abrir en Chrome</strong>.
                </li>
                <li>
                  En Chrome, toca el menú <strong>⋮</strong> (arriba a la derecha) y elige{' '}
                  <strong>“Instalar y crear acceso directo”</strong> (o{' '}
                  <strong>“Agregar a la pantalla principal”</strong>) → <strong>“Instalar”</strong>.
                </li>
                <li>
                  ¡Listo! Verás el ícono morado de la abejita <strong>HoneySpeak</strong> junto a tus apps.
                </li>
              </ol>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onContinueToApp}
          className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-display text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <span>{isInstalled ? 'Entrar a HoneySpeak' : 'Continuar en el navegador'}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
