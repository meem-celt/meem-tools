import { Injectable } from '@angular/core'

@Injectable()
export class CacheService {
    constructor() { }

    save(options: LocalStorageSaveOptions) {
        localStorage.setItem(options.key, typeof options.data === 'string' ? options.data : JSON.stringify(options.data));
    }

    load(key: string) {
        // Get cached data from localstorage
        const item = localStorage.getItem(key);

        if (item !== null && JSON.parse(item)) {
            return JSON.parse(item);
        }
        return null;
    }
}

export class LocalStorageSaveOptions {
    key: string
    data: any
    expirationMins?: number
}
