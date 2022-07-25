import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { map } from 'rxjs/operators';


import { ApiService } from '../_services/api.service';
import { AuthenticationService } from '../_services/authentication.service';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { Utility } from '../_helper/utils';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
    constructor(
        private api: ApiService,
        private router: Router,
        private authenticationService: AuthenticationService,
        private pageConfig: PageComponentActionsService
    ) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        // let allowURLs = [];
        return this.pageConfig.getPagePermissions().pipe(map(result => {
            if (Array.isArray(result)) {
                // allowURLs = result.map(el => el.name);
                return this.check(route, state, result.map(el => el.name))
            } else {
                return this.check(route, state, []);
            }
        }, (error) => {
            return this.check(route, state, []);
        }));
    }

    check(route: ActivatedRouteSnapshot, state: RouterStateSnapshot, allowURLs: string[]) {
        let parsedUrlForCheck = state.url.split('?');
        parsedUrlForCheck = parsedUrlForCheck[0].split("/");
        if (Utility.isPostiveNumber(parsedUrlForCheck[parsedUrlForCheck.length - 1])) {
            parsedUrlForCheck.splice(-1,1);
        }
        const reformedCheckURL = parsedUrlForCheck.join("/");
        const currentUser = this.authenticationService.currentUserValue;
        if (currentUser && allowURLs.includes(reformedCheckURL)) {
            // logged in so return true
            if (state.url.includes('/login')) {
                this.router.navigate(['core']);
            }
            return true;
        } else {
            this.authenticationService.logout();
        }

        // not logged in so redirect to login page with the return url
        // console.log(state.url);
        this.router.navigateByUrl('/login?' + this.api.toQueryParams({ returnUrl: state.url }));
        // this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
        // window.location.reload();
        return false;
    }
}
