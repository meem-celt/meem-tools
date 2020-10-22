export namespace DatatableConfig {
    export const LEAD_SUMMARY: string = 'leadSummary';
    export const CHANNELS: string = 'channels';
    export const LEAD_DETAILS: string = 'leadDetail';
    export const LINE_ITEM_DETAIL: string = 'lineItemDetail';
    export const CAMPAIGN_DETAIL: string = 'campaignDetail';
    export const ARCHIVE: string = 'archive';
    export const UNARCHIVE: string = 'unarchive';
    export const DELETE: string = 'delete';
    export const DUPLICATE: string = 'duplicate';
    export const COMMENT: string = 'comment';
    export const LINK: String = 'link';
    export const ADVERTISER: string = 'advertiser';
    export const AGENCY: string = 'agency';
    export const BRAND: string = 'brand';
    export const PANE: string = 'pane';
    export const GOALS: string = 'goals';
    export const LINEITEM: string = 'lineItem';

    export const DATATABLE_LINK_ACTION: {} = {
        'leadSummary': { 'type': LINK, 'url': 'core/leadDetail/' },
        'leadDetail':
            {
                'line items' : { 'type': PANE, 'url': LINEITEM },
                'goals' : { 'type': PANE, 'url': GOALS }
            },
        'lineItemDetail': 
            {
                'goals' : { 'type': LINK, 'url': 'core/goalDetail/' }
            },
        'channels': { 'type': 'link', 'url': { 'agency': 'channels/agency/', 'advertiser': 'channels/advertiser/', 'brand': 'channels/brand/' } },
        'campaignDetail': 
            {
                'goals' : { 'type': PANE, 'url': GOALS },
            },
    };
}
