import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { catchError, forkJoin, Observable, of } from 'rxjs';
import { format } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-today',
  templateUrl: './today.component.html',
  styleUrls: ['./today.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class TodayComponent implements OnInit {
  tabConfig = 'TodayWidget';
  loaded = false;
  today: string;
  widgets = [];

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private utils: UtilsService,
    private mixpanelService: MixpanelService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.today = format(new Date(), 'yyyy-MM-dd');
    this.getTodayData();
  }

  getTodayData() {
    this.startTime = new Date().getTime();
    this.service.getTabConfiguration(this.tabConfig).subscribe((result) => {
      let widget: Array<any> = result[0].tab;
      let subscriptionArray: Array<Observable<any>> = [];
      widget.forEach((today: any) => {
        if (today.countEndPoint.includes('dateRange')) {
          today.countEndPoint = today.countEndPoint.replaceAll('{dateRange}', this.today);
        }
        subscriptionArray.push(this.service.getWidgetCount(today.countEndPoint).pipe(catchError(error => of(0))));
      });
      forkJoin(subscriptionArray).subscribe(count => {
        widget.forEach((today: any, index: number) => {
          let info = {};
          info['key'] = today.name;
          info['name'] = today.displayName;
          info['count'] = count[index];
          this.widgets.push(info);
        });
        this.loaded = true;
        this.cdr.detectChanges();
        this.endTime = new Date().getTime();
        this.mixpanelWidgetEvent();
      });
    });
  }
  
  getDynamicTab(objectState) {
    let element = objectState.toLowerCase();
    this.service.getWidgetTabConfigurations(element).subscribe(config => {
      if (config.results.length > 0 && config.results[0].countEndPoint.includes('dateRange')) {
        config.results[0].countEndPoint = config.results[0].countEndPoint.replace('{dateRange}', this.today);
        this.utils.addEntityTab(config.results[0]);
      } else if (config.results.length > 0 && config.results[0].countEndPoint.includes('object_state__key')) {
        this.utils.addEntityTab(config.results[0]);
      }
    });
  }

  getCapitalize(str) {
    return this.utils.getStrWithoutUnderscores(str);
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Today', false, this.startTime, this.endTime);
  }
}
