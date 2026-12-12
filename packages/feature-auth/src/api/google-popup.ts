import { browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'

import type { GooglePopup } from './firebase-gateway'

/** The Google window of a browser. Electron cannot use it. */
export const googlePopup: GooglePopup = (auth) => {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  return signInWithPopup(auth, provider, browserPopupRedirectResolver)
}
