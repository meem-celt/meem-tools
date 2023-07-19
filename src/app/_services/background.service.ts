import { Observable, forkJoin, lastValueFrom } from "rxjs";
import { PrefrencesService } from "./preferences.service";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { AppConfig } from "../app.config";
import { HttpClientService } from "./http-client.service";

@Injectable()
export class BackGroundService {

    constructor(private preferences: PrefrencesService,
        private cacheHttp: HttpClientService,
        private config: AppConfig) {}

    loadCosmetixBackGround() {
        this.preferences.getPreferences().subscribe(result => {
            const apiListIndex = result.findIndex(x => x['name'] ==="prefetch_cosmetix_api_list");
            const apiList = result[apiListIndex]['value'];
            const apiListPriority = Object.keys(apiList).sort();
            for (let i=1; i<=apiListPriority.length; i++) {
                setTimeout(() => {
                    this.loadGroupofAPI(apiList[apiListPriority[i-1]]);
                }, i*5000);
            }
        });
    }

    loadGroupofAPI(APIs) {
        APIs.forEach(api => {
            let observableArray: Array<Observable<any>> = [];
            observableArray.push(this.cacheHttp.get({ url: this.config.baseUrl + api }));
            lastValueFrom(forkJoin(observableArray));
        });
    }
}