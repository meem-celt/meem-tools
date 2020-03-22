import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss']
})
export class TabsComponent implements OnChanges {
  @Output() public expandTable = new EventEmitter<Boolean>();
  @Input() public pageName;
  @Input() public displayData;

  data: any;
  active: string;
  activeControlType: string;
  activeConfig: string;
  isShowAble = false;
  rowCount = {};


  constructor(private service: ApiService) {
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

  getRowCount(name, url) {
    if (name && name !== null && url && url !== null) {
      if (name in this.rowCount) {
        if (this.rowCount[name] !== "") {
          return "(" + this.rowCount[name].toString() + ")";
        }
      } else {
        this.rowCount[name] = "";
        this.service.getTabCount(url).subscribe(result => {
          this.rowCount[name] = result;
          console.log(result);
        });
      }
    }
  }

}
