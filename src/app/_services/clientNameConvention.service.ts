
import { Injectable } from '@angular/core'
import { HttpClientService } from './http-client.service'
import { Observable } from 'rxjs'
import { AppConfig } from '../app.config';

@Injectable()
export class ClientNameConventionService {

    constructor(
        private _http: HttpClientService,
        private config: AppConfig
    ) { }

    getClientNameConventions(cached: number = 180): Observable<ClientNameConvention[]> {
        return this._http.get<ClientNameConvention[]>({ url: this.config.clientNameConventions.concat("&fields=id,identifiers,value"), cacheMins: cached });
    }
}

export class ClientNameConvention {
    id: number;
    identifiers: string;
    value: string;
}
