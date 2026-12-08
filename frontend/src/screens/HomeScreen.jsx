import { lazy } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import LandingPage from '../components/landing/LandingPage';

const CatalogPage = lazy(() => import('../components/landing/CatalogPage'));

const HomeScreen = () => {
    const { keyword, pageNumber } = useParams();
    const { userInfo } = useSelector((state) => state.auth);

    // Signed-in shoppers land straight in the collection, not the campaign.
    if (!keyword && !pageNumber && userInfo) return <CatalogPage />;

    return keyword || pageNumber ? <CatalogPage /> : <LandingPage />;
};

export default HomeScreen;
