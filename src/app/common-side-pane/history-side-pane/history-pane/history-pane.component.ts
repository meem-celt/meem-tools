import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'app-history-pane',
  templateUrl: './history-pane.component.html',
  styleUrls: ['./history-pane.component.scss']
})
export class HistoryPaneComponent implements OnInit {
  @Output() public closePane = new EventEmitter<boolean>();
  
  detailsData: any;
  loaded = false;
  isGlobal: boolean;
  title: string;
  buttonConfigs: any;
  private subject: Subject<any> = new Subject();
  //search
  darkBackground = false;
  searchShowable: boolean = false;
  searchValue: string = '';
  searchFields: string = '';
  searchInput = false;
  constructor(private router: Router,
    private pageConfig: PageComponentActionsService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) {
      
    this.dataShare.getToggleCommonSidePaneState().subscribe(res => {
      if (res && res['isOpened']) {
        this.isGlobal = res['globalUrl'];
        let buttonConfig = res['button'];
        this.pageConfig.getButtonConfig(buttonConfig).subscribe(result => {
          if (result.length > 0) {
            let data = result[0];
            this.buttonConfigs = data;
            this.loaded = true;
            if (data.hasOwnProperty('meta') ) {
              if (data['meta'].hasOwnProperty('title')) {
                this.title = data['meta']['title'];
              } else {
                this.title = data['name']
              }

            }
          }
        })

      }
    });
  }

  onValueChanges(e) {
    this.subject.next(e);
  }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
    });
   }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  closeNav() {
    this.closePane.emit(false);
  }

  setDetailsData(event) {
    this.detailsData = event;
    this.isGlobal = false;
  }

  enableSearch(event: any) {
    this.searchShowable = event;
  }
}
