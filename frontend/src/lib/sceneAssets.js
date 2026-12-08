import demoAssets from './demoAssets.json';

const legacyCampaign = {
    living: '/assets/campaigns/quiet-living.jpg',
    chair: '/assets/campaigns/sculpted-light.jpg',
    leather: '/assets/campaigns/everyday-leather.jpg',
    ritual: '/assets/campaigns/daily-ritual.jpg',
    movement: '/assets/campaigns/movement.jpg',
    timepiece: '/assets/campaigns/timepiece.jpg',
    optics: '/assets/campaigns/optics.jpg',
};

const group = (key) => demoAssets?.byGroup?.[key] || [];

/** Downloaded campaign / element / editorial photography, with the original
 *  staged campaign stills as a safety net for a partially seeded install. */
export const campaignImages = group('campaign');
export const elementImages = group('element');
export const editorialImages = group('editorial');

export const heroImage = campaignImages[0] || legacyCampaign.movement;
export const heroFloat = campaignImages[1] || legacyCampaign.chair;
const elementAssets = demoAssets?.assets?.filter((asset) => asset.group === 'element') || [];
export const glassImage = elementAssets.find((asset) => asset.path.includes('/glass/'))?.path
    || elementImages[0]
    || legacyCampaign.optics;
export const liquidFrom = campaignImages[2] || legacyCampaign.movement;
export const liquidTo = campaignImages[3] || legacyCampaign.leather;
export const waterImage = elementImages[1] || elementImages[0] || legacyCampaign.quiet;
export const editorialFeature = editorialImages[0] || campaignImages[4] || legacyCampaign.chair;
export const editorialShots = [
    editorialImages[1] || campaignImages[5] || legacyCampaign.optics,
    editorialImages[2] || campaignImages[6] || legacyCampaign.timepiece,
    editorialImages[3] || campaignImages[7] || legacyCampaign.leather,
];
export const finalImage = campaignImages[8] || campaignImages[0] || legacyCampaign.living;
export const communityImage = editorialImages[4] || campaignImages[9] || legacyCampaign.ritual;
export const particleFrom = campaignImages[6] || legacyCampaign.ritual;
export const particleTo = campaignImages[7] || legacyCampaign.timepiece;

export const socialImages = [...campaignImages, ...editorialImages].slice(0, 5);

export const fallbackCampaign = legacyCampaign;
