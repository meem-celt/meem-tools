import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-simulation-targeting',
  templateUrl: './simulation-targeting.component.html',
  styleUrls: ['./simulation-targeting.component.scss']
})
export class SimulationTargetingComponent implements OnInit {
  @Input() targetingData = {};
  @Input() targetingType;
  @Input() submit;
  @Input() tabMeta;
  @Input() isSimulationTargeting = false;
  @Input() simulationTargetingData;
  @Input() id;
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
  dimension;
  adServer;

  constructor(private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) {
    this.dataShare.getSimulationTargetingData().subscribe(res => {
        this.targetingId = res && res['targetingId'] ? res['targetingId'] : '';
        this.activePresetType = res && res['activePresetType'] ? res['activePresetType'] : '';
        this.allFormConfigurations = res && res['allFormConfigurations'] ? res['allFormConfigurations'] : '';
        this.form = res && res['form'] ? res['form'] : '';
        this.formValues = res && res['formValues'] ? res['formValues'] : '';
        this.activeTabName = res && res['activeTabName'] ? res['activeTabName'] : '';
        if (res['reloadTargeting']) {
          this.dataCountStates = {};
        }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.simulationTargetingData && changes.simulationTargetingData.currentValue !== undefined) {
      let data = JSON.parse(sessionStorage.getItem('simulationWizard'));
      if (this.tabMeta.hasOwnProperty('lookUpKey') && this.tabMeta['lookUpKey'] ) {
        const lookupKey = this.tabMeta['lookUpKey'];
        this.dimension = data[lookupKey];
        this.adServer = data?.['server']?.['name'] ? data['server']['name'] : '';
        switch (data[lookupKey]) {
          case ('Inventory'):
            this.setLineItemSummaryTargetingData(changes.simulationTargetingData.currentValue);
            return;
          case ('Goal'):
          case ('Campaign'):
            this.getSummaryPaneData(changes.simulationTargetingData.currentValue);
            return;
        }
      }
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
          <div class="d-flex my-3 d-flex flex-row">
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
          <div class="d-flex my-3 d-flex flex-row">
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
      if (element.access === 'Allow' && element.browser && element.os) {
        let str = `${element.browser.name}(${element.os.name})`
        userAgentsAllowed.push(str);
      } else {
        if (element.browser && element.os) {
          let str = `${element.browser.name}(${element.os.name})`
          userAgentsDenied.push(str);
        }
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

  setGoalTargetingHTML(targetingData, tableConstructBody, header) {
    let presetList = [];
    targetingData.forEach(element => {
      presetList.push(element.name)
    });
    if (presetList && presetList.length > 0) {
      tableConstructBody += `
        <div class="d-flex my-3 flex-row">
          <div class="sbh-10 ts6 l-color targeting-sub-title text-wrap col-6 px-0">${header}</div>
          <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
        </div>`;
    }
    return tableConstructBody;
  }

  getGenericPresetTableData(presetName, presetDetails, included = true, excluded = true, sendTableBody = false) {
    if (presetDetails.hasOwnProperty('displayName')) {
      presetDetails.displayName = presetName.replace(/([a-z])([A-Z])/g, '$1 $2');
    }
    let tableContruct = "";
    let tableConstructBody = "";
    let count = 0;
    if (included && excluded) {
      let keyValue;
      let dayPart;
      let tagPart = {};
      let geoTargeting = {};
      let targetingDataDict = {};
      let mappingTargetingKeys = {
        'included': 'includedPreset',
        'excluded': 'excludedPreset',
        'allowedAdUnits': 'allowedAdUnits',
        'allowedPlacements': 'allowedPlacements',
        'deniedAdUnits': 'deniedAdUnits',
        'allowed': 'allowedPreset',
        'denied': 'deniedPreset',
        'targetedPositions': 'videoPositions',
        'allOf': 'allOf',
        'atleastOneOf': 'atleastOneOf',
        'noneOf': 'noneOf',
        'include_contents' : 'include_contents',
        'exclude_contents' : 'exclude_contents',
        'include_content_bundles' : 'include_content_bundles',
        'exclude_content_bundles' : 'exclude_content_bundles'
      }
      for (let key in presetDetails) {
        const geoKeys = ['allowedCountries', 'allowedRegions', 'allowedCities', 'deniedCountries', 'deniedRegions', 'deniedCities'];
        geoKeys.forEach(geoKey => {
          if (key.includes(geoKey)) {
            this.setGeoTargetingDataDict(key, geoTargeting, presetDetails);
          }
        });

        Object.keys(mappingTargetingKeys).forEach(dictKey => {
          if ((key === 'allOf' || key === 'atleastOneOf' || key === 'noneOf')) {
            tagPart[mappingTargetingKeys[key]] = presetDetails[key];
          } else if (key === 'allowedAdUnits' || key === 'allowedPlacements' || key === 'deniedAdUnits') {
            targetingDataDict[mappingTargetingKeys[key]] = presetDetails[key];
          } else if ((key.includes(dictKey) || key === dictKey) &&
            (key !== 'allowedAdUnits' && key !== 'allowedPlacements' && key !== 'deniedAdUnits')) {
            targetingDataDict[mappingTargetingKeys[dictKey]] = presetDetails[key];
          }
        });

        if (Array.isArray(presetDetails)) {
          if (presetName == "keyValueTargeting") {
            keyValue = presetDetails;
          }
        }

        if (key.includes('timeZone')) {
          dayPart = presetDetails.dayParts;
        }
      }

      if (targetingDataDict['includedPreset']) {
        count += targetingDataDict['includedPreset'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['includedPreset'], tableConstructBody, 'INCLUDED');
      }
      if (targetingDataDict['excludedPreset']) {
        count += targetingDataDict['excludedPreset'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['excludedPreset'], tableConstructBody, 'EXCLUDED');
      }
      if (targetingDataDict['allowedAdUnits']) {
        count += targetingDataDict['allowedAdUnits'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['allowedAdUnits'], tableConstructBody, 'ALLOWED AD UNITS');
      }
      if (targetingDataDict['deniedAdUnits']) {
        count += targetingDataDict['deniedAdUnits'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['deniedAdUnits'], tableConstructBody, 'DENIED AD UNITS');
      }
      if (targetingDataDict['allowedPlacements']) {
        count += targetingDataDict['allowedPlacements'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['allowedPlacements'], tableConstructBody, 'ALLOWED PLACEMENTS');
      }
      if (targetingDataDict['allowedPreset']) {
        count += targetingDataDict['allowedPreset'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['allowedPreset'], tableConstructBody, 'ALLOWED');
      }
      if (targetingDataDict['deniedPreset']) {
        count += targetingDataDict['deniedPreset'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['deniedPreset'], tableConstructBody, 'DENIED');
      }
      if (targetingDataDict['include_contents']) {
        count += targetingDataDict['include_contents'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['include_contents'], tableConstructBody, 'INCLUDE');
      }
      if (targetingDataDict['exclude_contents']) {
        count += targetingDataDict['exclude_contents'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['exclude_contents'], tableConstructBody, 'EXCLUDE');
      }
      if (targetingDataDict['include_content_bundles']) {
        count += targetingDataDict['include_content_bundles'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['include_content_bundles'], tableConstructBody, 'INCLUDED CONTENT BUNDLES');
      }
      if (targetingDataDict['exclude_content_bundles']) {
        count += targetingDataDict['exclude_content_bundles'].length;
        tableConstructBody = this.setGoalTargetingHTML(targetingDataDict['exclude_content_bundles'], tableConstructBody, 'EXCLUDED CONTENT BUNDLES');
      }

      if (targetingDataDict['videoPositions']) {
        let presetList = []
        targetingDataDict['videoPositions'].forEach(element => {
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
          tableConstructBody += `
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
            tableConstructBody += `<div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0"> ${section} </div>`;
            preset.forEach(element => {
              tableConstructBody += `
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
            if(el) {
              if(el.name) {
                days = (value.days.length === index + 1) ? days.concat(el.name.toLowerCase()) : days.concat(el.name.toLowerCase() + ', ');
              } else {
                days = (value.days.length === index + 1) ? days.concat(el.toLowerCase()) : days.concat(el.toLowerCase() + ', ');
              }
            }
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
            tableConstructBody += `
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
          if (tagPart[key]) {
            tagPart[key].forEach(element => {
              presetList.push(element.text_format ? element.text_format : element.name)
            });
          }
          if (presetList && presetList.length > 0) {
            count += presetList.length;
            tableConstructBody += `
            <div class="d-flex my-3 flex-row">
              <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">${((key.replace(/([A-Z])/g, " $1")).toUpperCase())}</div>
              <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
            </div>`;
          }
        });
      }
      if (geoTargeting) {
        tableConstructBody = '';
        Object.keys(geoTargeting).forEach(key => {
          let presetList = [];
          if (geoTargeting[key]) {
            geoTargeting[key].forEach(element => {
              presetList.push(element.name)
            });
          }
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
            tableConstructBody += `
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
        count += includedPreset.length;
        tableConstructBody = this.setGoalTargetingHTML(includedPreset, tableConstructBody, presetDetails.displayName);
      }
    }
    this.dataCountStates[presetName] = count;
    if (sendTableBody) {
      return tableConstructBody;
    }
    if (tableConstructBody != "") {
      tableContruct += `<table class="table table-borderless">`;
      tableContruct += `<tbody>`;
      tableContruct += tableConstructBody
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
        case ('frequencytable'):  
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
              displayName = displayName ? displayName.charAt(0).toUpperCase() + displayName.slice(1)  : "-";
              table.push(temp);
            }
          }
          return;
        case ('contentTargeting'):
          return this.getContentTargetingTable(goalDetails[key]);;
        default:
          return this.getGenericPresetTableData(key, goalDetails[key]) ? this.getGenericPresetTableData(key, goalDetails[key]) : '';

      }
    } if (goalDetails?.['ipTargeting']?.['ipRules'] && key === 'ipRules') {
      let ipRules = this.getIPRules(goalDetails['ipTargeting']['ipRules'], key);
      return ipRules ? ipRules : '';
    } if (goalDetails?.['userAgentTargeting']?.['userAgentRules'] && key === 'userAgentRules') {
      let userAgentRules = this.getUserAgentRules(goalDetails['userAgentTargeting']['userAgentRules'], key);
      return userAgentRules ? userAgentRules : '';
    } else {
      const custom_parameter_targeting = goalDetails['custom_parameter_targeting'];
      if(custom_parameter_targeting) {
        let custom_parameter_map = {
          "titleTargeting" : "acp.title",
          "seasonTargeting" : "acpSeason",
          "packageTargeting" : "acp.package",
          "productTargeting" : "acp.product",
          "platformTargeting": "acp.platform"
        }
        if(custom_parameter_map[key] || key) {
          let value = goalDetails['custom_parameter_targeting'].filter(el => el.parameterName === custom_parameter_map[key] || el.parameterName === key);
          if(value && value[0]) {
            let temp = this.getCustomParameterTableData(value[0], key);
            return temp;
          }
        }
      }
    }
  }

  setGeoTargetingDataDict(key, targeting, presetDetails) {
    targeting[key] = presetDetails[key];
  }

  // line item targeting  summary
  setLineItemSummaryData(summarydata, activePresets, lineItemDetails, dataType) {
    summarydata.forEach(element => {
      if(element && element.type && element.type.code) {
        if (lineItemDetails[element.type.code]) {
          if (lineItemDetails[element.type.code][dataType]) {
            lineItemDetails[element.type.code][dataType].push(element.name);
          } else {
            lineItemDetails[element.type.code][dataType] = [];
            lineItemDetails[element.type.code][dataType].push(element.name);
          }
        } else {
          let summary = {
            "displayName": element.type.name,
            "key": element.type.code,
          }
          summary[dataType] = [element.name];
          lineItemDetails[element.type.code] = summary;
        }
      }
    });
    return lineItemDetails;
  }

  setLineItemSummaryTargetingData(lineItemData) {
    if (lineItemData) {
      let activePresets = [];
      let lineItemDetails = {};
      if(lineItemData?.includedTargetingPresets) {
        this.setLineItemSummaryData(lineItemData.includedTargetingPresets, activePresets, lineItemDetails, 'included');
        this.setLineItemSummaryData(lineItemData.excludedTargetingPresets, activePresets, lineItemDetails, 'excluded');
      }
      
      if (lineItemData?.['lineItemFrequencyCaps']) {
        lineItemDetails['frequencytable'] = lineItemData['lineItemFrequencyCaps'];
      }
      
      this.simulationTargetingData = lineItemDetails;
    }
  }

  setGeoTableHTML(header, value) {
    let geoTableHTML = `
          <div class="d-flex my-3 flex-row">
            <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">${header}</div>
            <div class="t-12 d-color op8 overflow-auto">${value} </div>
          </div>`;
    return geoTableHTML;
  }

  getGeoTableData(geoTableDetails) {
    var geoTableHTML = "";
    var includedPreset = geoTableDetails.included;
    var excludedPreset = geoTableDetails.excluded;
    var cityStr = "";
    var state = "";
    var others = "";
    var tempList = []
    let count = 0;
    if (includedPreset) {
      tempList = []
      if (includedPreset && includedPreset.length > 0) {
        count += includedPreset.length;
        others += `<span class="text-12 text-success">${includedPreset.join(", ")}</span>`
      }
      if (includedPreset.city && includedPreset.city.length > 0) {
        includedPreset.city.forEach(element => {
          tempList.push(element.name)
        });
        count += tempList.length;
        cityStr += `<span class="text-12 text-success">${tempList.join(", ")}</span>`
      }
      if (includedPreset.state && includedPreset.state.length > 0) {
        tempList = []
        includedPreset.state.forEach(element => {
          tempList.push(element.name)
        });
        count += tempList.length;
        state += `<span class="text-12 text-success">${tempList.join(", ")}</span>`
      }
      if (includedPreset.others && includedPreset.others.length > 0) {
        tempList = []
        includedPreset.others.forEach(element => {
          tempList.push(element.name)
        });
        count += tempList.length;
        others += `<span class="text-12 text-success">${tempList.join(", ")}</span>`
      }
    }
    if (excludedPreset) {
      if (excludedPreset && excludedPreset.length > 0) {
        count += excludedPreset.length;
        others += ` | <span class="text-12 text-danger">${excludedPreset.join(", ")}</span>`
      }
      if (excludedPreset.city && excludedPreset.city.length > 0) {
        tempList = []
        excludedPreset.city.forEach(element => {
          tempList.push(element.name)
        });
        count += tempList.length;
        cityStr += cityStr.length > 0 ? ' | ' : '';
        cityStr += `<span class="text-12 text-danger">${tempList.join(", ")}</span>`
      }
      if (excludedPreset.state && excludedPreset.state.length > 0) {
        tempList = []
        excludedPreset.state.forEach(element => {
          tempList.push(element.name)
        });
        count += tempList.length;
        state += state.length > 0 ? ' | ' : '';
        state += `<span class="text-12 text-danger"> ${tempList.join(", ")}</span>`
      }
      if (excludedPreset.others && excludedPreset.others.length > 0) {
        tempList = []
        excludedPreset.others.forEach(element => {
          tempList.push(element.name)
        });
        count += tempList.length;
        others += others.length > 0 ? ' | ' : '';
        others += `<span class="text-12 text-danger"> ${tempList.join(", ")}</span>`
      }
    }
    if (cityStr || state || others) {
      if (cityStr) {
        geoTableHTML += this.setGeoTableHTML('CITY', cityStr);
      }
      if (state) {
        geoTableHTML += this.setGeoTableHTML('STATE', state);
      }
      if (others) {
        geoTableHTML += this.setGeoTableHTML('OTHERS', others);
      }
    }
    this.dataCountStates['geo'] = count;
    return geoTableHTML;
  }

  setLineItemTargetingHTML(presetList, displayName, tableConstructBody) {
    if (presetList && presetList.length > 0) {
      tableConstructBody = `
      <div class="d-flex my-3 flex-row">
      <div class="sbh-10 ts6 l-color targeting-sub-title text-nowrap col-6 px-0">${displayName}</div>
      <div class="t-12 d-color op8 overflow-auto">${presetList.join(', ')} </div>
      </div>`;
    }
    return tableConstructBody;
  }

  getLineItemGenericPresetTableData(presetDetails, included = true, excluded = true, activePresetType) {
    presetDetails.displayName = presetDetails.displayName;
    var tableContructBody = "";
    let count = 0;
    if (included && excluded) {
      var includedPreset = presetDetails.included;
      var excludedPreset = presetDetails.excluded;
      var otherPreset = presetDetails[presetDetails.displayName];
      if (includedPreset) {
        count += includedPreset.length;
        tableContructBody += this.setLineItemTargetingHTML(includedPreset, 'INCLUDED', tableContructBody);
      }
      if (excludedPreset) {
        count += excludedPreset.length;
        tableContructBody += this.setLineItemTargetingHTML(excludedPreset, 'EXCLUDED', tableContructBody);
      }
      if (otherPreset) {
        count += otherPreset.length;
        tableContructBody += this.setLineItemTargetingHTML(otherPreset, presetDetails.displayName, tableContructBody);
      }
    }
    else if (included && (excluded == false)) {
      var includedPreset = presetDetails.included;
      if (includedPreset) {
        count += includedPreset.length;
        tableContructBody += this.setLineItemTargetingHTML(includedPreset, presetDetails.displayName, tableContructBody);
      }
    }
    this.dataCountStates[activePresetType] = count;
    return tableContructBody;
  }

  getLineItemSummaryPaneData(lineItemDetails, activePresetType) {
    let presetRelatedData = lineItemDetails[activePresetType];
    let activePresetHTML = '';
    switch (activePresetType) {
      case ('frequencytable'):
        if (presetRelatedData) {
          activePresetHTML = this.getSummaryPaneData(lineItemDetails, activePresetType);
        }
        return activePresetHTML;
      case ('geo'):
        if (presetRelatedData) {
          activePresetHTML = this.getGeoTableData(presetRelatedData);
        }
        return activePresetHTML;
      case ('age_gender'):
        if(lineItemDetails && lineItemDetails['age'] && !lineItemDetails['age']['displayName']) {
          lineItemDetails['age']['displayName'] = 'Age';
        }
        if(lineItemDetails && lineItemDetails['gender'] && !lineItemDetails['gender']['displayName']) {
          lineItemDetails['gender']['displayName'] = 'Gender';
        }
        let data = [lineItemDetails['age'], lineItemDetails['gender']];
        data.forEach(element => {
          if (element) {
            activePresetHTML += this.getLineItemGenericPresetTableData(element, true, false, 'age_gender')
          }
        });
        return activePresetHTML;
      default:
        if (presetRelatedData) {
          let activePresetHTML = this.getLineItemGenericPresetTableData(presetRelatedData, true, true, activePresetType);
          return activePresetHTML;
        }
    }
  }
  
}

