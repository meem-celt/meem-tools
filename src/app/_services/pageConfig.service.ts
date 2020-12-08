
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

    getPageComponentActions(cached: number = 60): Observable<PageComponentActions[]> {
        return this._http.get<PageComponentActions[]>({ url: this.config.pageComponentActions, cacheMins: cached });
    }

    getPagePermissions(cached: number = 60): Observable<PageComponentActions[]> {
        return this._http.get<PageComponentActions[]>({ url: this.config.pagePermission, cacheMins: cached });
    }
}

export class PageComponentActions {
    id: number;
    name: string;
    created_date: string;
    modified_date: string;
}
