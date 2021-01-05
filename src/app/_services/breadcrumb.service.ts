import { BehaviorSubject } from "rxjs";
import { Breadcrumb } from '../breadcrumb/breadcrumb';
import { Injectable } from "@angular/core";
import { BrandDetailComponent } from "../channels-module/channels/brand-detail/brand-detail.component";

@Injectable()

@Injectable()
export class BreadcrumbService {
    private breadcrumbStates = new BehaviorSubject<Breadcrumb[]>([]);

    addBreadcrumb(breadcrumb) {
        let breadcrumbArray = this.breadcrumbStates.getValue() ? this.breadcrumbStates.getValue() : [];
        let baseBreadcrumbs = ['Lead Summary', 'Channels', 'Dashboard', 'Settings', 'Revenue Drill-down'];
        let index;

        // Filter erroneous entries
        index = breadcrumbArray.findIndex(crumb => crumb.url === breadcrumb.url);
        if (index > -1) {
            breadcrumbArray = breadcrumbArray.slice(0, index);
        }
        if (baseBreadcrumbs.includes(breadcrumb.type)) {
            breadcrumbArray = [];
            breadcrumb.base = true;
        } else {
            breadcrumb.base = false;
            breadcrumbArray.forEach(crumb => {
                crumb.base = false;
            })
        }
        breadcrumbArray.push(breadcrumb);

        // Filter out duplicates.
        breadcrumbArray = breadcrumbArray.filter((v, i, a) => a.findIndex(t => t.url === v.url) === i);

        this.breadcrumbStates.next(breadcrumbArray);
        localStorage.setItem('breadcrumbs', JSON.stringify(breadcrumbArray));
    }

    setArray(breadcrumbArray) {
        this.breadcrumbStates.next(breadcrumbArray);
    }

    getBreadcrumb() {
        return this.breadcrumbStates.asObservable();
    }

    resetBreadcrumbs() {
        this.breadcrumbStates.next([]);
        localStorage.setItem('breadcrumbs', JSON.stringify([]));
    }
}