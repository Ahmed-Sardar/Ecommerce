import { useEffect } from 'react';
import { motion as Motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useGetProductsQuery, useGetTopProductsQuery } from '../../slices/productsApiSlice';
import { uniqueProducts } from '../landing/catalogUtils';
import CinematicHero from '../scenes/CinematicHero';
import GlassScene from '../scenes/GlassScene';
import LiquidScene from '../scenes/LiquidScene';
import WaterScene from '../scenes/WaterScene';
import EditorialScene from '../scenes/EditorialScene';
import ProductScene from '../scenes/ProductScene';
import ShopScene from '../scenes/ShopScene';
import ParticleScene from '../scenes/ParticleScene';
import CommunityScene from '../scenes/CommunityScene';
import FinalScene from '../scenes/FinalScene';
import ManifestoScene from './ManifestoScene';
import StoryRail from './StoryRail';
import Newsletter from '../experience/Newsletter';
import '../../styles/scenes.css';

const pick = (products, pattern) => products.find((product) => pattern.test(`${product.name} ${product.category}`));

const LandingPage = () => {
    const reduced = useReducedMotion();
    const latest = useGetProductsQuery({ pageNumber: 1 });
    const top = useGetTopProductsQuery();
    const electronics = useGetProductsQuery({ keyword: 'Electronics', pageNumber: 1 });
    const fashion = useGetProductsQuery({ keyword: 'Fashion', pageNumber: 1 });
    const beauty = useGetProductsQuery({ keyword: 'Beauty', pageNumber: 1 });
    const watches = useGetProductsQuery({ keyword: 'Watches', pageNumber: 1 });
    const shoes = useGetProductsQuery({ keyword: 'Shoes', pageNumber: 1 });
    const queries = [latest, top, electronics, fashion, beauty, watches, shoes];
    const { scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

    const all = uniqueProducts(
        latest.data?.products || [],
        top.data || [],
        fashion.data?.products || [],
        electronics.data?.products || [],
        beauty.data?.products || [],
        watches.data?.products || [],
        shoes.data?.products || [],
    );
    const demoPool = all.filter((product) => product.isDemo);
    const featuredPool = demoPool.length ? demoPool : all;
    const shopProducts = [...featuredPool]
        .sort((a, b) => (Number(b.isFeatured) - Number(a.isFeatured)) || (b.rating - a.rating))
        .slice(0, 18);
    const loading = queries.some((query) => query.isLoading);
    const failed = queries.every((query) => query.isError);
    const retry = () => queries.forEach((query) => query.refetch());
    const pickFeatured = (pattern) => pick(featuredPool, pattern) || featuredPool[0] || all[0];

    const heroProduct = pickFeatured(/headphone/i);
    const glassProduct = pickFeatured(/watch|sunglass|headphone/i);
    const waterProduct = pickFeatured(/beauty|serum|perfume|lotion/i);
    const productScene = pickFeatured(/watch|headphone|camera/i);

    const reviews = all
        .flatMap((product) => (product.reviews || [])
            .filter((review) => review.comment && review.name)
            .map((review) => ({ ...review, product })))
        .slice(0, 5);

    useEffect(() => {
        document.title = 'LuxeStore — A little less ordinary';
    }, []);

    return (
        <div className="luxe-landing luxe-scenes">
            {!reduced && <Motion.div className="scene-progress" style={{ scaleX: progress }} aria-hidden="true" />}

            <StoryRail />

            <CinematicHero product={heroProduct} />
            <GlassScene product={glassProduct} />
            <LiquidScene />
            <WaterScene product={waterProduct} />
            <EditorialScene />

            <ManifestoScene />

            {productScene && <ProductScene product={productScene} />}

            {failed && (
                <div className="scene-state" role="alert">
                    <p className="scene-eyebrow">THE COLLECTION IS TAKING A MOMENT</p>
                    <h2>We could not load the latest pieces.</h2>
                    <p>Your bag and account still work. Try the collection again when you are ready.</p>
                    <button className="scene-button" type="button" onClick={retry}>Reload the collection</button>
                </div>
            )}

            <ShopScene products={shopProducts} loading={loading} />
            <ParticleScene />
            <CommunityScene products={all} reviews={reviews} />
            <FinalScene />
            <Newsletter />
            <div className="scene-end-note">
                <span>LUXESTORE / TEN SCENES, ONE EVERYDAY</span>
                <Link to="/page/1">Keep exploring the collection</Link>
            </div>
        </div>
    );
};

export default LandingPage;
