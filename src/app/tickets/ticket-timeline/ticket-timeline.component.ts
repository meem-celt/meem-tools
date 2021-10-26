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

  // Variables
  timeline;
  loaded: boolean = false;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private mixpanelService: MixpanelService) { }

  ngOnChanges(changes) {
    if (changes && changes.id && changes.id.currentValue !== undefined) {
      this.getTicketTimeline();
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
      let obj = {
        type: 'success',
        leadText: '',
        valueText: '',
        timestamp: formatDistanceToNowStrict(new Date(node.history_date), {addSuffix: true}),
        byline: node.history_user
      };
      switch (node.field) {
        case 'ticket_raised':
          obj.leadText = 'Ticket Raised';
          timeline.push(obj);
          break;
        case 'status':
          obj.leadText = 'Status changed to ';
          obj.valueText = node.new.name;
          timeline.push(obj);
          break;
        case 'assignees':
          obj.leadText = 'Assignees changed to ';
          if (node.new.length > 2) {
            obj.valueText = `${node.new[0].name} + ${node.new.length -1} others`;
          } else if (node.new.length === 2) {
            obj.valueText = `${node.new[0].name} + 1 other`;
          } else {
            obj.valueText = `${node.new[0].name}`;
          }
          timeline.push(obj);
          break;
        case 'sla_breached':
          if (node.new) {
            obj.type = 'error';
            obj.leadText = 'Ticket breached SLA';
            obj.byline = '';
            timeline.push(obj);
          }
          break;
        default: 
          break;
      }
    })

    // Append ticket raised to end
    let ticket_raised = timeline[0];
    timeline = timeline.slice(1);
    timeline.push(ticket_raised);

    return timeline;
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Ticket Timeline', false, this.startTime, this.endTime);
  }
}
