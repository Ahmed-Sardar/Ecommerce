import { imageUrl } from '../utils/urls';

const FALLBACK = '/images/placeholder.svg';

/**
 * Plain image with one shared fallback. State lives in the DOM (browser reloads
 * the src when the prop changes), so changing products never cascades renders.
 */
const ImageWithFallback = ({ src, alt, className = '', onError, loading = 'lazy', ...props }) => (
    <img
        {...props}
        src={imageUrl(src || FALLBACK)}
        alt={alt || 'Product image'}
        className={className}
        loading={loading}
        decoding="async"
        onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = FALLBACK;
            event.currentTarget.classList.add('object-contain', 'p-4', 'bg-gray-50');
            onError?.(event);
        }}
    />
);

export default ImageWithFallback;
