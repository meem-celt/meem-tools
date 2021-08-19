export const listPieWidgetConfig = {
    "special_dates": {
        "view": "list",
        "highlighter": false,
        "content_type": "contact",
        "dataUrl": [
            {
                "name": "Birthday",
                "url": "core/contact/?fields=id,name,advertiser__name,primary_phone,primary_email,birthday&birthday__range={0}&depth=1"
            },
            {
                "name": "Marriage Anniversary",
                "url": "core/contact/?fields=id,name,advertiser__name,primary_phone,primary_email,marriage_anniversary&marriage_anniversary__range={0}&depth=1"
            }
        ],
        "showIcon": true,
        "empty_state": "No events to show.",
        "data": {
            "icon": {
                "dataKey": "type",
                "function_class": "specialDateIcon"
            },
            "tooltip": {
                "dataKey": "type",
                "function_view": "specialDateTooltip"
            },
            "title": {
                "dataKey": "name",
                "class": "t-12 pw-color mb-1 overflow-ellipsis"
            },
            "sub-title": {
                "dataKey": "advertiser__name",
                "class": "t-10 l-color overflow-ellipsis",
                "hoverDataKey": ["primary_phone", "primary_email"]
            },
            "right-title": {
                "dataKey": "type",
                "function_view": "specialDate",
                "class": "t-10 pw-color mt-2 pt-1 white-space-nowrap"
            }
        }
    },
    "meetings": {
        "view": "list",
        "highlighter": true,
        "content_type": "dsrmeeting",
        "dataUrl": [
            {
                "name": "created",
                "url": "core/dsrmeeting/?fields=id,salesPerson__name,advertiser__name,meetingType__name,meetingDateTime&salesPerson={1}&meetingDateTime__range={0}&depth=1"
            },
            {
                "name": "attendee",
                "url": "core/dsrmeeting/?fields=id,salesPerson__name,advertiser__name,meetingType__name,meetingDateTime&salesPersons__in={1}&meetingDateTime__range={0}&depth=1"
            }
        ],
        "showIcon": false,
        "empty_state": "No meetings scheduled.",
        "data": {
            "highlighter": {
                "dataKey": "meetingDateTime",
                "function_class": "meetingHighlighter"
            },
            "title": {
                "dataKey": ["meetingType__name", "salesPerson__name"],
                "class": "t-12 pw-color mb-1 overflow-ellipsis"
            },
            "sub-title": {
                "dataKey": "advertiser__name",
                "class": "sbh-10 l-color overflow-ellipsis"
            },
            "right-title": {
                "dataKey": "meetingDateTime",
                "function_view": "formatTime",
                "class": "t-10 pw-color mb-1 text-capitalize"
            },
            "right-sub-title": {
                "dataKey": "meetingDateTime",
                "function_view": "todayCheckBottom",
                "class": "sbh-10 l-color"
            }
        }
    },
    "action_items": {
        "view": "both",
        "highlighter": false,
        "content_type": "actionItem",
        "dataUrl": {
            "pending": "core/actionItem/{4}due_date__range={0}&status__name!=Resolved&{3}",
            "resolved": "core/actionItem/{4}status_modified_date__range={0}&status__name=Pending&{3}",
            "created": "core/actionItem/{4}created_date__range={0}&{3}"
        },
        "showIcon": false,
        "empty_state": "No action items {2}.",
        "data": {
            "title": {
                "dataKey": "lead__name",
                "class": "t-12 pw-color mb-1 overflow-ellipsis"
            },
            "sub-title": {
                "dataKey": "advertiser__name",
                "class": "sbh-10 l-color overflow-ellipsis",
            },
            "right-title": {
                "dataKey": "due_date",
                "function_class": "statusColor",
                "function_view": "countdown",
                "class": "t-10",
                "prefix": "statusIcon",
                "functionKey": "status__name"
            },
            "right-sub-title": {
                "dataKey": "due_date",
                "function_view": "showDate",
                "class": "sbh-10 l-color pt-1"
            }
        },
        "data_pie_chart": {
            "pie_chart": [
                { 
                    "title": "Overdue",
                    "color": "failed",
                    "value": "pending"
                }, {
                    "title": "Pending Within SLA",
                    "color": "orange-peel",
                    "value": "pending"
                }, {
                    "title": "Resolved",
                    "color": "live-green",
                    "value": "resolved"
                }
            ],
            "bottom_data": [
                {
                    "title": "Created Today",
                    "value": "created"
                },
                {
                    "title": "Resolved Today",
                    "value": "resolved"
                },
                {
                    "title": "SLA Ending Today",
                    "value": "pending"
                }
            ]
        }
    },
    "tickets": {
        "view": "both",
        "highlighter": false,
        "content_type": "ticket",
        "dataUrl": {
            "pending": "core/ticket/{4}expected_due_date__range={0}&status__name!=Completed&{3}",
            "resolved": "core/ticket/{4}status_modified_date__range={0}&status__name=Completed&{3}",
            "created": "core/ticket/{4}created_date__range={0}&{3}"
        },
        "showIcon": false,
        "empty_state": "No tickets {2}.",
        "data": {
            "title": {
                "dataKey": "name",
                "class": "t-12 pw-color mb-1 overflow-ellipsis"
            },
            "sub-title": {
                "dataKey": "advertiser__name",
                "class": "sbh-10 l-color overflow-ellipsis",
            },
            "right-title": {
                "dataKey": "expected_due_date",
                "function_class": "statusColor",
                "function_view": "countdown",
                "class": "t-10",
                "prefix": "statusIcon",
                "functionKey": "status__name"
            },
            "right-sub-title": {
                "dataKey": "expected_due_date",
                "function_view": "showDate",
                "class": "sbh-10 l-color pt-1"
            }
        },
        "data_pie_chart": {
            "pie_chart": [
                { 
                    "title": "Overdue",
                    "color": "failed",
                    "value": "pending"
                }, {
                    "title": "Pending Within SLA",
                    "color": "orange-peel",
                    "value": "pending"
                }, {
                    "title": "Resolved",
                    "color": "live-green",
                    "value": "resolved"
                }
            ],
            "bottom_data": [
                {
                    "title": "Created Today",
                    "value": "created"
                },
                {
                    "title": "Resolved Today",
                    "value": "resolved"
                },
                {
                    "title": "SLA Ending Today",
                    "value": "pending"
                }
            ]
        }
    }
}
