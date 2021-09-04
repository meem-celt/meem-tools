import { Injectable } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Injectable({
  providedIn: 'root'
})
export class SingleEntityWizardService {
  modalSubscription;
  isMetaDataPopulate;
  constructor(private dataShare: DataShareService,
    private service: ApiService) { }

  getPopulateMetadataModal(result) {
    if (result['isOpened']) {
      return this.dataShare.showDialogBox({
        icon: "icon2-warning",
        title: "Populate from Line Item",
        message: "Would you like to populate the associated Line Item Metadata and Targeting?",
        actions: [
          {
            text: "Cancel",
            class: "btn btn-light btn-lg sbh-14 d-color mr-2",
            onClick: () => { this.dataShare.setPopulateMetadataModal({ 'isMetaDataSet': true, 'value': { 'id': result['id'], 'key': result['key'] } }); }
          }, {
            text: "Populate",
            class: "btn btn-primary sbh-14 btn-lg",
            onClick: () => {
              return this.populateFromMetadata({ 'id': result['id'], 'key': result['key'], 'meta' : result['meta'] });
            }
          }
        ]
      });
    }
  }

  populateFromMetadata(value) {
    let wizard = JSON.parse(sessionStorage.getItem("wizard"));
    let wizardProcessed = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    
    switch (value['key']) {
      case 'lineItem':
        if (Object.keys(wizard).length > 0) {
          if(value['meta'] && value['meta'].hasOwnProperty('populateMetadataModal')) {
            const populateMetadataModal = value['meta']['populateMetadataModal'];
            if(wizard && wizard.hasOwnProperty(populateMetadataModal['lookUpKey'])) {
               let formName = populateMetadataModal['form'] + wizard[populateMetadataModal['lookUpKey']]['name'];
               this.service.getFormGroupConfiguration(formName).subscribe((result) => {
                let mappingKeys = [];
                if(result && result.results && result.results[0]) {
                  if(result.results[0].fields) {
                    let fields = result.results[0].fields;
                    mappingKeys = fields.map(el => el.key);
                    mappingKeys.push('targetingJSON');
                    this.getLineItemData(value,wizard,wizardProcessed,mappingKeys);
                  }
                }
              },err => {
                this.getLineItemData(value,wizard,wizardProcessed);
              });
            }
          } else {
            this.getLineItemData(value,wizard,wizardProcessed);
          }
        }
        break;
    }
  }

  initializeMetadataHandler(initialValue, activeWizardTab , populated, id) {
    if (activeWizardTab && activeWizardTab.hasOwnProperty("meta") && activeWizardTab.meta && activeWizardTab.meta.hasOwnProperty("populateMetadataModal") && !populated && id) {
      let wizard = JSON.parse(sessionStorage.getItem("wizard"));
      if (wizard && wizard[activeWizardTab.meta['populateMetadataModal']['key']]) {
        if (wizard[activeWizardTab.meta['populateMetadataModal']['key']]['id']) {
          initialValue = wizard[activeWizardTab.meta['populateMetadataModal']['key']]['id'];
        } else {
          initialValue = wizard[activeWizardTab.meta['populateMetadataModal']['key']];
        }
      }
    }
    return initialValue;
  }

  getLineItemData(value,wizard,wizardProcessed,mappingKeys?) {
    this.service.getLineItem(value['id'], `?depth=1&server_id=${wizard['server']['id']}&show_all_fields=true`).subscribe(result => {
      let formattedResult = {};
      let obj = {};
      Object.keys(result).forEach(key => {
        if (result.hasOwnProperty(key)
          && result[key] !== null
          && result[key] !== undefined
          && key !== 'name') {
            if(mappingKeys && mappingKeys.length > 0) {
                 if(mappingKeys.indexOf(key) > -1) {
                  obj[key] = result[key];
                 }
            } else {
              obj[key] = result[key];
            }  
        }
      });
      formattedResult = { ...formattedResult, ...obj };
      delete formattedResult['id'];
      wizard = { ...wizard, ...formattedResult };
      wizardProcessed = { ...wizardProcessed, ...formattedResult };
      sessionStorage.setItem("wizard", JSON.stringify(wizard));
      sessionStorage.setItem("wizardProcessed", JSON.stringify(wizardProcessed));
      this.dataShare.setPopulateMetadataModal({ 'isMetaDataSet': true, 'value': value });
      this.dataShare.closeDialogBox();
    },err => {
       this.dataShare.setPopulateMetadataModal({ 'isMetaDataSet': true, 'value': value });
      this.dataShare.closeDialogBox();
    });
  }

}
