import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { AppConfig } from '../app.config';
import { LoginModel } from '../_models/login';
import { PageComponentActionsService } from './pageConfig.service';
import { MessagingService } from './messaging.service';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
    private currentUserSubject: BehaviorSubject<LoginModel>;
    public currentUser: Observable<LoginModel>;

    constructor(private http: HttpClient,
        private config: AppConfig,
        private messagingService: MessagingService,
        private pageConfig: PageComponentActionsService) {
        this.currentUserSubject = new BehaviorSubject<LoginModel>(JSON.parse(localStorage.getItem('currentUser')));
        this.currentUser = this.currentUserSubject.asObservable();
    }

    public get currentUserValue(): LoginModel {
        return this.currentUserSubject.value;
    }

    login(data) {
        const starttime = new Date().getTime();
        return this.http.post<any>(this.config.login, data)
            .pipe(map(user => {
                // store user details and jwt token in local storage to keep user logged in between page refreshes
                Object.assign(user, { "expire": starttime + user.expires_in });
                localStorage.clear();
                sessionStorage.clear();
                localStorage.setItem('currentUser', JSON.stringify(user));
                this.currentUserSubject.next(user);
                this.pageConfig.getPagePermissions().subscribe();
                this.pageConfig.getPageComponentActions().subscribe();
                return user;
        }));
    }

    loginMFAStep1(data) {
        const starttime = new Date().getTime();
        return this.http.post<any>(this.config.mfaLoginStep1, data);
    }

    loginMFAStep2(data) {
        const starttime = new Date().getTime();
        return this.http.post<any>(this.config.mfaLoginStep2, data).pipe(map(user => {
        // store user details and jwt token in local storage to keep user logged in between page refreshes
        Object.assign(user, { "expire": starttime + user.expires_in });
        localStorage.clear();
        sessionStorage.clear();
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
        this.pageConfig.getPagePermissions().subscribe();
        this.pageConfig.getPageComponentActions().subscribe();
        return user;
        }));
    }

    refreshToken(data) {
        const starttime = new Date().getTime();
        return this.http.post<any>(this.config.login, data).pipe(tap((user: LoginModel) => {
            // store user details and jwt token in local storage to keep user logged in between page refreshes
            Object.assign(user, { "expire": starttime + user.expires_in });
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.currentUserSubject.next(user);
            return user;
        }));
    }

    getAuthToken() {
        return this.currentUserValue.access_token;
    }

    logout() {
        // remove user from local storage to log user out
        this.messagingService.deregisterDeviceWithPhoenix();
        localStorage.removeItem('currentUser');
        sessionStorage.clear();
        this.currentUserSubject.next(null);
    }
}
