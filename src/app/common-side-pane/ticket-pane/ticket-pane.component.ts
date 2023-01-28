import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-ticket-pane',
  templateUrl: './ticket-pane.component.html',
  styleUrls: ['./ticket-pane.component.scss']
})
export class TicketPaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() data: any;
  id: number;
  contextName: string;
  loaded = false;
  name: string;
  status: string;
  subTab = 0;
  tabs = ['Timeline','Creatives'];
  creativeData: {};
  permission: string;
  mappings = {    
    'Banner ID': 'extra_data__banner_id',
    'Creative Status': 'ticket_creative_status',
    'Creative Link': 'extra_data__creative_link',
    'Landing Page Link': 'extra_data__landing_page_link'
  };
  
  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.id = this.data.id;
    this.setCreativesData(this.id);
  }

  getBaseData(result: any) {
    if (result && result.content_type.hasOwnProperty('model')) {
      this.permission = result.current_user_permission;
      this.status = result.status ? result.status.name : 'To do';
      this.contextName = result.content_type ? result.content_type.model : '';
      result.content_type.model === 'lineitem' ? result.content_type.model = 'lineItem' : '';
      this.service.getBaseURL(`core/${result.content_type.model}/${result.object_id}/?fields=name`).subscribe(res => {
        this.name = res.name;
        this.loaded = true;
        this.cdr.detectChanges();
      });
    }
  }
  setCreativesData(id) {
    this.service.getBaseURL(`creatives/creative/?ticket=` + id).subscribe(res => {
      if (res?.results) {
        this.creativeData = { 'details': [ ...res.results ] }
      }
      this.cdr.detectChanges();
    });
  }
}
