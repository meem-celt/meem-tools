import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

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
            this.getTimeDifference(report, report['history_date']);
          });
          setTimeout(res => {
            this.initialLoad = true;
          }, 200);
        });
      } else if (changes.contextName.currentValue === 'Lead') {
        const params = { 'lineItem__lead': changes.pageId.currentValue };
        this.service.getreconReportHistoryByLead(this.service.toQueryParams(params)).subscribe(res => {
          this.reconReportHistoryByLead = res['results'].reverse();
          this.reconReportHistoryByLead.map(report => {
            this.getTimeDifference(report, report['modified_date']);
          });
          setTimeout(res => {
            this.initialLoad = true;
          }, 200);
        });
      }
    }
  }

  goalReconHistory(id, name) {
    this.dataShare.toggleRevenueReconcilationEditPane({
      'isOpened': true, 'activeURL': this.router.url, 'id': id,
      'name': name, 'tab': '2', 'leadId': this.pageId, 'leadName': this.leadName
    });
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }

  getTimeDifference(report, history_date) {
    let hourDiff = new Date().getTime() - new Date(history_date).getTime(); //in ms
    let secDiff = hourDiff / 1000; //in s
    let minDiff = hourDiff / 60 / 1000; //in minutes
    let hDiff = hourDiff / 3600 / 1000; //in hours
    let humanReadable = {};
    humanReadable['hours'] = Math.floor(hDiff);
    humanReadable['minutes'] = Math.floor(minDiff - 60 * humanReadable['hours']);
    if (hDiff >= 24) {
      const dayDiff = Math.floor(Math.floor(hDiff) / 24);
      if (dayDiff > 7) {
        const week = Math.floor(dayDiff / 7);
        if (week > 4) {
          let monthsDiff = (new Date().getFullYear() - new Date(history_date).getFullYear()) * 12;
          monthsDiff += new Date().getMonth();
          monthsDiff -= new Date(history_date).getMonth();
          monthsDiff <= 0 ? 0 : monthsDiff;
          if (monthsDiff > 12) {
            const years = Math.floor(monthsDiff / 12);
            report['history_time'] = years <= 1 ? `${Math.floor(monthsDiff / 12)} year ago` : `${Math.floor(monthsDiff / 12)} years ago`;
          } else {
            report['history_time'] = monthsDiff <= 1 ? `${monthsDiff} month ago` : `${monthsDiff} months ago`;
          }
        } else {
          report['history_time'] = week <= 1 ? `${week} week ago` : `${week} weeks ago`;
        }
      } else { // days
        const days = Math.floor(Math.floor(hDiff) / 24);
        report['history_time'] = days <= 1 ? `${days} day ago` : `${days} days ago`;
      }
    } else {
      if (Math.floor(hDiff) > 0) { // hours
        const hours = Math.floor(hDiff);
        report['history_time'] = hours <= 1 ? `${hours} hr ago` : `${hours} hrs ago`;
      } else { // minutes or seconds
        let minutes = Math.floor(minDiff - 60 * humanReadable['hours']);
        report['history_time'] = minutes > 0 ? `${minutes} minutes ago` : ` ${Math.floor(secDiff - ((60 * 60 * humanReadable['hours']) + (60 * humanReadable['minutes'])))} seconds ago`;
      }
    }
  }
}
