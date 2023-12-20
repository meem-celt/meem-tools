import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { Utility } from '../_helper/utils';

export const AuthGuard: CanActivateFn = async (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    let router: Router = inject(Router);
    let pageConfig: PageComponentActionsService = inject(PageComponentActionsService);
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    let allowURLs = [];

    if (!currentUser) {
        localStorage.removeItem('currentUser');
        sessionStorage.clear();
        // not logged in so redirect to login page with the return url
        router.navigate(['systems/login'], { queryParams: { returnUrl: state.url } });
        return false;
    }

    await lastValueFrom(pageConfig.getPagePermissions()).then(result => allowURLs = result.map(el => el.name));

    let parsedUrlForCheck = state.url.split('?');
    parsedUrlForCheck = parsedUrlForCheck[0].split("/");
    if (((parsedUrlForCheck.includes('dashboard') || parsedUrlForCheck.includes('dashboardNew')) && parsedUrlForCheck.length > 2)
        || Utility.isPostiveNumber(parsedUrlForCheck[parsedUrlForCheck.length - 1])) {
        parsedUrlForCheck.splice(-1, 1);
    }
    if (allowURLs.includes(parsedUrlForCheck.join('/'))) {
        if (state.url.includes('/login')) {
            router.navigate(['core']);
        }
    } else {
        router.navigate(['systems/pageNotFound']);
    }
    // logged in so return true
    return true;
}
