import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import { SplitReveal } from '../experience/KineticText';
import { useSceneParallax } from '../../lib/useSceneParallax';
import { editorialFeature, editorialShots } from '../../lib/sceneAssets';

/** SCENE 05 — THE EDIT. Asymmetric fashion story on lavender and butter. */
const EditorialScene = () => {
    const ref = useRef(null);
    useSceneParallax(ref, '.editorial-media img', 6);

    return (
        <section className="scene scene-editorial" id="edit" ref={ref} aria-label="The fashion edit, photographed in full colour">
            <div className="scene-inner editorial-inner">
                <header className="scene-head editorial-head">
                    <div>
                        <p className="scene-eyebrow">SCENE 05 / THE FASHION EDIT</p>
                        <SplitReveal
                            as="h2"
                            lines={['A study in', 'full colour.']}
                            serifLines={[1]}
                            mode="chars"
                            className="scene-title editorial-title"
                        />
                    </div>
                    <div className="editorial-intro">
                        <p className="scene-lede">
                            Clothes that behave like good ideas: soft structure, saturated
                            colour, and the kind of pieces you reach for without thinking.
                        </p>
                        <Link to="/search/Fashion" className="scene-text-link">
                            Shop the fashion edit <FiArrowUpRight />
                        </Link>
                    </div>
                </header>

                <div className="editorial-grid">
                    <figure className="editorial-feature">
                        <div className="editorial-media">
                            <img src={editorialFeature} alt="Editorial fashion photographed in full colour" loading="lazy" decoding="async" />
                        </div>
                        <figcaption>
                            <span>01 / THE CAMPAIGN</span>
                            <span>LAVENDER · BUTTER · CORAL</span>
                        </figcaption>
                    </figure>

                    <div className="editorial-side">
                        {editorialShots.slice(0, 2).map((src, index) => (
                            <figure className="editorial-shot" key={src}>
                                <div className="editorial-media">
                                    <img
                                        src={src}
                                        alt={index ? 'A detail from the fashion campaign' : 'A second look from the fashion campaign'}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <figcaption>0{index + 2} / DETAIL</figcaption>
                            </figure>
                        ))}
                    </div>

                    <div className="editorial-palette">
                        <p>THE PALETTE / 05</p>
                        <div className="editorial-swatches" aria-hidden="true">
                            <span style={{ background: '#B9A1F5' }} />
                            <span style={{ background: '#F6D96B' }} />
                            <span style={{ background: '#F7F0E5' }} />
                            <span style={{ background: '#F16D75' }} />
                        </div>
                        <p className="editorial-palette-copy">
                            Lavender, butter yellow, cream and coral. Worn together,
                            deliberately.
                        </p>
                        <Link to="/search/Fashion" className="editorial-palette-link">
                            See the full edit <FiArrowUpRight />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default EditorialScene;
