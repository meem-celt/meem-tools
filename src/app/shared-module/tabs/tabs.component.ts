import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableUrlReform } from '../../_utility/DatatableUrlReform';
import { bottomHalfLoadingAnimation } from '../_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class TabsComponent implements OnChanges {
  @Input() id;
  @Output() public expandTable = new EventEmitter<Boolean>();
  @Input() public pageName;
  @Input() public displayData: any;
  @Output() public displayDataChange = new EventEmitter<any>();

  data: any;
  active: string;
  activeControlType: string;
  activeConfig: string;
  isShowAble = false;
  rowCount = {};
  minDigit: number = 2;
  loaded = false;


  constructor(private service: ApiService, private dataShare: DataShareService) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.pageName && changes.pageName.currentValue !== undefined) {
      this.getData(changes.pageName.currentValue);
    }
  }


  loadTab(activeTab) {
    this.active = activeTab.name;
    this.activeControlType = activeTab.controlType;
    this.activeConfig = activeTab.dataConfig;
  }
  
  getData(page_name) {
    this.service.getTabConfiguration(page_name).subscribe((result) => {
      if (result && result[0]) {
        this.data = result[0].tab;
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
    this.rowCount[this.active] = (event).toLocaleString('en-US', {minimumIntegerDigits: this.minDigit, useGrouping:false});
  }

  getTabCount() {
    this.data.forEach(element => {
      if (this.id) {
        element.id = this.id;
        element.countEndPoint = DatatableUrlReform.urlReform(element.countEndPoint + this.id);
      }
      this.service.getTabCount(element.countEndPoint).subscribe(result => {
        if (result.toString().length > this.minDigit) {
          this.loaded = true;
          this.minDigit = result.toString().length;
          for (const key in this.rowCount) {
            if (this.rowCount.hasOwnProperty(key)) {
              this.rowCount[key] = (parseInt(this.rowCount[key])).toLocaleString('en-US', { minimumIntegerDigits: this.minDigit, useGrouping: false });
            }
          }
        } else {
          this.rowCount[element.name] = (parseInt(result)).toLocaleString('en-US', { minimumIntegerDigits: this.minDigit, useGrouping: false });
        }
      });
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
