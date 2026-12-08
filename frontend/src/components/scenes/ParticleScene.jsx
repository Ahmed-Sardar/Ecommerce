import PixelDissolve from '../experience/PixelDissolve';
import { particleFrom, particleTo } from '../../lib/sceneAssets';

/** SCENE 08 — BE INSPIRED. A particle universe with pointer dust. */
const ParticleScene = () => (
    <div className="scene-particles" id="particles">
        <PixelDissolve
            dust
            from={particleFrom}
            to={particleTo}
            eyebrow="SCENE 08 / BE INSPIRED"
            title={<>Every piece<br />has a <em>pulse.</em></>}
            description="Scroll through the collection as it comes apart and reassembles — material, colour and detail, one particle at a time."
            ctaTo="/page/1"
            ctaLabel="Explore the collection"
        />
    </div>
);

export default ParticleScene;
