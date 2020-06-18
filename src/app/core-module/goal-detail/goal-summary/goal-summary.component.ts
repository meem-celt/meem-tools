import { Component, OnInit, Input, HostListener, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-goal-summary',
  templateUrl: './goal-summary.component.html',
  styleUrls: ['./goal-summary.component.scss']
})
export class GoalSummaryComponent {
  lineItemDetails: any;
  activePresets: JSON;
  table: Array<{}>;
  isOpenStates = {};
  @Input() header = "";
  @Input() id: number;
  @Input() change: number;
  summaryData = []
  activePresetType = ["sbu", "language", "geo", "content_title", "age_gender", "frequencytable"];
  constructor(private service: ApiService,
    private dataShare: DataShareService) { }

  ngOnChanges(changes: SimpleChanges) {
    this.service.getGoalSummaryData(this.id).subscribe(result => {
      if (result.frequencyCap && (Object.keys(result.frequencyCap).length !== 0)) {
        this.summaryData.push({ displayName: "Frequency Cap", key: "frequencytable", 'included': { 'timeUnit': result.frequencyCap } });
      } else if (result.geoTargetingDetail && (Object.keys(result.geoTargetingDetail).length !== 0)) {
        this.summaryData.push({ displayName: "Geography", key: "geo", 'included': result.geoTargetingDetail });
      }
      this.getSummaryPaneData(this.activePresetType, this.summaryData);
      for (let i = 0; i < this.table.length; i++) {
        this.isOpenStates[i] = true;
      }
    });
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
    if (frequencytableDetails.included) {
      frequencytableDetails.included.timeUnit.forEach(element => {
        var frequencyString = ""
        frequencyString = element;
        frequencySelected.push(frequencyString);
      });
    }
    frequencyTableHTML += `<table class="table table-borderless">`;
    frequencyTableHTML += `<tbody>`;
    frequencyTableHTML += `<tr>`;
    frequencyTableHTML += `<td class="sbh-10 tr-title">CAP</td>`;
    frequencyTableHTML += `<td class="text-12">${frequencySelected.join(", ")}</td>`;
    frequencyTableHTML += `</tr>`;
    frequencyTableHTML += `</tbody>`;
    frequencyTableHTML += `</table>`;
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
        cityStr += ` | <span class="text-12 text-danger">${tempList.join(", ")}</span>`
      }
      if (excludedPreset.state && excludedPreset.state.length > 0) {
        tempList = []
        excludedPreset.state.forEach(element => {
          tempList.push(element.name)
        });
        state += ` | <span class="text-12 text-danger">, ${tempList.join(", ")}</span>`
      }
      if (excludedPreset.others && excludedPreset.others.length > 0) {
        tempList = []
        excludedPreset.others.forEach(element => {
          tempList.push(element.name)
        });
        others += ` | <span class="text-12 text-danger">, ${tempList.join(", ")}</span>`
      }
    }

    if (cityStr || state || others) {
      geoTableHTML += `<table class="table table-borderless">`;
      geoTableHTML += `<tbody>`;
      if (cityStr) {
        geoTableHTML += `<tr>`
        geoTableHTML += `<td class="sbh-12 tr-title">CITY</td>`;
        geoTableHTML += `<td>${cityStr}</td>`;
        geoTableHTML += `</tr>`

      }
      if (state) {
        geoTableHTML += `<tr>`
        geoTableHTML += `<td class="sbh-12 tr-title">STATE</td>`;
        geoTableHTML += `<td>${state}</td>`;
        geoTableHTML += `</tr>`
      }
      if (others) {
        geoTableHTML += `<tr>`
        geoTableHTML += `<td class="sbh-12 tr-title">OTHERS</td>`;
        geoTableHTML += `<td>${others}</td>`;
        geoTableHTML += `</tr>`
      }
      geoTableHTML += `</tbody>`;
      geoTableHTML += `</table>`;
    }
    return geoTableHTML;
  }

  getGenericPresetTableData(presetDetails, included = true, excluded = true, sendTableBody = false) {
    presetDetails.displayName = presetDetails.displayName.toLocaleUpperCase()
    var tableContruct = ""
    var tableContructBody = ""
    if (included && excluded) {
      var includedPreset = presetDetails.included;
      var excludedPreset = presetDetails.excluded;
      if (includedPreset) {
        var presetList = []
        includedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `<tr>`;
          tableContructBody += `<td class="sbh-12 tr-title">INCLUDED</td>`;
          tableContructBody += `<td class="text-12">${presetList.join(", ")}</td>`;
          tableContructBody += `</tr>`;
        }
      }
      if (excludedPreset) {
        var presetList = []
        excludedPreset.forEach(element => {
          presetList.push(element.name)
        });
        if (presetList && presetList.length > 0) {
          tableContructBody += `<tr>`;
          tableContructBody += `<td class="sbh-12 tr-title">EXCLUDED</td>`;
          tableContructBody += `<td class="text-12">${presetList.join(", ")}</td>`;
          tableContructBody += `</tr>`;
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
          tableContructBody += `<tr>`;
          tableContructBody += `<td class="sbh-12 tr-title">${presetDetails.displayName}</td>`;
          tableContructBody += `<td class="text-12">${presetList.join(", ")}</td>`;
          tableContructBody += `</tr>`;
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

  getSummaryPaneData(activePresetType, lineItemDetails) {
    var tempActivePresetType = new Set(activePresetType)
    this.table = [];
    var inactiveTargeting = []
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
  }
}
