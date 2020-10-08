import { BehaviorSubject } from "rxjs";
import { Breadcrumb } from '../breadcrumb/breadcrumb';
import { Injectable } from "@angular/core";

@Injectable()
export class BreadcrumbService {
    private breadcrumbStates = new BehaviorSubject<Breadcrumb[]>([]);

    addBreadcrumb(breadcrumb) {
        let breadcrumbArray = this.breadcrumbStates.getValue();
        let baseBreadcrumbs = ['Lead Summary', 'Channels'];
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
            breadcrumbArray.forEach(crumb => {
                crumb.base = false;
            })
        }
        breadcrumbArray.push(breadcrumb);
        this.breadcrumbStates.next(breadcrumbArray);
    }

    getBreadcrumb() {
        return this.breadcrumbStates.asObservable();
    }

    resetBreadcrumbs() {
        this.breadcrumbStates.next([]);
    }
}