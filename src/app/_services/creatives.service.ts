import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { forkJoin, Observable, of } from 'rxjs';
import { defaultIfEmpty, switchMap, catchError } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class CreativesService {
    errorFiles = 0;

    constructor(private service: ApiService) { }

    submitCreatives(files: any[], advertiser: string, brand: string, adserver: string): [Observable<any>, number] {
        let observableBatch: Observable<any>[] = [];
        files = files.filter(file => (files['isImport'] && file['isSelected']) || !files['isImport']);

        if (adserver == 'Repository') {
            for (let file of files) {
                let creativeData = {
                    name: file?.name,
                    type: file?.type.id,
                    advertiser: file?.advertiser?.id,
                    brand: file?.brand?.id,
                    size: file?.size,
                    clickThroughUrl: file?.clickThroughUrl,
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

                    if (!(file?.type?.key === 'image' || file?.type?.key === 'video') || file.file?.id) {
                        return (file['id'] ? this.service.patchCreatives(creativeData, file['id']) : this.service.createCreatives(creativeData)).pipe(catchError(error => this.error(error)));
                    }

                    let form = new FormData();
                    form.append('file', file.file, file.file.name);
                    return this.service.createCreativeAsset(form).pipe(catchError(error => this.error(error)), switchMap(result => {
                        creativeData['file'] = result['id'];
                        return (file['id'] ? this.service.patchCreatives(creativeData, file['id']) : this.service.createCreatives(creativeData)).pipe(catchError(error => this.error(error)));
                    }));
                })));
            }
        } else if (adserver == 'Invidi') {
            for (let file of files) {
                let importCreateObservableBatch: Observable<any>[] = [];
                let adData = {
                    name: file?.name,
                    enabled: file?.enabled,
                    vpDevices: file?.vpDevices ? file.vpDevices : [],
                    campaignAdTarget: file?.campaignAdTarget,
                    adOptions: file?.adOptions ? file.adOptions : [],
                    adFormat: file?.adFormat ? file.adFormat.id : [],
                };
                importCreateObservableBatch.push((file['id'] ? this.service.patchAd(adData, file['id']) : this.service.createAd(adData)).pipe(catchError(error => this.error(error)), switchMap(result => {
                    let trackerObservableBatch: Observable<any>[] = [];
                    if (file?.trackers?.length) {
                        for (let tracker of file.trackers) {
                            let obj = {
                                event: tracker['event']['id'],
                                url: tracker['url'],
                                omsAd: result['id']
                            };
                            if (tracker['id']) {
                                trackerObservableBatch.push(this.service.patchVPOMSAdTracker(obj, tracker['id']));
                            } else {
                                trackerObservableBatch.push(this.service.createVPOMSAdTracker(obj));
                            }
                        }
                    }
                    let nextObservableBatch: Observable<any>[] = [];
                    nextObservableBatch.push(forkJoin(trackerObservableBatch));

                    let creativeData = {
                        omsAd: result['id'],
                        clickDestinationUri: (file['isImport'] ? file['clickThroughUrl'] : file['clickDestinationUri']),
                        insertionPoint: file['insertionPoint']
                    };

                    if (file?.type?.key === 'image' || file?.type?.key === 'video') {
                        Object.assign(creativeData, {
                            type: 'standard',
                            asset: file['asset'] ? file['asset']['id'] : null
                        });
                    } else if (file?.type?.key === 'Placeholder') {
                        Object.assign(creativeData, {
                            type: 'spotPlaceholder'
                        });
                    } else if (file?.type?.key === 'videoVastURL') {
                        Object.assign(creativeData, {
                            type: 'thirdparty',
                            vastUri: file['vast_uri'],
                            vpaidStrict: file['vpaidStrict'],
                            vpaidCountdown: file['vpaidCountdown']
                        });
                    }

                    if (!(file?.type?.key === 'image' || file?.type?.key === 'video') || file.file?.id) {
                        nextObservableBatch.push((file['id'] ? this.service.patchVPCreative(creativeData, file['id']) : this.service.createVPCreative(creativeData)).pipe(catchError(error => this.error(error))));
                    }

                    let form = new FormData();
                    form.append('file', file.file, file.file.name);
                    nextObservableBatch.push(this.service.createVPAsset(form).pipe(catchError(error => this.error(error)), switchMap(result => {
                        creativeData['asset'] = result['id'];
                        return (file['id'] ? this.service.patchVPCreative(creativeData, file['id']) : this.service.createVPCreative(creativeData)).pipe(catchError(error => this.error(error)));
                    })));

                    return forkJoin(nextObservableBatch);
                })));

                if (!file['isImport']) {
                    let creativeData = {
                        name: file?.name,
                        type: file?.type.id,
                        advertiser: advertiser,
                        brand: brand,
                        size: file?.size,
                        clickThroughUrl: file?.clickDestinationUri,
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
    
                    importCreateObservableBatch.push(forkJoin(trackerObservableBatch).pipe(defaultIfEmpty([]), switchMap(result => {
                        if (result) {
                            creativeData['trackers'] = result.filter((tracker: any) => tracker.id).map((tracker: any) => tracker.id);
                        }
    
                        if (!(file?.type?.key === 'image' || file?.type?.key === 'video') || file.file?.id) {
                            return (file['id'] ? this.service.patchCreatives(creativeData, file['id']) : this.service.createCreatives(creativeData)).pipe(catchError(error => this.error(error)));
                        }
    
                        let form = new FormData();
                        form.append('file', file.file, file.file.name);
                        return this.service.createCreativeAsset(form).pipe(catchError(error => this.error(error)), switchMap(result => {
                            creativeData['file'] = result['id'];
                            return (file['id'] ? this.service.patchCreatives(creativeData, file['id']) : this.service.createCreatives(creativeData)).pipe(catchError(error => this.error(error)));
                        }));
                    })));
                }

                observableBatch.push(forkJoin(importCreateObservableBatch));
            }
        } else if (adserver == 'DFP') {
            for (let file of files) {
                let importCreateObservableBatch: Observable<any>[] = [];
                let creativeData = {
                    name: file?.name,
                    advertiser: advertiser,
                    size: file?.size,
                    appliedLabels: file?.appliedLabels,
                    creativeType: file?.type.id,
                    previewUrl: file?.previewUrl
                };
                let url: string;
                let id: string;

                if (file?.type?.key === 'image') {
                    Object.assign(creativeData, {
                        destinationUrl: file?.destinationUrl,
                        destinationUrlType: file?.destinationUrlType,
                        creativeFile: file?.file,
                        thirdPartyImpressionUrl: file?.trackers
                    });
                    url = '/creatives/dfp_image_creative/';
                    id = file?.imageCreative;
                } else if (file?.type?.key === 'videoVastURL') {
                    Object.assign(creativeData, {
                        vastXmlUrl: file?.vast_uri,
                        vastPreviewUrl: file?.vastPreviewUrl,
                        vastRedirectType: file?.vastRedirectType,
                        duration: file?.duration,
                        trackingUrls: file?.trackers
                    });
                    url = '/creatives/dfp_vast_creative/';
                    id = file?.vastRedirectCreative;
                }

                importCreateObservableBatch.push((id ? this.service.patchBaseURL(url, id, creativeData) : this.service.postBaseURL(url, creativeData)).pipe(catchError(error => this.error(error))).pipe(switchMap(result => {
                    let associationData = {
                        campaignAdTarget: file['campaignAdTarget'],
                        sizes: file['sizes'],
                        manualCreativeRotationWeight: file['manualCreativeRotationWeight']
                    };
                    if (file?.type?.key === 'image') {
                        Object.assign(associationData, {
                            imageCreative: result['id']
                        });
                    } else if (file?.type?.key === 'videoVastURL') {
                        Object.assign(associationData, {
                            vastRedirectCreative: result['id']
                        });
                    }
                    return (file['id'] ? this.service.patchBaseURL('/creatives/goal_creative_association/', file['id'], associationData) : this.service.postBaseURL('/creatives/goal_creative_association/', associationData));
                })));

                if (!file['isImport']) {
                    let creativeData = {
                        name: file?.name,
                        type: file?.type.id,
                        advertiser: advertiser,
                        brand: brand,
                        size: file?.size,
                        clickThroughUrl: file?.destinationUrl,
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
    
                    importCreateObservableBatch.push(forkJoin(trackerObservableBatch).pipe(defaultIfEmpty([]), switchMap(result => {
                        if (result) {
                            creativeData['trackers'] = result.filter((tracker: any) => tracker.id).map((tracker: any) => tracker.id);
                        }
    
                        if (!(file?.type?.key === 'image' || file?.type?.key === 'video') || file.file?.id) {
                            return (file['id'] ? this.service.patchCreatives(creativeData, file['id']) : this.service.createCreatives(creativeData)).pipe(catchError(error => this.error(error)));
                        }
    
                        let form = new FormData();
                        form.append('file', file.file, file.file.name);
                        return this.service.createCreativeAsset(form).pipe(catchError(error => this.error(error)), switchMap(result => {
                            creativeData['file'] = result['id'];
                            return (file['id'] ? this.service.patchCreatives(creativeData, file['id']) : this.service.createCreatives(creativeData)).pipe(catchError(error => this.error(error)));
                        }));
                    })));
                }

                observableBatch.push(forkJoin(importCreateObservableBatch));
            }
        }

        return [forkJoin(observableBatch), this.errorFiles];
    }

    error(error: any) {
        this.errorFiles++;
        return of(error);
    }
}
