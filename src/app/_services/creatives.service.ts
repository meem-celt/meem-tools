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

    submitCreatives(files: any[], config: any): [Observable<any>, number] {
        let observableBatch: Observable<any>[] = [];

        for (let file of files) {
            let importCreateObservableBatch: Observable<any>[] = [];
            importCreateObservableBatch.push(this.importCreateSwitch(config['submit']['add'], file));

            if (config['submit']['import'] && !file['isImport'] && !file['id']) {
                importCreateObservableBatch.push(this.importCreateSwitch(config['submit']['import'], file));
            }
        }

        return [forkJoin(observableBatch), this.errorFiles];
    }

    error(error: any) {
        this.errorFiles++;
        return of(error);
    }

    setData(data: any, format: any, response?: any) {
        let returnData = {};

        if (format) {
            let keys = Object.keys(format['data']);

            for (let i = 0; i < keys.length; i++) {
                this.setEachValue(returnData, data, format['data'][keys[i]], keys[i]);
            }

            if (response && format['includeTrackers']) {
                returnData['trackers'] = response.filter((tracker: any) => tracker.id).map((tracker: any) => tracker.id);
            }
        }

        return returnData;
    }

    setEachValue(returnData: any, data: any, key: string, newKey: string) {
        if (key.includes('_')) {
            let keys = key.split('_');
            keys.forEach(element => {
                returnData[newKey] = returnData[newKey] ? (returnData[newKey][element] ? returnData[newKey][element] : returnData[newKey]) : data[element];
            });
        } else {
            returnData[newKey] = data[key];
        }
    }

    apiSwitch(id: string, config: any, data: any) {
        let url = config['url'];

        if (config) {
            return (id ? this.service.patchBaseURL(url, id, data) : this.service.postBaseURL(url, data));
        } else {
            return of();
        }
    }

    importCreateSwitch(config: any, file: any) {
        let adData = this.setData(file, config['ad']);
        let adApi = this.apiSwitch(file['id'], config['ad'], adData);
        
        return adApi.pipe(catchError(error => this.error(error)), switchMap(result => {
            let trackerObservableBatch: Observable<any>[] = [];

            if (file?.trackers?.length) {
                for (let tracker of file.trackers) {
                    let trackerData = this.setData(tracker, config['tracker']['data'], result);
                    trackerObservableBatch.push(this.apiSwitch(file['id'], config['tracker'], trackerData));
                }
            }

            if (config['creative']['parallel']) {
                let nextObservableBatch: Observable<any>[] = [];
                nextObservableBatch.push(forkJoin(trackerObservableBatch));
                let creativeData = this.setData(file, config['creative'], result);
                let creativeApi = this.apiSwitch(file['id'], config['creative'], creativeData);

                if (!config['file']['types'].includes(file.type.key) || file.file?.id) {
                    nextObservableBatch.push(creativeApi.pipe(catchError(error => this.error(error))));
                }

                let form = new FormData();
                form.append('file', file.file);
                nextObservableBatch.push(this.apiSwitch('', config['file'], form).pipe(catchError(error => this.error(error)), switchMap(result => {
                    creativeData[config['file']['key']] = result['id'];
                    return creativeApi.pipe(catchError(error => this.error(error)));
                })));
            } else {
                return forkJoin(trackerObservableBatch).pipe(defaultIfEmpty([]), switchMap(result => {
                    let creativeData = this.setData(file, config['creative'], result);
                    let creativeApi = this.apiSwitch(file['id'], config['creative'], creativeData);

                    if (!config['file']['types'].includes(file.type.key) || file.file?.id) {
                        return creativeApi.pipe(catchError(error => this.error(error)));
                    }

                    let form = new FormData();
                    form.append('file', file.file);
                    return this.apiSwitch('', config['file'], form).pipe(catchError(error => this.error(error)), switchMap(result => {
                        creativeData[config['file']['key']] = result['id'];
                        return creativeApi.pipe(catchError(error => this.error(error)));
                    }));
                }));
            }
        }));
    }
}
