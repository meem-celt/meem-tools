export const listPieWidgetcConfig = {
    "meetings": {
        "view": "list",
        "highlighter": true,
        "content_type": "dsrmeeting",
        "dataurl": "core/dsrmeeting/?fields=id,name,advertiser__name,meetingDateTime&depth=1&meetingDateTime__range={0}&user_id={1}",
        "dropdown_type": "date",
        "showIcon": false,
        "empty_state": "No meetings scheduled.",
        "data": {
            "highlighter": {
                "datakey": "meetingDateTime",
                "function_class": "meetingHighter"
            },
            "title": {
                "datakey": "name",
                "class": "t-12 w-color"
            },
            "sub-title": {
                "datakey": "advertiser__name",
                "class": "t-10 shadow-blue-color"
            },
            "right-title": {
                "datakey": "meetingDateTime",
                "function_view": "todayCheckTop",
                "class": "t-10 w-color"
            },
            "right-sub-title": {
                "datakey": "meetingDateTime",
                "function_view": "todayCheckBottom",
                "class": "t-10 shadow-blue-color"
            },
            "onClick_parameter": "id"
        }
    },
    "special_dates": {
        "view": "list",
        "highlighter": false,
        "content_type": "contact",
        "dataurl": "core/contact/?fields=name,advertiser__name,primary_phone,primary_email,type&birthday__range={0}&marriage_anniversary__range={0}&ordering=-name",
        "dropdown_type": "date",
        "showIcon": false,
        "empty_state": "No events to show.",
        "data": {
            "icon": {
                "datakey": "type",
                "function_class": "specialDateIcon"
            },
            "title": {
                "datakey": "name",
                "class": "t-12 w-color"
            },
            "sub-title": {
                "datakey": "advertiser__name",
                "class": "t-10 shadow-blue-color",
                "hoverDataKey": ["primary_phone", "primary_email"]
            },
            "onClick_parameter": "" // need to ask
        }
    },
    "action_items": {
        "view": "both",
        "highlighter": false,
        "content_type": "actionItems",
        "dataurl": "core/actionItems/?fields=id,name&daterange__range={0}&object_status={2}&user_id={1}",
        "dropdown_type": "date",
        "showIcon": false,
        "empty_state": "No action items {0}.",
        "data": {
            "title": {
                "datakey": "name",
                "class": "t-12 w-color"
            },
            "sub-title": {
                "datakey": "", // need to ask
                "class": "t-10 shadow-blue-color",
            },
            "right-title": {
                "datakey": "meetingDateTime",
                "function_class": "statusColor",
                "class": "t-10 w-color"
            },
            "right-sub-title": {
                "datakey": "meetingDateTime",
                "function_view": "todayCheckBottom",
                "class": "t-10 shadow-blue-color"
            },
            "onClick_parameter": "id"
        },
        "data_pie_chart": {
            "pie_chart": {
                "dataURL": [
                    { 
                        "title": "overdue",
                        "dataURL": "core/actionItems/count/?object_status=overdue&daterange__range={0}&user_id={1}",
                    }, {
                        "title": "Pending within SLA",
                        "dataURL": "core/actionItems/count/?object_status=Pending within SLA&daterange__range={0}&user_id={1}",
                    }, {
                        "title": "resolved",
                        "dataURL": "core/actionItems/count/?object_status=resolved&daterange__range={0}&user_id={1}",
                    }
                ]
            },
            "bottom_data": [
                {
                    "text": "Created Today",
                    "dataURL": "core/actionItems/count/?object_status=created&daterange__range={0}&user_id={1}"
                },
                {
                    "text": "Resolved Today",
                    "dataURL": "core/actionItems/count/?object_status=resolved&daterange__range={0}&user_id={1}"
                },
                {
                    "text": "SLA Ending Today",
                    "dataURL": "core/actionItems/count/?object_status=SLA ending&daterange__range={0}&user_id={1}"
                },
                {
                    "text": "Re-opened Today",
                    "dataURL": "core/actionItems/count/?object_status=reopened&daterange__range={0}&user_id={1}"
                }
            ]
        }
    },
    "tickets": {
        "view": "both",
        "highlighter": false,
        "content_type": "ticket",
        "dataurl": "core/ticket/?fields=id,name,due_date&daterange__range={0}&user_id={1}&object_status={2}",
        "dropdown_type": "date",
        "showIcon": false,
        "empty_state": "No action items {0}.",
        "data": {
            "title": {
                "datakey": "name",
                "class": "t-12 w-color"
            },
            "sub-title": {
                "datakey": "", // need to ask
                "class": "t-10 shadow-blue-color",
            },
            "right-title": {
                "datakey": "due_date",
                "function_class": "statusColor",
                "function_view": "dateDifference",
                "class": "t-10"
            },
            "right-sub-title": {
                "datakey": "due_date",
                "class": "t-10 shadow-blue-color"
            },
            "onClick_parameter": "id"
        },
        "data_pie_chart": {
            "pie_chart": {
                "dataURL": [
                    { 
                        "title": "overdue",
                        "dataURL": "core/ticket/count/?object_status=overdue&daterange__range={0}&user_id={1}",
                    }, {
                        "title": "Pending within SLA",
                        "dataURL": "core/ticket/count/?object_status=Pending within SLA&daterange__range={0}&user_id={1}",
                    }, {
                        "title": "resolved",
                        "dataURL": "core/ticket/count/?object_status=resolved&daterange__range={0}&user_id={1}",
                    }
                ]
            },
            "bottom_data": [
                {
                    "text": "Created Today",
                    "dataURL": "core/ticket/count/?object_status=created&daterange__range={0}&user_id={1}"
                },
                {
                    "text": "Resolved Today",
                    "dataURL": "core/ticket/count/?object_status=resolved&daterange__range={0}&user_id={1}"
                },
                {
                    "text": "SLA Ending Today",
                    "dataURL": "core/ticket/count/?object_status=SLA ending&daterange__range={0}&user_id={1}"
                },
                {
                    "text": "Re-opened Today",
                    "dataURL": "core/ticket/count/?object_status=reopened&daterange__range={0}&user_id={1}"
                }
            ]
        }
    }
}