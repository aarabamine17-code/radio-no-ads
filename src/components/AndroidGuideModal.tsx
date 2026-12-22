import React, { useState } from 'react';
import { Check, ChevronDown, Copy, Download, Smartphone, X } from 'lucide-react';
import { ANDROID_MEDIA3_SNIPPET } from '../data/androidMedia3Code';

interface AndroidGuideModalProps {
  isOpen: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
  onClose: () => void;
}

export const AndroidGuideModal: React.FC<AndroidGuideModalProps> = ({
  isOpen,
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
  onClose,
}) => {
  const [showKotlin, setShowKotlin] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ANDROID_MEDIA3_SNIPPET);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="android-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[88vh] overflow-y-auto bg-[#181A1E] border border-[#272A31] rounded-t-3xl sm:rounded-2xl p-6 text-[#F3F2EF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div
          className="w-10 h-1 bg-[#383C46] rounded-full mx-auto mb-5 sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#22252C] flex items-center justify-center text-[#E85A3C] shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="android-guide-title"
                className="font-display text-lg font-bold tracking-tight"
              >
                Utiliser sur Android
              </h2>
              <p className="text-xs text-[#9B9FA8]">
                Installation rapide et lecture en arrière-plan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-full text-[#9B9FA8] hover:text-[#F3F2EF] hover:bg-[#23262D] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm text-[#C9CDD4] leading-relaxed">
          {isInstalled ? (
            <p className="rounded-xl bg-[#1F2420] border border-[#2E3C31] px-4 py-3 text-[#CFE4D3]">
              Onde Pure est déjà installé sur votre appareil. Les commandes sur
              l’écran de verrouillage et la lecture en arrière-plan sont
              actives.
            </p>
          ) : isInstallable ? (
            <div className="rounded-xl bg-[#111214] border border-[#272A31] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#D6D4CF]">
                Installez Onde Pure sur votre écran d’accueil pour une écoute en
                plein écran sans publicité.
              </p>
              <button
                type="button"
                onClick={() => void onInstall()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E85A3C] text-white text-sm font-medium hover:bg-[#F06A4E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Installer
              </button>
            </div>
          ) : isIOS ? (
            <ol className="rounded-xl bg-[#111214] border border-[#272A31] p-4 space-y-2 text-sm">
              <li>1. Touchez le bouton Partager dans Safari.</li>
              <li>2. Sélectionnez « Sur l’écran d’accueil ».</li>
              <li>3. Validez pour lancer Onde Pure comme une application.</li>
            </ol>
          ) : (
            <ol className="rounded-xl bg-[#111214] border border-[#272A31] p-4 space-y-2 text-sm">
              <li>1. Ouvrez ce lien dans Chrome sur votre téléphone Android.</li>
              <li>2. Touchez le menu ⋮ puis « Ajouter à l’écran d’accueil ».</li>
              <li>
                3. La lecture continue en arrière-plan avec les contrôles sur
                l’écran de verrouillage.
              </li>
            </ol>
          )}

          {/* Optional collapsible Kotlin Media3 starter for Android Studio */}
          <div className="border-t border-[#272A31] pt-4">
            <button
              type="button"
              onClick={() => setShowKotlin((prev) => !prev)}
              className="w-full flex items-center justify-between py-2 text-left text-sm font-medium text-[#F3F2EF] hover:text-white cursor-pointer"
            >
              <span>Architecture native Kotlin & Media3 (ExoPlayer)</span>
              <ChevronDown
                className={`w-4 h-4 text-[#9B9FA8] transition-transform ${
                  showKotlin ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showKotlin && (
              <div className="mt-2 rounded-xl bg-[#0D0E10] border border-[#272A31] overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#22252C]">
                  <span className="font-mono text-xs text-[#9B9FA8]">
                    RadioPlaybackService.kt
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E85A3C] hover:text-[#F06A4E] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copié
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copier
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono text-[#D2D6DD] overflow-x-auto leading-relaxed">
                  <code>{ANDROID_MEDIA3_SNIPPET}</code>
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
