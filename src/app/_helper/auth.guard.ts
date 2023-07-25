import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { AuthenticationService } from '../_services/authentication.service';
import { CosmetixService } from '../_services/cosmetix.service';
import { Utility } from '../_helper/utils';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
    constructor(
        private router: Router,
        private pageConfig: PageComponentActionsService,
        private cosmetixService: CosmetixService,
        private authenticationService: AuthenticationService
    ) { }

    async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        if (environment.cache) {
            await lastValueFrom(this.cosmetixService.cacheResetAPI());
        } else {
            this.cosmetixService.clearCosmetixCache();
        }
        return lastValueFrom(this.pageConfig.getPagePermissions()).then(result => {
            if (Array.isArray(result)) {
                return this.check(state, result.map(el => el.name))
            } else {
                return this.check(state, []);
            }
        }).catch(error => {
            return this.check(state, []);
        });
    }

    check(state: RouterStateSnapshot, allowURLs: string[]): boolean {
        const currentUser = localStorage.getItem('currentUser');
        if (!currentUser || !JSON.parse(currentUser)?.access_token) {
            this.authenticationService.logout(state.url);
            return false;
        }

        let parsedUrlForCheck = state.url.split('?');
        parsedUrlForCheck = parsedUrlForCheck[0].split("/");
        if (((parsedUrlForCheck.includes('dashboard') || parsedUrlForCheck.includes('dashboardNew')) && parsedUrlForCheck.length > 2)
            || Utility.isPostiveNumber(parsedUrlForCheck[parsedUrlForCheck.length - 1])) {
            parsedUrlForCheck.splice(-1, 1);
        }
        if (!allowURLs.includes(parsedUrlForCheck.join('/'))) {
            this.router.navigateByUrl('systems/pageNotFound');
        }
        // logged in so return true
        return true;
    }

    async isUrlActive(url: string) {
        let isUrlActive = false;
        await lastValueFrom(this.pageConfig.getPagePermissions()).then(result => {
            if (Array.isArray(result)) {
                isUrlActive = result.some(el => el.name === url);
            }
        });
        return isUrlActive;
    }
}
