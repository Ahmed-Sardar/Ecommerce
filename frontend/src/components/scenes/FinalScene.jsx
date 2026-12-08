import { Link } from 'react-router-dom';
import { FiInstagram } from 'react-icons/fi';
import { MagneticLink } from '../landing/MotionPrimitives';
import { finalImage, socialImages } from '../../lib/sceneAssets';

/** SCENE 10 — DISCOVER MORE. The last campaign frame, then the footer. */
const FinalScene = () => (
    <section className="scene scene-final" id="final" aria-labelledby="final-title">
        <img className="final-image" src={finalImage} alt="The closing campaign image" loading="lazy" decoding="async" />
        <div className="final-scrim" aria-hidden="true" />
        <div className="final-palette" aria-hidden="true">
            <span style={{ background: '#F16D75' }} />
            <span style={{ background: '#F28C45' }} />
            <span style={{ background: '#F6D96B' }} />
            <span style={{ background: '#A8DCC5' }} />
        </div>

        <div className="scene-inner final-inner">
            <div className="final-copy">
                <p className="scene-eyebrow">SCENE 10 / DISCOVER MORE</p>
                <h2 id="final-title">Your next<br /><em>favourite</em><br />is waiting.</h2>
                <p className="final-lede">
                    One more look, then the good part: finding the thing that feels like you.
                </p>
                <div className="final-actions">
                    <MagneticLink to="/page/1" className="luxe-button-light">Explore everything</MagneticLink>
                    <Link className="scene-text-link" to="/cart">Review your bag</Link>
                </div>
            </div>

            <div className="final-side">
                <p className="scene-eyebrow"><FiInstagram aria-hidden="true" /> @LUXESTORE / IN THE WILD</p>
                <div className="final-social">
                    {socialImages.map((src, index) => (
                        <a
                            key={src}
                            href="https://www.instagram.com/"
                            target="_blank"
                            rel="noreferrer noopener"
                            aria-label={`LuxeStore on Instagram, image ${index + 1}`}
                        >
                            <img src={src} alt="" loading="lazy" decoding="async" />
                        </a>
                    ))}
                </div>
                <p className="final-note">
                    Share your everyday with <strong>#LUXESTORE</strong> for a chance to appear here.
                </p>
            </div>
        </div>

        <div className="final-coordinates">
            <span>A LITTLE LESS ORDINARY / SINCE 2026</span>
            <span>MADE FOR THE EVERYDAY</span>
        </div>
    </section>
);

export default FinalScene;
