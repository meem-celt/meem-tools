export class BulkUpload {
    public static response() {
        return {
            "steps": [
                0,
                1
            ],
            0: {
                "lead": 6719,
                "leadType": 1
            },
            1: [{
                "id": 123400,
                "startDate": "2019-10-10",
                "endData": "2020-10-10",
                "name": "Ticktok_Tier2Cities_20 sep19",
                "rate": 100,
                "quantity": 1000,
                "value": 100000,
                "exhaustedValue": 22000,
                "discount": 2,
                "goals": {
                    "dfp": [
                        {
                            "name": "TickDFP",
                            "lineItemBulkUploadConfig": 30,
                            "environemtType": 2,
                            "dfpMasterAdFormat": [
                                3421,
                                1130
                            ],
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
                            "name": "Goal 2"
                        },
                        {
                            "name": "Goal 3"
                        },
                        {
                            "name": "Goal 4"
                        },
                        {
                            "name": "Goal 5"
                        },
                        {
                            "name": "Goal 6"
                        },
                        {
                            "name": "Goal 7"
                        },
                        {
                            "name": "Goal 8"
                        },
                        {
                            "name": "Goal 9"
                        },
                        {
                            "name": "Goal 10"
                        },
                        {
                            "name": "Goal 11"
                        },
                        {
                            "name": "Goal 12"
                        },
                        {
                            "name": "Goal 13"
                        },
                        {
                            "name": "Goal 14"
                        },
                        {
                            "name": "Goal 15"
                        },
                        {
                            "name": "Goal 16"
                        },
                        {
                            "name": "Goal 17"
                        }
                    ]
                }
            },
            {
                "id": 123401,
                "startDate": "2019-10-10",
                "endData": "2020-10-10",
                "name": "sachin",
                "rate": 100,
                "quantity": 1000,
                "value": 100000,
                "exhaustedValue": 22000,
                "discount": 2,
                "goals": {
                    "dfp": []
                }
            }
            ]
        }
    }
}