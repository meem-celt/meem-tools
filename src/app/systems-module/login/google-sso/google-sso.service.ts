import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { lastValueFrom, Observable } from "rxjs";
import { AppConfig } from "src/app/app.config";
import { AuthenticationService } from "src/app/_services/authentication.service";

@Injectable({ providedIn: 'root' })
export class GoogleSSOService {
    constructor(private http: HttpClient, private config: AppConfig,
        private authService: AuthenticationService) { }

    googleSSOLoginStep1() {
        lastValueFrom(this.http.get<any>(this.config.googleSSOLoginStep1)).then(result => {
            window.location = result.link; 
        })
    }

    googleSSOLoginStep2(params) {
        const starttime = new Date().getTime();
        return lastValueFrom(this.http.post<any>(this.config.googleSSOLoginStep2, params)).then(user => {
            this.authService.assignUser(starttime, user)
            this.authService.setUserAfterLogin();
            return;
        });
    }
}