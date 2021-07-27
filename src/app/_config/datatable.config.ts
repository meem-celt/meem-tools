export namespace DatatableConfig {
    export const LEAD_SUMMARY: string = 'leadSummary';
    export const CHANNELS: string = 'channels';
    export const LEAD_DETAILS: string = 'leadDetail';
    export const LINE_ITEM_DETAIL: string = 'lineItemDetail';
    export const CAMPAIGN_DETAIL: string = 'campaignDetail';
    export const ARCHIVE: string = 'archive';
    export const UNARCHIVE: string = 'unarchive';
    export const DELETE: string = 'delete';
    export const DELETE_DOCUMENT: string = 'deleteDocument';
    export const OTHERS: string = 'others';
    export const POPULATE: string = 'populate';
    export const DUPLICATE: string = 'duplicate';
    export const COMMENT: string = 'comment';
    export const LINK: String = 'link';
    export const HREF: String = 'href';
    export const TICKET_DETAILS: string = 'ticketDetail';
    export const ADVERTISER: string = 'advertiser';
    export const AGENCY: string = 'agency';
    export const BRAND: string = 'brand';
    export const REVENUE_DRILLDOWN: string = 'revenuedrill-down';
    export const TICKETS: string = 'tickets';
    export const PROGRAMMATIC_DRILLDOWN: string = 'programmaticdrill-down';
    export const LEADRECON: string = 'leadRecon';
    export const GOALRECON: string = 'goalRecon'
    export const PANE: string = 'pane';
    export const EDITPANE: string = 'editPane';
    export const GOALS: string = 'goals';
    export const LINEITEM: string = 'lineItem';
    export const REVENUEPANE = 'RevenueDrillDownPane'
    export const OUTPUTDATA = 'outputData'
    export const APPROVALPANE = 'Approvals'

    // export const DATATABLE_LINK_ACTION: {} = {
    //     'leadSummary': { 'type': LINK, 'url': 'core/leadDetail/' },
    //     'leadDetail':
    //         {
    //             'line items' : { 'type': PANE, 'url': LINEITEM },
    //             'goals' : { 'type': PANE, 'url': GOALS }
    //         },
    //     'lineItemDetail': 
    //         {
    //             'goals' : { 'type': LINK, 'url': 'core/goalDetail/' }
    //         },
    //     'channels': { 
    //         'agency': { 'type': LINK, 'url': 'channels/agency/' },
    //         'advertiser': { 'type': LINK, 'url': 'channels/advertiser/' },
    //         'brand': { 'type': LINK, 'url': 'channels/brand/' },
    //         'contacts': { 'type': EDITPANE, 'url': EditButton.editContact, 'id': 'id' },
    //         'meetings': { 'type': EDITPANE, 'url': EditButton.editMeeting, 'id': 'id' }
    //     },
    //     'channels-detail': { 
    //         'advertiser':{'type': LINK, 'url': 'core/leadDetail/' , 'id' : 'id'},
    //         'lead':{'type': LINK, 'url': 'core/leadDetail/' , 'id' : 'id'},
    //         'brand':{'type': LINK, 'url': 'core/brand/' , 'id' : 'id'},
    //         'agency':{'type': LINK, 'url': 'core/agency/' , 'id' : 'id'},
    //         'contacts': { 'type': EDITPANE, 'url': EditButton.editContact, 'id': 'id' },
    //         'meetings': { 'type': EDITPANE, 'url': EditButton.editContact, 'id': 'id' },
    //     },
    //     'channels-brands': {'type': LINK, 'url': 'channels/brand/' , 'id' : 'id'},
    //     'revenuedrill-down': { 'type': LINK, 'url': 'core/leadDetail/' , 'id' : 'line_item__lead' },
    //     'Revenue Drill-Down' : {'type': LINK, 'url': 'core/campaignDetail/', 'id': 'line_item__campaignadtarget__campaign'},
    //     'RevenueDrillDownPane' : {
    //         'line items' : { 'type': REVENUEPANE, 'url': '' , 'id': 'line_item' },
    //         'goals' : { 'type': REVENUEPANE, 'url': '' , 'id': 'line_item__campaignadtarget' },
    //     },
    //     'campaignDetail': 
    //         {
    //             'goals' : { 'type': PANE, 'url': GOALS },
    //         },
    // };
}
