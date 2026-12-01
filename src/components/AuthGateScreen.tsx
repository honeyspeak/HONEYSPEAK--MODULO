import { useState } from 'react';
import { Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { signInWithGoogle } from '../firebase';
import { HoneyBotMascot } from './HoneyBotMascot';

interface AuthGateScreenProps {
  onContinueGuest: () => void;
}

export function AuthGateScreen({ onContinueGuest }: AuthGateScreenProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setErrorMessage(null);
    try {
      await signInWithGoogle();
    } catch {
      setErrorMessage(
        'No se pudo completar el inicio de sesión con Google. Inténtalo de nuevo o continúa en este dispositivo.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <section className="w-full max-w-lg mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="bg-white rounded-3xl border border-[#663399]/16 p-6 sm:p-10 shadow-sm text-center space-y-6">
        <div className="flex flex-col items-center gap-4">
          <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-[#FFF7CC]/80 flex items-center justify-center p-2">
            <HoneyBotMascot mood="greeting" size="md" />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#663399]">
              Happy English · Pre-A1 Speaking Partner
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#2A1442] tracking-tight">
              Welcome to HoneySpeak!
            </h1>
            <p className="text-sm text-[#594372] max-w-sm mx-auto">
              Inicia sesión con tu cuenta de Google para practicar y enviar las calificaciones y audios a tu maestra.
            </p>
          </div>
        </div>

        {errorMessage && (
          <p className="text-xs font-semibold text-red-700 bg-red-50 rounded-xl p-3">
            {errorMessage}
          </p>
        )}

        <div className="space-y-3 pt-1">
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleGoogleSignIn()}
            className="w-full min-h-[58px] px-6 py-3.5 rounded-2xl bg-[#663399] hover:bg-[#552882] disabled:opacity-60 active:scale-[0.98] text-white font-display text-lg font-bold shadow-lg shadow-[#663399]/25 inline-flex items-center justify-center gap-2.5 transition-all"
          >
            {signingIn ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="w-5 h-5 text-[#FFD600]" aria-hidden="true" />
            )}
            <span>{signingIn ? 'Conectando…' : 'Entrar con Google'}</span>
          </button>

          <button
            type="button"
            onClick={onContinueGuest}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#594372] hover:text-[#2A1442] hover:bg-[#FAF5FF] transition-colors"
          >
            Practicar sin cuenta (solo en este dispositivo)
          </button>
        </div>

        <p className="text-xs text-[#594372] inline-flex items-center justify-center gap-1.5 pt-1">
          <ShieldCheck className="w-4 h-4 text-[#663399] shrink-0" aria-hidden="true" />
          <span>100% seguro para niños · Reconocimiento de voz local</span>
        </p>
      </div>
    </section>
  );
}
