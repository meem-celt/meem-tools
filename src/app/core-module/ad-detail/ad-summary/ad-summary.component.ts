import { Component, Input, SimpleChanges, ChangeDetectorRef, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-ad-summary',
  templateUrl: './ad-summary.component.html',
  styleUrls: ['./ad-summary.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class AdSummaryComponent implements AfterViewInit {
  goalDetails = {};
  table: Array<{}>;
  isOpenStates = {};
  @Input() header: string;
  @Input() change: number;
  @Output() public adTabCount = new EventEmitter<number>();
  @Input() adSummary;
  summaryData = []
  activePresetType = ["trackers", "devices"];
  loaded = false;
  constructor(private cdr: ChangeDetectorRef) { }


  ngOnChanges(changes: SimpleChanges) {
    if (changes.adSummary && changes.adSummary.currentValue !== undefined) {
      this.getSummaryPaneData(changes.adSummary .currentValue);
    } else {
      this.getSummaryPaneData({});
    }
  }

  toggleChevron(isOpen: boolean, i: number) {
    this.isOpenStates[i] = isOpen;
  }

  ngAfterViewInit() {
    setTimeout(res => {
      this.loaded = true;
    }, 500);
  }

  getTrackersTable(trackersTableDetails) {
    // Creates a display format for the trackers table
    let trackersTableHTML = "";
    trackersTableDetails.forEach(element => {
      trackersTableHTML += `
      <div class="row m-0 my-3">
        <div class="sbh-10 ts6 l-color targeting-sub-title">${element.eventName}</div>
        <div class="t-12 d-color op8 overflow-auto">${element.url} </div>
      <div>
      `;
    });
    return trackersTableHTML;
  }

  getGenericPresetTableData(presetName, presetDetails, included = true, excluded = true, sendTableBody = false) {
    if (presetDetails.hasOwnProperty('displayName')) {
      presetDetails.displayName = presetName.replace(/([a-z])([A-Z])/g, '$1 $2');
    }
    let tableContruct = ""
    let tableContructBody = "";

    if (Array.isArray(presetDetails)) {
      let presetList = []
      presetDetails.forEach(element => {
        presetList.push(element.name)
      });
      if (presetList && presetList.length > 0) {
        tableContructBody += `
          <div class="d-flex my-3">
            <div class="sbh-10 ts6 l-color targeting-sub-title">${presetName.charAt(0). toUpperCase() + presetName. slice(1)}</div>
            <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
          </div>`;
      }
    }
    if (sendTableBody) {
      return tableContructBody;
    }
    if (tableContructBody != "") {
      tableContruct += `<table class="table table-borderless">`;
      tableContruct += `<tbody>`;
      tableContruct += tableContructBody
      tableContruct += `</tbody>`;
      tableContruct += `</table>`;
    }
    return tableContruct;
  }

  getSummaryPaneData(adDetails) {
    this.table = [];
    for (let key in adDetails) {
      if (key == "trackers") {
        let trackersTable = this.getTrackersTable(adDetails[key]);
        if (trackersTable) {
          this.table.push({
            "table": trackersTable,
            "code": key,
            "displayName": 'External Trackers'
          });
        }
        this.isOpenStates[Object.keys(this.isOpenStates).length] = true;
      } else {
        let temp = this.getGenericPresetTableData(key, adDetails[key]);
        if (temp) {
          this.table.push({
            "table": temp,
            "code": key,
            "displayName": key.replace(/([a-z])([A-Z])/g, '$1 $2').charAt(0).toUpperCase() + key.replace(/([a-z])([A-Z])/g, '$1 $2').slice(1)
          });
        }
        this.isOpenStates[Object.keys(this.isOpenStates).length] = true;
        this.adTabCount.emit(this.table.length);
      }
      this.cdr.detectChanges();
    }
  }
}