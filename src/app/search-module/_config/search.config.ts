export namespace SearchConfig {
    export const LINK: String = 'link';
    export const SEARCH_ACTION: {} = {
        lead: { 'type': LINK, 'url': 'core/leadDetail/' },
        lineitem: { 'type': LINK, 'url': 'core/lineItemDetail/' },
        campaignadtarget: { 'type': LINK, 'url': 'core/goalDetail/' },
        advertiser: { 'type': LINK, 'url': 'channels/advertiser/' },
        agency: { 'type': LINK, 'url': 'channels/agency/' },
        brand: { 'type': LINK, 'url': 'channels/brand/' },
    };
}
