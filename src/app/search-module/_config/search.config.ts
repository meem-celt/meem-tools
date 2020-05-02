export namespace SearchConfig {
    const lineitem = 'lineitem';
    const lead = 'lead';
    const goal = 'campaignadtarget';
    const advertiser = 'advertiser';
    const agency = 'agency';
    export const LINK: String = 'link';
    export const SEARCH_ACTION: {} = {
        lead: { 'type': LINK, 'url': 'core/leadDetail/' },
        lineitem: { 'type': LINK, 'url': 'core/leadDetail/' },
    };
    export const SEARCH_MODEL = [
        {
            name: "Leads",
            model: lead,
            url: 'core/lead/?length=4&fields=id,name&search='
        },
        {
            name: "Line Items",
            model: lineitem,
            url: 'core/lineItem/?length=4&fields=id,name&search='
        },
        {
            name: "Goals",
            model: goal,
            url: 'core/goal/?length=4&fields=id,name&search='
        },
        {
            name: "Advertisers",
            model: advertiser,
            url: 'core/advertiser/?length=4&fields=id,name,logoImage&search='
        },
        {
            name: "Agencies",
            model: agency,
            url: 'core/agency/?length=4&fields=id,name,logoImage&search='
        }
    ];

    export const CONTENT_ICONS = {
        lead: 'icon2-leads fs-14',
        lineitem: 'icon2-line-item fs-10',
        campaignadtarget: 'icon2-goals fs-14',
        advertiser: '',
        agency: '',
    }
}
