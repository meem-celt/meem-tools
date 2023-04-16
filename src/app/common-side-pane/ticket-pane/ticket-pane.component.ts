import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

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
  tabs = ['Timeline'];
  creativeData: {};
  permission: string;
  mappings = {    
    'Banner ID': 'extra_data__banner_id',
    'Status': 'ticket_creative_status__name',
    'Creative': 'extra_data__creative_link',
    'Landing Page': 'extra_data__landing_page_link'
  };
  
  constructor(private service: ApiService, private cdr: ChangeDetectorRef, private utils: UtilsService) { }

  ngOnInit(): void {
    this.id = this.data.id;
    if (this.utils.isPageComponentActions('TicketCreatives')) {
      this.tabs.push('Creatives');
      this.setCreativesData(this.id);
    }
  }

  getBaseData(result: any) {
    if (result && result.content_type.hasOwnProperty('model')) {
      this.permission = result.current_user_permission;
      this.status = result.status ? result.status.name : 'To do';
      this.contextName = result.content_type ? result.content_type.model : '';
      result.content_type.model === 'lineitem' ? result.content_type.model = 'lineItem' : '';
      result.content_type.model === 'campaignadtarget' ? result.content_type.model = 'goal' : '';
      this.service.getBaseURL(`core/${result.content_type.model}/${result.object_id}/?fields=name`).subscribe(res => {
        this.name = res.name;
        this.loaded = true;
        this.cdr.detectChanges();
      });
    }
  }

  setCreativesData(id: number) {
    this.service.getBaseURL(`creatives/creative/?depth=1&noPagination=true&ordering=created_date&ticket=` + id).subscribe(res => {
      if (res) {
        this.creativeData = { 'details': [ ...res ] }
      }
      this.cdr.detectChanges();
    });
  }
}
