export namespace CreateButton {
    export const createLead = "createLead";
    export const createAdvertiser = "createAdvertiser";
    export const createAgency = "createAgency";
    export const createBrand = "createBrand";
    export const createContacts = "createContacts";
    export const createMeetings = "createMeetings";
    export const createLineItem = "createLineItem";
    export const createButtons: {} = {
        '/core': [
            {
                "name": "Create Lead",
                "key": createLead
            }
        ],
        '/channels': [
            {
                "name": "Create Advertiser",
                "key": createAdvertiser
            },
            {
                "name": "Create Agency",
                "key": createAgency
            },
            {
                "name": "Create Brand",
                "key": createBrand
            },
            {
                "name": "Create Contact",
                "key": createContacts
            },
            {
                "name": "Create Meeting",
                "key": createMeetings
            }
        ],
        '/core/leadDetail': [
            {
                "name": "Create Line Item",
                "key": createLineItem
            }
        ]
    };
}