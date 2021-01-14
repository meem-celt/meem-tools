import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute } from '@angular/router';
import { DatatableUrlReform } from '../../_utility/DatatableUrlReform';
import { bottomHalfLoadingAnimation } from '../_shared-utility/dataLoadingAnimations';
import { DtExtraFilterUtils } from '../datatable/_utils/dtExtrafilter';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class TabsComponent implements OnChanges, AfterViewInit {
  @Input() id;
  @Input() public pageName;
  @Input() public displayData: any;
  @Input() public datatableFilterParams;
  @Input() public loopValue = [];

  @Output() public expandTable = new EventEmitter<Boolean>();
  @Output() public displayDataChange = new EventEmitter<any>();

  data: any;
  active: string;
  activeControlType: string;
  activeConfig: string;
  customConfig: string;
  isShowAble = false;
  rowCount = {};
  minDigit: number = 2;
  urlId: String;
  loaded = false;
  externalDatatableFilterParams;


  constructor(private service: ApiService,
    private dataShare: DataShareService,
    private route: ActivatedRoute) {
  }

  ngAfterViewInit() {
    this.urlId = this.route.snapshot.paramMap.get("id");
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.pageName && changes.pageName.currentValue !== undefined) {
      this.getData(changes.pageName.currentValue);
    }
    if (changes.loopValue && changes.loopValue.currentValue !== undefined) {
      this.loopValue = changes.loopValue.currentValue;
      this.getData(this.pageName);
    }
    if (changes.datatableFilterParams && changes.datatableFilterParams.currentValue !== undefined) {
      this.loaded = false;
      this.externalDatatableFilterParams = changes.datatableFilterParams.currentValue;
      this.getTabCount();
    }
  }


  loadTab(activeTab) {
    this.active = activeTab.name;
    this.activeControlType = activeTab.controlType;

    if (activeTab['metaFilters']) {
      this.activeConfig = activeTab.dataConfig;
      this.customConfig = activeTab.countEndPoint; 
    } else {
      this.activeConfig = activeTab.dataConfig;
    }
    this.dataShare.setTabChanged(true);
  }

  getData(page_name) {
    this.service.getTabConfiguration(page_name).subscribe((result) => {
      if (result && result[0]) {
        if (this.loopValue !== undefined && this.loopValue.length > 0) {
          // Load the overall tab 
          this.data = [result[0].tab[0]];

          // Loop through the loop value and generate tabs
          this.loopValue.forEach((value, index) => {
            let loopTab = {...result[0].tab[1]};
            loopTab['countEndPoint'] = loopTab['countEndPoint'] + 'partner='+ value.id;
            loopTab['name'] = value.name;
            loopTab['orderingNumber'] = loopTab['orderingNumber'] + index; 
            this.data.push(loopTab);
          })
        } else {
          this.data = result[0].tab;
        } 
        this.getTabCount();
        if (this.data && this.data[0]) {
          this.loadTab(this.data[0]);
        }
        this.isShowAble = result[0].isShowAble;
      }
    });
  }

  toggleView(event) {
    this.expandTable.emit(event);
  }

  updateCount(event) {
    this.rowCount[this.active] = event;
  }

  getTabCount() {
    if (this.data) {
      const totalTabs = this.data.length;
      this.data.forEach((element,index) => {
        if (this.id) {
          element.id = this.id;
          element.countEndPoint = DatatableUrlReform.urlReform(element.countEndPoint + this.id);
        }
        if (element.metaFilters) {
          element.countEndPoint = element.countEndPoint.concat('&', this.service.toQueryParams(DtExtraFilterUtils.getMetaFilter(element.metaFilters)));
        }
        if (element.countEndPoint) {
          let url = element.countEndPoint;
          if (this.urlId && !this.id) {
            url += this.urlId;
          }
          if (this.externalDatatableFilterParams) {
            if(Object.keys(this.externalDatatableFilterParams).length > 0) {
              url = url + Object.entries(this.externalDatatableFilterParams).map((el) => {
                return el[0] + '=' + el[1];;
              }).join('&');
              this.getTotalCount(element,url,totalTabs,index);
            }
          } else {
            this.getTotalCount(element,url,totalTabs,index);
          }
        } else {
          this.loaded = true;
        }
      });
    }
  }

  getTotalCount(element,url,totalTabs,index) {
    this.service.getTabCount(url).subscribe(result => {
      if(totalTabs === index + 1) {
        this.loaded = true;
      }
      this.rowCount[element.name] = this.externalDatatableFilterParams ? parseInt(result.recordsTotal) : parseInt(result);
      this.getRowCount(element.name, element.countEndPoint);
    });
  }

  getRowCount(name, url) {
    if (name && name !== null && url && url !== null) {
      if (name in this.rowCount) {
        if (this.rowCount[name] !== "") {
          return "(" + this.rowCount[name].toString() + ")";
        }
      }
    }
  }

  displayDataChangeDetech(event) {
    this.displayDataChange.emit(event);
  }
}