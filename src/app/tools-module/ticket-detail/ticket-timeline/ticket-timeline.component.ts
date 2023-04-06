import { Component, Input, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { formatDistanceToNowStrict } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-ticket-timeline',
  templateUrl: './ticket-timeline.component.html',
  styleUrls: ['./ticket-timeline.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TicketTimelineComponent implements OnInit, OnChanges {
  @Input() showHeader = true;
  @Input() id: number;
  timeline: any;
  component = 'TicketTimelineComponent';
  loaded: boolean = false;
  exceptions = new Array();
  keyReplace = new Array();
  reloadSubscription: Subscription;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private mixpanelService: MixpanelService, private cdr: ChangeDetectorRef,private dataShare: DataShareService) { 
    this.service.getComponentConfig(this.component).subscribe(component => {
      if (component?.[0]?.config) {
        this.exceptions = component[0].config.hasOwnProperty('exceptions') ? component[0].config['exceptions'] : [];
        this.keyReplace = component[0].config.hasOwnProperty('keyReplace') ? component[0].config['keyReplace'] : [];
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.id?.currentValue) {
      this.getTicketTimeline();
    }
  }

  ngOnInit(): void {
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result === true) {
        this.getTicketTimeline();
      }
    });
  }

  getTicketTimeline() {
    this.startTime = new Date().getTime();
    this.service.getTicketTimeline(this.id).subscribe(result => {
      let morphTimeline = [];
      result.results.forEach((item: any) => {
        if (item.change_reason == 'Created') {
          let data = {
            "field": "ticket_raised",
            "history_user": item?.username?.name,
            "history_date": item?.modified_date
          }
          morphTimeline.push(data)
        } else if (item.change_reason == 'ticket_sla_breached') {
          let data = {
            "field": "sla_breached",
            "history_date": `${item?.diff.ticket_sla_breached.new[0].name}T00:00:00.000000Z`
          }
          morphTimeline.push(data)
        } else {
          Object.values(item?.diff).forEach((val: any) => {
            let data = {
              "field": val?.field,
              "old": val?.old,
              "new": val?.new,
              "history_user": item?.username?.name,
              "history_date": item?.modified_date
            }
            morphTimeline.push(data)
          })
        }
      })
      this.timeline = this.formatTimeline(morphTimeline);
      this.loaded = true;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
      this.cdr.detectChanges();
    })
  }

  formatTimeline(changelog) {
    let timeline = [];
    changelog.forEach(node => {
      if (this.exceptions.findIndex(ele => ele == node.field) == -1) {
        let obj = {
          type: 'success',
          leadText: '',
          valueText: '',
          timestamp: formatDistanceToNowStrict(new Date(node.history_date), { addSuffix: true }),
          byline: node.history_user
        };
        switch (node.field) {
          case 'ticket_raised':
            obj.leadText = (node.field[0].toUpperCase() + node.field.substring(1)).split('_').join(' ');
            let index = changelog.findIndex(ele => ele.field == 'reporter');
            obj.byline = obj.byline ? obj.byline : (index >= 0 ? changelog[index]['history_user'] : '');
            timeline.push(obj);
            break;
          case 'sla_breached':
              obj.type = 'Error';
              obj.leadText = 'Ticket breached SLA';
              obj.byline = '';
              timeline.push(obj);
            break;

          default:
            let ind = this.keyReplace.findIndex(ele => ele.key == node.field);
            obj.leadText = ind >= 0 ? this.keyReplace[ind].name + ' changed to ' : (node.field[0].toUpperCase() + node.field.substring(1)).split('_').join(' ') + ' changed to ';           
            if (node.new && typeof node.new == 'object' && node.new.hasOwnProperty('name')) {
              // check if node.new.name is empty or not 
              obj.leadText = node.new.name ? obj.leadText : 'Removed '.concat(ind >= 0 ? this.keyReplace[ind].name : (node.field[0].toUpperCase() + node.field.substring(1)).split('_').join(' '));
              obj.valueText = node.new.name ? node.new.name : node && node.old && node.old.name ? ' - ' + node.old.name : '';
            } else if(Array.isArray(node.new)) {
              switch (node.new.length) {
                case 0:
                  // if the new value of field is empty i.e. values of field is removed 
                  obj.leadText = 'Removed '.concat(ind >= 0 ? this.keyReplace[ind].name : (node.field[0].toUpperCase() + node.field.substring(1)).split('_').join(' '));
                  const oldValues = node && node.old && Array.isArray(node.old) && node.old.length > 0 ? ' - ' + ((node.old.filter(el => el && el.name)).map(el => el && el.name)) : '';
                  obj.valueText = oldValues;
                  break;
                case 1:
                  obj.valueText = `${node.new[0].name}`;
                  break;
                case 2:
                  obj.valueText = `${node.new[0].name} + 1 other`;
                  break;
                default:
                  obj.valueText = `${node.new[0].name} + ${node.new.length - 1} others`;
                  break;
              }
            }
            timeline.push(obj);
            break;
        }
      }
    })
    return timeline;
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Ticket Timeline', false, this.startTime, this.endTime);
  }
}
