import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { AppConfig } from '../app.config';

@Injectable()
export class LogoService {

    private _logoData: any;

    constructor(private http: HttpClient,
        private config: AppConfig) {}

    // This is the method you want to call at bootstrap
    // Important: It should return a Promise
    load(): Promise<any> {

        this._logoData = null;

        return lastValueFrom(this.http.get(this.config.users + 'me/?fields=logo,display_picture'))
            .then((data: any) => {console.log(data);this._logoData = data})
            .catch((err: any) => Promise.resolve());
    }

    get logoData(): any {
        return this._logoData;
    }
}
