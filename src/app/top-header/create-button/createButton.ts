export namespace CreateButton {
    export const createLead = "createLead";
    export const createAdvertiser = "createAdvertiser";
    export const createAgency = "createAgency";
    export const createBrand = "createBrand";
    export const createContacts = "createContacts";
    export const createMeetings = "createMeetings";
    export const createLineItem = "createLineItem";
    export const uploadRODocuments = "uploadRODocuments";
    export const uploadDealGrid = "uploadDealGrid";
    export const uploadSupportingDocs = "uploadSupportingDocs";
    export const createGoalTemplate = "createGoalTemplate";
    export const createTicket = "createTicket";
    export const uploadGenericDocs = 'uploadGenericDocs';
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
                "name": "Create Brand",
                "key": createBrand
            },
            {
                "name": "Create Agency",
                "key": createAgency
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
            },
            {
                "name": "Upload RO Documents",
                "key": uploadRODocuments
            },
            {
                "name": "Upload Deal Grid Documents",
                "key": uploadDealGrid
            },
            {
                "name": "Upload Supporting Documents",
                "key": uploadSupportingDocs
            }
        ],
        '/settings': [
            {
                "name": "Goal Template",
                "key": createGoalTemplate
            }
        ],
        '/core/campaignDetail': [
            {
                "name": "Upload Screenshots",
                "key":  uploadGenericDocs,
                "formName":  "uploadScreenshotCampaign"
            }
        ],
        '/tickets' : [
            {
                "name": "Create Ticket",
                "key": createTicket
            }
        ]
    };

    export const navigationUrl:{} = {
        'createLead' : 'core/leadDetail/',
        'createAdvertiser' : 'channels/advertiser/',
        'createAgency' : 'channels/agency/',
        'createBrand' : 'channels/brand/'
    }
}