import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import RippleImage from './RippleImage';
import { MagneticLink } from '../landing/MotionPrimitives';
import { money, productImage } from '../landing/catalogUtils';

/** Underlay of the glass-shatter transition: real products, real prices. */
const FeaturedEdit = ({ image, products = [] }) => (
    <div className="fx-featured luxe-wrap">
        <div className="fx-featured-copy">
            <p className="luxe-eyebrow">THE FEATURED EDIT / 03</p>
            <h2>A point of view,<br />in <em>every detail.</em></h2>
            <p>
                Selected pieces from the LuxeStore collection — quiet forms, honest materials,
                made for the life you actually live.
            </p>
            <MagneticLink to="/page/1">Shop the featured edit</MagneticLink>
        </div>

        <div className="fx-featured-media">
            <RippleImage
                src={image}
                alt="The featured edit at home"
                strength={1.15}
                loading="eager"
            />
            <span className="fx-featured-badge">RIPPLE TO EXPLORE</span>
        </div>

        <div className="fx-featured-strip">
            {products.map((product, index) => (
                <Link
                    key={product._id}
                    to={`/product/${product._id}`}
                    className="fx-featured-item"
                    style={{ '--fx-delay': `${index * 60}ms` }}
                >
                    <img
                        src={productImage(product.image, 360)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = '/images/placeholder.svg';
                        }}
                    />
                    <span className="fx-featured-item-name">{product.name}</span>
                    <span className="fx-featured-item-price">{money(product.price)}</span>
                    <FiArrowUpRight className="fx-featured-item-arrow" aria-hidden="true" />
                </Link>
            ))}
        </div>
    </div>
);

export default FeaturedEdit;
