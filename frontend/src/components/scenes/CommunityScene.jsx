import { FiArrowUpRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { MaskReveal } from '../experience/KineticText';
import TestimonialCarousel from '../experience/TestimonialCarousel';
import { communityImage } from '../../lib/sceneAssets';

/** SCENE 09 — JOIN THE COMMUNITY. Real ratings, real reviews, brand story. */
const CommunityScene = ({ products = [], reviews = [] }) => {
    const rated = products.filter((product) => product.numReviews > 0);
    const averageRating = rated.length
        ? rated.reduce((total, product) => total + product.rating, 0) / rated.length
        : 0;
    const ratingCount = products.reduce((total, product) => total + (product.numReviews || 0), 0);
    const stats = [
        products.length > 0 && { value: String(products.length), label: 'pieces in this edit' },
        averageRating > 0 && { value: averageRating.toFixed(1), label: 'average product rating' },
        ratingCount > 0 && { value: String(ratingCount), label: 'customer ratings' },
    ].filter(Boolean);

    return (
        <section className="scene scene-community" id="community" aria-label="Customer stories and the LuxeStore point of view">
            <div className="scene-inner community-inner">
                <div className="community-story">
                    <p className="scene-eyebrow">SCENE 09 / JOIN THE COMMUNITY</p>
                    <MaskReveal as="h2" className="community-title">
                        A brand built<br />on <em>good finds.</em>
                    </MaskReveal>
                    <p className="scene-lede">
                        We started LuxeStore with a simple idea: the things you live with
                        should feel considered — and a little less ordinary. This is what
                        that looks like in the wild.
                    </p>

                    {stats.length > 0 && (
                        <dl className="community-stats">
                            {stats.map((stat) => (
                                <div key={stat.label}>
                                    <dt>{stat.label}</dt>
                                    <dd>{stat.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}

                    <figure className="community-photo">
                        <img src={communityImage} alt="A look from the LuxeStore campaign archive" loading="lazy" decoding="async" />
                        <figcaption>
                            <span>FROM THE CAMPAIGN ARCHIVE</span>
                            <span>SHOT FOR THE EVERYDAY</span>
                        </figcaption>
                    </figure>

                    <Link to="/search/Fashion" className="scene-text-link community-link">
                        Meet the pieces behind the story <FiArrowUpRight />
                    </Link>
                </div>

                <div className="community-voices">
                    {reviews.length > 0 ? (
                        <TestimonialCarousel reviews={reviews} />
                    ) : (
                        <div className="community-quote">
                            <p className="luxe-eyebrow">THE LUXESTORE POINT OF VIEW</p>
                            <blockquote>“Buy less, choose well, and let the everyday do the talking.”</blockquote>
                            <span>— The LuxeStore studio</span>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default CommunityScene;
