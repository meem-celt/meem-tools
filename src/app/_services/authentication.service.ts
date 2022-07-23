import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { AppConfig } from 'src/app/app.config';
import { LoginModel } from 'src/app/_models/login';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
    private currentUserSubject: BehaviorSubject<LoginModel>;
    public currentUser: Observable<LoginModel>;

    constructor(private http: HttpClient, private config: AppConfig, private preferences: PrefrencesService,
        private pageConfig: PageComponentActionsService) { }

    login(data: any) {
        const startTime = new Date().getTime();
        return this.http.post<any>(this.config.login, data).pipe(map(user => {
            this.initialSubscribe();
            this.assignUser(startTime, user);
        }));
    }

    loginMFAStep1(data: any) {
        return this.http.post<any>(this.config.mfaLoginStep1, data);
    }

    loginMFAStep2(data: any) {
        const startTime = new Date().getTime();
        return this.http.post<any>(this.config.mfaLoginStep2, data).pipe(map(user => {
            this.initialSubscribe();
            this.assignUser(startTime, user);
        }));
    }

    refreshToken(data: any) {
        const startTime = new Date().getTime();
        return this.http.post<any>(this.config.login, data).pipe(tap((user: LoginModel) => {
            this.assignUser(startTime, user);
        }));
    }

    initialSubscribe() {
        this.preferences.getPreferences();
        this.pageConfig.getPagePermissions().subscribe();
        this.pageConfig.getPageComponentActions().subscribe();
        sessionStorage.clear();
    }

    assignUser(startTime: number, user: LoginModel): LoginModel {
        Object.assign(user, { "expire": startTime + user.expires_in });
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
        return user;
    }
}
