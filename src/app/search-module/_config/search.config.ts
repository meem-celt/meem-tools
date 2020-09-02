export namespace SearchConfig {
    export const LINK: String = 'link';
    export const SEARCH_ACTION: {} = {
        lead: { 'type': LINK, 'url': 'core/leadDetail/' },
        lineitem: { 'type': LINK, 'url': 'core/lineItemDetail/' },
        // campaignadtarget: { 'type': LINK, 'url': 'core/leadDetail/' },
        advertiser: { 'type': LINK, 'url': 'channels/advertiser/' },
        agency: { 'type': LINK, 'url': 'channels/agency/' },
        brand: { 'type': LINK, 'url': 'channels/brand/' },
    };

    export const CONTENT_ICONS = {
        lead: 'icon2-leads fs-14',
        lineitem: 'icon2-line-item fs-10',
        campaignadtarget: 'icon2-goals fs-14',
        advertiser: 'icon2-advertiser fs-14',
        agency: 'icon2-agency fs-14',
        brand: 'icon2-brand fs-14',
    }
}
