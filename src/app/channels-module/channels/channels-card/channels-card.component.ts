import { Component, Input, ChangeDetectorRef, OnChanges, SimpleChanges } from '@angular/core';
import { forkJoin, Observable, tap } from 'rxjs';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-channels-card',
  templateUrl: './channels-card.component.html',
  styleUrls: ['./channels-card.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class ChannelsCardComponent implements OnChanges {
  @Input() data;
  @Input() name;
  @Input() link;
  objectStates: any;
  currentDate = new Date();
  constructor(private cdr: ChangeDetectorRef,
    private utils: UtilsService,
    private dataShare: DataShareService,
    private service: ApiService) {
    this.objectStates = {
      "newlyAddedKey": { "key": "newly_added", "count": "" },
      "activeChannelKey": { "key": "active", "count": "" },
    };
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
      if (this.data) {
        this.data.result.forEach(element => {
          element['background_color'] = this.getRandomColor();
        });
        let subscriptions: Observable<any>[] = [];
        Object.keys(this.objectStates).forEach(obj => {
          subscriptions.push(this.service.getObjectStateCount(this.link, this.objectStates[obj]['key']).pipe(tap(res => this.objectStates[obj]['count'] = res)));
        });
        forkJoin(subscriptions).subscribe(res => this.cdr.detectChanges());
      }
    }
  }

  getRandomColor() {
    let colors = ['#FF5252', '#FF9800', '#FCD740',
                  '#19D27E', '#37DEFC', '#7B40FF',
                  '#FC4DC5'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  getDynamicTab(objectState) {
    if (objectState === this.name) {
      let name = this.name.substr(0, 1).toUpperCase();
      name = name + this.name.substr(1);
      this.dataShare.setTabReload(name);
    } else {
      let element = objectState + '_' + this.name.toLowerCase();
      this.service.getWidgetTabConfigurations(element).subscribe(config => {
        if (config.results.length > 0) {
          this.utils.addEntityTab(config.results[0]);
        }
      });
    }
  }
}
