import { Component, OnInit, Input, HostListener, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-goal-summary',
  templateUrl: './goal-summary.component.html',
  styleUrls: ['./goal-summary.component.scss']
})
export class GoalSummaryComponent {
  goalDetails = {};
  table: Array<{}>;
  isOpenStates = {};
  @Input() header = "";
  @Input() id: number;
  @Input() change: number;
  summaryData = []
  activePresetType = ["sbu", "language", "geo", "content_title", "age_gender", "frequencytable"];
  constructor(private service: ApiService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) { }


  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue !== undefined) {
      this.id = changes.id.currentValue;
      this.getData();
    }
    if (changes.change && changes.change.currentValue !== undefined) {
      this.getData();
    }
  }

  getData() {
    this.service.getGoalDetailSummary(this.id)
      .subscribe((result: any) => {
        if (result) {
          this.goalDetails = result;
          this.getSummaryPaneData(this.goalDetails);
        }
      })
  }

  @HostListener('click')
  clickInside() {
    this.dataShare.toggleCloseDatePicker(false);
  }

  @HostListener('document:click')
  clickout() {
    this.dataShare.toggleCloseDatePicker(true);
  }

  toggleChevron(isOpen: boolean, i: number) {
    this.isOpenStates[i] = isOpen;
  }

  getFrequencyTable(frequencytableDetails) {
    //Creates a display format for the frequencytable
    var frequencyTableHTML = "";
    var frequencySelected = [];
    frequencytableDetails.forEach(element => {
      var frequencyString = ""
      frequencyString = element.impressions + " per " + element.timeUnit;
      frequencySelected.push(frequencyString);
    });
    if (frequencySelected.length > 0) {
      frequencyTableHTML += `
      <div class="d-flex">
        <div class="sbh-10 ts6 l-color targeting-sub-title">CAP</div>
        <div class="t-12 d-color op8 overflow-auto">${frequencySelected.join(", ")} </div>
      <div>
      `;
    }
    return frequencyTableHTML;
  }

  getGenericPresetTableData(presetName, presetDetails, included = true, excluded = true, sendTableBody = false) {
    presetDetails.displayName = presetName.replace(/([a-z])([A-Z])/g, '$1 $2');
    var tableContruct = ""
    var tableContructBody = ""
    if (included && excluded) {
      var includedPreset;
      var excludedPreset;
      var allowedPreset;
      var deniedPreset;
      var allowedAdUnits;
      var deniedAdUnits;
      var allowedPlacements;
      for (let key in presetDetails) {
        if (key.includes('included')) {
          includedPreset = presetDetails[key];
        } else if (key.includes('excluded')) {
          excludedPreset = presetDetails[key];
        } else if (key === 'allowedAdUnits') {
          allowedAdUnits = presetDetails[key];
        } else if (key === 'allowedPlacements') {
          allowedPlacements = presetDetails[key];
        } else if (key === 'deniedAdUnits') {
          deniedAdUnits = presetDetails[key];
        } else if (key.includes('allowed')) {
          allowedPreset = presetDetails[key];
        } else if (key.includes('denied')) {
          deniedPreset = presetDetails[key];
        }
      }
      if (includedPreset) {
        var presetList = []
        includedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex">
              <div class="sbh-10 ts6 l-color targeting-sub-title">INCLUDED</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (excludedPreset) {
        var presetList = []
        excludedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex">
              <div class="sbh-10 ts6 l-color targeting-sub-title">EXCLUDED</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (allowedAdUnits) {
        var presetList = []
        allowedAdUnits.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex">
              <div class="sbh-10 ts6 l-color targeting-sub-title">ALLOWED AD UNITS</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (deniedAdUnits) {
        var presetList = []
        deniedAdUnits.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex">
              <div class="sbh-10 ts6 l-color targeting-sub-title">DENIED AD UNITS</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (excludedPreset) {
        var presetList = []
        excludedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex">
              <div class="sbh-10 ts6 l-color targeting-sub-title">ALLOWED PLACEMENTS</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (allowedAdUnits) {
        var presetList = []
        allowedAdUnits.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `<tr>`;
          tableContructBody += `<td class="sbh-12 tr-title">ALLOWED AD UNITS</td>`;
          tableContructBody += `<td class="text-12">${presetList.join(", ")}</td>`;
          tableContructBody += `</tr>`;
        }
      }
      if (deniedAdUnits) {
        var presetList = []
        deniedAdUnits.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `<tr>`;
          tableContructBody += `<td class="sbh-12 tr-title">DENIED AD UNITS</td>`;
          tableContructBody += `<td class="text-12">${presetList.join(", ")}</td>`;
          tableContructBody += `</tr>`;
        }
      }
      if (allowedPlacements) {
        var presetList = []
        allowedPlacements.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `<tr>`;
          tableContructBody += `<td class="sbh-12 tr-title">ALLOWED PLACEMENTS</td>`;
          tableContructBody += `<td class="text-12">${presetList.join(", ")}</td>`;
          tableContructBody += `</tr>`;
        }
      }
      if (allowedPreset) {
        var presetList = []
        allowedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex">
              <div class="sbh-10 ts6 l-color targeting-sub-title">ALLOWED</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (deniedPreset) {
        var presetList = []
        deniedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex">
              <div class="sbh-10 ts6 l-color targeting-sub-title">DENIED</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
    }
    else if (included && (excluded == false)) {
      var includedPreset = presetDetails.included;
      if (includedPreset) {
        var presetList = []
        includedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex">
              <div class="sbh-10 ts6 l-color targeting-sub-title">${presetDetails.displayName}</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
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

  getSummaryPaneData(goalDetails) {
    this.table = [];
    for (let key in goalDetails) {
      if (key == "frequencyCapping") {
        var frequencyTable = this.getFrequencyTable(goalDetails[key]);
        if (frequencyTable) {
          this.table.push({
            "table": frequencyTable,
            "code": key,
            "displayName": 'Frequency'
          });
        }
        this.isOpenStates[Object.keys(this.isOpenStates).length] = true;
      }
      else if (Array.isArray(goalDetails[key])) {
        // for form array elements
      }
      else {
        var temp = this.getGenericPresetTableData(key, goalDetails[key]);
        if (temp) {
          this.table.push({
            "table": temp,
            "code": key,
            "displayName": key.replace(/([a-z])([A-Z])/g, '$1 $2').charAt(0).toUpperCase() + key.replace(/([a-z])([A-Z])/g, '$1 $2').slice(1)
          });
        }
        this.isOpenStates[Object.keys(this.isOpenStates).length] = true;
      }
      this.cdr.detectChanges();
    }
  }
}
