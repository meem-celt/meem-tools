import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { lastValueFrom } from "rxjs";
import { AppConfig } from "src/app/app.config";

@Injectable({ providedIn: 'root' })
export class GoogleSSOService {
    constructor(private http: HttpClient,
        private config: AppConfig) { }

    googleSSOLoginStep1() {
        lastValueFrom(this.http.get<any>(this.config.googleSSOLoginStep1)).then(result => {
            window.location = result.link; 
        })
    }
}