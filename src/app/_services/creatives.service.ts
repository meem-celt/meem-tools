import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { forkJoin, Observable, of } from 'rxjs';
import { defaultIfEmpty, switchMap, catchError, tap } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class CreativesService {
    errorFiles = 0;

    constructor(private service: ApiService) { }

    submitCreatives(files: any[], adserver: string, config: any, imported: Array<number>, goal: string, events: any[]): [Observable<any>, number] {
        let observableBatch: Observable<any>[] = [];
        let newImports = [...imported];

        if (adserver == 'Repository') {
            for (let file of files) {
                let submitConfig = config['submit']['add'];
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
                    form.append(submitConfig['file']['submitKey'], file.file);
                    return this.setApi('', submitConfig['file']['url'], form, true).pipe(catchError(error => this.error(error)), switchMap(result => {
                        creativeData[submitConfig['file']['key']] = result['id'];
                        return this.setApi(file['id'], submitConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
                    }));
                })));
            } 
        } else if (adserver == 'Invidi') {
            for (let file of files) {
                let submitConfig = config['submit']['add'];
                let importCreateObservableBatch: Observable<any>[] = [];
                let adData = this.setData(file, submitConfig['ad']);
                importCreateObservableBatch.push(this.setApi(file['id'], submitConfig['ad']['url'], adData).pipe(catchError(error => this.error(error)), switchMap(result => {
                    let trackerObservableBatch: Observable<any>[] = [];
                    if (file?.trackers?.length) {
                        for (let tracker of file.trackers) {
                            let trackerData = this.setData(tracker, submitConfig['tracker'], result);
                            trackerObservableBatch.push(this.setApi(tracker['id'], submitConfig['tracker']['url'], trackerData));
                        }
                    }
                    let nextObservableBatch: Observable<any>[] = [];
                    nextObservableBatch.push(forkJoin(trackerObservableBatch).pipe(defaultIfEmpty([])));
                    let creativeData = this.setData(file, submitConfig['creative'], result);
                    Object.assign(creativeData, this.setData(file, submitConfig['creative']['typeData'][file.type.key]));

                    if (!submitConfig['file']['types'].includes(file.type.key) || (!file.file?.name && !file['isImport'])) {
                        nextObservableBatch.push(this.setApi(file['creativeId'], submitConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error))));
                        return forkJoin(nextObservableBatch);
                    }

                    let fileApi: Observable<any>;
                    if (file['isImport']) {
                        let fileData = this.setData(file, submitConfig['file']['import']);
                        fileApi = this.setApi('', submitConfig['file']['import']['url'], fileData, true);
                    } else {
                        let form = new FormData();
                        form.append(submitConfig['file']['submitKey'], file.file, file.file.name);
                        fileApi = this.setApi('', submitConfig['file']['url'], form, true);
                    }
                    nextObservableBatch.push(fileApi.pipe(catchError(error => this.error(error)), switchMap(result => {
                        creativeData[submitConfig['file']['key']] = result['id'];
                        return this.setApi(file['creativeId'], submitConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
                    })));

                    return forkJoin(nextObservableBatch).pipe(tap(result => {
                        if (file['isImport']) {
                            newImports.push(file['importId']);
                        }
                    }));
                })));

                if (!file['isImport'] && !file['id']) {
                    let flowBackConfig = config['submit']['flowBack'];
                    let trackerObservableBatch: Observable<any>[] = [];
    
                    if (file?.trackers?.length) {
                        for (let tracker of file.trackers) {
                            let newTracker = JSON.parse(JSON.stringify(tracker));
                            let event = events.find(el => el.name == newTracker.event.name);

                            if (event) {
                                newTracker.event = event;
                                let trackerData = this.setData(newTracker, flowBackConfig['tracker']);
                                trackerObservableBatch.push(this.setApi('', flowBackConfig['tracker']['url'], trackerData));
                            }
                        }
                    }
    
                    importCreateObservableBatch.push(forkJoin(trackerObservableBatch).pipe(defaultIfEmpty([]), switchMap(result => {
                        let creativeData = this.setData(file, flowBackConfig['creative'], result);
    
                        if (!flowBackConfig['file']['types'].includes(file.type.key)) {
                            return this.setApi('', flowBackConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
                        }
    
                        let form = new FormData();
                        form.append('file', file.file);
                        return this.setApi('', flowBackConfig['file']['url'], form, true).pipe(catchError(error => this.error(error)), switchMap(result => {
                            creativeData[flowBackConfig['file']['key']] = result['id'];
                            return this.setApi('', flowBackConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
                        }));
                    }), tap(result => {
                        newImports.push(result['id']);
                    })));
                }

                observableBatch.push(forkJoin(importCreateObservableBatch));
            }
        } else if (adserver == 'DFP') {
            for (let file of files) {
                let submitConfig = config['submit']['add'];
                let importCreateObservableBatch: Observable<any>[] = [];
                let creativeData = this.setData(file, submitConfig['creative']);
                Object.assign(creativeData, this.setData(file, submitConfig['creative']['typeData'][file.type.key]))
                let url = submitConfig['creative']['typeData'][file.type.key]['url'];
                if (file['isImport'] && submitConfig['creative']['typeData'][file.type.key]['import']) {
                    url = submitConfig['creative']['typeData'][file.type.key]['import']['url'];
                }
                let id = file[submitConfig['creative']['typeData'][file.type.key]['id']];
                let creativeFormData = new FormData();

                for (let key in creativeData) {
                    creativeFormData.append(key, creativeData[key]);
                }

                if (!id && submitConfig['file']['types'].includes(file.type.key)) {
                    if (!file['isImport']) {
                        creativeFormData.append(submitConfig['file']['key'], file.file);
                    } else {
                        creativeFormData.append(submitConfig['file']['import']['field'], file[submitConfig['file']['import']['key']]);
                    }
                }

                importCreateObservableBatch.push(this.setApi(id, url, creativeFormData, true).pipe(catchError(error => this.error(error)), switchMap(result => {
                    let adData = this.setData(file, submitConfig['ad'], result);
                    Object.assign(adData, this.setData(file, submitConfig['ad']['typeData'][file.type.key], result));
                    return this.setApi(file['id'], submitConfig['ad']['url'], adData);
                }), tap(result => {
                    if (file['isImport']) {
                        newImports.push(file['importId']);
                    }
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
                            return this.setApi('', flowBackConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
                        }
    
                        let form = new FormData();
                        form.append('file', file.file);
                        return this.setApi('', flowBackConfig['file']['url'], form, true).pipe(catchError(error => this.error(error)), switchMap(result => {
                            creativeData[flowBackConfig['file']['key']] = result['id'];
                            return this.setApi('', flowBackConfig['creative']['url'], creativeData).pipe(catchError(error => this.error(error)));
                        }));
                    }), tap(result => {
                        newImports.push(result['id']);
                    })));
                }
    
                observableBatch.push(forkJoin(importCreateObservableBatch));
            }
        }

        return [forkJoin(observableBatch).pipe(tap(result => {
            this.errorFiles = 0;
            this.service.patchBaseURL('core/goal/', goal, {
                imported_from_creative: newImports
            }).subscribe();
        })), this.errorFiles];
    }

    error(error: any) {
        this.errorFiles++;
        return of(error);
    }

    setApi(id: any, url: string, data: any, formData?: boolean) {
        let type = formData ? 'FormDataBaseURL' : 'BaseURL';
        return id && !isNaN(id) ? this.service['patch' + type](url, id, data) : this.service['post' + type](url, data);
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

        if (typeof key == 'string' && key.includes('__')) {
            let keys = key.split('__');
            if (data[keys[0]]) {
                keys.forEach(element => {
                    returnData[newKey] = returnData[newKey] ? (returnData[newKey][element] ? returnData[newKey][element] : returnData[newKey]) : data[element];
                });
            }
        } else {
            if (valueKeys && valueKeys.includes(newKey)) {
                if (Array.isArray(key)) {
                    returnData[newKey] = [...key];
                } else {
                    returnData[newKey] = key;
                }
            } else if (responseKeys && responseKeys.includes(newKey)) {
                if (response && response[key] !== undefined) {
                    returnData[newKey] = response[key];
                }
            } else {
                if (data[key] !== undefined) {
                    if (idFromArray && idFromArray.includes(newKey)) {
                        returnData[newKey] = data[key].map((el: any) => el.id ? el.id : el);
                    } else {
                        returnData[newKey] = data[key];
                    }
                }
            }
        }
    }
}
