import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiHeart } from 'react-icons/fi';
import { SplitReveal } from '../experience/KineticText';
import { ProductSkeleton } from '../Skeleton';
import ShopCard from './ShopCard';
import { CATEGORY_COLORS } from './shopColors';

/** SCENE 07 — EXPLORE EVERYTHING. Colour-coded, shoppable, real inventory. */
const ShopScene = ({ products = [], loading = false }) => {
    const [filter, setFilter] = useState('All');
    const [savedOnly, setSavedOnly] = useState(false);
    const railRef = useRef(null);
    const saved = useSelector((state) => state.wishlist.ids);

    const categories = ['All', ...new Set(products.map((product) => product.category).filter(Boolean))].slice(0, 8);
    const visible = products
        .filter((product) => (savedOnly ? saved.includes(product._id) : true))
        .filter((product) => (filter === 'All' ? true : product.category === filter));

    const scrollRail = (direction) => {
        const rail = railRef.current;
        if (!rail) return;
        const amount = Math.min(rail.clientWidth * 0.8, 420);
        rail.scrollBy({ left: direction * amount, behavior: 'smooth' });
    };

    return (
        <section className="scene scene-shop" id="shop" aria-label="Shop the LuxeStore collection">
            <div className="scene-inner shop-inner">
                <header className="shop-head">
                    <div>
                        <p className="scene-eyebrow">SCENE 07 / EXPLORE EVERYTHING</p>
                        <SplitReveal
                            as="h2"
                            lines={['Find your', 'kind of good.']}
                            serifLines={[1]}
                            mode="words"
                            className="scene-title shop-title"
                        />
                    </div>
                    <div className="shop-tools">
                        <button
                            type="button"
                            className={`shop-saved ${savedOnly ? 'is-active' : ''}`}
                            aria-pressed={savedOnly}
                            onClick={() => setSavedOnly((value) => !value)}
                        >
                            <FiHeart aria-hidden="true" /> Saved <span>{saved.length}</span>
                        </button>
                        <Link className="scene-text-link" to="/page/1">
                            View the full collection <FiArrowUpRight />
                        </Link>
                    </div>
                </header>

                <div className="shop-filters" role="group" aria-label="Filter products by category">
                    {categories.map((category) => (
                        <button
                            key={category}
                            type="button"
                            aria-pressed={filter === category}
                            className={filter === category ? 'is-active' : ''}
                            style={category === 'All' ? undefined : { '--chip': CATEGORY_COLORS[category] || '#F7F0E5' }}
                            onClick={() => { setFilter(category); setSavedOnly(false); }}
                        >
                            {category === 'All' ? 'All pieces' : category}
                        </button>
                    ))}
                </div>

                <div className="shop-rail-wrap">
                    <div className="shop-rail" ref={railRef} tabIndex={0} aria-label="Product carousel">
                        {loading
                            ? Array.from({ length: 4 }, (_, index) => <div className="shop-skeleton" key={index}><ProductSkeleton /></div>)
                            : visible.map((product, index) => <ShopCard key={product._id} product={product} index={index} />)}
                    </div>
                    {!loading && visible.length === 0 && (
                        <div className="shop-empty">
                            <h3>{savedOnly ? 'Nothing saved yet.' : 'More pieces are on their way.'}</h3>
                            <p>
                                {savedOnly
                                    ? 'Tap the heart on any piece to keep it here for later.'
                                    : 'Try another category, or explore the full collection.'}
                            </p>
                            <Link className="scene-button" to="/page/1">Browse the collection</Link>
                        </div>
                    )}
                </div>

                <footer className="shop-foot">
                    <span>DEMONSTRATION CATALOGUE · DRAG, SCROLL OR USE THE ARROWS</span>
                    <span className="shop-count">{visible.length} pieces in this scene</span>
                    <div className="shop-arrows">
                        <button type="button" onClick={() => scrollRail(-1)} aria-label="Previous products"><FiArrowLeft /></button>
                        <button type="button" onClick={() => scrollRail(1)} aria-label="Next products"><FiArrowRight /></button>
                    </div>
                </footer>
            </div>
        </section>
    );
};

export default ShopScene;
