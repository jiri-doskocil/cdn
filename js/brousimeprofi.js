// Rozbalení a sblení filtrů
(() => {
    'use strict';

    const initiallyOpen = new Set(['flags']);
    const flagsLabel = 'Příznaky';

    const openByGroup = new Map();
    const initialized = new WeakSet();
    let panelNumber = 0;

    function addToggle(heading, panels, key, hasActiveValue) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'bp-filter-toggle';

        const label = heading.querySelector(':scope > span:first-child');
        if (label) {
            button.textContent = label.textContent.trim();
            label.replaceWith(button);
        } else {
            button.textContent = heading.textContent.trim();
            heading.replaceChildren(button);
        }

        const panelIds = panels.map((panel) => {
            if (!panel.id) {
                panel.id = 'bp-filter-panel-' + ++panelNumber;
            }
            panel.classList.add('bp-filter-panel');
            return panel.id;
        });
        button.setAttribute('aria-controls', panelIds.join(' '));

        function setOpen(open) {
            button.setAttribute('aria-expanded', String(open));
            panels.forEach((panel) => {
                panel.hidden = !open;
            });
        }

        setOpen(openByGroup.get(key) ?? (initiallyOpen.has(key) || hasActiveValue));
        button.addEventListener('click', () => {
            const open = button.getAttribute('aria-expanded') === 'false';
            openByGroup.set(key, open);
            setOpen(open);
        });
    }

    function hasCheckedValue(container) {
        return Boolean(container.querySelector('input[type="checkbox"]:checked, input[type="radio"]:checked'));
    }

    function hasActivePrice(filters) {
        function priceAt(selector) {
            const text = filters.querySelector(selector)?.textContent;
            return text ? Number(Array.from(text).filter((character) => character.trim()).join('').replace(',', '.')) : NaN;
        }

        return priceAt('#min') > priceAt('#categoryMinValue') ||
            priceAt('#max') < priceAt('#categoryMaxValue');
    }

    function initialize() {
        const filters = document.querySelector('body.type-category #filters');
        if (!filters) return;

        const price = filters.querySelector(':scope > .slider-wrapper');
        const priceHeading = price?.querySelector(':scope > h4');
        const pricePanels = Array.from(price?.querySelectorAll(':scope > .slider-header, :scope > .slider-content') ?? []);
        if (priceHeading && pricePanels.length === 2 && !initialized.has(price)) {
            addToggle(priceHeading, pricePanels, 'price', hasActivePrice(filters));
            initialized.add(price);
        }

        const flags = filters.querySelector('.filter-section-boolean');
        const flagPanel = flags?.querySelector(':scope > .param-filter-top');
        if (flagPanel && !initialized.has(flags)) {
            const heading = document.createElement('h4');
            heading.textContent = flagsLabel;
            flagPanel.before(heading);
            addToggle(heading, [flagPanel], 'flags', hasCheckedValue(flagPanel));
            initialized.add(flags);
        }

        const sections = filters.querySelectorAll('.filter-section-manufacturer, .filter-section-parametric');
        sections.forEach((section) => {
            if (initialized.has(section)) return;

            const heading = section.querySelector(':scope > h4');
            const form = section.querySelector(':scope > form');
            if (!heading || !form) return;

            const parameterClass = Array.from(section.classList).find((name) =>
                name.startsWith('filter-section-parametric-id-')
            );
            const key = parameterClass ?? (section.id || heading.textContent.trim());

            addToggle(heading, [form], key, hasCheckedValue(form));
            initialized.add(section);
        });
    }

    document.addEventListener('ShoptetDOMPageContentLoaded', initialize);
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize, { once: true });
    } else {
        initialize();
    }
})();
