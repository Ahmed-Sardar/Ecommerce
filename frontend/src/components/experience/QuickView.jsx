import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { FiArrowUpRight, FiMinus, FiPlus, FiStar, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { addToCart } from '../../slices/cartSlice';
import { money, productImage } from '../landing/catalogUtils';

/** Reads the product object the catalog already loaded — no extra requests. */
const QuickView = ({ product, onClose }) => {
    const dispatch = useDispatch();
    const [qty, setQty] = useState(1);
    const closeRef = useRef(null);
    const lastFocused = useRef(null);

    useEffect(() => {
        lastFocused.current = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        closeRef.current?.focus();

        const onKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = previousOverflow;
            lastFocused.current?.focus?.();
        };
    }, [onClose]);

    const soldOut = product.countInStock <= 0;
    const add = () => {
        if (soldOut) return;
        dispatch(addToCart({ ...product, qty }));
        toast.success(`${product.name} added to your bag`, { autoClose: 2200 });
        onClose();
    };

    return createPortal(
        <AnimatePresence>
            <Motion.div
                className="fx-modal-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={onClose}
            >
                <Motion.div
                    className="fx-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="fx-quick-title"
                    initial={{ opacity: 0, y: 28, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 18, scale: 0.99 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    onClick={(event) => event.stopPropagation()}
                >
                    <button className="fx-modal-close" type="button" onClick={onClose} ref={closeRef} aria-label="Close quick view">
                        <FiX />
                    </button>
                    <div className="fx-modal-media">
                        <img
                            src={productImage(product.image, 900)}
                            alt={product.name}
                            onError={(event) => {
                                event.currentTarget.onerror = null;
                                event.currentTarget.src = '/images/placeholder.svg';
                            }}
                        />
                        {soldOut && <span className="luxe-stock-label">Sold out</span>}
                    </div>
                    <div className="fx-modal-copy">
                        <p className="luxe-eyebrow">{product.category} / {product.brand}</p>
                        <h2 id="fx-quick-title">{product.name}</h2>
                        {product.numReviews > 0 && (
                            <p className="luxe-product-rating">
                                <FiStar aria-hidden="true" /> {product.rating.toFixed(1)}
                                <span>({product.numReviews} ratings)</span>
                            </p>
                        )}
                        <p className="fx-modal-price">{money(product.price)}</p>
                        <p className="fx-modal-description">{product.description}</p>
                        <div className="fx-modal-actions">
                            <div className="fx-qty" role="group" aria-label="Quantity">
                                <button type="button" onClick={() => setQty((value) => Math.max(1, value - 1))} aria-label="Decrease quantity" disabled={qty <= 1}>
                                    <FiMinus />
                                </button>
                                <span aria-live="polite">{qty}</span>
                                <button type="button" onClick={() => setQty((value) => Math.min(product.countInStock, value + 1))} aria-label="Increase quantity" disabled={qty >= product.countInStock}>
                                    <FiPlus />
                                </button>
                            </div>
                            <button className="luxe-button fx-modal-add" type="button" onClick={add} disabled={soldOut}>
                                {soldOut ? 'Sold out' : 'Add to bag'}
                            </button>
                        </div>
                        <Link className="luxe-text-link fx-modal-details" to={`/product/${product._id}`}>
                            Full product details <FiArrowUpRight />
                        </Link>
                    </div>
                </Motion.div>
            </Motion.div>
        </AnimatePresence>,
        document.body,
    );
};

export default QuickView;
