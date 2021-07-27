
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

    getPageComponentActions(cached: number = 2): Observable<PageComponentActions[]> {
        return this._http.get<PageComponentActions[]>({ url: this.config.pageComponentActions, cacheMins: cached });
    }

    getPagePermissions(cached: number = 2): Observable<PageComponentActions[]> {
        return this._http.get<PageComponentActions[]>({ url: this.config.pagePermission, cacheMins: cached });
    }

    getButtonConfig(name: string, cached?: number): Observable<CreateButtonConfig[]> {
        cached = 2;
        return this._http.get<CreateButtonConfig[]>({ url: this.config.addbuttonconfig + name, cacheMins: cached });
    }
}

export class PageComponentActions {
    id: number;
    name: string;
    created_date: string;
    modified_date: string;
}

export class UiElement {
    id: number;
    created_date: Date;
    modified_date: Date;
    is_deleted: boolean;
    name: string;
}

export class CreateButtonConfig {
    id: number;
    name: string;
    key: string;
    type: string;
    sessionStorage: string;
    redirectionURL: string;
    button_url: UiElement[]
} 