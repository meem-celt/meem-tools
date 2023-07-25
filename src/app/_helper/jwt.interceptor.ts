import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { filter, take, switchMap, catchError, finalize } from 'rxjs/operators';
import { AuthenticationService } from 'src/app/_services/authentication.service';
import { environment } from 'src/environments/environment';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
    private refreshTokenInProgress = false;
    private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

    constructor(private authenticationService: AuthenticationService, private router: Router) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const currentUserValue = localStorage.getItem('currentUser');
        const noAuthUrls = ['/o/token/', '/core/base/', '/auth/login/', '/accounts/generate_token/']

        if (currentUserValue && JSON.parse(currentUserValue)?.access_token) {
            request = this.addAuthenticationToken(request);
        } else if (noAuthUrls.findIndex(url => request.url.includes(url)) == -1) {
            return throwError(() => of({}));
        }

        return next.handle(request).pipe(catchError(error => {
            if ((error.status === 401 && !request.url.includes('token') && !request.url.includes('users/me')
                && !this.router.url.includes('/login')) || error.status === 403) {
                return this.handle401Error(request, next);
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
                        this.authenticationService.logout();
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
                    const currentUser = localStorage.getItem('currentUser');
                    if (currentUser && JSON.parse(currentUser)?.access_token) {
                        return next.handle(this.addAuthenticationToken(request));
                    } else {
                        this.authenticationService.logout();
                    }
                }));
        }
    }
}
