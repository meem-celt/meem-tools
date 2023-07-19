import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { AppConfig } from 'src/app/app.config';
import { LoginModel } from 'src/app/_models/login';
import { UserService } from './user.service';
import { MixpanelService } from './mixpanel.service';
import { MessagingService } from './messaging.service';
import { Router } from '@angular/router';
import { DataShareService } from './dataShare.service';
import { BackGroundService } from './background.service';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
    constructor(private http: HttpClient, private config: AppConfig,
        private userService: UserService, private mixpanelService: MixpanelService,
        private messagingService: MessagingService, private router: Router,
        private dataShare: DataShareService, private bgService: BackGroundService) { }

    login(data: any) {
        const startTime = new Date().getTime();
        return this.http.post<any>(this.config.login, data).pipe(tap(user => {
            this.assignUser(startTime, user);
            sessionStorage.clear();
        }));
    }

    loginMFAStep1(data: any) {
        return this.http.post<any>(this.config.mfaLoginStep1, data);
    }

    loginMFAStep2(data: any) {
        const startTime = new Date().getTime();
        return this.http.post<any>(this.config.mfaLoginStep2, data).pipe(tap(user => {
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

    setUserAfterLogin() {
        this.userService.load().subscribe(result => {
            this.mixpanelService.addSuperProperties();
            this.mixpanelService.loggedIn();
            this.messagingService.requestPermission();
            this.messagingService.receiveMessage();
            this.router.navigateByUrl(this.userService.userProfileDetails.landing_page);
            this.dataShare.setLoaderState({ loading: false });
            setTimeout(() => {
                this.bgService.loadCosmetixBackGround();
            }, 10000);
        });
    }
}
