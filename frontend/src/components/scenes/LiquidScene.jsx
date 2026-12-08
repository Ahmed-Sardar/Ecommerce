import LiquidPour from '../experience/LiquidPour';
import { liquidFrom, liquidTo } from '../../lib/sceneAssets';

/** SCENE 03 — FLOW INTO STYLE. A single liquid pour between two campaigns. */
const LiquidScene = () => (
    <div className="scene-liquid" id="flow">
        <LiquidPour
            from={liquidFrom}
            to={liquidTo}
            eyebrow="SCENE 03 / FLOW INTO STYLE"
            title={<>Pour a little<br /><em>colour</em> on it.</>}
            description="Tangerine, coral and a shot of cobalt. A fluid edit of pieces that move the way you do — soft tailoring, easy layers, bright accents."
            ctaTo="/search/Fashion"
            ctaLabel="Shop the fluid edit"
            caption="A LIQUID POUR / TANGERINE → CORAL → COBALT"
        />
    </div>
);

export default LiquidScene;
