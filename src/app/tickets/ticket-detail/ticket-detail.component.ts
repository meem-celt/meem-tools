import { Component, OnInit, Input, ViewChild, ElementRef, HostListener, ChangeDetectorRef } from '@angular/core';
import { format } from 'date-fns';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';
import { BreadcrumbService } from '../../_services/breadcrumb.service';
import { DataShareService } from '../../_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { bottomHalfLoadingAnimation, titleLoadingAnimation, topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-ticket-detail',
  templateUrl: './ticket-detail.component.html',
  styleUrls: ['./ticket-detail.component.scss'],
  animations: [titleLoadingAnimation, topHalfLoadingAnimation, bottomHalfLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class TicketDetailComponent implements OnInit {

  routeSub: Subscription;
  dataSubscription: Subscription;

  id: number;
  end = 4;
  page: string;
  ticketDetails: any;
  paneKey: any;
  loaded: boolean = false;
  editButtonToggle: boolean = false;
  metaDataLoaded: boolean = false;
  metaData: any;
  leadData: any;
  fields = 'ticket_creation_date,expected_due_date,type,reporter,assignedTo,team,status,object_id';

  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService,
    private dataShare: DataShareService,
    private changeDetector: ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService) {
      this.page = DatatableConfig.TICKET_DETAILS;
      this.dataShare.toggleEditPencilTopHeaderState(true);
      this.dataShare.getToggleEditPaneState().subscribe(result => {
        if (this.router.url === result['activeURL']) {
            this.editButtonToggle = result['isOpened'];
        }
    });
  }

  ngOnInit() {
    this.routeSub = this.route.params.subscribe(params => {
      this.id = params['id'];
      localStorage.setItem('ticketId', this.id.toString());
      this.getTicketData();
    });
    document.documentElement.style.setProperty('--cards-columns-count', '4');
  }

  getTicketData() {
    this.dataSubscription = this.service.getTicketMetadata(this.id, this.fields).subscribe(result => {
      this.ticketDetails = result;
      this.loaded = true;
      this.changeDetector.detectChanges();
      if (this.ticketDetails) {
        this.metaData = this.getDataDictsForMeta(this.ticketDetails);
        this.metaDataLoaded = true;
        this.service.getLeadCaptionData(this.ticketDetails['object_id']).subscribe(result => {
          this.leadData = result;
          this.breadcrumbService.addBreadcrumb({ type: 'Ticket Detail', label: this.leadData.name, url: this.router.url });
          this.ticketDetails['name'] = this.leadData['name'];
          this.dataShare.setStickyHeaderTitle({
            'page': 'summary', 'icon': 'icon2-leads', 'data': this.ticketDetails, 'id': this.id,
            'filterKey': 'id'
          });
        })
      }
    });
  }

  getDataDictsForMeta(data) {
    let dict = [];
    Object.keys(data).forEach(key => {
      let obj = {};
      if (data[key] && typeof data[key] === 'object') {
        obj = { name: this.getTitleCase(key), value: data[key]['name'] };
      } else if (typeof data[key] === 'string'){
        obj = { name: this.getTitleCase(key), value: format(new Date(data[key]), "dd MMM").concat(" '", format(new Date(data[key]), "yy")) };
      } else if (typeof data[key] === 'number') {
        obj = { name: this.getTitleCase(key), value: data[key] }
      } else if (!data[key]) {
        obj = { name: this.getTitleCase(key), value: '-' }
      }
      dict.push(obj);
    })
    return dict;
  }

  getTitleCase(string) {
    return string
      .replace(/([a-z])([A-Z])/g, function (allMatches, firstMatch, secondMatch) {
        return firstMatch + " " + secondMatch;
      })
      .toLowerCase()
      .replace(/([ -_]|^)(.)/g, function (allMatches, firstMatch, secondMatch) {
        return (firstMatch ? " " : "") + secondMatch.toUpperCase();
      });
  }

}
