import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import RippleImage from '../experience/RippleImage';
import { MagneticLink } from '../landing/MotionPrimitives';
import { money, productImage } from '../landing/catalogUtils';
import { waterImage } from '../../lib/sceneAssets';

/** SCENE 04 — FIND YOUR FLOW. One full-screen pond, real pointer ripples. */
const WaterScene = ({ product }) => (
    <section className="scene scene-water" id="water" aria-labelledby="water-title">
        <div className="water-media">
            <RippleImage
                className="water-ripple"
                src={waterImage}
                alt="Still water, disturbed by expanding rings"
                mode="water"
                strength={1.6}
                priority
            />
            <div className="water-tint" aria-hidden="true" />
            <div className="water-grain" aria-hidden="true" />
        </div>

        <div className="scene-inner water-inner">
            <div className="water-copy">
                <p className="scene-eyebrow">SCENE 04 / FIND YOUR FLOW</p>
                <h2 id="water-title">Still water.<br /><em>Moving ideas.</em></h2>
                <p className="scene-lede">
                    Light, glass and the things that catch it. Touch the surface and watch
                    the collection ripple outward — every ring is yours.
                </p>
                <div className="water-actions">
                    <MagneticLink to="/search/Beauty" className="luxe-button-light">Shop the water edit</MagneticLink>
                    <a className="scene-text-link" href="#edit">Next: the fashion edit <FiArrowUpRight /></a>
                </div>
                <span className="water-hint">MOVE OR TAP THE WATER TO MAKE A WAVE</span>
            </div>

            {product && (
                <Link to={`/product/${product._id}`} className="water-product" aria-label={`View ${product.name}`}>
                    <div className="water-product-media">
                        <img src={productImage(product.image, 320)} alt="" loading="lazy" decoding="async" />
                    </div>
                    <div>
                        <span>FEATURED IN THE WATER EDIT</span>
                        <strong>{product.name}</strong>
                        <span className="water-product-price">{money(product.price)}</span>
                    </div>
                    <span className="water-product-arrow"><FiArrowUpRight /></span>
                </Link>
            )}
        </div>

        <span className="water-coordinate" aria-hidden="true">AQUA / TURQUOISE / DEEP BLUE / MINT</span>
    </section>
);

export default WaterScene;
