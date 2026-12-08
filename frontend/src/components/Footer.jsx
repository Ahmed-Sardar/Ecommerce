import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion as Motion } from 'framer-motion';
import { FiArrowUpRight, FiArrowUp } from 'react-icons/fi';

const Footer = () => {
    const { userInfo } = useSelector((state) => state.auth);
    const scenesLink = userInfo ? '/page/1' : '/#shop';
    const editLink = userInfo ? '/search/Fashion' : '/#edit';
    const pointOfViewLink = userInfo ? '/page/6' : '/#community';

    return (
        <footer className="luxe-footer">
            <Motion.div
                className="luxe-footer-main luxe-wrap"
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
                <div className="luxe-footer-brand">
                    <Link to="/" className="luxe-brand">Luxe<span>Store</span><sup>®</sup></Link>
                    <p>Good things for the way you live.<br />Everyday. Exceptionally done.</p>
                    <div className="luxe-footer-social">
                        <a href="https://www.instagram.com/" target="_blank" rel="noreferrer noopener">Instagram <FiArrowUpRight aria-hidden="true" /></a>
                        <a href="https://www.pinterest.com/" target="_blank" rel="noreferrer noopener">Pinterest <FiArrowUpRight aria-hidden="true" /></a>
                    </div>
                </div>
                <nav aria-label="Explore LuxeStore">
                    <p className="luxe-eyebrow">TAKE A LOOK AROUND</p>
                    <Link to="/page/1">The collection <FiArrowUpRight /></Link>
                    <Link to={scenesLink}>Explore the scenes <FiArrowUpRight /></Link>
                    <Link to={editLink}>The fashion edit <FiArrowUpRight /></Link>
                    <Link to={pointOfViewLink}>Our point of view <FiArrowUpRight /></Link>
                </nav>
                <nav aria-label="Customer account">
                    <p className="luxe-eyebrow">MAKE YOURSELF AT HOME</p>
                    <Link to={userInfo ? '/profile' : '/login'}>{userInfo ? 'Your account' : 'Sign in'} <FiArrowUpRight /></Link>
                    <Link to="/cart">Your shopping bag <FiArrowUpRight /></Link>
                    <Link to={userInfo ? '/profile' : '/register'}>{userInfo ? 'Your orders' : 'Create an account'} <FiArrowUpRight /></Link>
                    <Link to="/page/1">Browse the collection <FiArrowUpRight /></Link>
                </nav>
                <a className="luxe-back-top" href="#main-content">Back to top <span><FiArrowUp /></span></a>
            </Motion.div>
            <div className="luxe-footer-wordmark" aria-hidden="true">Everyday, elevated.</div>
            <div className="luxe-footer-bottom luxe-wrap">
                <span>© {new Date().getFullYear()} LuxeStore. All rights reserved.</span>
                <span>Thoughtfully explored. Personally yours. <a href="/assets/CREDITS.md" target="_blank" rel="noreferrer noopener">Image credits</a></span>
                <div className="luxe-payment" aria-label="Accepted payment methods">
                    <span>INR ₹</span><span>UPI</span><span>VISA</span><span>Mastercard</span><span>Razorpay</span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
