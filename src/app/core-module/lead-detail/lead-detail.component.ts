import { Component, OnInit, Input, ViewChild, ElementRef, HostListener } from '@angular/core';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';
import { DataShareService } from '../../_services/dataShare.service';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { TruncatePipe } from 'src/app/_pipes/truncate/truncate.pipe';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
    selector: 'app-lead-detail',
    templateUrl: './lead-detail.component.html',
    styleUrls: ['./lead-detail.component.scss'],
    host: {
      class:'row mx-0 col flex-column align-content-center'
  }
})

export class LeadDetailComponent implements OnInit {
    private routeSub: Subscription;
    id: number;
    data: any;
    data_dict: {};
    end = 3;
    count: number;
    leadOptionsCount: number;
    expand = false;
    expandMetaData = false;
    expandDeliveryStatus = false;
    lineItemPaneToggle: boolean;
    editButtonToggle: boolean;
    expandTableView=false;
    page: string;
    lineItemClickId: number;
    goalClickId: number;
    @ViewChild('title', { static: false }) title: ElementRef;
    loaded = false;
    revenueReconcilationToggle: boolean;
    revenueReconcilationEditToggle: boolean;
    leadDetailInfo: any;
    contextualPageName: string;
    goalClickName :String;
    reconEditTab;
    reconTab;
    
    @ViewChild('leadOptions', { static: false }) leadOptions: ElementRef;
    constructor(private route: ActivatedRoute,
        private router: Router,
        private service: ApiService,
        private dataShare: DataShareService,
        private datePipe: FormatDatePipe,
        private numberPipe: FormatNumberPipe,
        private truncatePipe: TruncatePipe) {
        this.dataShare.toggleEditPencilTopHeaderState(true);

        this.dataShare.getToggleEditPaneState().subscribe(result => {
            if (this.router.url === result['activeURL']) {
                this.editButtonToggle = result['isOpened'];
            }
        });
        this.dataShare.getLineItemPane().subscribe(result => {
          if (this.router.url === result['activeURL']) {
            this.lineItemPaneToggle = result['isOpened'];
            this.lineItemClickId = result['id'];
          }
        });
        this.dataShare.getRevenueReconcilationPane().subscribe(result => {
          if (this.router.url === result['activeURL']) {
             this.revenueReconcilationToggle = result['isOpened'];
             this.reconTab = result['tab'];
          }
        });
        this.dataShare.getRevenueReconcilationEditPane().subscribe(result => {
          if (this.router.url === result['activeURL']) {
             this.revenueReconcilationEditToggle = result['isOpened'];
             this.goalClickName = result['name'];
             this.reconEditTab = result['tab'];
          }
          if(result['id']) {
            this.goalClickId = result['id'].toString();
          }
        });
        this.page = DatatableConfig.LEAD_DETAILS;
    }

    ngOnInit() {
        this.routeSub = this.route.params.subscribe(params => {
            this.id = params['id'];
            this.getLeadData();
        });
        document.documentElement.style.setProperty('--cards-columns-count', '4');
    }
    getMetaData(){
      this.service.getLeadMetadata(this.id).subscribe(result => {
        this.data_dict = result;
        this.count = Object.keys(this.data_dict).length;
      });
    }
    getData() {
        this.service.getLeadCaptionData(this.id).subscribe(result => {
            this.data = result;
            this.dataShare.setStickyHeaderTitle(this.data.name.value);
            if(!result.leadOptions.value){
              this.data.leadOptions.value = "";
            }
            else{
              this.data.leadOptions.value = JSON.parse(result.leadOptions.value.replace(/'/g, '"'));
            }
            this.leadDetailInfo = { 'page': 'leadDetail', 'id': this.id };
            this.leadOptionsCount = result.leadOptions.value.length;
        });
    }

    getValue(dict) {
        let value = ''
        switch (dict["pipe"]) {
          case('formatDate'):
            let pipe = new FormatDatePipe();
            value = this.datePipe.transform(dict["value"]);
            break;
          case('formatNumber'):
            value = this.numberPipe.transform(dict["value"], "", { 'suffix': true, 'suffixForm': 'short', 'style': 'currency'});
            break;
          case('truncate'):
            value = this.truncatePipe.transform(dict["value"], 30, '...');
            break;

          default:
            value = dict["value"]
            break;
        }
        return value;
    }
    getLeadData(){
      this.getData();
      this.getMetaData();
    }
    onExpandMetadata(event) {
        this.expandMetaData = event;

    }
    onExpandDeliveryStatus(event) {
        this.expandDeliveryStatus = event;
    }
    setElementCount(count){
      this.count = count;
    }
    calculateMetadataTableWidth(){
      let width = '';
      if(this.count >= 12 && this.count <= 14){
        document.documentElement.style.setProperty('--cards-columns-count', '5');
        width = 'col-8';
      }
      else if(this.count >= 15 && this.count <= 17){
        document.documentElement.style.setProperty('--cards-columns-count', '6');
        width = 'col-9';
      }
      else if(this.count >= 18 && this.count <= 20){
        document.documentElement.style.setProperty('--cards-columns-count', '7');
        width = 'col-10';
      }
      else if(this.count >= 21 && this.count <= 23){
        document.documentElement.style.setProperty('--cards-columns-count', '8');
        width = 'col-12';
      }

      return width;
    }
    toggleView(event){
      this.expandTableView = event;
    }
    expandView() {
      this.expand = !this.expand;
    }

    toggleRevenueReconcilation() {
      this.dataShare.toggleRevenueReconcilationPane({'isOpened': true, 'activeURL': this.router.url});
    }
}
