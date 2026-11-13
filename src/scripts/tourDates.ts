export function initTimedTicketReleases() {
    const timedActions = document.querySelectorAll<HTMLElement>('[data-reveal-date]');
    const ticketTags = document.querySelectorAll<HTMLElement>('[data-suffix]');
    const now = new Date();

    let earliestFutureDate: Date | null = null;
    let visibilityChanged = false;

    timedActions.forEach(action => {
        const revealDateStr = action.getAttribute('data-reveal-date');
        if (!revealDateStr) return;
        const revealDate = new Date(revealDateStr);

        if (now >= revealDate) {
            if (action.style.display === 'none') {
                action.style.display = '';
                visibilityChanged = true;
            }
        } else {
            action.style.display = 'none';
            if (!earliestFutureDate || revealDate < earliestFutureDate) {
                earliestFutureDate = revealDate;
            }
        }
    });

    ticketTags.forEach(tag => {
        const suffix = tag.getAttribute('data-suffix');
        if (!suffix) return;

        // Find associated action or reveal date in the same tour-dates__item
        const parentItem = tag.closest('.tour-dates__item');
        const revealEl = parentItem?.querySelector<HTMLElement>('[data-reveal-date]');
        const revealDateStr = revealEl?.getAttribute('data-reveal-date');

        const shouldRemoveSuffix = revealDateStr ? now >= new Date(revealDateStr) : false;

        if (shouldRemoveSuffix) {
            // Remove suffix text from links/nodes within this tag
            const link = tag.querySelector('a') || tag;
            for (const node of Array.from(link.childNodes)) {
                if (node.nodeType === Node.TEXT_NODE && node.nodeValue?.includes(suffix)) {
                    node.nodeValue = node.nodeValue.replace(suffix, '').trimEnd();
                }
            }
        }
    });

    if (visibilityChanged) {
        window.dispatchEvent(new Event('resize'));
    }

    if (earliestFutureDate) {
        const delay = Math.max(0, (earliestFutureDate as Date).getTime() - Date.now());
        // Schedule next check when the reveal date arrives (capped to max 32-bit int)
        if (delay <= 2147483647) {
            setTimeout(() => {
                initTimedTicketReleases();
            }, delay + 100);
        }
    }
}

export function initConcertButtonWidths() {


    const syncButtonWidths = () => {
        const buttons = document.querySelectorAll('.tour-dates__btn') as NodeListOf<HTMLElement>;
        const actions = document.querySelectorAll('.tour-dates__action') as NodeListOf<HTMLElement>;
        if (!buttons.length) return;

        // Reset widths to calculate auto width based on content
        actions.forEach(action => {
            action.style.minWidth = '';
        });

        if (window.innerWidth <= 768) {
            return; // on mobile, let CSS width: 100% take over
        }

        // Find max width of visible buttons
        let maxWidth = 0;
        buttons.forEach(btn => {
            if (btn.offsetParent !== null) { // only measure visible buttons
                const width = btn.getBoundingClientRect().width;
                if (width > maxWidth) {
                    maxWidth = width;
                }
            }
        });

        // Apply max width
        if (maxWidth > 0) {
            actions.forEach(action => {
                if (action.style.display !== 'none') {
                    action.style.minWidth = `${maxWidth}px`;
                }
            });
        }
    };

    // Run initially
    syncButtonWidths();

    // Re-run on resize and font load to be robust
    window.addEventListener('resize', () => {
        requestAnimationFrame(syncButtonWidths);
    });

    if ('fonts' in document) {
        document.fonts.ready.then(() => {
            syncButtonWidths();
        });
    }
}

