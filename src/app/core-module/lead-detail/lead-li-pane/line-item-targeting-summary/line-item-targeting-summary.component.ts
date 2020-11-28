import { Component, Input, HostListener, SimpleChanges, OnChanges, EventEmitter, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-line-item-targeting-summary',
  templateUrl: './line-item-targeting-summary.component.html',
  styleUrls: ['./line-item-targeting-summary.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class LineItemTargetingSummaryComponent implements OnChanges {
  lineItemDetails: any;
  activePresets: JSON;
  table: Array<{}>;
  isOpenStates = {};

  @Input() mode: string;
  @Input() header = "";
  @Input() id: number;
  @Input() change: number;
  @Output() public lineItemCount = new EventEmitter<number>();
  loaded = false;

  constructor(
    private service: ApiService,
    private dataShare: DataShareService
  ) { }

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
    this.service.getLineItemDetails(this.id)
      .subscribe((result: any) => {
        if (result) {
          this.lineItemDetails = result.lineItemDetails;
          this.activePresets = result.activePresetType;
          this.getSummaryPaneData(this.activePresets, this.lineItemDetails);
          for (let i = 0; i < this.table.length; i++) {
            this.isOpenStates[i] = true;
          }
          this.loaded = true;
        }
      })
  }

  // @HostListener('click')
  // clickInside() {
  //   this.dataShare.toggleCloseDatePicker(false);
  // }

  // @HostListener('document:click')
  // clickout() {
  //   this.dataShare.toggleCloseDatePicker(true);
  // }

  toggleChevron(isOpen: boolean, i: number) {
    this.isOpenStates[i] = isOpen;
  }

  getFrequencyTable(frequencytableDetails) {
    //Creates a display format for the frequencytable
    var frequencyTableHTML = "";
    var frequencySelected = [];
    if (frequencytableDetails.included) {
      frequencytableDetails.included.forEach(element => {
        var frequencyString = ""
        frequencyString = element.impressions + " per " + element.timeUnit.name
        frequencySelected.push(frequencyString);
      });
    }
    if (frequencySelected.length > 0) {
      if (this.mode === 'dark') {
        frequencyTableHTML += `
        <div class="d-flex align-items-center">
          <div class="sbh-10 ts6 l-color targeting-sub-title">CAP</div>
          <div class="t-12 w-color op8">${frequencySelected.join(", ")} </div>
        <div>
      `;
      } else {
        frequencyTableHTML += `
        <div class="d-flex align-items-center">
          <div class="sbh-10 ts6 l-color targeting-sub-title">CAP</div>
          <div class="t-12 d-color op8">${frequencySelected.join(", ")} </div>
        <div>
      `;
      }

    }
    return frequencyTableHTML;
  }



  getGeoTableData(geoTableDetails) {
    var geoTableHTML = "";
    var includedPreset = geoTableDetails.included[0];
    var excludedPreset = geoTableDetails.excluded[0];
    var cityStr = "";
    var state = "";
    var others = "";
    var tempList = []

    if (includedPreset) {
      tempList = []
      if (includedPreset.city && includedPreset.city.length > 0) {
        includedPreset.city.forEach(element => {
          tempList.push(element.name)
        });
        cityStr += `<span class="text-12 text-success">${tempList.join(", ")}</span>`
      }
      if (includedPreset.state && includedPreset.state.length > 0) {
        tempList = []
        includedPreset.state.forEach(element => {
          tempList.push(element.name)
        });
        state += `<span class="text-12 text-success">${tempList.join(", ")}</span>`
      }
      if (includedPreset.others && includedPreset.others.length > 0) {
        tempList = []
        includedPreset.others.forEach(element => {
          tempList.push(element.name)
        });
        others += `<span class="text-12 text-success">${tempList.join(", ")}</span>`
      }
    }
    if (excludedPreset) {
      if (excludedPreset.city && excludedPreset.city.length > 0) {
        tempList = []
        excludedPreset.city.forEach(element => {
          tempList.push(element.name)
        });
        cityStr += cityStr.length > 0 ? ' | ' : '';
        cityStr += `<span class="text-12 text-danger">${tempList.join(", ")}</span>`
      }
      if (excludedPreset.state && excludedPreset.state.length > 0) {
        tempList = []
        excludedPreset.state.forEach(element => {
          tempList.push(element.name)
        });
        state += state.length > 0 ? ' | ' : '';
        state += `<span class="text-12 text-danger"> ${tempList.join(", ")}</span>`
      }
      if (excludedPreset.others && excludedPreset.others.length > 0) {
        tempList = []
        excludedPreset.others.forEach(element => {
          tempList.push(element.name)
        });
        others += others.length > 0 ? ' | ' : '';
        others += `<span class="text-12 text-danger"> ${tempList.join(", ")}</span>`
      }
    }

    if (cityStr || state || others) {
      if (cityStr) {
        if (this.mode === 'dark') {
          geoTableHTML += `
          <div class="d-flex align-items-center">
            <div class="sbh-10 ts6 l-color targeting-sub-title">CITY</div>
            <div class="t-12 w-color op8">${cityStr} </div>
          </div>`;
        } else {
          geoTableHTML += `
          <div class="d-flex align-items-center">
            <div class="sbh-10 ts6 l-color targeting-sub-title">CITY</div>
            <div class="t-12 d-color op8">${cityStr} </div>
          </div>`;
        }
      }
      if (state) {
        if (this.mode === 'dark') {
          geoTableHTML += `
          <div class="d-flex align-items-center">
            <div class="sbh-10 ts6 l-color targeting-sub-title">STATE</div>
            <div class="t-12 w-color op8">${state} </div>
          </div>`;
        } else {
          geoTableHTML += `
          <div class="d-flex align-items-center">
            <div class="sbh-10 ts6 l-color targeting-sub-title">STATE</div>
            <div class="t-12 d-color op8">${state} </div>
          </div>`;
        }
      }
      if (others) {
        if (this.mode === 'dark') {
          geoTableHTML += `
          <div class="d-flex align-items-center">
            <div class="sbh-10 ts6 l-color targeting-sub-title">OTHERS</div>
            <div class="t-12 w-color op8">${others} </div>
          </div>`;
        } else {
          geoTableHTML += `
          <div class="d-flex align-items-center">
            <div class="sbh-10 ts6 l-color targeting-sub-title">OTHERS</div>
            <div class="t-12 d-color op8">${others} </div>
          </div>`;
        }
      }
    }
    return geoTableHTML;
  }

  getGenericPresetTableData(presetDetails, included = true, excluded = true, sendTableBody = false) {
    presetDetails.displayName = presetDetails.displayName;
    var tableContruct = "";
    var tableContructBody = "";
    if (included && excluded) {
      var includedPreset = presetDetails.included;
      var excludedPreset = presetDetails.excluded;
      if (includedPreset) {
        var presetList = []
        includedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          if (this.mode === 'dark') {
            tableContructBody += `
            <div class="d-flex align-items-center">
              <div class="sbh-10 ts6 l-color targeting-sub-title">INCLUDED</div>
              <div class="t-12 w-color op8">${presetList.join(', ')} </div>
            </div>`;
          } else {
            tableContructBody += `
            <div class="d-flex align-items-center">
              <div class="sbh-10 ts6 l-color targeting-sub-title">INCLUDED</div>
              <div class="t-12 d-color op8">${presetList.join(', ')} </div>
            </div>`;
          }
        }
      }
      if (excludedPreset) {
        var presetList = []
        excludedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          if (this.mode === 'dark') {
            tableContructBody += `
            <div class="d-flex align-items-center">
              <div class="sbh-10 ts6 l-color targeting-sub-title">EXCLUDED</div>
              <div class="t-12 w-color op8">${presetList.join(', ')} </div>
            </div>`;
          } else {
            tableContructBody += `
            <div class="d-flex align-items-center">
              <div class="sbh-10 ts6 l-color targeting-sub-title">EXCLUDED</div>
              <div class="t-12 d-color op8">${presetList.join(', ')} </div>
            </div>`;
          }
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
          if (this.mode === 'dark') {
            tableContructBody += `
            <div class="d-flex align-items-center">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-uppercase">${presetDetails.displayName}</div>
              <div class="t-12 w-color op8">${presetList.join(', ')} </div>
            </div>`;
          } else {
            tableContructBody += `
            <div class="d-flex align-items-center">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-uppercase">${presetDetails.displayName}</div>
              <div class="t-12 d-color op8">${presetList.join(', ')} </div>
            </div>`;
          }
        }
      }
    }
    return tableContructBody;
  }

  getSummaryPaneData(activePresetType, lineItemDetails) {
    var tempActivePresetType = new Set(activePresetType)
    this.table = [];
    var inactiveTargeting = []
    if (lineItemDetails) {
      lineItemDetails.forEach(element => {
        if (tempActivePresetType && tempActivePresetType.has(element.key)) {
          if (element.key == "frequencytable") {
            var frequencyTable = this.getFrequencyTable(element);
            if (frequencyTable) {
              this.table.push({
                "table": frequencyTable,
                "code": element.key,
                "displayName": element.displayName
              });
              tempActivePresetType.delete(element.key)
            }
          }
          else if (element.key == "geo") {
            var temp = this.getGeoTableData(element);
            if (temp) {
              this.table.push({
                "table": temp,
                "code": element.key,
                "displayName": element.displayName
              });
              if (element.key in tempActivePresetType) {
                tempActivePresetType.delete(element.key);
              }
            }
          }
          else {
            var temp = this.getGenericPresetTableData(element);
            if (temp) {
              this.table.push({
                "table": temp,
                "code": element.key,
                "displayName": element.displayName
              });
              tempActivePresetType.delete(element.key)
            }
          }
        }
        else {
          inactiveTargeting.push(element)
        }
      });
    }
    if (tempActivePresetType && tempActivePresetType.size > 0) {
      tempActivePresetType.forEach(presetCode => {
        var tableConstruct = ""
        if (presetCode == "age_gender") {
          var tableBody = ""
          inactiveTargeting.forEach(element => {
            if (["gender", "age"].includes(element.key)) {
              tableBody += this.getGenericPresetTableData(element, true, false, false)
            }
          });
          if (tableBody != "") {
            tableConstruct += `<table class="table table-borderless">`;
            tableConstruct += `<tbody>`;
            tableConstruct += tableBody
            tableConstruct += `</tbody>`;
            tableConstruct += `</table>`;

            this.table.push({
              "table": tableConstruct,
              "code": "age_gender",
              "displayName": "Demographics"
            });
            tempActivePresetType.delete("age_gender")
          }
        }
      })
    }
    this.lineItemCount.emit(this.table.length);
  }

}
