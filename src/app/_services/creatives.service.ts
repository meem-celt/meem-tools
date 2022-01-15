import { Injectable } from '@angular/core';
import { SnackbarService } from '../snackbar/service/snackbar.service';
import { ApiService } from './api.service';
import { DataShareService } from './dataShare.service';

@Injectable({
    providedIn: 'root'
})
export class CreativesService {
    constructor(
        private dataShare: DataShareService,
        private snackbarService: SnackbarService,
        private service: ApiService
    ) { }

    // Submission data for creatives
    handleSubmissionForCreatives(formData, urlId, file, creativeId) {
        let submissionData = { ...formData };

        submissionData['campaignAdTarget'] = Number(urlId);

        // Delete eventId and URL
        delete submissionData['eventId'];
        delete submissionData['url'];

        Object.keys(submissionData).forEach(key => {
            if (Array.isArray(submissionData[key]) && key !== 'trackers') {
                submissionData[key] = submissionData[key].map(item => item.id);
            }
        })

        switch (submissionData['type']) {
            case 'Standard':
                submissionData['type'] = 'standard';
                break;
            case 'Third-Party Ad':
                submissionData['type'] = 'thirdparty';
                break;
            case 'Placeholder':
                submissionData['type'] = 'spotPlaceholder';
                break;
        }

        let adData = {
            name: submissionData['name'],
            enabled: submissionData['enabled'] ? submissionData['enabled'] : false,
            vpDevices: submissionData['vpDevices'] ? submissionData['vpDevices'] : [],
            campaignAdTarget: submissionData['campaignAdTarget'],
            adOptions: submissionData['adOptions'] ? submissionData['adOptions'] : [],
            adFormat: submissionData['adFormat'] ? submissionData['adFormat'].id : [],
        }

        //Step 1 : Create the Ad
        if (file.id) {
            this.service.patchAd(adData, file.id).toPromise().then(result => {
                submissionData['omsAd'] = result['id'];
                submissionData['trackers'] = [];

                // Step 2 : Create the trackers needed.
                for (let tracker of formData['trackers']) {
                    let obj = {
                        event: tracker['eventId']['id'],
                        url: tracker['url'],
                        omsAd: submissionData['omsAd']
                    }
                    if (tracker['id']) {
                        this.service.patchVPOMSAdTracker(obj, tracker['id']).toPromise().then(result => {
                            submissionData['trackers'] = [...submissionData['trackers'], result.id];
                        }).catch(error => {
                            return false;
                        })
                    } else {
                        this.service.createVPOMSAdTracker(obj).toPromise().then(result => {
                            submissionData['trackers'].push(result.id);
                        }).catch(error => {
                            return false;
                        })
                    }
                }

                // Step 3 : Create the creative
                if (submissionData['type'] === 'standard') {
                    // Step 3.2 : Create the creatives
                    let creativeData = {
                        clickDestinationUri: submissionData['clickDestinationUri'],
                        omsAd: submissionData['omsAd'],
                        asset: submissionData['asset'],
                        type: submissionData['type'],
                        insertionPoint: submissionData['insertionPoint']
                    };
                    this.service.patchVPCreative(creativeData, creativeId).toPromise().then(result => {
                        this.addSnackbar("Creative updated successfully");
                        this.reloadPageAndTab();
                    }).catch(error => {
                        this.addSnackbar("Creative could not be updated");
                        this.reloadPageAndTab();
                        return false;
                    })
                } else if (submissionData['type'] === 'thirdparty') {
                    // Step 3.1 : Prep the data for third-party 
                    let creativeData = {
                        vastUri: submissionData['vastUri'],
                        omsAd: submissionData['omsAd'],
                        type: submissionData['type'],
                        clickDestinationUri: submissionData['clickDestinationUri'],
                        insertionPoint: submissionData['insertionPoint'],
                        vpaidStrict: submissionData['vpaidStrict'] ? submissionData['vpaidStrict'] : false,
                        vpaidCountdown: submissionData['vpaidCountdown'] ? submissionData['vpaidCountdown'] : false
                    };
                    this.service.patchVPCreative(creativeData, creativeId).toPromise().then(result => {
                        this.addSnackbar("Creative updated successfully");
                        this.reloadPageAndTab();
                    }).catch(error => {
                        this.addSnackbar("Creative could not be updated");
                        this.reloadPageAndTab();
                        return false;
                    })
                } else {
                    // Step 3.1 : Prep the data for placeholder
                    let creativeData = {
                        omsAd: submissionData['omsAd'],
                        type: submissionData['type'],
                        clickDestinationUri: submissionData['clickDestinationUri'],
                        insertionPoint: submissionData['insertionPoint']
                    };
                    this.service.patchVPCreative(creativeData, creativeId).toPromise().then(result => {
                        this.addSnackbar("Creative updated successfully");
                        this.reloadPageAndTab();
                    }).catch(error => {
                        this.addSnackbar("Creative could not be updated");
                        this.reloadPageAndTab();
                        return false;
                    })
                }
            }).catch(error => {
                return false;
            })
        } else {
            this.service.createAd(adData).toPromise().then(result => {
                submissionData['omsAd'] = result['id'];
                submissionData['trackers'] = [];

                // Step 2 : Create the trackers needed.
                formData['trackers'].forEach(tracker => {
                    let obj = {
                        event: tracker['eventId']['id'],
                        url: tracker['url'],
                        omsAd: submissionData['omsAd']
                    }
                    this.service.createVPOMSAdTracker(obj).toPromise().then(result => {
                        submissionData['trackers'].push(result.id);
                    }).catch(error => {
                        return false;
                    })
                })

                // Step 3 : Create the creative
                if (submissionData['type'] === 'standard') {
                    let form = new FormData();
                    // Step 3.1 : Create the creative asset (if standard)
                    if (file.file) {
                        form.append('creativeFile', file.file, submissionData['name']);
                        this.service.createVPAsset(form).toPromise().then(result => {
                            submissionData['asset'] = result['id'];
                            // Step 3.2 : Create the creatives
                            let creativeData = {
                                clickDestinationUri: submissionData['clickDestinationUri'],
                                omsAd: submissionData['omsAd'],
                                asset: submissionData['asset'],
                                type: submissionData['type'],
                                insertionPoint: submissionData['insertionPoint']
                            };
                            this.service.createVPCreative(creativeData).toPromise().then(result => {
                                this.addSnackbar("Creative created successfully");
                                this.reloadPageAndTab();
                            }).catch(error => {
                                this.addSnackbar("Creative could not be created");
                                this.reloadPageAndTab();
                                return false;
                            })
                        })
                    } else {
                        // If creative already exists, update that creative with ad ID
                        let creativeData = {
                            omsAd: submissionData['omsAd'],
                            type: submissionData['type'],
                            clickDestinationUri: submissionData['clickDestinationUri'],
                            insertionPoint: submissionData['insertionPoint']
                        };
                        this.service.patchVPCreative(creativeData, file.id).toPromise().then(result => {
                            this.addSnackbar("Creative created successfully");
                            this.reloadPageAndTab();
                        }).catch(error => {
                            this.addSnackbar("Creative could not be created");
                            this.reloadPageAndTab();
                            return false;
                        })
                    }
                } else if (submissionData['type'] === 'thirdparty') {
                    // Step 3.1 : Prep the data for third-party 
                    let creativeData = {
                        vastUri: submissionData['vastUri'],
                        omsAd: submissionData['omsAd'],
                        type: submissionData['type'],
                        clickDestinationUri: submissionData['clickDestinationUri'],
                        insertionPoint: submissionData['insertionPoint'],
                        vpaidStrict: submissionData['vpaidStrict'] ? submissionData['vpaidStrict'] : false,
                        vpaidCountdown: submissionData['vpaidCountdown'] ? submissionData['vpaidCountdown'] : false
                    };
                    this.service.createVPCreative(creativeData).toPromise().then(result => {
                        this.addSnackbar("Creative created successfully");
                        this.reloadPageAndTab();
                    }).catch(error => {
                        this.addSnackbar("Creative could not be created");
                        this.reloadPageAndTab();
                        return false;
                    })
                } else {
                    // Step 3.1 : Prep the data for placeholder 
                    let creativeData = {
                        omsAd: submissionData['omsAd'],
                        type: submissionData['type'],
                        clickDestinationUri: submissionData['clickDestinationUri'],
                        insertionPoint: submissionData['insertionPoint']
                    };
                    this.service.createVPCreative(creativeData).toPromise().then(result => {
                        this.addSnackbar("Creative created successfully");
                        this.reloadPageAndTab();
                    }).catch(error => {
                        this.addSnackbar("Creative could not be created");
                        this.reloadPageAndTab();
                        return false;
                    })
                }
            }).catch(error => {
                return false;
            })
        }

        return true;
    }

    // Reload Page and Tab
    reloadPageAndTab() {
        this.dataShare.setTabReload('Ads');
        this.dataShare.setPageReload(true);
    }

    addSnackbar(msg) {
        this.snackbarService.add({
            msg,
            action: [
                {
                    text: "Close",
                    onClick: () => {
                        this.snackbarService.clear();
                    }
                }],
            timeout: 2000
        });
    }
}