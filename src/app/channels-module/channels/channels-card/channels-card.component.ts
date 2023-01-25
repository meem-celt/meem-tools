import { Component, Input, ChangeDetectorRef, OnInit } from '@angular/core';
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
export class ChannelsCardComponent implements OnInit {
  @Input() data: any;
  @Input() name: string;
  @Input() link: string;
  objectStates: any;
  currentDate: Date;
  clientName: string;

  constructor(private cdr: ChangeDetectorRef,
    private utils: UtilsService,
    private dataShare: DataShareService,
    private service: ApiService) {
    this.objectStates = {
      'newlyAddedKey': { 'key': 'newly_added', 'count': '' },
      'activeChannelKey': { 'key': 'active', 'count': '' },
    };
  }

  async ngOnInit(): Promise<void> {
    this.currentDate = new Date();
    this.clientName = await this.utils.setClientNameConventionForSentence(this.name);
    if (this.data) {
      this.data.result.forEach((element: any) => {
        element['background_color'] = this.dataShare.getRandomColor();
      });
      let subscriptions: Observable<any>[] = [];
      Object.keys(this.objectStates).forEach(obj => {
        subscriptions.push(this.service.getObjectStateCount(this.link, this.objectStates[obj]['key']).pipe(tap(res => this.objectStates[obj]['count'] = res)));
      });
      forkJoin(subscriptions).subscribe(res => this.cdr.detectChanges());
    }
  }

  getDynamicTab(objectState: string) {
    if (objectState === this.name) {
      let name = this.name.charAt(0).toUpperCase() + this.name.slice(1)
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
