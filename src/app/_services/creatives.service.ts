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

    submitCreatives(files: any[], adserver: string, config: any): [Observable<any>, number] {
        let observableBatch: Observable<any>[] = [];

        if (adserver == 'Repository') {
            for (let file of files) {
                let submitConfig = config['submit'][file['isImport'] ? 'import' : 'add'];
                let trackerObservableBatch: Observable<any>[] = [];

                if (file?.trackers?.length) {
                    for (let tracker of file.trackers) {
                        let trackerData = this.setData(tracker, submitConfig['tracker']);
                        trackerObservableBatch.push(this.setApi(tracker['id'], submitConfig['tracker']['url'], trackerData));
                    }
                }

                observableBatch.push(forkJoin(trackerObservableBatch).pipe(defaultIfEmpty([]), switchMap(result => {
                    let creativeData = this.setData(file, submitConfig['creative'], result);

                    if (!submitConfig['file']['types'].includes(file.type.key) || file.file?.id) {
                        return this.setApi(file['id'], submitConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
                    }

                    let form = new FormData();
                    form.append('file', file.file, file.file.name);
                    return this.setApi('', submitConfig['file']['url'], form).pipe(catchError(error => this.error(error)), switchMap(result => {
                        creativeData[submitConfig['file']['key']] = result['id'];
                        return this.setApi(file['id'], submitConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
                    }));
                })));
            } 
        } else if (adserver == 'Invidi') {
            for (let file of files) {
                let submitConfig = config['submit'][file['isImport'] ? 'import' : 'add'];
                let importCreateObservableBatch: Observable<any>[] = [];
                let adData = this.setData(file, submitConfig['ad']);
                importCreateObservableBatch.push(this.setApi(file['id'], submitConfig['ad']['url'], adData).pipe(catchError(error => this.error(error)), switchMap(result => {
                    let trackerObservableBatch: Observable<any>[] = [];
                    if (file?.trackers?.length) {
                        for (let tracker of file.trackers) {
                            let trackerData = this.setData(tracker, submitConfig['tracker']);
                            trackerObservableBatch.push(this.setApi(tracker['id'], submitConfig['tracker']['url'], trackerData));
                        }
                    }
                    let nextObservableBatch: Observable<any>[] = [];
                    nextObservableBatch.push(forkJoin(trackerObservableBatch));
                    let creativeData = this.setData(file, submitConfig['creative']);
                    Object.assign(creativeData, this.setData(file, submitConfig['creative']['typeData'][file.type.key]));

                    if (!submitConfig['file']['types'].includes(file.type.key) || file.file?.id) {
                        nextObservableBatch.push(this.setApi(file['creativeId'], submitConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error))));
                    }

                    let form = new FormData();
                    form.append('file', file.file, file.file.name);
                    nextObservableBatch.push(this.setApi('', submitConfig['file']['url'], form).pipe(catchError(error => this.error(error)), switchMap(result => {
                        creativeData[submitConfig['file']['key']] = result['id'];
                        return this.setApi(file['creativeId'], submitConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
                    })));

                    return forkJoin(nextObservableBatch);
                })));

                if (!file['isImport'] && !file['id']) {
                    let flowBackConfig = config['submit']['flowBack'];
                    let trackerObservableBatch: Observable<any>[] = [];
    
                    if (file?.trackers?.length) {
                        for (let tracker of file.trackers) {
                            let trackerData = this.setData(tracker, flowBackConfig['tracker']);
                            trackerObservableBatch.push(this.setApi('', flowBackConfig['tracker']['url'], trackerData));
                        }
                    }
    
                    importCreateObservableBatch.push(forkJoin(trackerObservableBatch).pipe(defaultIfEmpty([]), switchMap(result => {
                        let creativeData = this.setData(file, flowBackConfig['creative'], result);
    
                        if (!flowBackConfig['file']['types'].includes(file.type.key)) {
                            return this.setApi('', submitConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
                        }
    
                        let form = new FormData();
                        form.append('file', file.file, file.file.name);
                        return this.setApi('', submitConfig['file']['url'], form).pipe(catchError(error => this.error(error)), switchMap(result => {
                            creativeData[flowBackConfig['file']['key']] = result['id'];
                            return this.setApi('', submitConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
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
                    // advertiser: advertiser,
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

                if (!file['isImport'] && !file['id']) {
                    let creativeData = {
                        name: file?.name,
                        type: file?.type.id,
                        // advertiser: advertiser,
                        // brand: brand,
                        size: file?.fileSize,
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
                        form.append('file', file.file);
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

    setApi(id: string, url: string, data: any) {
        return id ? this.service.patchBaseURL(url, id, data) : this.service.postBaseURL(url, data);
    }

    setData(data: any, format: any, response?: any) {
        let returnData = {};

        if (format) {
            let keys = Object.keys(format['data']);

            for (let i = 0; i < keys.length; i++) {
                this.setEachValue(returnData, data, format, keys[i], response);
            }

            if (response && format['includeTrackers']) {
                returnData['trackers'] = response.filter((tracker: any) => tracker.id).map((tracker: any) => tracker.id);
            }
        }

        return returnData;
    }

    setEachValue(returnData: any, data: any, format: any, newKey: string, response: any) {
        let key = format['data'][newKey];
        let responseKeys: Array<string> = format['responseKeys'];
        let valueKeys: Array<string> = format['valueKeys'];
        let idFromArray: Array<string> = format['idFromArray'];

        if (key.includes('__')) {
            let keys = key.split('__');
            if (data[keys[0]]) {
                keys.forEach(element => {
                    returnData[newKey] = returnData[newKey] ? (returnData[newKey][element] ? returnData[newKey][element] : returnData[newKey]) : data[element];
                });
            }
        } else {
            if (valueKeys && valueKeys.includes(newKey)) {
                returnData[newKey] = key;
            } else if (responseKeys && responseKeys.includes(newKey)) {
                if (response && response[key] !== undefined) {
                    returnData[newKey] = response[key];
                }
            } else {
                if (data[key] !== undefined) {
                    if (idFromArray && idFromArray.includes(newKey)) {
                        returnData[newKey] = data[key].map((el: any) => el.id);
                    } else {
                        returnData[newKey] = data[key];
                    }
                }
            }
        }
    }
}
