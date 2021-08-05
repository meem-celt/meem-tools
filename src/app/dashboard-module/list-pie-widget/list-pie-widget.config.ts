export const listPieWidgetConfig = {
    "meetings": {
        "view": "list",
        "highlighter": true,
        "content_type": "dsrmeeting",
        "dataUrl": "core/dsrmeeting?depth=1&salesPerson__user__id={1}&meetingDateTime__range={0}&depth=2&fields=id,salesPerson__name,advertiser__name,meetingDateTime",
        "showIcon": false,
        "empty_state": "No meetings scheduled.",
        "data": {
            "highlighter": {
                "dataKey": "meetingDateTime",
                "function_class": "meetingHighlighter"
            },
            "title": {
                "dataKey": "name",
                "class": "t-12 w-color"
            },
            "sub-title": {
                "dataKey": "advertiser__name",
                "class": "sbh-10 l-color"
            },
            "right-title": {
                "dataKey": "meetingDateTime",
                "function_view": "formatTime",
                "class": "t-12 w-color"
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
                "url": "core/contact/?fields=id,salesPerson__name,advertiser__name,primary_phone,primary_email,type&birthday__range={0}&ordering=-name"
            },
            {
                "name": "Marriage Anniversary",
                "url": "core/contact/?fields=id,salesPerson__name,advertiser__name,primary_phone,primary_email,type&marriage_anniversary__range={0}&ordering=-name"
            }
        ],
        "showIcon": false,
        "empty_state": "No events to show.",
        "data": {
            "icon": {
                "dataKey": "type",
                "function_class": "specialDateIcon"
            },
            "title": {
                "dataKey": "name",
                "class": "t-12 w-color"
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
        "dataUrl": "core/actionItems/?fields=id,name,advertiser__name,expected_due_date&daterange__range={0}&salesPerson__user__id={1}&object_status={2}&view={3}",
        "showIcon": false,
        "empty_state": "No action items {2}.",
        "data": {
            "title": {
                "dataKey": "name",
                "class": "t-12 w-color"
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
                "prefix": "statusIcon"
            },
            "right-sub-title": {
                "dataKey": "expected_due_date",
                "function_view": "showDate",
                "class": "sbh-10 l-color"
            }
        },
        "data_pie_chart": {
            "dataUrl": "core/actionItems/count/?daterange__range={0}&salesPerson__user__id={1}&object_status={2}&view={3}",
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
        "dataUrl": "core/ticket/?fields=id,name,advertiser__name,expected_due_date&daterange__range={0}&salesPerson__user__id={1}&object_status={2}&view={3}",
        "showIcon": false,
        "empty_state": "No tickets {2}.",
        "data": {
            "title": {
                "dataKey": "name",
                "class": "t-12 w-color"
            },
            "sub-title": {
                "dataKey": "advertiser__name",
                "class": "sbh-10 l-color",
            },
            "right-title": {
                "dataKey": "expected_due_date",
                "function_class": "statusColor",
                "function_view": "countdown",
                "class": "t-10 w-color"
            },
            "right-sub-title": {
                "dataKey": "expected_due_date",
                "class": "sbh-10 l-color"
            }
        },
        "data_pie_chart": {
            "dataUrl": "core/ticket/count/?daterange__range={0}&salesPerson__user__id={1}&object_status={2}&view={3}",
            "pie_chart": [
                { 
                    "title": "overdue",
                    "color": "failed"
                }, {
                    "title": "pending within SLA",
                    "color": "orange-peel"
                }, {
                    "title": "resolved",
                    "color": "live-green"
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
