import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap } from 'rxjs/operators';
import { AppConfig } from 'src/app/app.config';
import { LoginModel } from 'src/app/_models/login';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
    constructor(private http: HttpClient, private config: AppConfig) { }

    login(data: any) {
        const startTime = new Date().getTime();
        return this.http.post<any>(this.config.login, data).pipe(map(user => {
            this.assignUser(startTime, user);
            sessionStorage.clear();
        }));
    }

    loginMFAStep1(data: any) {
        return this.http.post<any>(this.config.mfaLoginStep1, data);
    }

    loginMFAStep2(data: any) {
        const startTime = new Date().getTime();
        return this.http.post<any>(this.config.mfaLoginStep2, data).pipe(map(user => {
            this.assignUser(startTime, user);
            sessionStorage.clear();
        }));
    }

    refreshToken(data: any) {
        const startTime = new Date().getTime();
        return this.http.post<any>(this.config.login, data).pipe(tap((user: LoginModel) => {
            this.assignUser(startTime, user);
        }));
    }

    assignUser(startTime: number, user: LoginModel): LoginModel {
        Object.assign(user, { "expire": startTime + user.expires_in });
        localStorage.setItem('currentUser', JSON.stringify(user));
        return user;
    }
}
