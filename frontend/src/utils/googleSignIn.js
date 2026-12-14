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
        // Code UX opens a user-initiated popup on each click and can be reopened
        // after the user closes it; One Tap prompts may be suppressed after dismissal.
        const codeClient = window.google.accounts.oauth2.initCodeClient({
            client_id: clientId,
            scope: 'openid email profile',
            ux_mode: 'popup',
            callback: ({ code, error, error_description: description }) => {
                if (code) resolve(code);
                else reject(new Error(description || error || 'Google sign-in was cancelled. Please try again.'));
            },
            error_callback: ({ type }) => reject(new Error(
                type === 'popup_closed' ? 'Google sign-in was closed. Click Continue with Google to reopen it.' :
                    'The Google sign-in popup could not be opened. Allow popups for this site and try again.'
            )),
        });
        codeClient.requestCode();
    });
};
