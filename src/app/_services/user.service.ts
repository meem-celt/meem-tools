import { Injectable } from '@angular/core';
import { switchMap, tap } from 'rxjs';
import { ApiService } from './api.service';
import { DataShareService } from './dataShare.service';

@Injectable()
export class UserService {
    public userProfileDetails: any;
    public loaded = false;

    constructor(private service: ApiService, private dataShare: DataShareService) { }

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
                this.dataShare.toggleNewOrgLogo(true);
                this.loaded = true;
                localStorage.setItem('userProfileDetails', JSON.stringify(this.userProfileDetails));
            }));
        }));
    }
}
