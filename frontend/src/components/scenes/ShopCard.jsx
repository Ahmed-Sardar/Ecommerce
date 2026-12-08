import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiArrowUpRight, FiCheck, FiHeart, FiMaximize2, FiPlus, FiStar } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { addToCart } from '../../slices/cartSlice';
import { toggleWishlist } from '../../slices/wishlistSlice';
import QuickView from '../experience/QuickView';
import { money, productImage } from '../landing/catalogUtils';
import { CATEGORY_COLORS } from './shopColors';

const ShopCard = ({ product, index }) => {
    const dispatch = useDispatch();
    const [quickView, setQuickView] = useState(false);
    const saved = useSelector((state) => state.wishlist.ids.includes(product._id));
    const quantity = useSelector((state) => state.cart.cartItems.find((item) => item._id === product._id)?.qty || 0);
    const soldOut = product.countInStock <= 0;
    const atLimit = quantity >= product.countInStock;
    const colour = CATEGORY_COLORS[product.category] || '#F7F0E5';

    const add = () => {
        if (soldOut || atLimit) return;
        dispatch(addToCart({ ...product, qty: quantity + 1 }));
        toast.success(`${product.name} added to your bag`, { autoClose: 2200 });
    };

    const save = () => {
        dispatch(toggleWishlist(product._id));
        toast.success(saved ? `${product.name} removed from saved` : `${product.name} saved for later`, { autoClose: 1800 });
    };

    return (
        <article className="shop-card" data-cat={product.category} style={{ '--card-colour': colour }}>
            <div className="shop-visual">
                <Link to={`/product/${product._id}`} className="shop-image" aria-label={`View ${product.name}`}>
                    <img
                        src={productImage(product.image, 700)}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = '/images/placeholder.svg';
                        }}
                    />
                </Link>
                <span className="shop-number">{String(index + 1).padStart(2, '0')}</span>
                <button
                    type="button"
                    className={`shop-heart ${saved ? 'is-saved' : ''}`}
                    aria-pressed={saved}
                    aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                    onClick={save}
                >
                    <FiHeart aria-hidden="true" />
                </button>
                {soldOut && <span className="shop-stock">Sold out</span>}
                <div className="shop-card-actions">
                    <button type="button" onClick={() => setQuickView(true)} aria-label={`Quick view ${product.name}`}>
                        <FiMaximize2 aria-hidden="true" /> <span>Quick view</span>
                    </button>
                    <button
                        type="button"
                        onClick={add}
                        disabled={soldOut || atLimit}
                        aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to bag`}
                    >
                        {quantity ? <FiCheck aria-hidden="true" /> : <FiPlus aria-hidden="true" />}
                        <span>{soldOut ? 'Sold out' : atLimit ? 'In bag' : 'Add to bag'}</span>
                    </button>
                </div>
            </div>

            <div className="shop-meta">
                <span>{product.category}</span>
                {product.numReviews > 0 && (
                    <span className="shop-rating"><FiStar aria-hidden="true" /> {product.rating.toFixed(1)}</span>
                )}
            </div>
            <Link className="shop-name" to={`/product/${product._id}`}>
                <h3>{product.name}</h3>
                <FiArrowUpRight aria-hidden="true" />
            </Link>
            <p className="shop-price">
                {money(product.price)}
                {product.originalPrice > product.price && <del>{money(product.originalPrice)}</del>}
            </p>

            {quickView && <QuickView product={product} onClose={() => setQuickView(false)} />}
        </article>
    );
};

export default ShopCard;
