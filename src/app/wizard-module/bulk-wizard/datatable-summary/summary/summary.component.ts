import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'wizard-summary',
  templateUrl: './summary.component.html'
})
export class SummaryComponent implements OnChanges {
  @Input() data: any;
  @Input() bulkOperationType: string;
  noTargetingServers: string[];
  metaData = [];
  summaryData: any;
  activeTabIndex = 0;
  preset: string;
  tabs: string[];
  count: number[];

  constructor(private utilsService: UtilsService) { }

  async ngOnChanges (changes: SimpleChanges) {
    if (changes?.data?.currentValue) {
      this.tabs = [];
      this.count = [];
      this.preset = '';
      await this.utilsService.getNoTargetingServers().then(result => {
        this.noTargetingServers = result;
        if (this.data?.server?.name && this.noTargetingServers.findIndex((server: string) => server == this.data['server']['name']) == -1) {
          this.preset = `targeting_goal_${this.data['server']['name']}`;
          this.tabs.push('Targeting');
          this.count.push(0);
        }
        this.data = changes.data.currentValue;
        if (this.data?.targetingJSON?.errors) {
          this.tabs.push('Errors');
          this.count.push(Object.keys(this.data.targetingJSON.errors).length);
          this.activeTabIndex = this.tabs.length - 1;
        }
        this.setTargetSummaryData(this.activeTabIndex);
      });
    }
  }

  setTargetSummaryData(tab: number) {
    let targetData = { ...this.data['targetingJSON'] };
    if (this.tabs[tab] == 'Targeting') {
      delete targetData['errors'];
      this.summaryData = targetData;
    } else {
      this.summaryData = {
        errors: targetData['errors']
      };
    }
    this.activeTabIndex = tab
  }
}
