import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { AppConfig } from '../app.config';

@Injectable()
export class StartupService {
    public startupData: any;

    constructor(private http: HttpClient,
        private config: AppConfig) {}

    // This is the method you want to call at bootstrap
    // Important: It should return a Promise
    load(): Promise<any> {

        this.startupData = null;

        return lastValueFrom(this.http.get(this.config.base_api))
            .then((data: any) => this.startupData = data)
            .catch((err: any) => Promise.resolve());
    }
}
