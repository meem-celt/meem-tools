import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges, ChangeDetectorRef, Renderer2, ViewChild, ElementRef} from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';
import { TruncatePipe } from 'src/app/_pipes/truncate/truncate.pipe';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
    selector: 'metadata',
    templateUrl: './metadata.component.html',
    styleUrls: ['./metadata.component.scss'],
    animations: [topHalfLoadingAnimation]
})

export class LeadMetadataComponent implements OnChanges{
  @Input() id: number;
  @Input() data_dict;
  @Input() leadUpdated = false;
  @Input() name: string;
  @Output() public expandEvent = new EventEmitter<Boolean>();
  @Output() public elementCount = new EventEmitter<number>();
  @ViewChild('icon', { static: false }) icon: ElementRef;
    data_list: any[];
    temp: any[];
    expandMetaData = false;
    end = 11;
    count: number;
    isLeadDetail:boolean;

    paneKey: string;
    leadClickName: string;
    leadClickId: string;
    summaryPaneTab;
    leadApprovalToggle: boolean;

    constructor(private service: ApiService,
                private datePipe: FormatDatePipe,
                private numberPipe: FormatNumberPipe,
                private truncatePipe: TruncatePipe,
                private changeDetector: ChangeDetectorRef,
                private router: Router,
                private dataShare: DataShareService) {
                  document.documentElement.style.setProperty('--cards-columns-count', '4');
                  this.dataShare.getApprovalPane().subscribe(result => {
                    if (this.router.url === result['activeURL']) {
                         this.leadApprovalToggle = result['isOpened'];
                         this.leadClickId = result['id'];
                         this.leadClickName = result['name'];
                         this.summaryPaneTab = result['tab'];
                    }
                  });
    }
    ngOnChanges(changes: SimpleChanges) {
      if (this.data_dict) {
        this.count = Object.keys(this.data_dict).length;
        this.changeDetector.detectChanges();
      }
      if (this.router.url.includes('/core/leadDetail/')) {
        this.isLeadDetail = true;
      } else {
        this.isLeadDetail = false;
      }
    }

    expandView(event) {
      this.expandMetaData = !this.expandMetaData;
      if (!this.expandMetaData) {
        document.documentElement.style.setProperty('--cards-columns-count', '4');
      }
      this.expandEvent.emit(this.expandMetaData);
      this.count = Object.keys(this.data_dict).length;
      this.elementCount.emit(this.count);
      if(this.data_dict){
        if (this.expandMetaData) {
          if(this.count >= 12 && this.count <= 14){
            this.end = 14;
          }
          else if(this.count >= 15 && this.count <= 17){
            this.end = 17;
          }
          else if(this.count >= 18 && this.count <= 20){
            this.end = 20;
          }
          else if(this.count >= 21 && this.count <= 23){
            this.end = 23;
          }
        } else {
          this.end = 11;
        }
      }
    }

    getData() {
      this.service.getLeadMetadata(this.id).subscribe(result => {
        this.data_dict = result;
        this.count = Object.keys(this.data_dict).length;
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

    goTo(url) {
      this.router.navigateByUrl(url);
    } 

    toggleApprovalPane()
    {
      this.dataShare.toggleApprovalPane({ 'isOpened': true, 'activeURL': this.router.url, 'id': this.id, 'name': this.name, 'page': 'leadDetails' , 'tab': 'approvalPane'});
    }
}
