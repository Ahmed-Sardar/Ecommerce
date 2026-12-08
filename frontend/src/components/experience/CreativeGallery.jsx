import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiInstagram } from 'react-icons/fi';
import PhotoTrail from './PhotoTrail';
import RippleImage from './RippleImage';
import RgbSplitImage from './RgbSplitImage';
import { SplitReveal } from './KineticText';
import { campaign, trailImages } from '../../lib/experienceAssets';
import { productImage } from '../landing/catalogUtils';

const sideShots = [
    { image: campaign.optics, label: 'A different point of view', product: 'Fashion' },
    { image: campaign.timepiece, label: 'Time, well spent', product: 'Fashion' },
];

/** Creative gallery: photo trail over the section, fabric wave on the feature plate. */
const CreativeGallery = ({ products = [] }) => {
    const shoppable = products.slice(0, 2);

    return (
        <section className="fx-gallery" id="gallery" aria-label="The LuxeStore gallery">
            <PhotoTrail images={trailImages} className="fx-gallery-trail" />
            <div className="luxe-wrap fx-gallery-inner">
                <header className="fx-gallery-heading">
                    <div>
                        <p className="luxe-eyebrow">IN THE WILD / @LUXESTORE</p>
                        <SplitReveal
                            as="h2"
                            lines={['In full colour,', 'in good light.']}
                            serifLines={[1]}
                            mode="chars"
                            className="fx-gallery-title"
                        />
                    </div>
                    <p>Photographed in the spaces and moments they were made for. Move across the frame — the good stuff follows.</p>
                </header>

                <div className="fx-gallery-grid">
                    <figure className="fx-gallery-feature">
                        <RippleImage
                            src={campaign.movement}
                            alt="Fabric moving in soft light"
                            mode="fabric"
                            strength={1.4}
                            className="fx-gallery-feature-media"
                        />
                        <figcaption>
                            <span>01 / THE MOVEMENT EDIT</span>
                            <Link to="/search/Fashion">Shop fashion <FiArrowUpRight /></Link>
                        </figcaption>
                    </figure>

                    <div className="fx-gallery-side">
                        {sideShots.map((shot, index) => (
                            <figure className="fx-gallery-shot" key={shot.label}>
                                <RgbSplitImage src={shot.image} alt={shot.label} />
                                <figcaption>
                                    <span>{String(index + 2).padStart(2, '0')} / {shot.label.toUpperCase()}</span>
                                    <Link to={`/search/${encodeURIComponent(shot.product)}`} aria-label={`Shop ${shot.product}`}>
                                        <FiArrowUpRight />
                                    </Link>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </div>

                {shoppable.length > 0 && (
                    <div className="fx-gallery-shop" aria-label="Shop the gallery">
                        {shoppable.map((product) => (
                            <Link key={product._id} to={`/product/${product._id}`} className="fx-gallery-shop-item">
                                <img
                                    src={productImage(product.image, 300)}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    onError={(event) => { event.currentTarget.style.display = 'none'; }}
                                />
                                <span>{product.name}</span>
                                <FiArrowUpRight aria-hidden="true" />
                            </Link>
                        ))}
                    </div>
                )}

                <footer className="fx-gallery-foot">
                    <a href="https://www.instagram.com/" target="_blank" rel="noreferrer noopener">
                        <FiInstagram aria-hidden="true" /> Follow the everyday
                    </a>
                    <span>SHARE YOURS WITH #LUXESTORE</span>
                </footer>
            </div>
        </section>
    );
};

export default CreativeGallery;
