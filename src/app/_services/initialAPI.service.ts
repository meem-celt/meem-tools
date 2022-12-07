import { Injectable } from '@angular/core';
import { forkJoin, Observable, tap } from 'rxjs';
import { PageComponentActionsService } from './pageConfig.service';
import { PrefrencesService } from './preferences.service';
import { UserService } from './user.service';

@Injectable({
    providedIn: 'root'
})
export class InitialAPIService {
    constructor(public pageConfig: PageComponentActionsService, public preferences: PrefrencesService, 
        private userService: UserService) { }

    callInitialLoadAPIs() {
        let initialApis: Observable<any>[] = [];
        initialApis.push(this.pageConfig.getPagePermissions());
        initialApis.push(this.pageConfig.getPageComponentActions());
        initialApis.push(this.preferences.getPreferences());
        initialApis.push(this.userService.load());
        return forkJoin(initialApis);
    }
}
