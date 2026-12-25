// Ponte entre o jogo (index.html) e os recursos nativos do Android.
import { App } from '@capacitor/app';
import { AdMob } from '@capacitor-community/admob';

const isTesting = __ADS_TESTING__; // true só em build de teste (ADS_TESTING=1)
const cfg = window.CRISTECH_ADS;
const slot = document.getElementById('adBannerSlot');
let ready = null;
let busy = false;

function setBannerHeight(height) {
  // Reserva no layout a altura real do banner: ele nunca cobre os botões do jogo.
  slot.style.height = `${height}px`;
  slot.style.display = height ? '' : 'none';
  window.dispatchEvent(new Event('resize'));
}

async function init() {
  let consent = await AdMob.requestConsentInfo();
  if (!consent.canRequestAds && consent.isConsentFormAvailable) consent = await AdMob.showConsentForm();
  if (consent.privacyOptionsRequirementStatus === 'REQUIRED') {
    const btn = document.getElementById('adPrivacyBtn');
    btn.classList.remove('hidden');
    btn.addEventListener('click', () => AdMob.showPrivacyOptionsForm().catch(() => {}));
  }
  if (!consent.canRequestAds) throw new Error('Sem consentimento para anúncios');
  await AdMob.initialize({ initializeForTesting: isTesting, maxAdContentRating: 'General' });
}

// Se falhar (ex.: sem internet), a próxima chamada tenta de novo.
function ensureReady() {
  if (!ready) ready = init().catch((e) => { ready = null; throw e; });
  return ready;
}

async function showBanner() {
  await ensureReady();
  await AdMob.showBanner({ adId: cfg.admobBannerId, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting });
}

window.NativeAds = {
  // Resolve true apenas se o jogador assistiu até ganhar a recompensa.
  async showRewarded() {
    if (busy) return false;
    busy = true;
    try {
      await ensureReady();
      await AdMob.prepareRewardVideoAd({ adId: cfg.admobRewardedId, isTesting });
      await AdMob.showRewardVideoAd();
      return true;
    } catch (e) {
      if (e && e.code === 'REWARDED_AD_CANCELLED') return false;
      throw e;
    } finally {
      busy = false;
    }
  }
};

slot.textContent = '';
slot.style.border = '0';
slot.style.background = 'transparent';
setBannerHeight(0);
AdMob.addListener('bannerAdSizeChanged', (s) => setBannerHeight(s.height));
let bannerOn = false;
const tryBanner = () => {
  if (bannerOn) return;
  bannerOn = true;
  showBanner().catch(() => { bannerOn = false; });
};
tryBanner();
window.addEventListener('online', tryBanner);

App.addListener('pause', () => window.dispatchEvent(new Event('app:pause')));
App.addListener('backButton', () => {
  const e = new Event('app:back', { cancelable: true });
  if (window.dispatchEvent(e)) App.minimizeApp();
});
