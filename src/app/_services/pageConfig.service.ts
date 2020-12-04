
import { Injectable } from '@angular/core'
import { HttpClientService } from './http-client.service'
import { Observable } from 'rxjs'
import { AppConfig } from '../app.config';

@Injectable()
export class PageComponentActionsService {

    constructor(
        private _http: HttpClientService,
        private config: AppConfig
    ) { }

    getPageComponentActions(): Observable<PageComponentActions[]> {
        const pref = this._http.get<PageComponentActions[]>({ url: this.config.pageComponentActions, cacheMins: 60 });
        return pref;
    }

    getPagePermissions(): Observable<PageComponentActions[]> {
        const pref = this._http.get<PageComponentActions[]>({ url: this.config.pagePermission, cacheMins: 60 });
        return pref;
    }
}

export class PageComponentActions {
    id: number;
    name: string;
    created_date: string;
    modified_date: string;
}
