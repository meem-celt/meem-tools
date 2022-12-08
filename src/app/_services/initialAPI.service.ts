import { Injectable } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { PageComponentActionsService } from './pageConfig.service';
import { PrefrencesService } from './preferences.service';
import { ClientNameConventionService } from './clientNameConvention.service';

@Injectable({
    providedIn: 'root'
})
export class InitialAPIService {
    constructor(private pageConfig: PageComponentActionsService, private preferences: PrefrencesService, 
        private clientNameService: ClientNameConventionService) { }

    callInitialLoadAPIs() {
        let initialApis: Observable<any>[] = [];
        initialApis.push(this.pageConfig.getPagePermissions());
        initialApis.push(this.pageConfig.getPageComponentActions());
        initialApis.push(this.preferences.getPreferences());
        initialApis.push(this.clientNameService.getClientNameConventions());
        return forkJoin(initialApis);
    }
}
