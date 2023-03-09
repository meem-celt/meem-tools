import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { lastValueFrom } from "rxjs";
import { AppConfig } from "src/app/app.config";
import { AuthenticationService } from "src/app/_services/authentication.service";

@Injectable({ providedIn: 'root' })
export class OneloginSSOService {
    constructor(private http: HttpClient, private config: AppConfig,
        private authService: AuthenticationService) { }

    oneloginSSOLoginStep1() {
        lastValueFrom(this.http.get<any>(this.config.oneloginSSOLoginStep1)).then(result => {
            window.location = result.link; 
        })
    }

    oneloginSSOLoginStep2(params) {
        const starttime = new Date().getTime();
        return lastValueFrom(this.http.post<any>(this.config.oneloginSSOLoginStep2, params)).then(user => {
            this.authService.assignUser(starttime, user)
            this.authService.setUserAfterLogin();
            return;
        });
    }
}