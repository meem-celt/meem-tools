import { Injectable } from '@angular/core';
import { catchError, of, switchMap, tap } from 'rxjs';
import { ApiService } from './api.service';

@Injectable()
export class UserService {
    public userProfileDetails: any;

    constructor(private service: ApiService) { }

    load() {
        return this.service.getUserProfileDetails().pipe(switchMap(userData => {
            return this.service.getUserTeamDetails(userData['id']).pipe(tap(teamData => {
                let values = { ...userData };
                if (teamData?.results?.length && teamData.results[0]?.team) {
                    values = Object.assign(values, { team: teamData.results[0].team });
                }
                this.userProfileDetails = { ...values };
                if (!this.userProfileDetails?.starting_page) {
                    this.userProfileDetails['starting_page'] = '/core';
                }
            }));
        }), catchError(error => {
            localStorage.clear();
            sessionStorage.clear();
            this.userProfileDetails = null;
            return of(error);
        }));
    }
}
