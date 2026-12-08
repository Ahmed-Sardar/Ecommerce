import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Header from './components/Header';
import Footer from './components/Footer';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ScrollToTop from './components/ScrollToTop';
import { SmoothScroll } from './lib/smoothScroll';
import './styles/landing.css';
import './styles/experience.css';
import './styles/collection.css';

const App = () => {
  const { pathname } = useLocation();
  const { userInfo } = useSelector((state) => state.auth);
  const isLanding = pathname === '/' && !userInfo;
  const isCollection = pathname === '/' || pathname.startsWith('/page/') || pathname.startsWith('/search/');
  const mainClass = isLanding
    ? 'luxe-main'
    : isCollection
      ? 'luxe-catalog-main'
      : 'luxe-app-main container mx-auto px-4 pb-16 min-h-[calc(100vh-100px)]';
  return (
    <SmoothScroll>
      <ScrollToTop />
      <Header />
      <main id="main-content" className={mainClass}>
        <Suspense
          fallback={(
            <div className="route-loading" role="status" aria-live="polite">
              <span aria-hidden="true" />
              <span className="route-loading-label">Loading</span>
            </div>
          )}
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ToastContainer />
    </SmoothScroll>
  );
};

export default App;
