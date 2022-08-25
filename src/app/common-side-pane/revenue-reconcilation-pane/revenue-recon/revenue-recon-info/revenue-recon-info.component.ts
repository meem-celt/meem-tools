import { Component, OnInit, Input, SimpleChanges, OnChanges, HostListener } from '@angular/core';
import { Subject } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { debounceTime } from 'rxjs/operators';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import {  bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';

@Component({
  selector: 'app-revenue-recon-info',
  templateUrl: './revenue-recon-info.component.html',
  styleUrls: ['./revenue-recon-info.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class RevenueReconInfoComponent implements OnInit, OnChanges {
  @Input() pageId: number;
  @Input() leadName: number;
  @Input() pageName;
  @Input() api;
  @Input() revenueReconHeight;
  originalOrder = (): number => { return 0; }
  bookedRevenue = 0;
  deliveredRevenue = 0;
  count;
  param = 'leadID';
  searchText: string = "";
  searchInput = false;
  uiElement = 'recon-goal';
  searchShowable: boolean = true;
  campaignData;
  private subject: Subject<any> = new Subject();
  filters = {};
  data;
  deliveryData = [];
  goalDetailDataFetch = false;
  scrollLoader = false;;
  startHistory = 0;
  params = {
    'start': 0
  }
  locale = 'en-US';
  decimalPlaces = 2;
  constructor(private service: ApiService, private dataShare: DataShareService, private router: Router) {
    document.documentElement.style.setProperty('--reconInfoPaneHeight', `calc(100vh - 300px)`);
   }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
       this.searchText = searchTextValue.target.value;
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.revenueReconHeight && changes.revenueReconHeight.currentValue) {
      document.documentElement.style.setProperty('--reconInfoPaneHeight', `calc(100vh - ${changes.revenueReconHeight.currentValue + 250}px)`);
    }

    if (changes.api && changes.api.currentValue) {
      this.getData();
    }
  }

  getData() {
    if (this.startHistory !== null && this.service?.[this.api] && this.pageId) {
      this.scrollLoader = true;
      this.service[this.api](this.pageId,this.service.toQueryParams(this.params)).subscribe(result => {
        this.count = result?.recordsTotal ? result.recordsTotal : 0;
        if (result && result.results && result.results.length > 0) {
          for (let i = 0; i <= 3; i++) {
            let el = { "id": 22360, "revenue": { "type": "progressBar", "barPercentage": 0, "delivered_revenue__sum": 0, "booked_revenue__sum": 7800, "left": 0, "mid": "", "right": 7800 }, "isReconciled": false, "modified_date": "2022-08-23T10:16:46.599379Z", "name": "ExceptionLineCount2", "campaign": { "id": 4876, "created_date": "2022-08-19T11:38:56.516698Z", "modified_date": "2022-08-19T11:45:02.335456Z", "is_deleted": false, "name": "Lead_Exception_Check", "termStartDate": "2022-08-21", "termEndDate": "2022-08-30", "campaignValue": 0, "numActiveDays": 0, "roNumber": "", "note": null, "isFixed": false, "vpPriority": 5, "vpFrontLoad": 0, "vpOverrideGlobalContentTargeting": false, "vpOverrideGlobalTagTargeting": false, "vpOverrideGlobalGeoTargeting": false, "vpOverrideGlobalFrequencyTargeting": false, "vpOverrideGlobalTimeTargeting": false, "is_Sponsored": false, "enabled": false, "isProgrammaticDFP": false, "customId": null, "ptp_campaign_id": 0, "agency_commission": 0, "deal": { "id": 4997, "name": "Lead_Exception_Check", "number": "", "billTo": "", "shipTo": "", "customAddress": null, "externalId": null, "status": "", "isHouse": false, "dated": null, "exchangeRate": 1, "roAmount": 0, "dealValue": 17160, "termStartDate": "2022-08-21", "termEndDate": "2022-08-30", "roNumber": "RO001", "note": null, "discount": 0, "isJbp": false, "legacySegment": "", "legacyId": 0, "legacyAgencyName": "", "legacyAdvertiserName": "", "agencyCommission": 0, "ptp_deal_id": 0, "dealCategory": null, "businessLocation": null, "agency": 648, "advertiser": 4907, "brand": 7549, "dealType": null, "currency": 2, "salesPerson": 1, "target": null, "jbpDeal": null, "segment": null, "buyer": null, "leadType": 1, "mappedAdvertiser": null, "mappedBrand": null, "dealOptions": [], "dealSecondarySalesPersons": [] }, "lead": { "id": 9211, "created_date": "2022-08-19T10:52:01.261518Z", "modified_date": "2022-08-22T05:50:48.615122Z", "is_deleted": false, "name": "Lead_Exception_Check", "customId": null, "isJbp": false, "agencyCommission": 0, "impactDeal": false, "expectedClosureDate": null, "tentativeStartDate": "2022-08-21", "tentativeEndDate": "2022-08-30", "submittedToDealTime": "2022-08-19T12:13:19.717355Z", "value": 17160, "initialValue": 0, "isEditable": false, "approvalRequired": true, "roNumber": null, "uniqueCustomId": null, "payment_mode": null, "brand_positioning": null, "budget": null, "brand_payoff": null, "brand_strategy": null, "campaign_objective": null, "additional_information": null, "linear_budget": 0, "digital_budget": 0, "catchup_budget": 0, "proposal_date": null, "ptp_status": null, "is_package": false, "imported_from_package_id": null, "is_package_deleted": false, "package_validation_functions": null, "packageExpiryDate": null, "package_visibility": null, "deal": 4997, "jbpDeal": null, "segment": null, "property": 4, "product": null, "agency": 648, "advertiser": 4907, "brand": 7549, "vertical": null, "verticalProperty": null, "leadOpportunity": null, "leadProperty": null, "salesPerson": 1, "status": 2, "currency": 2, "leadType": 1, "buyer": null, "product_line": null, "sub_region": null, "division": null, "source": 1, "secondary_agency": null, "default_neo_advertiser": null, "measurement_metric": null, "campaign_kpi": null, "position_in_break": null, "billing_revenue_type": null, "mappedAdvertiser": null, "mappedBrand": null, "masterAgency": null, "agencyBrand": null, "sector": null, "category": null, "secondarySalesPersons": [], "secondarySalesTeams": [], "object_state": [26, 36], "lead_options": [], "leadOptions": [], "primary_contacts": [], "primary_target_markets": [], "dstv_requirements": [], "target_platforms": [], "material_available_durations": [], "costing_metrics": [], "genres": [], "channels": [], "secondary_target_markets": [], "sub_regions": [], "growth_team_users": [] }, "campaignType": { "id": 1, "created_date": "2019-08-13T06:23:00.072904Z", "modified_date": "2019-08-13T06:23:00.072929Z", "is_deleted": false, "name": "CLIENT", "isActive": true }, "brand": { "id": 2426, "created_date": "2020-10-22T18:56:32.832839Z", "modified_date": "2021-03-08T02:13:13.307790Z", "is_deleted": false, "name": "Brand - 2426", "display_name": null, "logoImage": null, "isHidden": false, "externalId": "", "about_the_brand": null, "linear_model": null, "digital_model": null, "problem_statement": null, "crm_strategy": null, "gtm_strategy": null, "key_updates": null, "landmark_brand_code": null, "landmark_product_code": null, "external_id": 0, "advertiser": 1642, "mappedBrand": null, "BARC_brand": null, "vertical": null, "tam_brand": null, "tags": [], "object_state": [42] }, "billBy": null, "trafficker": { "id": 26, "isActive": true, "user": 144 }, "roData": null, "target": null, "mappedAdvertiser": null, "mappedBrand": null, "sector": null, "category": null, "masterAgency": null, "agencyBrand": null, "segment": null, "vmax_status": null, "default_neo_advertiser": null, "source_of_revenue": null, "neo_ad_account": null, "programmatic_partner": null, "billing_revenue_type": null, "campaignOptions": [], "object_state": [{ "id": 27, "created_date": "2021-10-03T08:43:57.374926Z", "modified_date": "2021-10-04T06:55:39.485038Z", "is_deleted": false, "name": "Pending Push", "key": "pending_push", "priority": 0, "state_type": 3, "icon": 8, "content_type": [] }, { "id": 36, "created_date": "2021-10-03T08:43:57.479102Z", "modified_date": "2021-10-03T08:43:57.483428Z", "is_deleted": false, "name": "Updated", "key": "updated", "priority": 0, "state_type": 1, "icon": null, "content_type": [] }, { "id": 39, "created_date": "2021-10-03T08:43:57.510782Z", "modified_date": "2021-10-03T08:43:57.518676Z", "is_deleted": false, "name": "At Risk", "key": "at_risk", "priority": 0, "state_type": 5, "icon": 2, "content_type": [] }], "growth_team_users": [] } };
            el.id = i;
            if (i === 0 || i === 1) {
            el['reconciliationStatus'] = [
            {
            "startDate": "2022-08-11",
            "recon_status": "Manually Reconciled"
            },
            {
            "startDate": "2022-08-11",
            "recon_status": "Manually Reconciled"
            },
            {
            "startDate": "2022-08-11",
            "recon_status": "Not Reconciled"
            }
            ]
            }
            
            if (i === 2) {
            el['reconciliationStatus'] = [
            {
            "startDate": "2022-08-11",
            "recon_status": "Auto Reconciled"
            },
            {
            "startDate": "2022-08-11",
            "recon_status": "Manually Reconciled"
            },
            {
            "startDate": "2022-08-11",
            "recon_status": "Manually Reconciled"
            }
            ]
            }
            
            if (i === 3) {
            el['reconciliationStatus'] = [
            {
            "startDate": "2022-08-11",
            "recon_status": "Auto Reconciled"
            },
            {
            "startDate": "2022-08-11",
            "recon_status": "Auto Reconciled"
            },
            {
            "startDate": "2022-08-11",
            "recon_status": "Auto Reconciled"
            }
            ]
            }
            this.deliveryData.push(el)
            }
          // result.results.forEach((el) => {
          //   el['reconciliation'] = this.getReconciledStatus(el.reconciliationStatus);
          // });
          this.deliveryData = this.deliveryData.concat(result.results);
          this.deliveryData.forEach((el) => {
            el['reconciliation'] = this.getReconciledStatus(el.reconciliationStatus);
          });
          this.startHistory += result.results.length;
        } else {
          this.startHistory = null;
        }
        setTimeout(() => {
         this.goalDetailDataFetch = true;
        this.scrollLoader = false;
        }, 500);
      },err => {
        this.goalDetailDataFetch = true;
        this.scrollLoader = false;
      });
    }  
  }

  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue);
  }

  getFilterData() {
    // Reset all data
    this.data = [];
    this.count = 0;
  }

  onClick(goalId, goalName) {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });

    setTimeout(() => {
      this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.REVENUEPANE, 'id': goalId, 'goalName': goalName, 'editLevelId': this.pageId, 'editLevelName': this.leadName, 'page': 'goalDetail', 'editLevel' : this.pageName });
    }, 500);
  }

  getFilterCount(filterData) {
    const length = !this.searchText ? this.count : filterData[0] !== -1   ? filterData.length : 0;
    return length;
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('recon-goal-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {  
      this.params['start'] = this.startHistory;
      this.getData();
    }
  }

  isNaN(data) {
    return isNaN(data) ? true : false;
  }

  getMaxCurrency(data) {
    let max;
    max = Math.max.apply(null, [data.revenue.left, data.revenue.right]);
    max = NumberFormat.nFormatter(max, this.decimalPlaces ? this.decimalPlaces : 2, this.locale);
    return max && max.hasOwnProperty('si') ? max['si'] : null;
  }

  getReconciledStatus(reconciliationStatusArr: []) {
    if(reconciliationStatusArr && Array.isArray(reconciliationStatusArr)) {
      return reconciliationStatusArr.findIndex(el => el['recon_status'] === 'Not Reconciled') > -1 ? 'Not Reconciled' : reconciliationStatusArr.findIndex(el => el['recon_status'] === 'Manually Reconciled') > -1 ? 'Manually Reconciled' : 'Auto Reconciled';
    }
  }

}