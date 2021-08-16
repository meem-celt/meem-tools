export const listPieWidgetConfig = {
    "meetings": {
        "view": "list",
        "highlighter": true,
        "content_type": "dsrmeeting",
        "dataUrl": "core/dsrmeeting?depth=1&salesPerson__user__id={1}&meetingDateTime__range={0}&depth=2&fields=id,salesPerson__name,advertiser__name,meetingDateTime",
        "showIcon": false,
        "showTooltip": false,
        "empty_state": "No meetings scheduled.",
        "data": {
            "highlighter": {
                "dataKey": "meetingDateTime",
                "function_class": "meetingHighlighter"
            },
            "title": {
                "dataKey": "salesPerson__name",
                "class": "t-12 pw-color mb-1"
            },
            "sub-title": {
                "dataKey": "advertiser__name",
                "class": "sbh-10 l-color"
            },
            "right-title": {
                "dataKey": "meetingDateTime",
                "function_view": "formatTime",
                "class": "t-10 pw-color mb-1"
            },
            "right-sub-title": {
                "dataKey": "meetingDateTime",
                "function_view": "todayCheckBottom",
                "class": "sbh-10 l-color"
            }
        }
    },
    "special_dates": {
        "view": "list",
        "highlighter": false,
        "content_type": "contact",
        "dataUrl": [
            {
                "name": "Birthday",
                "url": "core/contact/?fields=id,name,advertiser__name,primary_phone,primary_email&birthday__range={0}"
            },
            {
                "name": "Marriage Anniversary",
                "url": "core/contact/?fields=id,name,advertiser__name,primary_phone,primary_email&marriage_anniversary__range={0}"
            }
        ],
        "showIcon": true,
        "showTooltip": true,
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
                "class": "t-12 pw-color mb-1"
            },
            "sub-title": {
                "dataKey": "advertiser__name",
                "class": "sbh-10 l-color",
                "hoverDataKey": ["primary_phone", "primary_email"]
            }
        }
    },
    "action_items": {
        "view": "both",
        "highlighter": false,
        "content_type": "actionItems",
        "dataUrl": {
            "pending": "core/actionItems/{4}?fields=id,lead_name,advertiser__name,expected_due_date,status__name&expected_due_date__range={0}&status__name=pending&{3}",
            "resolved": "core/actionItems/{4}?fields=id,lead_name,advertiser__name,expected_due_date,status__name&status_modified_date__range={0}&status__name={2}&{3}",
            "created": "core/actionItems/{4}?fields=id,lead_name,advertiser__name,expected_due_date,status__name&created_date__range={0}&{3}",
            "reopened": "core/actionItems/{4}?fields=id,lead_name,advertiser__name,expected_due_date,status__name&status_modified_date__range={0}&status__name={2}&{3}"
        },
        "showIcon": false,
        "showTooltip": false,
        "empty_state": "No action items {2}.",
        "data": {
            "title": {
                "dataKey": "lead_name",
                "class": "t-12 pw-color mb-1"
            },
            "sub-title": {
                "dataKey": "advertiser__name",
                "class": "sbh-10 l-color",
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
                },
                {
                    "title": "Re-opened Today",
                    "value": "reopened"
                }
            ]
        }
    },
    "tickets": {
        "view": "both",
        "highlighter": false,
        "content_type": "ticket",
        "dataUrl": {
            "pending": "core/ticket/{4}?fields=id,lead_name,advertiser__name,expected_due_date,status__name&expected_due_date__range={0}&status__name=pending&{3}",
            "resolved": "core/ticket/{4}?fields=id,lead_name,advertiser__name,expected_due_date,status__name&status_modified_date__range={0}&status__name={2}&{3}",
            "created": "core/ticket/{4}?fields=id,lead_name,advertiser__name,expected_due_date,status__name&created_date__range={0}&{3}",
            "reopened": "core/ticket/{4}?fields=id,lead_name,advertiser__name,expected_due_date,status__name&status_modified_date__range={0}&status__name={2}&{3}"
        },
        "showIcon": false,
        "showTooltip": false,
        "empty_state": "No tickets {2}.",
        "data": {
            "title": {
                "dataKey": "lead_name",
                "class": "t-12 pw-color mb-1"
            },
            "sub-title": {
                "dataKey": "advertiser__name",
                "class": "sbh-10 l-color",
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
                },
                {
                    "title": "Re-opened Today",
                    "value": "reopened"
                }
            ]
        }
    }
}
