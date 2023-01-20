import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { map } from 'rxjs/operators';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { Utility } from '../_helper/utils';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
    constructor(
        private router: Router,
        private pageConfig: PageComponentActionsService
    ) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        return this.pageConfig.getPagePermissions().pipe(map(result => {
            if (Array.isArray(result)) {
                return this.check(state, result.map(el => el.name))
            } else {
                return this.check(state, []);
            }
        }, (error) => {
            return this.check(state, []);
        }));
    }

    check(state: RouterStateSnapshot, allowURLs: string[]) {
        let parsedUrlForCheck = state.url.split('?');
        parsedUrlForCheck = parsedUrlForCheck[0].split("/");
        if (((parsedUrlForCheck.includes('dashboard') || parsedUrlForCheck.includes('dashboardNew')) && parsedUrlForCheck.length > 2)
            || Utility.isPostiveNumber(parsedUrlForCheck[parsedUrlForCheck.length - 1])) {
            parsedUrlForCheck.splice(-1, 1);
        }
        const reformedCheckURL = parsedUrlForCheck.join("/");
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser && allowURLs.includes(reformedCheckURL)) {
            if (allowURLs.includes(reformedCheckURL)) {
                if (state.url.includes('/login')) {
                    this.router.navigate(['core']);
                }
            } else {
                this.router.navigateByUrl('systems/pageNotFound');
            }
            // logged in so return true
            return true;
        }

        localStorage.removeItem('currentUser');
        sessionStorage.clear();
        // not logged in so redirect to login page with the return url
        this.router.navigate(['systems/login'], { queryParams: { returnUrl: state.url } });
        return false;
    }
}
