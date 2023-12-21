import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { AuthenticationService } from '../_services/authentication.service';
import { CosmetixService } from '../_services/cosmetix.service';
import { Utility } from '../_helper/utils';
import { environment } from 'src/environments/environment';

export const AuthGuard: CanActivateFn = async (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    let router: Router = inject(Router);
    let cosmetixService: CosmetixService = inject(CosmetixService);
    let authenticationService: AuthenticationService = inject(AuthenticationService);
    let pageConfig: PageComponentActionsService = inject(PageComponentActionsService);
    let currentUser = localStorage.getItem('currentUser');
    let allowURLs = [];

    if (!currentUser || !JSON.parse(currentUser)?.access_token) {
        authenticationService.logout(state.url);
        return false;
    }

    if (environment.cache) {
        await lastValueFrom(cosmetixService.cacheResetAPI());
    } else {
        cosmetixService.clearCosmetixCache();
    }

    await lastValueFrom(pageConfig.getPagePermissions()).then(result => allowURLs = result.map(el => el.name));

    let parsedUrlForCheck = state.url.split('?');
    parsedUrlForCheck = parsedUrlForCheck[0].split("/");
    if (((parsedUrlForCheck.includes('dashboard') || parsedUrlForCheck.includes('dashboardNew')) && parsedUrlForCheck.length > 2)
        || Utility.isPostiveNumber(parsedUrlForCheck[parsedUrlForCheck.length - 1])) {
        parsedUrlForCheck.splice(-1, 1);
    }
    if (!allowURLs.includes(parsedUrlForCheck.join('/'))) {
        router.navigate(['systems/pageNotFound']);
    }
    // logged in so return true
    return true;
}
