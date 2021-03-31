export class BulkUpload {

    public static dfpDetailsResponse() {
        return {};
        return {
            "environemtType": {"id": 2, "name": "VIDEO_PLAYER"},
            "ad_exchange_environment": {
                "id": 3,
                "name": "MOBILE"
            },
            "creative_source": {
                "id": 1,
                "name": "PUBLISHER"
            },
            "browser_sizes": [
                {
                    "id": 37,
                    "name": "300 x 250"
                }
            ],
            "video_sizes": [],
            "seller_contacts": [],
            "dfpMasterAdFormat": [
                3421,
                1130
            ],
            "goal_mode": null,
            "name": "In_Mobile_Device_Capability",
            "isRORevenueValueLocked": true,
            "targetingJSON": {
                "inventoryTargeting": {
                    "allowedAdUnits": [
                        {
                            "id": 3896,
                            "name": "Zee5_Applicaster_Staging_Test_App_Video_Masthead"
                        }
                    ],
                    "deniedAdUnits": [
                        {
                            "id": 3895,
                            "name": "Zee5_Applicaster_Staging_Test_App_Popup_Inererstitial"
                        }
                    ],
                    "allowedPlacements": [
                        {
                            "id": 357,
                            "name": "Zee5_Applicaster_App_CompanionPerformance"
                        }
                    ]
                },
                "videoPositionTargeting": {
                    "targetedPositions": [
                        {
                            "positionType": {
                                "id": 2,
                                "name": "MIDROLL"
                            },
                            "midrollIndex": "8",
                            "podPositions": [
                                {
                                    "id": 5,
                                    "name": "Position 5 in pod"
                                },
                                {
                                    "id": 6,
                                    "name": "Last in pod"
                                }
                            ]
                        }
                    ]
                }
            }
        };
    }

	public static response() {
        return {};
		return {
            "lead": {
                "id": 2523,
                "name": "FK_CPD_CPTS_01_2"
            },
            "leadType": {
                "id": 1,
                "name": "Direct"
            },
            "trafficker": {
                "id": 135,
                "name": "Shubhank Mauria"
            },
            "lineItems": [
                {
                    "id": 7798,
                    "discount": 0,
                    "rate": 100,
                    "quantity": 100,
                    "value": 10000,
                    "startDate": "2021-03-25",
                    "endDate": "2021-03-30",
                    "name": "FK_CPM_LI01",
                    "goals": [
                        {
                            "id": 1234,
                            "name": "Goal111 1",
                            "server": {
                                "id": 2,
                                "name": "DFP"
                            },
                            "lineItemBulkUploadConfig": {
                                "id": 27,
                                "name": "NEO_Managed_Brand_config"
                            },
                            "startDateTimeType": {
                                "id": 1,
                                "name": "IMMEDIATELY"
                            },
                            "deliveryRateType": {
                                "id": 1,
                                "name": "EVENLY"
                            },
                            "isRORevenueValueLocked": true,
                            "startDate": "2021-03-26",
                            "endDate": "2021-04-12",
                            "startTime": "09:50:18",
                            "endTime": "09:50:18",
                            "environemtType": {
                                "id": 2,
                                "name": "BROWSER"
                            },
                            "goalLimitType": {
                                "id": 2,
                                "name": "DAILY"
                            },
                            "disableSameAdvertiserCompetitiveExclusion": true,
                            "quantity": "10000",
                            "rate": "100",
                            "metric": {
                                "id": 13,
                                "name": "Unlimited Impressions"
                            },
                            "revenueType": {
                                "id": 1129,
                                "name": "CPCV"
                            },
                            "campaignType": {
                                "id": 17,
                                "name": "HOUSE"
                            },
                            "dfpMasterAdFormat": [
                                {
                                    "id": 125,
                                    "name": "1200 x 628"
                                },
                                {
                                    "id": 124,
                                    "name": "320 x 51"
                                }
                            ],
                            "targetingJSON": {
                                "frequencyCapping": [
                                    {
                                        "impressions": "1",
                                        "timeUnit": 7,
                                        "time": "1"
                                    }
                                ],
                                "inventoryTargeting": {
                                    "allowedAdUnits": [
                                        {
                                            "id": 904,
                                            "customFields": null,
                                            "created_date": "2020-04-24T07:26:49.867254Z",
                                            "modified_date": "2020-04-24T07:26:49.867318Z",
                                            "adUnitId": "21928183784",
                                            "parentId": "21821564935",
                                            "name": "video_640x480",
                                            "displayName": "",
                                            "description": null,
                                            "hasChildren": false,
                                            "exclude": false,
                                            "targetWindow": "TOP",
                                            "status": "ACTIVE",
                                            "adUnitCode": "video_640x480",
                                            "dealCategory": null,
                                            "category": null,
                                            "omsAd": [],
                                            "adUnitCategories": [],
                                            "adUnitSizes": [
                                                {
                                                    "id": 31,
                                                    "created_date": "2018-04-13T08:27:47.932862Z",
                                                    "modified_date": "2018-05-04T05:30:57.384368Z",
                                                    "name": "",
                                                    "environmentType": "VIDEO_PLAYER",
                                                    "size": 30,
                                                    "omsAdFormat": 55
                                                }
                                            ]
                                        }
                                    ],
                                    "deniedAdUnits": [
                                        {
                                            "id": 903,
                                            "customFields": null,
                                            "created_date": "2020-04-23T06:31:36.389897Z",
                                            "modified_date": "2020-04-23T06:31:36.389925Z",
                                            "adUnitId": "21828376519",
                                            "parentId": "21821564935",
                                            "name": "banner_300x250_voiro",
                                            "displayName": "",
                                            "description": null,
                                            "hasChildren": false,
                                            "exclude": false,
                                            "targetWindow": "TOP",
                                            "status": "ACTIVE",
                                            "adUnitCode": "banner_300x250",
                                            "dealCategory": null,
                                            "category": null,
                                            "omsAd": [],
                                            "adUnitCategories": [],
                                            "adUnitSizes": [
                                                {
                                                    "id": 29,
                                                    "created_date": "2018-04-13T08:27:47.894186Z",
                                                    "modified_date": "2018-04-16T10:52:47.214006Z",
                                                    "name": "",
                                                    "environmentType": "BROWSER",
                                                    "size": 28,
                                                    "omsAdFormat": 37
                                                }
                                            ]
                                        }
                                    ],
                                    "allowedPlacements": [
                                        {
                                            "id": 86,
                                            "customFields": null,
                                            "placementId": 1,
                                            "name": "VideoReportPlacement",
                                            "placementCode": "VideoReportPlacement",
                                            "status": "ACTIVE",
                                            "description": "",
                                            "isActive": true,
                                            "showInReports": true,
                                            "targetedAdUnits": [
                                                {
                                                    "id": 157,
                                                    "created_date": "2018-04-13T09:52:28.431572Z",
                                                    "modified_date": "2018-04-13T09:52:28.431592Z",
                                                    "adUnitId": "21677550924",
                                                    "parentId": "21632895674",
                                                    "name": "Video",
                                                    "displayName": "",
                                                    "description": null,
                                                    "hasChildren": true,
                                                    "exclude": false,
                                                    "targetWindow": "BLANK",
                                                    "status": "ACTIVE",
                                                    "adUnitCode": "video",
                                                    "dealCategory": null,
                                                    "category": null,
                                                    "omsAd": [],
                                                    "adUnitCategories": [],
                                                    "adUnitSizes": [
                                                        39,
                                                        34,
                                                        40,
                                                        41,
                                                        35
                                                    ]
                                                },
                                                {
                                                    "id": 820,
                                                    "created_date": "2019-10-12T02:44:17.972104Z",
                                                    "modified_date": "2020-01-13T22:32:52.777703Z",
                                                    "adUnitId": "21855559261",
                                                    "parentId": "21632895674",
                                                    "name": "ThirdParty",
                                                    "displayName": "",
                                                    "description": null,
                                                    "hasChildren": true,
                                                    "exclude": false,
                                                    "targetWindow": "BLANK",
                                                    "status": "ACTIVE",
                                                    "adUnitCode": "ThirdParty",
                                                    "dealCategory": null,
                                                    "category": null,
                                                    "omsAd": [],
                                                    "adUnitCategories": [],
                                                    "adUnitSizes": []
                                                }
                                            ]
                                        }
                                    ]
                                },
                                "geoTargeting": {
                                    "deniedLocations": [
                                        {
                                            "id": 287927,
                                            "customFields": null,
                                            "created_date": "2020-03-09T23:12:53.619487Z",
                                            "modified_date": "2020-03-09T23:12:53.627861Z",
                                            "locationId": 9299010,
                                            "locationType": "CANTON",
                                            "name": "Central Bosnia Canton",
                                            "countryCode": "BA",
                                            "isActive": true,
                                            "parent": {
                                                "id": 2092,
                                                "created_date": "2018-04-13T09:21:23.163330Z",
                                                "modified_date": "2018-04-13T09:21:23.163348Z",
                                                "locationId": 2070,
                                                "locationType": "COUNTRY",
                                                "name": "Bosnia and Herzegovina",
                                                "countryCode": "BA",
                                                "isActive": true,
                                                "parent": null
                                            }
                                        }
                                    ],
                                    "allowedLocations": [
                                        {
                                            "id": 287926,
                                            "customFields": null,
                                            "created_date": "2020-03-09T23:12:53.603690Z",
                                            "modified_date": "2020-03-09T23:12:53.612522Z",
                                            "locationId": 9299013,
                                            "locationType": "CANTON",
                                            "name": "Posavina Canton",
                                            "countryCode": "BA",
                                            "isActive": true,
                                            "parent": {
                                                "id": 2092,
                                                "created_date": "2018-04-13T09:21:23.163330Z",
                                                "modified_date": "2018-04-13T09:21:23.163348Z",
                                                "locationId": 2070,
                                                "locationType": "COUNTRY",
                                                "name": "Bosnia and Herzegovina",
                                                "countryCode": "BA",
                                                "isActive": true,
                                                "parent": null
                                            }
                                        }
                                    ]
                                },
                                "keyValueTargeting": [
                                    [
                                        {
                                            "key": {
                                                "id": 56,
                                                "customFields": null,
                                                "created_date": "2020-04-24T07:34:11.826446Z",
                                                "modified_date": "2020-04-24T07:34:11.827993Z",
                                                "keyId": 11934261,
                                                "name": "language",
                                                "displayName": "language",
                                                "matchType": "PREDEFINED",
                                                "status": "ACTIVE"
                                            },
                                            "operator": "IS",
                                            "values": [
                                                {
                                                    "id": 3458,
                                                    "customFields": null,
                                                    "created_date": "2020-04-24T07:34:37.029913Z",
                                                    "modified_date": "2020-04-24T07:34:37.031412Z",
                                                    "valueId": 448135002845,
                                                    "name": "gujarati",
                                                    "displayName": "gujarati",
                                                    "matchType": null,
                                                    "status": "ACTIVE",
                                                    "is_active": true,
                                                    "key": {
                                                        "id": 56,
                                                        "created_date": "2020-04-24T07:34:11.826446Z",
                                                        "modified_date": "2020-04-24T07:34:11.827993Z",
                                                        "keyId": 11934261,
                                                        "name": "language",
                                                        "displayName": "language",
                                                        "matchType": "PREDEFINED",
                                                        "status": "ACTIVE"
                                                    }
                                                }
                                            ]
                                        }
                                    ]
                                ],
                                "deviceCategoryTargeting": {
                                    "includedDeviceCategories": [
                                        {
                                            "id": 5,
                                            "customFields": null,
                                            "created_date": "2018-05-28T06:15:24.937620Z",
                                            "modified_date": "2018-05-28T06:15:24.937639Z",
                                            "deviceCategoryId": 30002,
                                            "name": "Tablet"
                                        }
                                    ],
                                    "excludedDeviceCategories": [
                                        {
                                            "id": 4,
                                            "customFields": null,
                                            "created_date": "2018-05-28T06:15:24.935595Z",
                                            "modified_date": "2018-05-28T06:15:24.935613Z",
                                            "deviceCategoryId": 30001,
                                            "name": "Smartphone"
                                        }
                                    ]
                                },
                                "deviceCapabilityTargeting": {
                                    "includedDeviceCapabilities": [
                                        {
                                            "id": 4,
                                            "customFields": null,
                                            "created_date": "2018-05-28T06:17:58.638428Z",
                                            "modified_date": "2018-05-28T06:17:58.638445Z",
                                            "deviceCapabilityId": 5000,
                                            "name": "Phone calls"
                                        }
                                    ],
                                    "excludedDeviceCapabilities": [
                                        {
                                            "id": 3,
                                            "customFields": null,
                                            "created_date": "2018-05-28T06:17:58.636206Z",
                                            "modified_date": "2018-05-28T06:17:58.636224Z",
                                            "deviceCapabilityId": 5006,
                                            "name": "MRAID v2"
                                        }
                                    ]
                                },
                                "mobileDeviceTargeting": {
                                    "includedMobileDevices": [
                                        {
                                            "id": 11227,
                                            "customFields": null,
                                            "deviceId": 613454,
                                            "name": "MXQ-4K",
                                            "lft": 2,
                                            "rght": 3,
                                            "tree_id": 217,
                                            "level": 1,
                                            "parent": {
                                                "id": 10375,
                                                "deviceId": 40439,
                                                "name": "xgody",
                                                "lft": 1,
                                                "rght": 4,
                                                "tree_id": 217,
                                                "level": 0,
                                                "parent": null
                                            }
                                        }
                                    ],
                                    "excludedMobileDevices": [
                                        {
                                            "id": 11226,
                                            "customFields": null,
                                            "deviceId": 613405,
                                            "name": "TX3 MINI",
                                            "lft": 2,
                                            "rght": 3,
                                            "tree_id": 215,
                                            "level": 1,
                                            "parent": {
                                                "id": 10373,
                                                "deviceId": 40438,
                                                "name": "tanix",
                                                "lft": 1,
                                                "rght": 4,
                                                "tree_id": 215,
                                                "level": 0,
                                                "parent": null
                                            }
                                        }
                                    ]
                                },
                                "dayPartTargeting": {
                                    "timeZone": "PUBLISHER",
                                    "dayParts": [
                                        {
                                            "days": [
                                                {
                                                    "id": 7,
                                                    "name": "SUNDAY"
                                                }
                                            ],
                                            "startTime": "EXCLUDE",
                                            "endTime": "EXCLUDE"
                                        }
                                    ]
                                },
                                "videoPositionTargeting": {
                                    "targetedPositions": [
                                        {
                                            "positionType": {
                                                "id": 2,
                                                "customFields": null,
                                                "created_date": "2018-10-31T12:57:57.924685Z",
                                                "modified_date": "2018-10-31T12:57:57.924724Z",
                                                "name": "PREROLL"
                                            },
                                            "midrollIndex": "0",
                                            "podPositions": [
                                                {
                                                    "id": 6,
                                                    "customFields": null,
                                                    "created_date": "2018-10-31T12:59:32.484765Z",
                                                    "modified_date": "2020-12-09T11:36:47.009388Z",
                                                    "index": 100,
                                                    "name": "Last in pod"
                                                }
                                            ]
                                        }
                                    ]
                                }
                            }
                        }
                    ]
                }
            ]
        };
	}
}