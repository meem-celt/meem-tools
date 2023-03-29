import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { forkJoin, lastValueFrom, Observable, tap } from 'rxjs';
import { AppConfig } from '../app.config';
import { UserService } from './user.service';

@Injectable()
export class StartupService {
    private _startupData: any;

    constructor(private http: HttpClient, private config: AppConfig, private userService: UserService) {}
        
    load(): Promise<any> {
        let observableArray: Array<Observable<any>> = [];
        observableArray.push(this.http.get(this.config.base_api).pipe(tap((data: any) => this._startupData = data)));
        observableArray.push(this.userService.load());
        return lastValueFrom(forkJoin(observableArray));
    }

    get startupData(): any {
        return this._startupData;
    }
}
