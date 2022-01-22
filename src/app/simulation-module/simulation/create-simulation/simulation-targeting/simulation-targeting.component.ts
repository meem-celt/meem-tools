import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-simulation-targeting',
  templateUrl: './simulation-targeting.component.html',
  styleUrls: ['./simulation-targeting.component.scss']
})
export class SimulationTargetingComponent implements OnInit {
  @Input() targetingData = {};
  @Input() targetingType: string = 'goal';
  @Input() submit;
  @Input() tabMeta;
  @Input() isSimulationTargeting = false;
  @Input() simulationTargetingData;
  targetingId;
  activePresetType;
  allFormConfigurations;
  form;
  formValues;
  activeTabName;

  goalDetails = {};
  dataCountStates = {};
  summaryData = [];
  loaded = false;

  constructor(private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) {
    this.dataShare.getSimulationTargetingData().subscribe(res => {
      if (res) {
        this.targetingId = res['targetingId'];
        this.activePresetType = res['activePresetType'];
        this.allFormConfigurations = res['allFormConfigurations'];
        this.form = res['form']
        this.formValues = res['formValues']
        this.activeTabName = res['activeTabName'];
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.simulationTargetingData && changes.simulationTargetingData.currentValue !== undefined) {
      this.getSummaryPaneData(changes.simulationTargetingData.currentValue);
    }
  }

  ngOnInit(): void {
    this.loaded = true;
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  onTabSelect(code, name) {
    this.dataShare.toggleTargetingTabSelected({ 'code': code, 'name': name });
  }

  isTabActive(formName) {
    return formName.includes(this.activeTabName);
  }

  isShowTabRequired(formName) {
    return this.allFormConfigurations[formName] && this.allFormConfigurations[formName][0] && this.allFormConfigurations[formName][0].meta && this.allFormConfigurations[formName][0].meta['showIsRequired'];
  }

  getActiveTab() {
    return this.activePresetType.filter(el => el.code === this.activeTabName)[0];
  }

  getContentTargetingTable(contentTableDetails) {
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

    this.dataCountStates['contentTargeting'] = Number(includedContent) + Number(excludedContent);
    if (includedContent) {
      let presetList = []
      includedContent.forEach(element => {
        presetList.push(element.journeyPathString)
      });
      if (presetList && presetList.length > 0) {
        contentTableHTML += `
          <div class="row my-3 d-flex flex-row">
            <div class="col-5 sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">INCLUDED</div>
            <div class="col-7">
              ${presetList.map(item => `<div class="t-12 mb-2 d-color op8 overflow-auto tag">${item}</div>`).join('')}
            </div>
          </div>`;
      }
    }

    if (excludedContent) {
      let presetList = []
      excludedContent.forEach(element => {
        presetList.push(element.journeyPathString)
      });
      if (presetList && presetList.length > 0) {
        contentTableHTML += `
          <div class="row my-3 d-flex flex-row">
            <div class="col-5 sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">EXCLUDED</div>
            <div class="col-7">
              ${presetList.map(item => `<div class="t-12 mb-2 d-color op8 overflow-auto tag">${item}</div>`).join('')}
            </div>
          </div>`;
      }
    }
    return contentTableHTML;
  }

  getFrequencyTable(frequencytableDetails, key) {
    // Creates a display format for the frequencytable
    let frequencyTableHTML = "";
    let frequencySelected = [];
    frequencytableDetails.forEach(element => {
      let frequencyString = "";
      let timeUnit = element.timeUnit;
      if (typeof timeUnit === "object" && timeUnit.hasOwnProperty('name')) {
        timeUnit = timeUnit.name;
      }
      frequencyString = element.impressions + " per " + timeUnit;
      frequencySelected.push(frequencyString);
    });
    if (frequencySelected.length > 0) {
      this.dataCountStates[key] = frequencySelected.length;
      frequencyTableHTML += `
      <div class="d-flex my-3 flex-row">
        <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">CAP</div>
        <div class="t-12 d-color op8 overflow-auto">${frequencySelected.join(", ")} </div>
      <div>
      `;
    }
    return frequencyTableHTML;
  }

  getIPRules(ipRulesDetails, key) {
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
    this.dataCountStates[key] = Number(ipRulesAllowed) + Number(ipRulesDenied);
    if (ipRulesAllowed.length > 0) {
      ipRulesTableHTML += `
          <div class="d-flex my-3 flex-row">
            <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">ALLOW</div>
            <div class="t-12 d-color op8 overflow-auto">${ipRulesAllowed.join(", ")} </div>
          </div>
          `;
    }
    if (ipRulesDenied.length > 0) {
      ipRulesTableHTML += `
          <div class="d-flex my-3 flex-row">
            <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">DENY</div>
            <div class="t-12 d-color op8 overflow-auto">${ipRulesDenied.join(", ")} </div>
          </div>
          `;
    }
    return ipRulesTableHTML;
  }

  getUserAgentRules(userAgentRulesDetails, key) {
    // Creates a display format for the user agent rules
    let userAgentRulesTableHTML = "";
    let userAgentsAllowed = [];
    let userAgentsDenied = [];
    userAgentRulesDetails.forEach(element => {
      if (element.access === 'Allow') {
        let str = `${element.browser.name}(${element.os.name})`
        userAgentsAllowed.push(str);
      } else {
        let str = `${element.browser.name}(${element.os.name})`
        userAgentsDenied.push(str);
      }
    });
    this.dataCountStates[key] = Number(userAgentsAllowed) + Number(userAgentsDenied);
    if (userAgentsAllowed.length > 0) {
      userAgentRulesTableHTML += `
      <div class="d-flex my-3 flex-row">
        <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">ALLOW</div>
        <div class="t-12 d-color op8 overflow-auto">${userAgentsAllowed.join(", ")} </div>
      </div>
      `;
    }
    if (userAgentsDenied.length > 0) {
      userAgentRulesTableHTML += `
      <div class="d-flex my-3 d-flex flex-row">
        <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">DENY</div>
        <div class="t-12 d-color op8 overflow-auto">${userAgentsDenied.join(", ")} </div>
      </div>
      `;
    }
    return userAgentRulesTableHTML;
  }

  getCustomParameterTableData(presetDetails, key) {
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
    });
    this.dataCountStates[key] = Number(includedPreset) + Number(excludedPreset);
    if (includedPreset) {
      let presetList = []
      includedPreset.forEach(element => {
        presetList.push(element['name'] ? element['name'] : element['value'])
      });
      if (presetList && presetList.length > 0) {
        tableConstructBody += `
          <div class="d-flex my-3 flex-row">
            <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">INCLUDED</div>
            <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
          </div>`;
      }
    }
    if (excludedPreset) {
      let presetList = []
      excludedPreset.forEach(element => {
        presetList.push(element['name'] ? element['name'] : element['value'])
      });
      if (presetList && presetList.length > 0) {
        tableConstructBody += `
          <div class="d-flex my-3 flex-row">
            <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">EXCLUDED</div>
            <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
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

  getGenericPresetTableData(presetName, presetDetails, included = true, excluded = true, sendTableBody = false) {
    if (presetDetails.hasOwnProperty('displayName')) {
      presetDetails.displayName = presetName.replace(/([a-z])([A-Z])/g, '$1 $2');
    }
    let tableContruct = ""
    let tableContructBody = ""
    let count = 0;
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
      for (let key in presetDetails) {
        if (key.includes('allowedCountries')) {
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
      if (includedPreset) {
        let presetList = []
        includedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">INCLUDED</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (excludedPreset) {
        let presetList = []
        excludedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">EXCLUDED</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (allowedAdUnits) {
        let presetList = []
        allowedAdUnits.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">ALLOWED AD UNITS</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (deniedAdUnits) {
        let presetList = []
        deniedAdUnits.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">DENIED AD UNITS</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (allowedPlacements) {
        let presetList = []
        allowedPlacements.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">ALLOWED PLACEMENTS</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (allowedPreset) {
        let presetList = []
        allowedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">ALLOWED</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (deniedPreset) {
        let presetList = []
        deniedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">DENIED</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
      if (videoPositions) {
        let presetList = []
        videoPositions.forEach(element => {
          if (element && element.podPositions && element.positionType) {
            let podPositions = element.podPositions;
            let positionType = element.positionType.name;
            podPositions.forEach(position => {
              presetList.push(positionType.toLowerCase() + ' is ' + position.name);
            });
          }
        });
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          let videoPosText = (presetList.join(', ')).split(", ").join(",<br/>");
          tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">TARGETING</div>
              <div class="t-12 d-color op8 overflow-auto text-capitalize">${videoPosText} </div>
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
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          presetList.map((preset, index) => {
            let section = 'SECTION ' + (index + 1);
            tableContructBody += `<div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0"> ${section} </div>`;
            preset.forEach(element => {
              tableContructBody += `
              <div class="d-flex my-3 flex-row">
                <div class="sbh-10 ts6 l-color targeting-sub-title text-capitalize  text-nowrap col-6 px-0"> ${element.keyRel} </div>
                <div class="t-12 d-color op8 overflow-auto mb-0 text-capitalize">${element.value} </div>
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
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          presetList.map((preset, index) => {
            let targeting = 'Targeting ' + (index + 1);
            let timeText = preset[0];
            let dayPartText = preset[1];
            tableContructBody += `
            <div class="d-flex my-3">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0"> ${targeting} </div>
              <div class = "d-flex flex-column">
              <div class="t-12 d-color op8 overflow-auto mb-0 text-capitalize" >${timeText} </div>
              <div class="t-12 d-color op8 overflow-auto mb-0 text-capitalize" >${dayPartText} </div>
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
          if (presetList && presetList.length > 0) {
            count += presetList.length;
            tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">${((key.replace(/([A-Z])/g, " $1")).toUpperCase())}</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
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
            count += filteredArr.length;
            tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">${((key.replace(/([A-Z])/g, " $1")).toUpperCase())}</div>
              <div class="t-12 d-color op8 overflow-auto">${filteredArr.join(', ')} </div>
            </div>`;
          }
        });
      }
    }
    else if (included && (excluded == false)) {
      let includedPreset = presetDetails.included;
      if (includedPreset) {
        let presetList = []
        includedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          count += presetList.length;
          tableContructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">${presetDetails.displayName}</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
        }
      }
    }
    this.dataCountStates[presetName] = count;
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

  getSummaryPaneData(goalDetails, key?) {
    if (key && goalDetails[key]) {
      switch (key) {
        case ('frequencyCapping'):
        case ('frequencyTargeting'):
          let frequencyTable = this.getFrequencyTable(goalDetails[key], key);
          return frequencyTable ? frequencyTable : '';

        case ('ipRules'):
          let ipRules = this.getIPRules(goalDetails[key], key);
          return ipRules ? ipRules : '';

        case ('userAgentRules'):
          let userAgentRules = this.getUserAgentRules(goalDetails[key], key);
          return userAgentRules ? userAgentRules : '';
        case ('custom_parameter_targeting'):
          let table = [];
          for (let param in goalDetails['custom_parameter_targeting']) {
            let temp = this.getCustomParameterTableData(goalDetails['custom_parameter_targeting'][param], key);
            if (temp) {
              let displayName = goalDetails['custom_parameter_targeting'][param]['parameterName'].split('acp.')[1];
              displayName = displayName.charAt(0).toUpperCase() + displayName.slice(1);
              table.push(temp);
            }
          }
          return;
        case ('contentTargeting'):
          let contentTable = this.getContentTargetingTable(goalDetails[key]);
          let data = '';
          if (!contentTable) {
            data = this.getGenericPresetTableData(key, goalDetails[key]);
          }
          return contentTable ? contentTable : data;

        default:
          return this.getGenericPresetTableData(key, goalDetails[key]) ? this.getGenericPresetTableData(key, goalDetails[key]) : '';

      }
    };

  }

}
