import { ref } from 'vue'
import { Device } from '@capacitor/device'

const isPlatformMobile = async () => {
  try {
    const info = await Device.getInfo()
    const platform = (info.platform || '').toLowerCase()
    if (platform === 'ios' || platform === 'android') {
        return true;
    }
  } catch (err) {
    // ignore and fall back to window check
  }

  if (typeof window !== 'undefined') {
    if (window.innerWidth < 768) {
        return true;
    }
  }
  return false;
}

export default isPlatformMobile