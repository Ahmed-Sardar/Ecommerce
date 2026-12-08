import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { useLogoutMutation } from '../slices/usersApiSlice';
import { logout } from '../slices/authSlice';
import { FiShoppingBag, FiUser, FiLogOut, FiMenu, FiX, FiSearch, FiArrowUpRight, FiChevronDown } from 'react-icons/fi';
import SearchBox from './SearchBox';
import { heroImage, heroFloat } from '../lib/sceneAssets';

const WORLDS = [
    { label: 'Fashion', to: '/search/Fashion' },
    { label: 'Shoes', to: '/search/Shoes' },
    { label: 'Watches', to: '/search/Watches' },
    { label: 'Bags & accessories', to: '/search/Bags' },
    { label: 'Electronics', to: '/search/Electronics' },
    { label: 'Beauty', to: '/search/Beauty' },
];

const QUICK_LOOKS = [
    { label: 'The full collection', to: '/page/1' },
    { label: 'Explore the scenes', to: '/#shop' },
    { label: 'The fashion edit', to: '/#edit' },
    { label: 'Your shopping bag', to: '/cart' },
];

const Header = () => {
    const { cartItems } = useSelector((state) => state.cart);
    const { userInfo } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [logoutApiCall] = useLogoutMutation();
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [megaOpen, setMegaOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const close = () => { setMobileMenuOpen(false); setSearchOpen(false); setMegaOpen(false); };
    const logoutHandler = async () => {
        try {
            await logoutApiCall().unwrap();
            dispatch(logout());
            navigate('/login');
            close();
        } catch (err) { console.error(err); }
    };
    const cartCount = cartItems.reduce((total, item) => total + item.qty, 0);

    return <header className={`luxe-header ${isScrolled ? 'is-scrolled' : ''}`} onKeyDown={(event) => { if (event.key === 'Escape') close(); }}>
        <a className="luxe-skip" href="#main-content">Skip to content</a>
        <div className="luxe-announcement"><span>A considered edit. An extraordinary everyday.</span><Link to="/page/1" onClick={close}>Discover the collection <FiArrowUpRight /></Link></div>
        <div className="luxe-nav">
            <Link to="/" className="luxe-brand" onClick={close} aria-label="LuxeStore home">Luxe<span>Store</span><sup>®</sup></Link>
            <nav className="luxe-desktop-nav" aria-label="Main navigation">
                <div
                    className="luxe-mega-trigger"
                    onMouseEnter={() => setMegaOpen(true)}
                    onMouseLeave={() => setMegaOpen(false)}
                    onFocus={() => setMegaOpen(true)}
                    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setMegaOpen(false); }}
                >
                    <button
                        type="button"
                        aria-expanded={megaOpen}
                        aria-controls="luxe-mega"
                        onClick={() => setMegaOpen(true)}
                    >
                        The collection <FiChevronDown className={megaOpen ? 'is-open' : ''} aria-hidden="true" />
                    </button>
                </div>
                <Link to={userInfo ? '/page/1' : '/#shop'} onClick={close}>New arrivals</Link>
                <Link to={userInfo ? '/page/6' : '/#community'} onClick={close}>Our point of view</Link>
            </nav>
            <div className="luxe-nav-actions">
                <button aria-label={searchOpen ? 'Close product search' : 'Search products'} aria-expanded={searchOpen} aria-controls="luxe-search-panel" onClick={() => { setSearchOpen(!searchOpen); setMobileMenuOpen(false); setMegaOpen(false); }}>{searchOpen ? <FiX /> : <FiSearch />}</button>
                <div className="luxe-desktop-account">{userInfo ? <details className="luxe-account-menu"><summary><FiUser /><span>{userInfo.name.split(' ')[0]}</span><FiChevronDown size={12} /></summary><nav aria-label="Account navigation"><Link to="/profile">My profile & orders</Link>{userInfo.isAdmin && <><Link to="/admin/productlist">Manage products</Link><Link to="/admin/userlist">Manage users</Link><Link to="/admin/orderlist">Manage orders</Link></>}<button onClick={logoutHandler}><FiLogOut /> Sign out</button></nav></details> : <Link to="/login" className="luxe-account-link"><FiUser /><span>Account</span></Link>}</div>
                <Link className="luxe-bag-link" to="/cart" onClick={close} aria-label={`Shopping bag, ${cartCount} items`}><FiShoppingBag /><span className="luxe-bag-label">Bag</span><span className="luxe-bag-count" aria-live="polite">{cartCount}</span></Link>
                <button className="luxe-menu-toggle" aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileMenuOpen} aria-controls="luxe-mobile-nav" onClick={() => { setMobileMenuOpen(!mobileMenuOpen); setSearchOpen(false); setMegaOpen(false); }}>{mobileMenuOpen ? <FiX /> : <FiMenu />}</button>
            </div>
        </div>

        <AnimatePresence>
            {megaOpen && (
                <Motion.div
                    id="luxe-mega"
                    className="luxe-mega"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    onMouseEnter={() => setMegaOpen(true)}
                    onMouseLeave={() => setMegaOpen(false)}
                >
                    <div className="luxe-mega-inner">
                        <div className="luxe-mega-column">
                            <p className="luxe-eyebrow">SHOP BY WORLD</p>
                            {WORLDS.map((world) => (
                                <Link key={world.label} to={world.to} onClick={close}>
                                    {world.label} <FiArrowUpRight aria-hidden="true" />
                                </Link>
                            ))}
                        </div>
                        <div className="luxe-mega-column">
                            <p className="luxe-eyebrow">QUICK LOOKS</p>
                            {QUICK_LOOKS.map((link) => (
                                <Link key={link.label} to={link.to} onClick={close}>{link.label}</Link>
                            ))}
                        </div>
                        <Link to="/#edit" className="luxe-mega-feature" onClick={close}>
                            <img src={heroImage} alt="" loading="lazy" decoding="async" />
                            <span>SCENE 05 / THE EDIT<strong>A study in colour.</strong></span>
                        </Link>
                        <Link to="/#water" className="luxe-mega-feature" onClick={close}>
                            <img src={heroFloat} alt="" loading="lazy" decoding="async" />
                            <span>SCENE 04 / FIND YOUR FLOW<strong>Touch the water.</strong></span>
                        </Link>
                    </div>
                </Motion.div>
            )}
        </AnimatePresence>

        {searchOpen && <div className="luxe-search-panel" id="luxe-search-panel"><SearchBox onNavigate={close} /><button onClick={close} aria-label="Close search"><FiX /></button></div>}
        {mobileMenuOpen && <nav className="luxe-mobile-nav" id="luxe-mobile-nav" aria-label="Mobile navigation"><Link to="/page/1" onClick={close}>The collection <FiArrowUpRight /></Link><Link to={userInfo ? '/page/2' : '/#shop'} onClick={close}>New arrivals <FiArrowUpRight /></Link><Link to={userInfo ? '/page/6' : '/#community'} onClick={close}>Our point of view <FiArrowUpRight /></Link><Link to={userInfo ? '/profile' : '/login'} onClick={close}>{userInfo ? `Hi, ${userInfo.name} · Your account` : 'Sign in to your account'}<FiUser /></Link>{userInfo?.isAdmin && <><Link to="/admin/productlist" onClick={close}>Manage products</Link><Link to="/admin/userlist" onClick={close}>Manage users</Link><Link to="/admin/orderlist" onClick={close}>Manage orders</Link></>}{userInfo && <button onClick={logoutHandler}><FiLogOut /> Sign out</button>}</nav>}
    </header>;
};

export default Header;
