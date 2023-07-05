import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { filter, take, switchMap, catchError, finalize } from 'rxjs/operators';
import { AuthenticationService } from 'src/app/_services/authentication.service';
import { UserService } from 'src/app/_services/user.service';
import { UtilsService } from '../_services/utils.service';
import { environment } from 'src/environments/environment';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
    private refreshTokenInProgress = false;
    private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

    constructor(private authenticationService: AuthenticationService, private router: Router,
        private userService: UserService, private utilService: UtilsService) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const currentUserValue = localStorage.getItem('currentUser');

        if (currentUserValue && JSON.parse(currentUserValue)) {
            request = this.addAuthenticationToken(request);
        }

        return next.handle(request).pipe(catchError(error => {
            if ([401, 403].includes(error.status) && !request.url.includes('token') && !request.url.includes('users/me')
                && !this.router.url.includes('/login')) {
                return this.handle401Error(request, next);
            }
            if (error.status === 403) {
                this.utilService.setToast('You don\'t have access to perform this action.');
            }
            return throwError(() => error);
        }));
    }

    addAuthenticationToken(request) {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser && currentUser.access_token) {
            request = request.clone({
                setHeaders: {
                    Authorization: `Bearer ${currentUser.access_token}`
                }
            });
        }
        return request;
    }

    getRefreshToken() {
        let data = {};
        data['grant_type'] = 'refresh_token';
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser && currentUser.refresh_token) {
            data['refresh_token'] = currentUser.refresh_token;
        }
        data['client_id'] = environment.test_user.client_id;
        return data;
    }

    handle401Error(request: HttpRequest<any>, next: HttpHandler) {
        if (!this.refreshTokenInProgress) {
            this.refreshTokenInProgress = true;
            this.refreshTokenSubject.next(null);
            const refreshToken = this.getRefreshToken();
            if (refreshToken) {
                return this.authenticationService.refreshToken(refreshToken).pipe(
                    switchMap((token: any) => {
                        this.refreshTokenInProgress = false;
                        this.refreshTokenSubject.next(token.access_token);
                        return next.handle(this.addAuthenticationToken(request));
                    }),
                    catchError((e) => {
                        localStorage.clear();
                        sessionStorage.clear();
                        this.userService.userProfileDetails = null;
                        if (!this.router.url.includes('/login')) {
                            this.router.navigateByUrl('systems/login');
                        }
                        return throwError(() => e);
                    }),
                    finalize(() => {
                        setTimeout(() => {
                            this.refreshTokenInProgress = false;
                        }, 2000);
                    })
                );
            } else {
                localStorage.clear();
                sessionStorage.clear();
            }
        } else {
            return this.refreshTokenSubject.pipe(
                filter(token => token != null),
                take(1),
                switchMap(jwt => {
                    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
                    if (currentUser.access_token) {
                        return next.handle(this.addAuthenticationToken(request));
                    } else {
                        localStorage.clear();
                        sessionStorage.clear();
                        this.userService.userProfileDetails = null;
                        if (!this.router.url.includes('/login')) {
                            this.router.navigateByUrl('systems/login');
                        }
                    }
                }));
        }
    }
}
