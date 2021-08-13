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
                "url": "core/contact/?fields=id,salesPerson__name,advertiser__name,primary_phone,primary_email&birthday__range={0}"
            },
            {
                "name": "Marriage Anniversary",
                "url": "core/contact/?fields=id,salesPerson__name,advertiser__name,primary_phone,primary_email&marriage_anniversary__range={0}"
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
                "dataKey": "salesPerson__name",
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
            "overdue": "core/actionItems/{4}?fields=id,lead_name,advertiser__name,expected_due_date&status_modified_date__range={0}&status__name={2}&{3}",
            "pending within SLA": "core/actionItems/{4}?fields=id,lead_name,advertiser__name,expected_due_date&status_modified_date__range={0}&status__name={2}&{3}",
            "resolved": "core/actionItems/{4}?fields=id,lead_name,advertiser__name,expected_due_date&status_modified_date__range={0}&status__name={2}&{3}",
            "created": "core/actionItems/{4}?fields=id,lead_name,advertiser__name,expected_due_date&created_date__range={0}&{3}",
            "reopened": "core/actionItems/{4}?fields=id,lead_name,advertiser__name,expected_due_date&status_modified_date__range={0}&status__name={2}&{3}",
            "SLA ending": "core/actionItems/{4}?fields=id,lead_name,advertiser__name,expected_due_date&expected_due_date={0}&{3}"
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
                "class": "t-10 mb-1",
                "prefix": "statusIcon"
            },
            "right-sub-title": {
                "dataKey": "expected_due_date",
                "function_view": "showDate",
                "class": "sbh-10 l-color"
            }
        },
        "data_pie_chart": {
            "pie_chart": [
                { 
                    "title": "overdue",
                    "color": "failed",
                    "value": "overdue"
                }, {
                    "title": "pending within SLA",
                    "color": "orange-peel",
                    "value": "pending within SLA"
                }, {
                    "title": "resolved",
                    "color": "live-green",
                    "value": "resolved"
                }
            ],
            "bottom_data": [
                {
                    "text": "Created Today",
                    "value": "created"
                },
                {
                    "text": "Resolved Today",
                    "value": "resolved"
                },
                {
                    "text": "SLA Ending Today",
                    "value": "SLA ending"
                },
                {
                    "text": "Re-opened Today",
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
            "overdue": "core/ticket/{4}?fields=id,lead_name,advertiser__name,expected_due_date&status_modified_date__range={0}&status__name={2}&{3}",
            "pending within SLA": "core/ticket/{4}?fields=id,lead_name,advertiser__name,expected_due_date&status_modified_date__range={0}&status__name={2}&{3}",
            "resolved": "core/ticket/{4}?fields=id,lead_name,advertiser__name,expected_due_date&status_modified_date__range={0}&status__name={2}&{3}",
            "created": "core/ticket/{4}?fields=id,lead_name,advertiser__name,expected_due_date&created_date__range={0}&{3}",
            "reopened": "core/ticket/{4}?fields=id,lead_name,advertiser__name,expected_due_date&status_modified_date__range={0}&status__name={2}&{3}",
            "SLA ending": "core/ticket/{4}?fields=id,lead_name,advertiser__name,expected_due_date&expected_due_date={0}&{3}"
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
                "class": "t-10 mb-1",
                "prefix": "statusIcon"
            },
            "right-sub-title": {
                "dataKey": "expected_due_date",
                "function_view": "showDate",
                "class": "sbh-10 l-color"
            }
        },
        "data_pie_chart": {
            "pie_chart": [
                { 
                    "title": "overdue",
                    "color": "failed",
                    "value": "overdue"
                }, {
                    "title": "pending within SLA",
                    "color": "orange-peel",
                    "value": "pending within SLA"
                }, {
                    "title": "resolved",
                    "color": "live-green",
                    "value": "resolved"
                }
            ],
            "bottom_data": [
                {
                    "text": "Created Today",
                    "value": "created"
                },
                {
                    "text": "Resolved Today",
                    "value": "resolved"
                },
                {
                    "text": "SLA Ending Today",
                    "value": "SLA ending"
                },
                {
                    "text": "Re-opened Today",
                    "value": "reopened"
                }
            ]
        }
    }
}
