import { useState } from 'react';
import { Download, ExternalLink, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { buildInstallUrl } from '../services/pwaInstallStore';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isBrave, isInIframe, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Already running as an installed standalone PWA — hide install prompt cleanly
  if (isInstalled) {
    return null;
  }

  const installUrl = buildInstallUrl();

  const handleClick = async () => {
    if (isInstallable && !isInIframe) {
      await install();
    } else {
      setShowGuideModal(true);
    }
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#663399]"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Instalar</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFD600] hover:bg-[#F2CA00] text-[#2A1442] font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Instalar HoneySpeak</span>
        </button>
      )}

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1442]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Cómo instalar HoneySpeak"
        >
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#663399]/16 p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-2xl bg-[#663399] text-[#FFD600] flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#2A1442]">
                    Instalar HoneySpeak
                  </h3>
                  <p className="text-xs text-[#594372]">
                    Ábrela como app en pantalla completa, sin barras del navegador
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Cerrar guía de instalación"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {isInIframe ? (
              <div className="space-y-3">
                <p className="text-sm text-[#42285E] leading-relaxed">
                  Estás viendo <strong>HoneySpeak</strong> dentro de la vista previa de AI Studio. Para instalarla en tu celular, primero ábrela en su propia pestaña:
                </p>
                <a
                  href={installUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#663399] hover:bg-[#552882] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Abrir en pestaña nueva para instalar
                </a>
              </div>
            ) : isIOS ? (
              <ol className="space-y-2.5 text-sm text-[#42285E] list-decimal pl-5">
                <li>
                  Abre el enlace de <strong>HoneySpeak</strong> en <strong>Safari</strong>.
                </li>
                <li className="leading-relaxed">
                  Toca el botón{' '}
                  <span className="inline-flex items-center gap-1 font-bold text-[#663399]">
                    <Share className="w-4 h-4 inline" aria-hidden="true" /> Compartir
                  </span>{' '}
                  en la barra inferior.
                </li>
                <li>
                  Desliza y elige <strong>“Agregar a pantalla de inicio”</strong> y pulsa{' '}
                  <strong>Agregar</strong>.
                </li>
              </ol>
            ) : isBrave ? (
              <ol className="space-y-2.5 text-sm text-[#42285E] list-decimal pl-5">
                <li>
                  Toca los <strong>3 puntos (⋮)</strong> en la esquina inferior derecha de Brave.
                </li>
                <li>
                  Elige <strong>“Agregar a la pantalla principal”</strong> o{' '}
                  <strong>“Instalar aplicación”</strong>.
                </li>
                <li>
                  Elige <strong>Instalar</strong> para ver el ícono morado de <strong>HoneySpeak</strong> en tu celular.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-[#42285E] list-decimal pl-5">
                <li>
                  Si abriste el enlace desde WhatsApp, toca <strong>⋮ → Abrir en Chrome</strong>.
                </li>
                <li>
                  Toca el menú <strong>⋮</strong> y elige{' '}
                  <strong>“Instalar y crear acceso directo”</strong> (o{' '}
                  <strong>“Agregar a la pantalla principal”</strong>) → <strong>“Instalar”</strong>.
                </li>
                <li>
                  ¡Listo! Aparecerá el ícono morado de la abejita <strong>HoneySpeak</strong> en tu celular.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full min-h-[46px] rounded-2xl bg-[#FAF5FF] hover:bg-[#EFE4FA] text-[#663399] font-display font-bold text-sm transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
