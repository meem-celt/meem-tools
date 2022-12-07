import { Component, OnInit, Input, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-recon-history',
  templateUrl: './recon-history.component.html',
  styleUrls: ['./recon-history.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class ReconHistoryComponent implements OnInit {
  @Input() pageId;
  @Input() contextName;
  @Input() leadName;
  reconReportHistoryByGoal = [];
  reconReportHistoryByLead = [];
  time;
  currencyFormat: string;
  initialLoad = false;
  editLevel: string;

  constructor(private dataShare: DataShareService, private service: ApiService, 
    private preference: PrefrencesService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  getFormattedHistoryValue(value, field) {
    if (field === 'isRORevenueValueLocked' || field === 'overrideDeliveredRevenue' || field === 'overrideBookedRevenue') {
      value = value === true ? 'Enabled' : 'Disabled';
    } else if (field === 'billableMetric') {
      this.service.getBillableMetric().subscribe(res => {
        const billableMetric = res.results.filter(el => el.id === value);
        value = billableMetric.length >= 1 ? billableMetric[0].name : ''
      });
    }
    return value
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.pageId && changes.pageId.currentValue) {
      if (changes.contextName.currentValue === 'Goal') {
        const params = { 'key': 'id', 'value': changes.pageId.currentValue };
        this.service.getreconReportHistoryByGoal(this.service.toQueryParams(params)).subscribe(res => {
          if(res?.length) {
            for(let history of res) {
              ReconReportsTimeConversion.getTimeDifference(history, history['history_date']);
              history.old_value = this.getFormattedHistoryValue(history.old_value, history.field)
              history.new_value = this.getFormattedHistoryValue(history.new_value, history.field)
            }
            this.reconReportHistoryByGoal = res;
          }
          setTimeout(() => {
            this.initialLoad = true;
            this.cdr.detectChanges();
          }, 200);
        });
      } else if (changes.contextName.currentValue === 'Lead' || changes.contextName.currentValue === 'Campaign') {
        this.editLevel = changes.contextName.currentValue;
        let params;
        if(changes.contextName.currentValue === 'Lead') {
          params = { 'lineItem__lead': changes.pageId.currentValue };
        } else if(changes.contextName.currentValue === 'Campaign'){
          params = { 'campaign': changes.pageId.currentValue };
        }
        this.service.getreconReportHistory(this.service.toQueryParams(params)).subscribe(res => {
          this.reconReportHistoryByLead = res['results'];
          this.reconReportHistoryByLead.map(report => {
            report = ReconReportsTimeConversion.getTimeDifference(report, report['modified_date']);
          });
          setTimeout(() => {
            this.initialLoad = true;
            this.cdr.detectChanges();
          }, 200);
        });
      }
    }
  }

  goalReconHistory(id, name) {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });

    setTimeout(() => {
      this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.REVENUEPANE, 'id': id, 'goalName': name, 'editLevelId': this.pageId, 'editLevelName': this.leadName, 'page': 'goalDetail', 'editLevel' : this.editLevel });
    }, 500);
  }
}  
