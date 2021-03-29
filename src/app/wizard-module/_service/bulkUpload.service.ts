export class BulkUpload {

    public static dfpDetailsResponse() {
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
            'lead': {'id': 6718, 'name': "Janardhan"},
            'leadType': {'id': 1, 'name': "Direct"},
            'seller_contacts': [
                {'id': 125, 'name': "Sridhar Nadig"},
                {'id': 124, 'name': "Gaurav Thaney"}
            ],
            'trafficker': {'id': 125, 'name': "Sridhar Nadig"},
            'lineItems': [{
                "id": 123400,
                "startDate": "2019-10-10",
                "endDate": "2020-10-10",
                "name": "Ticktok_Tier2Cities_20 sep19",
                "rate": 100,
                "quantity": 1000,
                "value": 100000,
                "exhaustedValue": 22000,
                "discount": 2,
                "goals": [
                    {
                        "name": "TickDFP",
                        "adServer": {'id': 1, 'name': 'DFP'},
                        "lineItemBulkUploadConfig": 30,
                        "environemtType": 2,
                        "startDate": "2019-10-10",
                        "endDate": "2020-10-10",
                        "rate": 100,
                        "quantity": 1000,
                        "value": 100000,
                        "exhaustedValue": 22000,
                        "discount": 2,
                        "dfpMasterAdFormat": [
                            3421,
                            1130
                        ],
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
                            "frequencyCapping": [
                                {
                                    "impressions": "1",
                                    "timeUnit": {
                                        "id": 8,
                                        "name": "Minute"
                                    },
                                    "time": "1"
                                }
                            ],
                            "geoTargeting": {
                                "deniedLocations": [
                                    {
                                        "id": 293135,
                                        "name": "415508"
                                    }
                                ],
                                "allowedLocations": [
                                    {
                                        "id": 293141,
                                        "name": "Vestland"
                                    }
                                ]
                            },
                            "keyValueTargeting": [
                                [
                                    {
                                        "key": {
                                            "id": 126,
                                            "name": "tcptcam5435872218"
                                        },
                                        "operator": "IS",
                                        "values": [
                                            {
                                                "id": 58098,
                                                "name": "2",
                                            },
                                            {
                                                "id": 58097,
                                                "name": "NA",
                                            }
                                        ]
                                    }
                                ]
                            ],
                            "deviceCategoryTargeting": {
                                "includedDeviceCategories": [
                                    {
                                        "id": 1,
                                        "name": "Connected TV"
                                    }
                                ],
                                "excludedDeviceCategories": [
                                    {
                                        "id": 6,
                                        "name": "Tablet"
                                    }
                                ]
                            },
                            "deviceCapabilityTargeting": {
                                "includedDeviceCapabilities": [
                                    {
                                        "id": 4,
                                        "name": "Phone calls"
                                    }
                                ],
                                "excludedDeviceCapabilities": [
                                    {
                                        "id": 3,
                                        "name": "MRAID v2"
                                    }
                                ]
                            },
                            "mobileDeviceTargeting": {
                                "includedMobileDevices": [
                                    {
                                        "id": 11427,
                                        "name": "razr 5G"
                                    }
                                ],
                                "excludedMobileDevices": [
                                    {
                                        "id": 11426,
                                        "name": "6I"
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
                                                "name": "MONDAY"
                                            },
                                            {
                                                "id": 6,
                                                "name": "TUESDAY"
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
                    },
                    {
                        "name": "Goal 2",
                        "adServer":{'id': 1, 'name': 'DFP'},
                        "value": 100000,
                        "exhaustedValue": 22000,
                        "discount": 2,
                    }
                ]
            },
            {
                "id": 123401,
                "startDate": "2019-10-10",
                "endDate": "2020-10-10",
                "name": "sachin",
                "adServer": {'id': 1, 'name': 'DFP'},
                "rate": 100,
                "quantity": 1000,
                "value": 100000,
                "exhaustedValue": 22000,
                "discount": 2,
                "goals": []
            }]
        };
	}
}