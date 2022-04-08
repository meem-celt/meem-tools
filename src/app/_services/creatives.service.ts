import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { DataShareService } from './dataShare.service';
import { UtilsService } from './utils.service';
import { forkJoin, Observable, of } from 'rxjs';
import { defaultIfEmpty, switchMap, catchError } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class CreativesService {
    errorFiles = 0;

    constructor(
        private dataShare: DataShareService,
        private utilService: UtilsService,
        private service: ApiService
    ) { }

    submitCreatives(files: any[], advertiser: string, brand: string, isDatatable: boolean, adserver: string): [Observable<any>, number] {
        let observableBatch: Observable<any>[] = [];

        if (adserver == 'Repository') {
            for (let file of files) {
                let creativeData = {
                    name: file['name'],
                    type: file?.type.id,
                    advertiser: file?.advertiser?.id,
                    brand: file?.brand?.id,
                    size: file?.size,
                    vast_uri: file?.vast_uri,
                    created_by: JSON.parse(localStorage.getItem('userProfileDetails'))['id'],
                    trackers: [],
                };

                let trackerObservableBatch: Observable<any>[] = [];

                if (file?.trackers?.length) {
                    for (let tracker of file.trackers) {
                        let obj = {
                            event: tracker['event']['id'],
                            url: tracker['url']
                        };
                        if (tracker['id']) {
                            trackerObservableBatch.push(this.service.patchCreativeTracker(obj, tracker['id']));
                        } else {
                            trackerObservableBatch.push(this.service.createCreativeTracker(obj));
                        }
                    }
                }

                observableBatch.push(forkJoin(trackerObservableBatch).pipe(defaultIfEmpty([]), switchMap(result => {
                    if (result) {
                        creativeData['trackers'] = result.filter((tracker: any) => tracker.id).map((tracker: any) => tracker.id);
                    }

                    if (file['id']) {
                        if (file?.type?.key === 'image' || file?.type?.key === 'video') {
                            if (!file.file?.id) {
                                let form = new FormData();
                                form.append('file', file.file);
                                return this.service.createCreativeAsset(form).pipe(catchError(error => this.error(error)), switchMap(result => {
                                    creativeData['file'] = result['id'];
                                    return this.service.patchCreatives(creativeData, file['id']).pipe(catchError(error => this.error(error)));
                                }));
                            } else {
                                return this.service.patchCreatives(creativeData, file['id']).pipe(catchError(error => this.error(error)));
                            }
                        } else {
                            return this.service.patchCreatives(creativeData, file['id']).pipe(catchError(error => this.error(error)));
                        }
                    } else {
                        if (file?.type?.key === 'image' || file?.type?.key === 'video') {
                            let form = new FormData();
                            form.append('file', file.file);
                            return this.service.createCreativeAsset(form).pipe(catchError(error => this.error(error)), switchMap(result => {
                                creativeData['file'] = result['id'];
                                return this.service.createCreatives(creativeData).pipe(catchError(error => this.error(error)));
                            }));
                        } else {
                            return this.service.createCreatives(creativeData).pipe(catchError(error => this.error(error)));
                        }
                    }
                })));
            }
        } else if (adserver == 'Invidi') {
            for (let file of files) {
                let creativeData = {
                    name: file['name'],
                    type: file?.type.id,
                    advertiser: file?.advertiser?.id,
                    brand: file?.brand?.id,
                    size: file?.size,
                    vast_uri: file?.vast_uri,
                    created_by: JSON.parse(localStorage.getItem('userProfileDetails'))['id'],
                    trackers: [],
                };

                let trackerObservableBatch: Observable<any>[] = [];

                if (file?.trackers?.length) {
                    for (let tracker of file.trackers) {
                        let obj = {
                            event: tracker['event']['id'],
                            url: tracker['url']
                        };
                        if (tracker['id']) {
                            trackerObservableBatch.push(this.service.patchCreativeTracker(obj, tracker['id']));
                        } else {
                            trackerObservableBatch.push(this.service.createCreativeTracker(obj));
                        }
                    }
                }

                observableBatch.push(forkJoin(trackerObservableBatch).pipe(defaultIfEmpty([]), switchMap(result => {
                    if (result) {
                        creativeData['trackers'] = result.filter((tracker: any) => tracker.id).map((tracker: any) => tracker.id);
                    }

                    if (file['id']) {
                        if (file?.type?.key === 'image' || file?.type?.key === 'video') {
                            if (!file.file?.id) {
                                let form = new FormData();
                                form.append('file', file.file);
                                return this.service.createCreativeAsset(form).pipe(catchError(error => this.error(error)), switchMap(result => {
                                    creativeData['file'] = result['id'];
                                    return this.service.patchCreatives(creativeData, file['id']).pipe(catchError(error => this.error(error)));
                                }));
                            } else {
                                return this.service.patchCreatives(creativeData, file['id']).pipe(catchError(error => this.error(error)));
                            }
                        } else {
                            return this.service.patchCreatives(creativeData, file['id']).pipe(catchError(error => this.error(error)));
                        }
                    } else {
                        if (file?.type?.key === 'image' || file?.type?.key === 'video') {
                            let form = new FormData();
                            form.append('file', file.file);
                            return this.service.createCreativeAsset(form).pipe(catchError(error => this.error(error)), switchMap(result => {
                                creativeData['file'] = result['id'];
                                return this.service.createCreatives(creativeData).pipe(catchError(error => this.error(error)));
                            }));
                        } else {
                            return this.service.createCreatives(creativeData).pipe(catchError(error => this.error(error)));
                        }
                    }
                })));
            }
        }

        return [forkJoin(observableBatch), this.errorFiles];
    }

    error(error: any) {
        this.errorFiles++;
        return of(error);
    }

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
        if (formData['adID']) {
            this.service.patchAd(adData, formData['adID']).toPromise().then(result => {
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
                        asset: submissionData['asset']['id'],
                        type: submissionData['type'],
                        insertionPoint: submissionData['insertionPoint']
                    };
                    this.service.patchVPCreative(creativeData, creativeId).toPromise().then(result => {
                        this.utilService.setToast("Creative updated successfully", 'success');
                        this.reloadPageAndTab();
                    }).catch(error => {
                        this.utilService.setToast("Creative could not be updated", 'error');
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
                        this.utilService.setToast("Creative updated successfully", 'success');
                        this.reloadPageAndTab();
                    }).catch(error => {
                        this.utilService.setToast("Creative could not be updated", 'error');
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
                        this.utilService.setToast("Creative updated successfully", 'success');
                        this.reloadPageAndTab();
                    }).catch(error => {
                        this.utilService.setToast("Creative could not be updated", 'error');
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
                    let creativeData = {
                        clickDestinationUri: submissionData['clickDestinationUri'],
                        omsAd: submissionData['omsAd'],
                        asset: submissionData['asset'] ? submissionData['asset']['id'] : null,
                        type: submissionData['type'],
                        insertionPoint: submissionData['insertionPoint']
                    };
                    // Step 3.1 : Create the creative asset (if standard)
                    if (file.file) {
                        form.append('creativeFile', file.file, submissionData['name']);
                        this.service.createVPAsset(form).toPromise().then(result => {
                            creativeData['asset'] = result['id'];
                            // Step 3.2 : Create the creatives
                            this.service.createVPCreative(creativeData).toPromise().then(result => {
                                this.utilService.setToast('Creative created successfully', 'success');
                                this.reloadPageAndTab();
                            }).catch(error => {
                                this.utilService.setToast('Creative could not be created', 'error');
                                this.reloadPageAndTab();
                                return false;
                            })
                        })
                    } else {
                        // If creative already exists, update that creative with ad ID
                        this.service.createVPCreative(creativeData).toPromise().then(result => {
                            this.utilService.setToast("Creative created successfully", 'success');
                            this.reloadPageAndTab();
                        }).catch(error => {
                            this.utilService.setToast("Creative could not be created", 'error');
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
                        this.utilService.setToast("Creative created successfully", 'success');
                        this.reloadPageAndTab();
                    }).catch(error => {
                        this.utilService.setToast("Creative could not be created", 'error');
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
                        this.utilService.setToast("Creative created successfully", 'success');
                        this.reloadPageAndTab();
                    }).catch(error => {
                        this.utilService.setToast("Creative could not be created", 'error');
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
        // this.dataShare.toggleReloadTabCount(true);
        this.dataShare.setPageReload(true);
    }

    isFormInvalidBasedOnType(typeValue, file): Boolean {
        return (typeValue == "Standard" && !file['file'] && !file['creativeFile'])? true : false;
    }
}
