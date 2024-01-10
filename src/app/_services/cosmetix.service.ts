import { Injectable } from '@angular/core';
import { catchError, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CosmetixService {
    constructor(private service: ApiService) { }

    cacheResetAPI() {
        return this.service.getBaseURL('cosmetix/configUpdated/?noPagination=true&fields=time').pipe(catchError(error => {
            this.clearCosmetixCache();
            return throwError(() => error);
        }), tap(result => {
            if (!(result?.[0]?.time && localStorage.getItem('configUpdated') && parseInt(localStorage.getItem('configUpdated')) === new Date(result[0]['time']).getTime())) {
                this.clearCosmetixCache();
                localStorage.setItem('configUpdated', (result?.[0]?.time ? new Date(result[0]['time']) : new Date()).getTime().toString());
            }
        }));
    }

    clearCosmetixCache() {
        Object.keys(localStorage).filter(key => key.includes('cosmetix')).forEach(key => {
            localStorage.removeItem(key);
        });
    }
}
