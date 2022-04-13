import { Component, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import formatDistanceToNowStrict from 'date-fns/formatDistanceToNowStrict';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-ticket-timeline',
  templateUrl: './ticket-timeline.component.html',
  styleUrls: ['./ticket-timeline.component.scss']
})
export class TicketTimelineComponent {
  @Input() showHeader = true;
  @Input() id;
  @Input() reloadTimelineSummary = false;

  // Variables
  timeline;
  component = 'TicketTimelineComponent';
  loaded: boolean = false;
  exceptions = new Array();
  keyReplace = new Array();
  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private mixpanelService: MixpanelService) { 
    this.service.getComponentConfig(this.component).subscribe(component=>{
      if(component && component.length>0 && component[0].config) {
        this.exceptions = component[0].config.hasOwnProperty('exceptions') ? component[0].config['exceptions'] : [];
        this.keyReplace = component[0].config.hasOwnProperty('keyReplace') ? component[0].config['keyReplace'] : [];
      }
    })
  }

  ngOnChanges(changes) {
    if (changes && changes.id && changes.id.currentValue !== undefined) {
      this.getTicketTimeline();
    }
    if(changes && changes.reloadTimelineSummary && changes.reloadTimelineSummary.currentValue !== undefined) {
      if(changes.reloadTimelineSummary.currentValue) {
        this.loaded = false;
        this.getTicketTimeline();
      }
    }
  }

  getTicketTimeline() {
    this.startTime = new Date().getTime();
    this.service.getTicketTimeline(this.id).subscribe(result => {
      this.timeline = this.formatTimeline(result['changeLog']);
      this.loaded = true;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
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
            if (node.new) {
              obj.type = 'Error';
              obj.leadText = 'Ticket breached SLA';
              obj.byline = '';
              timeline.push(obj);
            }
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
