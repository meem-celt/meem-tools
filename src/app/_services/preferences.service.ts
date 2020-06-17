
import { Injectable } from '@angular/core'
import { HttpClientService } from './http-client.service'
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs'

@Injectable()
export class PrefrencesService {
public readonly baseUrl = environment.host;

    constructor(
        private _http: HttpClientService
    ) { }

    getPreferences(): Observable<Prefrences[]> {
        const pref = this._http.get<Prefrences[]>({ url: environment.host + 'cosmetix/global/',
                                                    cacheMins: 5 });
        return pref;
    }
}

export class Prefrences {
    data: string
}
