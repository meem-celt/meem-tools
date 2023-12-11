import { Component, Input, SimpleChanges, ChangeDetectorRef, Output, EventEmitter, OnInit, OnChanges } from '@angular/core';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { ApiService } from 'src/app/_services/api.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-targeting-summary',
  templateUrl: './targeting-summary.component.html',
  styleUrls: ['./targeting-summary.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class TargetingSummaryComponent implements OnInit, OnChanges {
  @Output() targetingCount = new EventEmitter<number>();
  @Input() header: string;
  @Input() preset: string;
  @Input() summaryData: any;
  @Input() darkMode: boolean;
  @Input() isModal: boolean;
  @Input() mappings: any;
  loaded = false;
  displayNameMap = {};
  isOpenStates = {};
  table: Array<{}>;
  order: Array<{}>;
  customDisplayName = [];
  constructor(private cdr: ChangeDetectorRef, private service: ApiService, private modalService: BsModalService, private util: UtilsService) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.summaryData && !changes.summaryData.firstChange) {
      this.getSummaryPaneData(changes.summaryData.currentValue !== undefined ? changes.summaryData.currentValue : {});
    }
  }

  ngOnInit(): void {
    this.displayNameMap['errors'] = 'Errors';
    if (!this.preset) {
      this.getSummaryPaneData(this.summaryData !== undefined ? this.summaryData : {});
      this.loaded = true;
      return;
    }
    this.service.getTabMenuList(this.preset).subscribe(result => {
      if (result?.length) {
        this.order = result;
        result.forEach((tab: any) => {
          if (tab?.meta?.displayNameKey) {
            if (Array.isArray(tab.meta.displayNameKey)) {
              this.customDisplayName = tab.meta.displayNameKey;
              tab.meta.displayNameKey.forEach((key: string) => {
                this.displayNameMap[key] = tab.displayName;
              });
            } else {
              this.displayNameMap[tab.meta.displayNameKey] = tab.displayName;
            }
          }
        });
        this.getSummaryPaneData(this.summaryData !== undefined ? this.summaryData : {});
      } else {
        this.table = [];
        this.targetingCount.emit(this.table.length);
      }
      this.loaded = true;
    });
  }

  getContentTargetingTable(contentTableDetails: any) {
    // Creates a display format for the frequencytable
    let contentTableHTML = "";
    let includedContent = [];
    let excludedContent = [];
    for (let key of Object.keys(contentTableDetails)) {
      if (key.includes('include')) {
        includedContent = contentTableDetails['include'];
      }
      if (key.includes('exclude')) {
        excludedContent = contentTableDetails['exclude'];
      }
    }

    if (includedContent) {
      let presetList = []
      includedContent.forEach(element => {
        presetList.push(element.journeyPathString)
      });
      if (presetList?.length) {
        contentTableHTML += `
          <div class="row my-3 mx-2">
            <div class="col-5 sbh-10 ts6 l-color targeting-sub-title">INCLUDED</div>
            <div class="col-7">
              ${presetList.map(item => `<div class="t-12 mb-2 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${item}</div>`).join('')}
            </div>
          </div>`;
      }
    }

    if (excludedContent) {
      let presetList = []
      excludedContent.forEach(element => {
        presetList.push(element.journeyPathString)
      });
      if (presetList?.length) {
        contentTableHTML += `
          <div class="row my-3 mx-2">
            <div class="col-5 sbh-10 ts6 l-color targeting-sub-title">EXCLUDED</div>
            <div class="col-7">
              ${presetList.map(item => `<div class="t-12 mb-2 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${item}</div>`).join('')}
            </div>
          </div>`;
      }
    }
    return contentTableHTML;
  }

  getFrequencyTable(frequencytableDetails: any) {
    // Creates a display format for the frequencytable
    if (!frequencytableDetails.length) {
      return '';
    }
    let frequencyTableHTML = '';
    let frequencySelected = {};
    frequencyTableHTML += `
    <div class="d-flex flex-column my-3 mx-2">`;
    if (!frequencytableDetails?.[0]?.metric) {
      frequencySelected['cap'] = [];
    }
    frequencytableDetails.forEach((element: any) => {
      let metric = element?.metric?.name;
      let timeUnit = element.timeUnit?.name ? element.timeUnit.name : element.timeUnit;
      let time = element.time ? (element.time + ' ') : '';
      let frequencyString = element.impressions + ' per ' + time + timeUnit;
      if (metric && !frequencySelected?.[metric]) {
        frequencySelected[metric] = [];
      }
      frequencySelected[metric ? metric : 'cap'].push(frequencyString);
    });
    Object.keys(frequencySelected).forEach(frequency => {
      frequencyTableHTML += `
        <div class="m-0 d-flex flex-row">
          <div class="sbh-10 ts6 l-color text-uppercase targeting-sub-title">${frequency}</div>
          <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${frequencySelected[frequency].join(", ")} </div>
        </div>
      `;
    });
    frequencyTableHTML += `
    <div>
    `;
    return frequencyTableHTML;
  }

  getTableFormat(tableDetails: any) {
    // Creates a display format for the Creative
    let creativeTableHTML = `<div class="d-flex flex-column my-0 mx-2">`;
    Object.entries(this.mappings).forEach(([key, value]) => {
      let values = this.util.getValueFromInfiniteDepth(value.toString(), tableDetails)
      creativeTableHTML += `
        <div class="mt-2 d-flex flex-row">
          <div class="sbh-10 ts6 l-color text-uppercase targeting-sub-title">${key}</div>
          <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${values?values:'-'} </div>          
        </div>
        `;
    });
    creativeTableHTML += `<div>`;
    return creativeTableHTML;
  }


  getIPRules(ipRulesDetails: any) {
    // Creates a display format for the ip rules
    let ipRulesTableHTML = "";
    let ipRulesAllowed = [];
    let ipRulesDenied = [];
    ipRulesDetails.forEach(element => {
      if (element.access === 'Allow') {
        ipRulesAllowed.push(element.ipMatcher);
      } else {
        ipRulesDenied.push(element.ipMatcher);
      }
    });
    if (ipRulesAllowed.length > 0) {
      ipRulesTableHTML += `
          <div class="d-flex my-3 mx-2">
            <div class="sbh-10 ts6 l-color targeting-sub-title">ALLOW</div>
            <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${ipRulesAllowed.join(", ")} </div>
          </div>
          `;
    }
    if (ipRulesDenied.length > 0) {
      ipRulesTableHTML += `
          <div class="d-flex my-3 mx-2">
            <div class="sbh-10 ts6 l-color targeting-sub-title">DENY</div>
            <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${ipRulesDenied.join(", ")} </div>
          </div>
          `;
    }
    return ipRulesTableHTML;
  }

  getUserAgentTable(userAgentDetails: any) {
    // Creates a display format for the user agent
    if (!userAgentDetails.length) {
      return '';
    }
    let userAgentTableHTML = "";
    let userAgentAllowed = [];
    let userAgentDenied = [];
    userAgentDetails.forEach((element: any) => {
      let browsers = element.browsers.map((browser: any) => browser.name).join(', ');
      let operatingSystems = element.operatingSystems.map((operatingSystem: any) => operatingSystem.name).join(', ');
      let text = browsers + ' in ' + operatingSystems;
      if (element.access === 'Allow') {
        userAgentAllowed.push(text);
      } else {
        userAgentDenied.push(text);
      }
    });
    userAgentTableHTML += `
      <div class="d-flex flex-column my-3 mx-2">`;
    userAgentTableHTML += `
        <div class="m-0 d-flex flex-row">
          <div class="sbh-10 ts6 l-color text-uppercase targeting-sub-title">ALLOW</div>
          <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${userAgentAllowed.join(', ')} </div>
        </div>`;
    userAgentTableHTML += `
        <div class="m-0 d-flex flex-row">
          <div class="sbh-10 ts6 l-color text-uppercase targeting-sub-title">DENY</div>
          <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${userAgentDenied.join(', ')} </div>
        </div>`;
    userAgentTableHTML += `
      <div>`;
    return userAgentTableHTML;
  }

  getCustomParameterTableData(presetDetails: any) {
    let tableConstruct = "";
    let tableConstructBody = "";

    let includedPreset = [];
    let excludedPreset = [];
    presetDetails.rules.forEach(rule => {
      if (rule.ruleType === 'AT_LEAST_ONE_OF') {
        includedPreset.push(rule);
      } else {
        excludedPreset.push(rule);
      }
    })
    if (includedPreset) {
      let presetList = []
      includedPreset.forEach(element => {
        presetList.push(element['name'] ? element['name'] : element['value'])
      });
      if (presetList?.length) {
        tableConstructBody += `
          <div class="d-flex my-3 mx-2">
            <div class="sbh-10 ts6 l-color targeting-sub-title">INCLUDED</div>
            <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
          </div>`;
      }
    }
    if (excludedPreset) {
      let presetList = []
      excludedPreset.forEach(element => {
        presetList.push(element['name'] ? element['name'] : element['value'])
      });
      if (presetList?.length) {
        tableConstructBody += `
          <div class="d-flex my-3 mx-2">
            <div class="sbh-10 ts6 l-color targeting-sub-title">EXCLUDED</div>
            <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
          </div>`;
      }
    }
    if (tableConstructBody != "") {
      tableConstruct += `<table class="table table-borderless">`;
      tableConstruct += `<tbody>`;
      tableConstruct += tableConstructBody
      tableConstruct += `</tbody>`;
      tableConstruct += `</table>`;
    }
    return tableConstruct;
  }

  getGeoTableData(geoTableDetails: any) {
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
          <div class="d-flex align-items-center mx-2">
            <div class="sbh-10 ts6 l-color targeting-sub-title">CITY</div>
            <div class="t-12 op8 ${this.darkMode ? 'w-color' : 'd-color'}">${cityStr} </div>
          </div>`;
      }
      if (state) {
        geoTableHTML += `
          <div class="d-flex align-items-center mx-2">
            <div class="sbh-10 ts6 l-color targeting-sub-title">STATE</div>
            <div class="t-12 op8 ${this.darkMode ? 'w-color' : 'd-color'}">${state} </div>
          </div>`;
      }
      if (others) {
        geoTableHTML += `
          <div class="d-flex align-items-center mx-2">
            <div class="sbh-10 ts6 l-color targeting-sub-title">OTHERS</div>
            <div class="t-12 op8 ${this.darkMode ? 'w-color' : 'd-color'}">${others} </div>
          </div>`;
      }
    }
    return geoTableHTML;
  }

  getGenericPresetTableData(presetName: string, presetDetails: any, included = true, excluded = true, sendTableBody = false) {
    if (presetDetails?.hasOwnProperty('displayName')) {
      presetDetails.displayName = presetName.replace(/([a-z])([A-Z])/g, '$1 $2');
    }
    let tableContruct = ""
    let tableContructBody = ""
    if (included && excluded) {
      let includedPreset;
      let excludedPreset;
      let allowedPreset;
      let deniedPreset;
      let allowedAdUnits;
      let deniedAdUnits;
      let allowedPlacements;
      let videoPositions;
      let keyValue;
      let dayPart;
      let tagPart = {};
      let geoTargeting = {};
      let customNames = [];
      for (let key in presetDetails) {
        if(this.customDisplayName.length>0 && this.customDisplayName.includes(key)){
          customNames = presetDetails;
        } else if (key.includes('allowedCountries')) {
          geoTargeting['allowedCountries'] = presetDetails.allowedCountries;
        } else if (key.includes('allowedRegions')) {
          geoTargeting['allowedRegions'] = presetDetails.allowedRegions;
        } else if (key.includes('allowedCities')) {
          geoTargeting['allowedCities'] = presetDetails.allowedCities;
        } else if (key.includes('deniedCountries')) {
          geoTargeting['deniedCountries'] = presetDetails.deniedCountries;
        } else if (key.includes('deniedRegions')) {
          geoTargeting['deniedRegions'] = presetDetails.deniedRegions;
        } else if (key.includes('deniedCities')) {
          geoTargeting['deniedCities'] = presetDetails.deniedCities;
        } else if (key.includes('includedStates')) {
          geoTargeting['includedStates'] = presetDetails.includedStates;
        } else if (key.includes('includedCities')) {
          geoTargeting['includedCities'] = presetDetails.includedCities;
        } else if (key.includes('includedPincode')) {
          geoTargeting['includedPincode'] = presetDetails.includedPincode;
        } else if (key.includes('includedGender')) {
          geoTargeting['includedGender'] = presetDetails.includedGender;
        } else if (key.includes('includedAge')) {
          geoTargeting['includedAge'] = presetDetails.includedAge;
        } else if (key.includes('included')) {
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
        } else if (key.includes('targetedPositions')) {
          videoPositions = presetDetails[key];
        } else if (Array.isArray(presetDetails)) {
          if (presetName == "keyValueTargeting") {
            keyValue = presetDetails;
          }
        } else if (key.includes('timeZone')) {
          dayPart = presetDetails.dayParts;
        } else if (key.includes('timeZone')) {
          dayPart = presetDetails.dayParts;
        } else if (key.includes('allOf')) {
          tagPart['allOf'] = presetDetails.allOf;
        } else if (key.includes('atleastOneOf')) {
          tagPart['atleastOneOf'] = presetDetails.atleastOneOf;
        } else if (key.includes('noneOf')) {
          tagPart['noneOf'] = presetDetails.noneOf;
        }
      }
      if (customNames) {
          Object.keys(customNames).forEach(key => {
            if (Array.isArray(customNames[key]) && customNames[key].length > 0) {
              let displayName = key.toUpperCase();
              tableContructBody += `
              <div class="d-flex my-3 mx-2">
                <div class="sbh-10 ts6 l-color targeting-sub-title">${displayName}</div>
                <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${customNames[key].join(', ')} </div>
              </div>`;
            }
          })
      }
      if (includedPreset) {
        let presetList = []
        includedPreset.forEach(element => {
          presetList.push(element?.name ? element.name : element)
        });
        if (presetList?.length) {
          tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">INCLUDED</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (excludedPreset) {
        let presetList = []
        excludedPreset.forEach(element => {
          presetList.push(element?.name ? element.name : element)
        });
        if (presetList?.length) {
          tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">EXCLUDED</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (allowedAdUnits) {
        let presetList = []
        allowedAdUnits.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList?.length) {
          tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">ALLOWED AD UNITS</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (deniedAdUnits) {
        let presetList = []
        deniedAdUnits.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList?.length) {
          tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">DENIED AD UNITS</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (allowedPlacements) {
        let presetList = []
        allowedPlacements.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList?.length) {
          tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">ALLOWED PLACEMENTS</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (allowedPreset) {
        let presetList = []
        allowedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList?.length) {
          tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">ALLOWED</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (deniedPreset) {
        let presetList = []
        deniedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList?.length) {
          tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">DENIED</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (videoPositions) {
        let presetList = []
        videoPositions.forEach(element => {
          let podPositions = element.podPositions;
          let positionType = element.positionType?.name;
          if (podPositions && positionType) {
            podPositions.forEach(position => {
              presetList.push(positionType.toLowerCase() + ' is ' + position.name);
            });
          }
        });
        if (presetList?.length) {
          let videoPosText = (presetList.join(', ')).split(", ").join(",<br/>");
          tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">TARGETING</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto text-capitalize">${videoPosText} </div>
            </div>`;
        }
      }
      if (keyValue) {
        let presetList = [];
        let lastItem = keyValue.length;
        keyValue.forEach((keyValuePair, index) => {
          let sectionList = [];
          if (Array.isArray(keyValuePair)) {
            keyValuePair.map((el) => {
              let key = el.key.name;
              let relation = el.operator === 'IS_NOT' ? 'is not' : 'is';
              let valueText = '';
              let keyRel = key + ' ' + relation;
              el.values.forEach(value => {
                if (!valueText) {
                  valueText = value.name
                } else {
                  valueText = valueText + ',' + value.name;
                }
              });
              sectionList.push({ 'keyRel': keyRel, 'value': valueText });
            });
            if (lastItem !== index + 1 && lastItem > 1) {
              sectionList.push({ 'keyRel': '', 'value': '(OR)' });
            }
          }
          presetList.push(sectionList);
        });
        if (presetList?.length) {
          presetList.map((preset, index) => {
            let section = 'SECTION ' + (index + 1);
            tableContructBody += `<div class="sbh-10 ts6 l-color targeting-sub-title mx-2"> ${section} </div>`;
            preset.forEach(element => {
              tableContructBody += `
              <div class="d-flex my-3 mx-2">
                <div class="sbh-10 ts6 l-color targeting-sub-title text-capitalize"> ${element.keyRel} </div>
                <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto mb-0 text-capitalize">${element.value} </div>
              </div>`;
            });
          });
        }
      }
      if (dayPart) {
        let presetList = [];
        dayPart.forEach(value => {
          let data = [];
          let text = value.startTime !== 'EXCLUDE' ? value.startTime + ' - ' + value.endTime : '(Exclude)';
          let days = '';
          data.push(text);
          value.days.map((el, index) => {
            days = (value.days.length === index + 1) ? days.concat(el.name.toLowerCase()) : days.concat(el.name.toLowerCase() + ', ');
          });
          data.push(days);
          presetList.push(data);
        });
        if (presetList?.length) {
          presetList.map((preset, index) => {
            let targeting = 'Targeting ' + (index + 1);
            let timeText = preset[0];
            let dayPartText = preset[1];
            tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title"> ${targeting} </div>
              <div class = "d-flex flex-column">
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto mb-0 text-capitalize" >${timeText} </div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto mb-0 text-capitalize" >${dayPartText} </div>
              </div>
            </div>`;
          });
        }
      }
      if (tagPart) {
        Object.keys(tagPart).forEach(key => {
          let presetList = [];
          tagPart[key].forEach(element => {
            presetList.push(element.name)
          });
          if (presetList?.length) {
            tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">${((key.replace(/([A-Z])/g, " $1")).toUpperCase())}</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
          }
        });
      }
      if (geoTargeting) {
        Object.keys(geoTargeting).forEach(key => {
          let presetList = [];
          geoTargeting[key].forEach(element => {
            presetList.push(element.name)
          });
          const filteredArr = presetList.reduce((acc, current) => {
            const x = acc.find(item => item === current);
            if (!x) {
              return acc.concat([current]);
            } else {
              return acc;
            }
          }, []);
          if (filteredArr && filteredArr.length > 0) {
            tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">${((key.replace(/([A-Z])/g, " $1")).toUpperCase())}</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${filteredArr.join(', ')} </div>
            </div>`;
          }
        });
      }
      if (presetName == 'errors') {
        let presetErrors = '';
        for (const [key, value] of Object.entries(presetDetails)) {
          presetErrors += `<div class="d-flex my-3 mx-2"><div class="sbh-10 ts6 text-uppercase danger-color targeting-sub-title">${key}</div>
                  <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${value}</div></div>`
        }
        tableContructBody = presetErrors;
      }
    } else if (included && (excluded == false)) {
      let includedPreset = presetDetails.included;
      if (includedPreset) {
        let presetList = []
        includedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList?.length) {
          tableContructBody += `
            <div class="d-flex my-3 mx-2">
              <div class="sbh-10 ts6 l-color targeting-sub-title">${presetDetails.displayName}</div>
              <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${presetList.join(', ')} </div>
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
  
  getTrackerOptionsData(trackerDetails: any) {
    let trackersUrlPreset = ['darTracker','moat','ias','brandSafety','doubleVerify','hasThirdPartyTracker','hasClickThroughURL','hasImpressionsURL'];
    let trackerTableHTML = "";
    let trackerArray = [];
    if (trackerDetails?.subBrand) {
      trackerTableHTML += `
        <div class="d-flex my-3 mx-2">
          <div class="sbh-10 ts6 l-color targeting-sub-title">Sub Brand</div>
          <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${trackerDetails.subBrand} </div>
        </div>
        `;
    }
    if (trackerDetails?.estimatedReach) {
      trackerTableHTML += `
        <div class="d-flex my-3 mx-2">
          <div class="sbh-10 ts6 l-color targeting-sub-title">Estimated Reach</div>
          <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${trackerDetails.estimatedReach} </div>
        </div>
        `;
    }
    if (trackerDetails?.clickThroughURL) {
      trackerTableHTML += `
        <div class="d-flex my-3 mx-2">
          <div class="sbh-10 ts6 l-color targeting-sub-title">Landing Page URL</div>
          <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${trackerDetails.clickThroughURL} </div>
        </div>
        `;
    }
    trackersUrlPreset.forEach(tracker => {
      if (trackerDetails?.[tracker]) {
        trackerArray.push(tracker.charAt(0).toUpperCase() + tracker.slice(1));
      }
    });
    if (trackerArray.length) {
      trackerTableHTML += `
        <div class="d-flex my-3 mx-2">
          <div class="sbh-10 ts6 l-color targeting-sub-title">Tracker Options</div>
          <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${trackerArray.join(',')} </div>
        </div>
        `;
    }
    trackersUrlPreset.forEach(tracker => {
      if (trackerDetails?.[tracker]) {
        delete trackerDetails[tracker];
      }
    });
    if (trackerTableHTML) {
      this.table.push({
        'table': trackerTableHTML,
        'code': 'trackersUrl',
        'displayName': this.displayNameMap['trackersUrl']
      });
    }
    if (trackerDetails.hasOwnProperty('subBrand')) {
      delete trackerDetails.subBrand;
    }
    if (trackerDetails.hasOwnProperty('estimatedReach')) {
      delete trackerDetails.estimatedReach;
    }
    if (trackerDetails.hasOwnProperty('clickThroughURL')) {
      delete trackerDetails.clickThroughURL;
    }
    return trackerDetails;
  }

  setSummaryData(targetingDetails: any, type: string, customDisplayName = []) {
    if (targetingDetails?.[type + 'TargetingPresets']) {
      targetingDetails[type + 'TargetingPresets'].forEach((el: any) => {
        if (targetingDetails?.[el.type.code]) {
          if (!targetingDetails[el.type.code]?.[type]) {
            targetingDetails[el.type.code][type] = [];
          }
        } else {
          targetingDetails[el.type.code] = {};
          targetingDetails[el.type.code][type] = [];
        }
        if(customDisplayName.length>0){
          customDisplayName.forEach(()=>{
            targetingDetails[el.type.code][el.type.code] = [];
            targetingDetails[el.type.code][el.type.code].push(el.name);
          })
        }else{
          targetingDetails[el.type.code][type].push(el.name);
        }
      });

      delete targetingDetails[type + 'TargetingPresets'];
    }
    return targetingDetails;
  }

  getSummaryPaneData(summaryDetails: any) {
    this.table = [];
    let targetingDetails = Object.assign({}, summaryDetails)
    targetingDetails = this.getTrackerOptionsData(targetingDetails);
    targetingDetails = this.setSummaryData(targetingDetails, 'included', this.customDisplayName);
    targetingDetails = this.setSummaryData(targetingDetails, 'excluded');
    for (let key in targetingDetails) {
      if (['frequencyCapping', 'frequencyTargeting', 'lineItemFrequencyCaps'].includes(key)) {
        let newKey = (key == 'lineItemFrequencyCaps' ? 'frequencytable' : key);
        let frequencyTable = this.getFrequencyTable(targetingDetails[key]);
        if (frequencyTable) {
          this.table.push({
            'table': frequencyTable,
            'code': newKey,
            'displayName': this.displayNameMap[newKey]
          });
        }
      } else if (key === 'ipRules') {
        let ipRules = this.getIPRules(targetingDetails[key]);
        if (ipRules) {
          this.table.push({
            'table': ipRules,
            'code': key,
            'displayName': this.displayNameMap[key]
          });
        }
      } else if (key === 'userAgentRules') {
        let userAgent = this.getUserAgentTable(targetingDetails[key]);
        if (userAgent) {
          this.table.push({
            'table': userAgent,
            'code': key,
            'displayName': this.displayNameMap[key]
          });
        }
      } else if (key === 'custom_parameter_targeting') {
        for (let param in targetingDetails['custom_parameter_targeting']) {
          let temp = this.getCustomParameterTableData(targetingDetails['custom_parameter_targeting'][param]);
          if (temp) {
            this.table.push({
              'table': temp,
              'code': key,
              'displayName': this.displayNameMap[targetingDetails['custom_parameter_targeting'][param]['parameterName']]
            });
          }
        }
      } else if (key === "contentTargeting") {
        let contentTable = this.getContentTargetingTable(targetingDetails[key]);
        if (contentTable) {
          this.table.push({
            'table': contentTable,
            'code': key,
            'displayName': this.displayNameMap[key]
          });
        }      
      } else if (key === "geo") {
        var temp = this.getGeoTableData(targetingDetails[key]);
        if (temp) {
          this.table.push({
            "table": temp,
            "code": key,
            "displayName": this.displayNameMap[key]
          });
        }      
      } else if (key === "freeText" || key === 'free_text_targeting') {
        if (targetingDetails[key]) {
          var temp = `
          <div class="d-flex my-3 mx-2">
            <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${targetingDetails[key]} </div>
          </div>
          `;
          if (temp) {
            this.table.push({
              "table": temp,
              "code": 'comments',
              "displayName": this.displayNameMap[key]
            });
          }
        }
      } else if (key === 'gender_targeting') {
        if (targetingDetails[key]) {
          var temp = `
          <div class="d-flex my-3 mx-2">
            <div class="t-12 ${this.darkMode ? 'w-color' : 'd-color'} op8 overflow-auto">${targetingDetails[key].map(el => el.name).join(',')} </div>
          </div>
          `;
          if (temp) {
            this.table.push({
              "table": temp,
              "code": 'comments',
              "displayName": this.displayNameMap[key]
            });
          }
        }
      } else if (key === "details") {
        if (targetingDetails[key]?.length) {
          targetingDetails[key].forEach((element: any, index: number) => {
            let creativeTable = this.getTableFormat(element);
            if (creativeTable) {
              this.table.push({
                "table": creativeTable,
                "code": key,
                "displayName": 'Creative ' + (index + 1)
              });
            }
          });
        }
      } else if (key != 'age_gender') {
        let temp = this.getGenericPresetTableData(key, targetingDetails[key]);
        let index = this.table.findIndex(ele => ele['displayName'] == this.displayNameMap[key]);
        if (index > -1 && temp) {
          this.table[index]['table'] = this.table[index]['table'] + temp;
        } else if (temp) {
          this.table.push({
            'table': temp,
            'code': key,
            'displayName': this.displayNameMap[key]
          });
        }
      }
    }
    this.isOpenStates = Array(this.table.length).fill(true);
    this.targetingCount.emit(this.table.length);
    this.sortAccordingToTabMenuOrder();
    this.cdr.detectChanges();
  }

  sortAccordingToTabMenuOrder() {
    if (this.order?.length) {
      for (let menu of this.table) {
        let item = this.order.find(item => item['code'] === menu['code']);
        if (item) {
          menu['orderingNumber'] = item['orderingNumber']
        }
      }
      this.table = this.table.sort((a, b) => a['orderingNumber'] - b['orderingNumber']);
    }
  }

  toggleChevron(isOpen: boolean, i: number) {
    this.isOpenStates[i] = isOpen;
  }

  closeSummary() {
    this.modalService.hide(25);
  }
}
