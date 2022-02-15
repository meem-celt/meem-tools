import { Component, Input, SimpleChanges, OnChanges, EventEmitter, Output } from '@angular/core';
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
  displayNameMap = {};

  @Input() mode: string;
  @Input() header = "";
  @Input() id: number;
  @Input() change: number;
  @Input() summaryData;
  @Output() public lineItemCount = new EventEmitter<number>();
  loaded = false;

  constructor(
    private service: ApiService,
  ) { }

  ngOnChanges(changes: SimpleChanges) {
    if(Object.keys(this.displayNameMap).length) {
      this.setData(changes)
    } else {
      this.service.getTabMenuList('LineItemTargetingPreset').subscribe(result => {
        if (result && result.length > 0) {        
          result.forEach(tab => {
            if(tab?.meta?.displayNameKey) {
              this.displayNameMap[tab.meta.displayNameKey] = tab.displayName;
            }
          });
          this.setData(changes)
        }
      })
    }
  }

  setData(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue !== undefined) {
      this.id = changes.id.currentValue;
      this.getData();
    }
    if (changes.change && changes.change.currentValue !== undefined) {
      this.getData();
    }
    if (changes.summaryData && changes.summaryData.currentValue !== undefined) {
      this.lineItemDetails = changes.summaryData.currentValue;
      this.setLineItemSummary();
    }
  }


  setSummaryData(summarydata,activePresets,lineItemDetails,dataType) {
    summarydata.forEach(element => {
      if (activePresets.includes(element.type.code)) {
         let isPreseDatatExist = lineItemDetails.findIndex(el => el.key === element.type.code);
         if(lineItemDetails[isPreseDatatExist][dataType]) {
          lineItemDetails[isPreseDatatExist][dataType].push(element.name);
        } else {
          lineItemDetails[isPreseDatatExist][dataType] = [element.name];
        }
      } else {
        activePresets.push(element.type.code);
        let summary = {
          "displayName": this.displayNameMap[element?.type?.code] || element.type.name,
          "key": element.type.code,
        }
        summary[dataType] = [element.name];
        lineItemDetails.push(summary);
      }
    });
    return lineItemDetails;
  }
  setSummaryDataForTrackerUrl(lineItemDetails, activePresets , name, code , data) {
    activePresets.push(code);
    let summary = {
      "displayName": name,
      "key": code,
    }
    summary[name] = [data];
    lineItemDetails.push(summary);
  }

  setLineItemSummary() {
    if (this.lineItemDetails && this.lineItemDetails.includedTargetingPresets) {
      let activePresets = [];
      let lineItemDetails = [];
      let trackersUrlPreset = ['darTracker','moat','ias','brandSafety','doubleVerify','hasThirdPartyTracker','hasClickThroughURL','hasImpressionsURL'];
      activePresets = [... trackersUrlPreset];
      this.setSummaryData(this.lineItemDetails.includedTargetingPresets,activePresets,lineItemDetails,'included');
      this.setSummaryData(this.lineItemDetails.excludedTargetingPresets,activePresets,lineItemDetails,'excluded');
      this.lineItemDetails.lineItemFrequencyCaps.forEach(element => {
        if (activePresets.includes('frequencytable')) {
          let isPreseDatatExist = lineItemDetails.findIndex(el => el.key === 'frequencytable');
          if(isPreseDatatExist > -1) {
           if(lineItemDetails[isPreseDatatExist].included) {
             lineItemDetails[isPreseDatatExist].included.push(element);
           } else {
             lineItemDetails[isPreseDatatExist]['included'] = [element];
           }
          }
        } else {
          activePresets.push('frequencytable');
          let summary = {
            "displayName": this.displayNameMap['frequencytable'],
            "key": 'frequencytable',
            "included": [],
          }
          summary.included.push(element);
          lineItemDetails.push(summary);
        }
      });

      if (this.lineItemDetails.subBrand) {
        this.setSummaryDataForTrackerUrl(lineItemDetails, activePresets, 'Sub Brand', 'subBrand', this.lineItemDetails.subBrand);
      }
      if (this.lineItemDetails.estimatedReach) {
        this.setSummaryDataForTrackerUrl(lineItemDetails, activePresets, 'Estimated Reach', 'estimatedReach', this.lineItemDetails.estimatedReach);
      }
      if (this.lineItemDetails.clickThroughURL) {
        this.setSummaryDataForTrackerUrl(lineItemDetails, activePresets, 'Landing Page URL', 'clickThroughURL', this.lineItemDetails.clickThroughURL);
      }
      if (this.lineItemDetails.freeText) {
        this.setSummaryDataForTrackerUrl(lineItemDetails, activePresets, this.displayNameMap['freeText'], 'freeText', this.lineItemDetails.freeText);
      }
      
      let trackerArray = [];
      trackersUrlPreset.forEach(tracker => {
         if(this.lineItemDetails[tracker]) {
           if(!activePresets.includes('trackersUrl')) {
             activePresets.push('trackersUrl');
           }
           tracker = tracker.charAt(0).toUpperCase() + tracker.slice(1);
           trackerArray.push(tracker.replace(/([a-z])([A-Z])/g, `$1 $2`));
         }
      });
      if(trackerArray.length > 0) {
        let summary = {
          "displayName": this.displayNameMap['trackersAndUrl'],
          "key": 'trackersUrl',
        }
        summary[this.displayNameMap['trackersAndUrl']] = trackerArray;
        lineItemDetails.push(summary);
      }
      this.getSummaryPaneData(activePresets, lineItemDetails);
      for (let i = 0; i < this.table.length; i++) {
        this.isOpenStates[i] = true;
      }
    }
  }
  getData() {
    if (this.id) {
      this.service.getTargetingTabLineItemDetails(this.id).subscribe(result => {
        if (result) {
          this.lineItemDetails = result.lineItemDetails;
          this.setLineItemSummary();
          this.loaded = true;
        }
      });
    }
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
    // //Creates a display format for the frequencytable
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
      frequencyTableHTML += `
        <div class="d-flex align-items-center">
          <div class="sbh-10 ts6 l-color targeting-sub-title">CAP</div>
          <div class="t-12 op8 ${this.mode === 'dark' ? 'w-color' : 'd-color'}">${frequencySelected.join(", ")} </div>
        <div>
      `;
    }
    return frequencyTableHTML;
  }



  getGeoTableData(geoTableDetails) {
    var geoTableHTML = "";
    var includedPreset = geoTableDetails.included;
    var excludedPreset = geoTableDetails.excluded;
    var cityStr = "";
    var state = "";
    var others = "";
    var tempList = []

    if (includedPreset) {
      tempList = []
      if(includedPreset && includedPreset.length > 0) {
        others += `<span class="text-12 text-success">${includedPreset.join(", ")}</span>`
      }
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
      if(excludedPreset && excludedPreset.length > 0) {
        others += ` | <span class="text-12 text-danger">${excludedPreset.join(", ")}</span>`
      }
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
        geoTableHTML += `
          <div class="d-flex align-items-center">
            <div class="sbh-10 ts6 l-color targeting-sub-title">CITY</div>
            <div class="t-12 op8 ${this.mode === 'dark' ? 'w-color' : 'd-color'}">${cityStr} </div>
          </div>`;
      }
      if (state) {
        geoTableHTML += `
          <div class="d-flex align-items-center">
            <div class="sbh-10 ts6 l-color targeting-sub-title">STATE</div>
            <div class="t-12 op8 ${this.mode === 'dark' ? 'w-color' : 'd-color'}">${state} </div>
          </div>`;
      }
      if (others) {
        geoTableHTML += `
          <div class="d-flex align-items-center">
            <div class="sbh-10 ts6 l-color targeting-sub-title">OTHERS</div>
            <div class="t-12 op8 ${this.mode === 'dark' ? 'w-color' : 'd-color'}">${others} </div>
          </div>`;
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
      var otherPreset = presetDetails[presetDetails.displayName];
      if (includedPreset) {
        var presetList = []
        includedPreset.forEach(element => {
          presetList.push(element)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex align-items-center">
              <div class="sbh-10 ts6 l-color targeting-sub-title">INCLUDED</div>
              <div class="t-12 op8 ${this.mode === 'dark' ? 'w-color' : 'd-color'}">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (excludedPreset) {
        var presetList = []
        excludedPreset.forEach(element => {
          presetList.push(element)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex align-items-center">
              <div class="sbh-10 ts6 l-color targeting-sub-title">EXCLUDED</div>
              <div class="t-12 op8 ${this.mode === 'dark' ? 'w-color' : 'd-color'}">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (otherPreset) {
        var presetList = []
        otherPreset.forEach(element => {
          presetList.push(element)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `
            <div class="d-flex align-items-center">
              <div class="sbh-10 ts6 l-color targeting-sub-title">${presetDetails.displayName}</div>
              <div class="t-12 op8 ${this.mode === 'dark' ? 'w-color' : 'd-color'}">${presetList.join(', ')} </div>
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
            <div class="d-flex align-items-center">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-uppercase">${presetDetails.displayName}</div>
              <div class="t-12 op8 ${this.mode === 'dark' ? 'w-color' : 'd-color'}">${presetList.join(', ')} </div>
            </div>`;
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
              "displayName": this.displayNameMap['age_gender']
            });
            tempActivePresetType.delete("age_gender")
          }
        }
      })
    }
    this.loaded = true;
    this.lineItemCount.emit(this.table.length);
  }

}
