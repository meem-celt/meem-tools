import { BehaviorSubject } from "rxjs";
import { Breadcrumb } from '../breadcrumb/breadcrumb';

export class BreadcrumbService {
    private breadcrumbStates = new BehaviorSubject<Breadcrumb[]>([]);

    addBreadcrumb(breadcrumb) {
        let breadcrumbArray = this.breadcrumbStates.getValue();
        let index;

        // Filter erroneous entries
        index = breadcrumbArray.findIndex(crumb => crumb.url === breadcrumb.url);
        if (index > -1) {
            breadcrumbArray = breadcrumbArray.slice(0, index);
        }

        if (breadcrumb.type === 'Lead Summary') {
            breadcrumbArray = [];
        }

        breadcrumbArray.push(breadcrumb);
        this.breadcrumbStates.next(breadcrumbArray);
        console.log(breadcrumbArray, 'aaa');
    }

    getBreadcrumb() {
        return this.breadcrumbStates.asObservable();
    }

    resetBreadcrumbs() {
        this.breadcrumbStates.next([]);
    }
}