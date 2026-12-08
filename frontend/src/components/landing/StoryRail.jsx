import { useEffect, useState } from 'react';

const CHAPTERS = [
    { id: 'discover', number: '01', label: 'Discover' },
    { id: 'break', number: '02', label: 'Break the ordinary' },
    { id: 'flow', number: '03', label: 'Flow into style' },
    { id: 'water', number: '04', label: 'Find your flow' },
    { id: 'edit', number: '05', label: 'The fashion edit' },
    { id: 'point-of-view', number: '—', label: 'The point of view' },
    { id: 'product', number: '06', label: 'Experience the object' },
    { id: 'shop', number: '07', label: 'Explore everything' },
    { id: 'particles', number: '08', label: 'Be inspired' },
    { id: 'community', number: '09', label: 'Join the community' },
    { id: 'final', number: '10', label: 'Discover more' },
];

/** Fixed scene index. Observes the real sections, so it also works with Lenis. */
const StoryRail = () => {
    const [active, setActive] = useState(CHAPTERS[0].id);

    useEffect(() => {
        const sections = CHAPTERS
            .map((chapter) => document.getElementById(chapter.id))
            .filter(Boolean);
        if (!sections.length) return undefined;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, []);

    return (
        <nav className="story-rail" aria-label="Jump to a scene">
            <span className="story-rail-line" aria-hidden="true" />
            {CHAPTERS.map((chapter) => {
                const isActive = active === chapter.id;
                return (
                    <a
                        key={chapter.id}
                        href={`#${chapter.id}`}
                        className={`story-rail-link ${isActive ? 'is-active' : ''}`}
                        aria-current={isActive ? 'true' : undefined}
                    >
                        <span className="story-rail-dot" aria-hidden="true" />
                        <span className="story-rail-number">{chapter.number}</span>
                        <span className="story-rail-label">{chapter.label}</span>
                    </a>
                );
            })}
        </nav>
    );
};

export default StoryRail;
