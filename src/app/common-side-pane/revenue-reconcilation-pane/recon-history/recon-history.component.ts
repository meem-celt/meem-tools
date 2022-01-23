import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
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
  constructor(private dataShare: DataShareService, private router: Router, private service: ApiService, private preference: PrefrencesService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }
  ngOnInit(): void { }


  getReportKeyValueChanges(report, reportChanges) {
    report.value = reportChanges.value;
    if (reportChanges.key === 'isRORevenueValueLocked' || reportChanges.key === 'overrideDeliveredRevenue' || reportChanges.key === 'overrideBookedRevenue') {
      report.value = reportChanges.value === true ? 'Enabled' : 'Disabled';
    } else if (reportChanges.key === 'ro Revenue Value') {
      let max_currency = Math.max.apply(null, [reportChanges.value]);
      max_currency = NumberFormat.nFormatter(reportChanges.value, 0, this.currencyFormat);
      report.value = Number(NumberFormat.nFormatter(reportChanges.value, 2, 'en-US', max_currency.si)) + ' ' + max_currency.symbol;
    } else if (reportChanges.key === 'billableMetric') {
      this.service.getBillableMetric().subscribe(res => {
        const billableMetric = res.results.filter(el => el.id === reportChanges.value);
        report.value = billableMetric.length >= 1 ? billableMetric[0].name : ''
      });
    }
    report.key = reportChanges.key.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
    return report;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.pageId && changes.pageId.currentValue) {
      if (changes.contextName.currentValue === 'Goal') {
        const params = { 'key': 'id', 'value': changes.pageId.currentValue };
        this.service.getreconReportHistoryByGoal(this.service.toQueryParams(params)).subscribe(res => {
          const newReportHistoryArr = [];
          this.reconReportHistoryByGoal = res.reverse();
          this.reconReportHistoryByGoal.map((report, index) => {
            if (report.changes.length > 1) {
              report.changes.map((reportChanges, indexReport) => {
                if (indexReport > 0) {
                  let newReport = this.getReportKeyValueChanges(report, reportChanges);
                  newReportHistoryArr.push({ 'index': index, 'data': newReport });
                } else {
                  this.getReportKeyValueChanges(report, reportChanges);
                }
              });
            } else {
              report.changes.map(reportChanges => {
                this.getReportKeyValueChanges(report, reportChanges);
              });
            }
          });
          newReportHistoryArr.map(data => {
            this.reconReportHistoryByGoal.splice(data.index, 0, data.data);
          });
          this.reconReportHistoryByGoal.map(report => {
            report = ReconReportsTimeConversion.getTimeDifference(report, report['history_date']);
          });
          setTimeout(res => {
            this.initialLoad = true;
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
          setTimeout(res => {
            this.initialLoad = true;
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
