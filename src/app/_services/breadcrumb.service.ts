import { BehaviorSubject } from "rxjs";
import { Breadcrumb } from '../_models/breadcrumb';
import { Injectable } from "@angular/core";
import { DataShareService } from "./dataShare.service";

@Injectable()
export class BreadcrumbService {
    titleData: any;
    breadcrumbStates = new BehaviorSubject<Breadcrumb[]>([]);

    constructor(private dataShare: DataShareService) {
        this.dataShare.getStickyHeaderTitle().subscribe(result => {
            if (result && result['data'] && result['data']['name'] && result['data']['id']) {
                this.titleData = result['data'];
            }
        });
     }

    addBreadcrumb(breadcrumb) {
        let breadcrumbArray = this.breadcrumbStates.getValue() ? this.breadcrumbStates.getValue() : [];
        let baseBreadcrumbs = ['Lead Summary', 'Channels', 'Dashboard', 'Settings', 'Revenue Drill-down', 'Tickets', 'Learn', 'Simulation', 'Creatives Repository', 'Supply Center'];
        let index,typeIndex;
        breadcrumbArray = this.setValidBreadCrumbs(breadcrumbArray, breadcrumb.url);
        // Filter erroneous entries
        index = breadcrumbArray.findIndex(crumb => crumb.url === breadcrumb.url);
        typeIndex = breadcrumbArray.findIndex(crumb => crumb.type === breadcrumb.type);
        breadcrumbArray = typeIndex > -1 ? breadcrumbArray.slice(0, typeIndex) : breadcrumbArray;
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

    setValidBreadCrumbs(breadCrumbs, route) {
        let breadCrumb = [];
        let parentExist = false;
        switch (true) {
            case (route.includes('goalDetail')):
                parentExist = true;
                if (this.titleData?.campaign?.lead) {
                    breadCrumb.push({ type: 'Lead Detail', label: this.titleData['campaign']['lead']['name'], url: 'core/leadDetail/' + this.titleData['campaign']['lead']['id'] });
                }
                breadCrumb.push({ type: 'Campaign Detail', label: this.titleData['campaign']['name'], url: 'core/campaignDetail/' + this.titleData['campaign']['id'] });
                break;
            case (route.includes('proposalLineItemDetail')):
                parentExist = true;
                if (this.titleData?.proposal?.lead) {
                    breadCrumb.push({ type: 'Lead Detail', label: this.titleData['proposal']['lead']['name'], url: 'core/leadDetail/' + this.titleData['proposal']['lead']['id'] });
                }
                breadCrumb.push({ type: 'Proposal Detail', label: this.titleData['proposal']['name'], url: 'core/proposalDetail/' + this.titleData['proposal']['id'] });
                break;
            case (route.includes('campaignDetail')):
                parentExist = true;
                if (this.titleData?.lead) {
                    breadCrumb.push({ type: 'Lead Detail', url: 'core/leadDetail/' + this.titleData['lead']['id'], label: this.titleData['lead']['name'] });
                }
                break;
            case (route.includes('proposalDetail')):
                if (this.titleData?.lead) {
                    parentExist = true;
                    breadCrumb.push({ type: 'Lead Detail', url: 'core/leadDetail/' + this.titleData['lead']['id'], label: this.titleData['lead']['name'] });
                }
                break;
            case (route.includes('lineItemDetail')):
                if (this.titleData) {
                    parentExist = true;
                    breadCrumb.push({ type: 'Lead Detail', url: 'core/leadDetail/' + this.titleData['lead']['id'], label: this.titleData['lead']['name'] });
                }
                break;
            case (route.includes('adDetail') && !route.includes('leadDetail')):
                if (this.titleData) {
                    parentExist = true;
                    breadCrumb.push({ type: 'Goal Detail', url: 'core/goalDetail/' + this.titleData['campaignAdTarget']['id'], label: this.titleData['campaignAdTarget']['name'] });
                }
                break;
        }
        if (parentExist) {
            breadCrumbs.splice(1);
            breadCrumbs = [...breadCrumbs, ...breadCrumb];
        }
        return breadCrumbs;
    }
}
