// Editorial campaign imagery staged locally from the project's existing
// royalty-free product photography so WebGL shaders never depend on a remote host.
export const campaign = {
    living: '/assets/campaigns/quiet-living.jpg',
    chair: '/assets/campaigns/sculpted-light.jpg',
    leather: '/assets/campaigns/everyday-leather.jpg',
    ritual: '/assets/campaigns/daily-ritual.jpg',
    movement: '/assets/campaigns/movement.jpg',
    timepiece: '/assets/campaigns/timepiece.jpg',
    optics: '/assets/campaigns/optics.jpg',
    soft: '/assets/campaigns/soft-hours.jpg',
};

export const campaignList = Object.values(campaign);

export const trailImages = [
    campaign.chair,
    campaign.leather,
    campaign.timepiece,
    campaign.ritual,
    campaign.movement,
    campaign.optics,
];
