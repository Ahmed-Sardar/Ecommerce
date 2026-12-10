import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiStar } from 'react-icons/fi';
import GlassShatter from '../experience/GlassShatter';
import { MagneticLink } from '../landing/MotionPrimitives';
import { money, productImage } from '../landing/catalogUtils';
import { glassImage } from '../../lib/sceneAssets';

/** SCENE 02 — BREAK THE ORDINARY. Cobalt glass, one fracture, one product. */
const GlassScene = ({ product }) => (
    <div className="scene-glass" id="break">
        <GlassShatter
            image={glassImage}
            eyebrow="SCENE 02 / BREAK THE ORDINARY"
            title={<>Step through<br />the <em>glass.</em></>}
            caption="A cooler world of optical clarity, chrome and one very good object."
        >
            <div className="glass-underlay">
                <div className="glass-media">
                    {product && (
                        <img
                            src={productImage(product.image, 1000)}
                            alt={product.name}
                            loading="eager"
                            fetchPriority="high"
                            decoding="async"
                        />
                    )}
                    <span className="glass-media-tag">THE FEATURED OBJECT</span>
                    <span className="glass-media-ring" aria-hidden="true" />
                </div>
                <div className="glass-copy">
                    <p className="luxe-eyebrow">SCENE 02 / THE COBALT EDIT</p>
                    <h2>{product ? product.name : 'Made to be looked at twice.'}</h2>
                    {product && (
                        <>
                            <p className="glass-brand">{product.brand} · {product.category}</p>
                            <p className="glass-price">
                                {money(product.price)}
                                {product.numReviews > 0 && (
                                    <span><FiStar aria-hidden="true" /> {product.rating.toFixed(1)}</span>
                                )}
                            </p>
                        </>
                    )}
                    <p className="glass-description">
                        {product?.description || 'Selected objects with clean lines, honest materials and a little bit of shine.'}
                    </p>
                    <div className="glass-actions">
                        {product ? (
                            <MagneticLink to={`/product/${product._id}`}>Discover the object</MagneticLink>
                        ) : (
                            <MagneticLink to="/page/1">Shop the edit</MagneticLink>
                        )}
                        <Link className="scene-text-link" to="/search/Electronics">
                            More in electronics <FiArrowUpRight />
                        </Link>
                    </div>
                    <span className="glass-coordinate">51°30′N / A STUDY IN REFLECTION</span>
                </div>
            </div>
        </GlassShatter>
    </div>
);

export default GlassScene;
