import { Link } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const pageWindow = (pages, current) => {
    if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
    const keep = [...new Set([1, pages, current - 1, current, current + 1])]
        .filter((page) => page >= 1 && page <= pages)
        .sort((a, b) => a - b);
    return keep.reduce((list, page, index) => {
        if (index > 0 && page - keep[index - 1] > 1) list.push('gap');
        list.push(page);
        return list;
    }, []);
};

const Paginate = ({ pages, page, isAdmin = false, keyword = '' }) => {
    if (pages <= 1) return null;

    const href = (target) => {
        if (isAdmin) return `/admin/productlist/${target}`;
        return keyword
            ? `/search/${encodeURIComponent(keyword)}/page/${target}`
            : `/page/${target}`;
    };

    // Admin keeps its existing control; the storefront gets a compact pager.
    if (isAdmin) {
        return (
            <div className="flex justify-center mt-12 space-x-2">
                {[...Array(pages).keys()].map((x) => (
                    <Link
                        key={x + 1}
                        to={href(x + 1)}
                        className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-medium transition-all duration-300 ${x + 1 === page
                            ? 'bg-black text-white shadow-lg scale-110'
                            : 'bg-white text-gray-500 hover:bg-gray-100 hover:text-black border border-gray-100'
                            }`}
                    >
                        {x + 1}
                    </Link>
                ))}
            </div>
        );
    }

    return (
        <nav className="luxe-pager" aria-label="Collection pages">
            {page > 1 ? (
                <Link className="luxe-pager-link" to={href(page - 1)} aria-label="Previous page">
                    <FiChevronLeft aria-hidden="true" />
                </Link>
            ) : (
                <span className="luxe-pager-link is-disabled" aria-hidden="true"><FiChevronLeft /></span>
            )}

            {pageWindow(pages, page).map((entry, index) => (
                entry === 'gap' ? (
                    <span className="luxe-pager-gap" key={`gap-${index}`} aria-hidden="true">…</span>
                ) : (
                    <Link
                        key={entry}
                        to={href(entry)}
                        className="luxe-pager-link"
                        aria-current={entry === page ? 'page' : undefined}
                        aria-label={`Page ${entry}`}
                    >
                        {entry}
                    </Link>
                )
            ))}

            {page < pages ? (
                <Link className="luxe-pager-link" to={href(page + 1)} aria-label="Next page">
                    <FiChevronRight aria-hidden="true" />
                </Link>
            ) : (
                <span className="luxe-pager-link is-disabled" aria-hidden="true"><FiChevronRight /></span>
            )}

            <span className="luxe-pager-note">Chapter {page} of {pages}</span>
        </nav>
    );
};

export default Paginate;
