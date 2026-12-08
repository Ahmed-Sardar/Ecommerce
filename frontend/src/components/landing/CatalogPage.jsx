import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiArrowLeft, FiSearch } from 'react-icons/fi';
import { useGetProductsQuery } from '../../slices/productsApiSlice';
import { ProductSkeleton } from '../Skeleton';
import Paginate from '../Paginate';
import EditorialProductCard from './EditorialProductCard';
import CollectionHero from './CollectionHero';
import { getChapter } from './collectionThemes';

const SearchCatalog = () => {
    const { keyword, pageNumber } = useParams();
    const { data, isFetching, error, refetch } = useGetProductsQuery({ keyword, pageNumber: pageNumber || 1 });

    return (
        <div className="luxe-catalog">
            <Link className="luxe-text-link" to="/"><FiArrowLeft /> Back to the edit</Link>
            <header className="luxe-catalog-heading">
                <p className="luxe-eyebrow">THE LUXESTORE COLLECTION</p>
                <h1>{keyword ? <>Find your <em>{keyword}.</em></> : <>Good things, <em>all here.</em></>}</h1>
                <p>{keyword ? `Discover products matching “${keyword}”.` : 'The pieces for your everyday. Explore something that feels like you.'}</p>
            </header>
            {isFetching ? <div className="luxe-product-grid" aria-label="Loading products" aria-busy="true">{Array.from({ length: 8 }, (_, i) => <ProductSkeleton key={i} />)}</div>
                : error ? <div className="luxe-state" role="alert"><h2>We couldn’t load this collection.</h2><p>Please try again in a moment.</p><button className="luxe-button" onClick={refetch}>Try again</button></div>
                    : !data?.products?.length ? <div className="luxe-state"><FiSearch size={32} /><h2>A little more exploring?</h2><p>No products matched this search. Try another word or browse the collection.</p><Link className="luxe-button" to="/page/1">Explore all products</Link></div>
                        : <><div className="luxe-collection-count"><span>{data.products.length} pieces on this page</span><span>Page {data.page} of {data.pages}</span></div><div className="luxe-product-grid">{data.products.map((product) => <EditorialProductCard product={product} key={product._id} />)}</div>
                            <Paginate pages={data.pages} page={data.page} keyword={keyword || ''} /></>}
        </div>
    );
};

/** A chapter of the collection: themed hero, then the real inventory grid. */
const ChapterCatalog = () => {
    const { pageNumber } = useParams();
    const { pathname } = useLocation();
    const { userInfo } = useSelector((state) => state.auth);
    const page = Math.max(1, Number(pageNumber) || 1);
    const theme = getChapter(page);
    const { data, isFetching, error, refetch } = useGetProductsQuery({ pageNumber: page });

    const isSignedInHome = pathname === '/' && Boolean(userInfo);
    const greeting = isSignedInHome ? userInfo.name.split(' ')[0] : null;
    const products = data?.products || [];
    const spotlight = products[0];

    useEffect(() => {
        document.title = `LuxeStore — ${theme.label}`;
        return () => { document.title = 'LuxeStore — A little less ordinary'; };
    }, [theme.label]);

    return (
        <div className={`luxe-catalog chapter-page is-${theme.id}`} style={theme.style}>
            <CollectionHero
                theme={theme}
                products={products}
                spotlight={spotlight}
                greeting={greeting}
            />

            <section className="chapter-grid" id="collection-grid" aria-label={`${theme.label} collection`}>
                <header className="chapter-grid-head">
                    <div>
                        <p className="chapter-grid-label">CHAPTER {String(theme.number).padStart(2, '0')} / {theme.label.toUpperCase()}</p>
                        <h2>The pieces, <em>in this light.</em></h2>
                    </div>
                    <div className="chapter-grid-meta">
                        <span>{data ? `${products.length} pieces on this page` : 'Gathering the pieces'}</span>
                        <span>{data ? `Chapter ${data.page} of ${data.pages}` : ''}</span>
                    </div>
                </header>

                {isFetching ? (
                    <div className="luxe-product-grid" aria-label="Loading products" aria-busy="true">
                        {Array.from({ length: 8 }, (_, i) => <ProductSkeleton key={i} />)}
                    </div>
                ) : error ? (
                    <div className="luxe-state" role="alert">
                        <h2>We couldn’t load this chapter.</h2>
                        <p>Your bag and account still work. Try the collection again in a moment.</p>
                        <button className="luxe-button" onClick={refetch}>Try again</button>
                    </div>
                ) : !products.length ? (
                    <div className="luxe-state">
                        <FiSearch size={30} />
                        <h2>This chapter is still being styled.</h2>
                        <p>Head back to the first chapter to keep exploring the collection.</p>
                        <Link className="luxe-button" to="/page/1">Start at chapter one</Link>
                    </div>
                ) : (
                    <>
                        <div className="luxe-product-grid">
                            {products.map((product) => (
                                <EditorialProductCard product={product} key={product._id} />
                            ))}
                        </div>
                        <Paginate pages={data.pages} page={data.page} />
                    </>
                )}
            </section>
        </div>
    );
};

const CatalogPage = () => {
    const { keyword } = useParams();
    return keyword ? <SearchCatalog /> : <ChapterCatalog />;
};

export default CatalogPage;
