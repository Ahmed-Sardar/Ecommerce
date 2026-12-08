import { useState } from 'react';
import axios from 'axios';
import { FiArrowRight, FiCheck } from 'react-icons/fi';
import GooeyBlobs from './GooeyBlobs';
import { MaskReveal } from './KineticText';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const Newsletter = () => {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('idle');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const submit = async (event) => {
        event.preventDefault();
        const trimmed = email.trim();
        if (!EMAIL.test(trimmed)) {
            setError('Please enter a valid email address.');
            setStatus('error');
            return;
        }
        setError('');
        setStatus('loading');
        try {
            const { data } = await axios.post('/api/newsletter', { email: trimmed });
            setStatus('success');
            setMessage(data?.message || 'You are on the list.');
            setEmail('');
        } catch (requestError) {
            setStatus('error');
            setError(
                requestError?.response?.data?.message ||
                'We could not save your subscription right now. Please try again shortly.',
            );
        }
    };

    return (
        <section className="fx-newsletter" aria-labelledby="fx-newsletter-title">
            <GooeyBlobs tone="dark" className="fx-newsletter-goo" />
            <div className="luxe-wrap fx-newsletter-inner">
                <MaskReveal className="fx-newsletter-copy">
                    <p className="luxe-eyebrow">THE EDIT, OCCASIONALLY</p>
                    <h2 id="fx-newsletter-title">A little less<br /><em>everyday.</em></h2>
                    <p>New arrivals, considered edits and the occasional good idea. No noise, just the good stuff.</p>
                </MaskReveal>
                <div className="fx-newsletter-form-wrap">
                    <form className="fx-newsletter-form" onSubmit={submit} noValidate>
                        <label htmlFor="fx-newsletter-email">Your email address</label>
                        <div className="fx-newsletter-row">
                            <input
                                id="fx-newsletter-email"
                                type="email"
                                name="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(event) => {
                                    setEmail(event.target.value);
                                    if (status !== 'loading') {
                                        setStatus('idle');
                                        setError('');
                                    }
                                }}
                                aria-invalid={status === 'error'}
                                aria-describedby="fx-newsletter-note"
                                disabled={status === 'loading'}
                                required
                            />
                            <button type="submit" disabled={status === 'loading'} aria-label="Subscribe to the LuxeStore edit">
                                {status === 'success' ? <FiCheck aria-hidden="true" /> : <FiArrowRight aria-hidden="true" />}
                            </button>
                        </div>
                        <p
                            id="fx-newsletter-note"
                            className={`fx-newsletter-note ${status === 'error' ? 'is-error' : ''} ${status === 'success' ? 'is-success' : ''}`}
                            role={status === 'error' ? 'alert' : 'status'}
                        >
                            {status === 'loading'
                                ? 'Adding you to the list…'
                                : status === 'success'
                                    ? message
                                    : error || 'One considered email, now and then. Unsubscribe anytime.'}
                        </p>
                    </form>
                    <p className="fx-newsletter-small">By subscribing you agree to receive marketing emails from LuxeStore.</p>
                </div>
            </div>
        </section>
    );
};

export default Newsletter;
