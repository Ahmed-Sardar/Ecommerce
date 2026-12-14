const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

const loadGoogleScript = () => new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existingScript = document.querySelector(`script[src="${GOOGLE_SCRIPT_URL}"]`);
    if (existingScript) {
        existingScript.addEventListener('load', resolve, { once: true });
        existingScript.addEventListener('error', reject, { once: true });
        return;
    }
    const script = document.createElement('script');
    script.src = GOOGLE_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
});

export const requestGoogleCredential = async () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) throw new Error('Google sign-in is not configured. Add VITE_GOOGLE_CLIENT_ID to the Vercel project and redeploy.');

    await loadGoogleScript();
    return new Promise((resolve, reject) => {
        window.google.accounts.id.initialize({
            client_id: clientId,
            callback: ({ credential }) => credential
                ? resolve(credential)
                : reject(new Error('Google did not return a sign-in credential. Please try again.')),
        });
        window.google.accounts.id.prompt((notification) => {
            if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
                reject(new Error('Google sign-in popup was blocked or dismissed. Allow popups and try again.'));
            }
        });
    });
};
