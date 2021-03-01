export class BulkUpload {
    public static response() {
        return {
            "steps":[
                0,
                1
            ],
            0 :{
                "lead":6719,
                "leadType":1
            },
            1 : [{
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
                                "name" : "TickDFP",
                                "lineItemBulkUploadConfig": 30,
                                "environemtType": 2,
                                "dfpMasterAdFormat": [3421, 1130]
                            }
                        ]
                    }

            }, {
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

            }]
        }
    }
}