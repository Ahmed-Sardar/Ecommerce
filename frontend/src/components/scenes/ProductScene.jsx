import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion as Motion, useScroll, useReducedMotion } from 'framer-motion';
import { FiArrowUpRight, FiCheck, FiShoppingBag, FiStar } from 'react-icons/fi';
import { toast } from 'react-toastify';
import ProductDepth from '../experience/ProductDepth';
import { addToCart } from '../../slices/cartSlice';
import { money, productImage } from '../landing/catalogUtils';

/** SCENE 06 — EXPERIENCE THE PRODUCT. Emerald stage, one real object. */
const ProductScene = ({ product }) => {
    const ref = useRef(null);
    const dispatch = useDispatch();
    const reduced = useReducedMotion();
    const [added, setAdded] = useState(false);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const inBag = useSelector((state) => state.cart.cartItems.find((item) => item._id === product._id)?.qty || 0);
    const soldOut = product.countInStock <= 0;

    if (!product) return null;

    const add = () => {
        if (soldOut) return;
        dispatch(addToCart({ ...product, qty: inBag + 1 }));
        setAdded(true);
        toast.success(`${product.name} added to your bag`, { autoClose: 2200 });
        window.setTimeout(() => setAdded(false), 2200);
    };

    return (
        <section className="scene scene-product" id="product" ref={ref} aria-labelledby="product-scene-title">
            <span className="product-orbit" aria-hidden="true" />
            <div className="scene-inner product-inner">
                <div className="product-copy">
                    <p className="scene-eyebrow">SCENE 06 / EXPERIENCE THE PRODUCT</p>
                    <h2 id="product-scene-title" className="product-name">{product.name}</h2>
                    <p className="product-brand">{product.brand} · {product.category}</p>
                    {product.numReviews > 0 && (
                        <p className="product-rating">
                            <FiStar aria-hidden="true" /> {product.rating.toFixed(1)}
                            <span>{product.numReviews} ratings</span>
                        </p>
                    )}
                    <p className="scene-lede product-description">{product.description}</p>

                    {product.features?.length > 0 && (
                        <ul className="product-features">
                            {product.features.slice(0, 3).map((feature) => <li key={feature}>{feature}</li>)}
                        </ul>
                    )}

                    <div className="product-buy">
                        <p className="product-price">{money(product.price)}</p>
                        <button
                            type="button"
                            className="scene-button product-add"
                            onClick={add}
                            disabled={soldOut}
                        >
                            {soldOut ? 'Currently sold out' : added ? <>Added to bag <FiCheck /></> : <>Add to bag <FiShoppingBag /></>}
                        </button>
                    </div>
                    <div className="product-links">
                        <Link className="scene-text-link" to={`/product/${product._id}`}>
                            Full product details <FiArrowUpRight />
                        </Link>
                        <span>{product.countInStock > 0 ? `${product.countInStock} available` : 'Join the waitlist in your bag'}</span>
                    </div>
                    <p className="product-hint">MOVE TO ROTATE · SCROLL TO TURN</p>
                </div>

                <Motion.div
                    className="product-stage"
                    initial={reduced ? false : { opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                    <span className="product-stage-word" aria-hidden="true">Object.</span>
                    <div className="product-depth-wrap">
                        <ProductDepth
                            src={productImage(product.image, 1200)}
                            alt={product.name}
                            progress={scrollYProgress}
                            chromaKey={0}
                            className="product-depth"
                        />
                    </div>
                    <span className="product-badge">WEBGL · 2.5D DEPTH</span>
                    <span className="product-stage-index">EMERALD / MINT / WARM WHITE</span>
                </Motion.div>
            </div>
        </section>
    );
};

export default ProductScene;
