import { Injectable } from '@angular/core';
import { PageComponentActionsService } from './pageConfig.service';
import { PrefrencesService } from './preferences.service';
import { forkJoin, Observable } from 'rxjs';
import { ClientNameConventionService } from './clientNameConvention.service';

@Injectable({
    providedIn: 'root'
})
export class InitialAPIService {

    constructor(
        public pageConfig: PageComponentActionsService, 
        public preferences: PrefrencesService,
        public clientNameService: ClientNameConventionService
    ) { }

    callInitialLoadAPIs() {
        let initialApis: Observable<any>[] = [];
        initialApis.push(this.pageConfig.getPagePermissions());
        initialApis.push(this.pageConfig.getPageComponentActions());
        initialApis.push(this.preferences.getPreferences());
        initialApis.push(this.clientNameService.getClientNameConventions());
        return forkJoin(initialApis);
    }
}