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
    export const createGoalTemplateDFP = "createGoalTemplateDFP";
    export const createGoalTemplateVideoPlaza = "createGoalTemplateVideoPlaza";
    ""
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
                "name": "Upload Deal Grid",
                "key": uploadDealGrid
            },
            {
                "name": "Upload Supporting Documents",
                "key": uploadSupportingDocs
            }
        ],
        '/settings': [
            {
                "name": "Goal Template - DFP",
                "key": createGoalTemplateDFP
            },
            {
                "name": "Goal Template - Video Plaza",
                "key": createGoalTemplateVideoPlaza
            }
        ]
    };
}