import { Injectable } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Utility } from 'src/app/_helper/utils';
import { combineLatest, Subscription } from 'rxjs';
import { pairwise, startWith } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class MetaDataAutoPopulateService {
  isModalOpen  = false;
  isSetCampaignAdTargetDefaultsDFP = false;
  changeListnerSubscriber: Subscription;

  constructor(private dataShare: DataShareService,
    private service: ApiService) { }

  getPopulateMetadataModal(result) {
    if (result['isOpened']) {
      if(!this.isModalOpen) {
        this.isModalOpen = true;
        return this.dataShare.showDialogBox({
          icon: "icon2-warning",
          title: "Populate from Line Item",
          message: "Would you like to populate the associated Line Item Metadata and Targeting?",
          isBackdropDisabled: true,
          actions: [
            {
              text: "Cancel",
              class: "btn btn-light btn-lg sbh-14 d-color mr-2",
              onClick: () => { 
                this.isModalOpen = false;
                this.dataShare.setPopulateMetadataModal({ 'isMetaDataSet': true, 'value': { 'id': result['id'], 'key': result['key'], 'lookUpKey': result['lookUpKey'] } }); }
            }, {
              text: "Populate",
              class: "btn btn-primary sbh-14 btn-lg",
              onClick: () => {
                this.isModalOpen = false;
                return this.populateFromMetadata({ 'id': result['id'], 'key': result['key'], 'meta': result['meta'],'lookUpKey': result['lookUpKey'] });
              }
            }
          ]
        });
      }
    } else {
      if(!this.isModalOpen) {
        this.isModalOpen = true;
        this.dataShare.setPopulateMetadataModal({ 'isMetaDataSet': true, 'value':  {'key': result['key'], 'meta': result['meta'],'lookUpKey': result['lookUpKey'] } });
        setTimeout(res => {
          this.isModalOpen = false;
        },2000)
      }
    }
  }

  populateFromMetadata(value) {
    let wizard = JSON.parse(sessionStorage.getItem("wizard"));
    let wizardProcessed = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    switch (value['key']) {
      case 'lineItem':
      case value['lookUpKey']:  
        if (Object.keys(wizard).length > 0) {
          if (value['meta'] && value['meta'].hasOwnProperty('populateMetadataModal')) {
            const populateMetadataModal = value['meta']['populateMetadataModal'];
            const mappingObj = value['meta']['populateMetadataModal']['mappingKeys'];
            if (wizard && wizard.hasOwnProperty(populateMetadataModal['lookUpKey'])) {
              const serverName = wizard && wizard[populateMetadataModal['lookUpKey']] &&  wizard[populateMetadataModal['lookUpKey']]['name'] ? wizard[populateMetadataModal['lookUpKey']]['name'] : '';
              const mappingKeys = populateMetadataModal[serverName];
              this.getLineItemData(value, wizard, wizardProcessed, mappingKeys, mappingObj);
            }
          } else {
            this.getLineItemData(value, wizard, wizardProcessed);
          }
        }
        break;
    }
  }

  initializeMetadataHandler(initialValue, activeWizardTab, populated, id) {
    if (activeWizardTab?.meta?.populateMetadataModal && !populated && id) {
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

  async getGoalTemplateData(value, wizard) {
    let goalTempData;
    let server = wizard['server']['name'];
    const fields = value['meta']['populateMetadataModal']['goalTemplate'][server] ?  value['meta']['populateMetadataModal']['goalTemplate'][server].join() : '';
    if (fields) {
      await this.service.getLineItem(value['id'], `?depth=2&server_id=${wizard['server']['id']}&show_all_fields=true&fields=` + fields).toPromise().then(res => {
        if (res) {
          const mapObj = value['meta']['populateMetadataModal']['goalTemplate']['mappingKeys'];
          if (mapObj && typeof (mapObj) === 'object' && Object.keys(mapObj).length > 0) {
            goalTempData = Utility.renameKeyWithNewName(mapObj, res);
            return goalTempData;
          }
        }
      }, () => { return goalTempData; });
    }
    return goalTempData;
  }
  
  getLineItemData(value, wizard, wizardProcessed, mappingKeys?, mappingObj?) {
    this.dataShare.setLoaderState({ loading: true });
    this.service.getLineItem(value['id'], `?depth=1&server_id=${wizard['server']['id']}&show_all_fields=true&get_raw_processed=true`).subscribe(async result => {
      let formattedResult = {};
      let obj = {};
      Object.keys(result).forEach(key => {
        if (result.hasOwnProperty(key)
          && result[key] !== null
          && result[key] !== undefined
         ) {
          if (mappingKeys && mappingKeys.length > 0) {
            if (mappingKeys.indexOf(key) > -1) {
              obj[key] = result[key];
            }
          } else {
            obj[key] = result[key];
          }
        }
      });
      if(mappingObj && typeof(mappingObj) === 'object' && Object.keys(mappingObj).length > 0) {
        let newMappingObj = Utility.renameKeyWithNewName(mappingObj, obj);
        obj = { ...obj, ...newMappingObj };
      }      

      formattedResult = { ...formattedResult, ...obj };
      delete formattedResult['id'];
      wizard = { ...wizard, ...formattedResult };
      wizardProcessed = { ...wizardProcessed, ...formattedResult };
      if(value && value['meta'] && value['meta']['populateMetadataModal'] && value['meta']['populateMetadataModal']['setTargetingJSON']) {
        const meta =  value['meta']['populateMetadataModal']['setTargetingJSON'];
        const lookUpkey = meta['lookUpkey'];
        if(wizard[lookUpkey]) {
          const wizardTargetingJSON = wizard[lookUpkey][meta['wizard']];
          const wizardProcessedTargetingJSON =  wizard[lookUpkey][meta['wizardProcessed']]
          wizard[lookUpkey] = wizardTargetingJSON;
          wizardProcessed[lookUpkey] = wizardProcessedTargetingJSON;
        }
      }
      if (value && value['meta'] && value['meta']['populateMetadataModal'] && value['meta']['populateMetadataModal']['goalTemplate']) {
        const goalTemplateData = await this.getGoalTemplateData(value, wizard);
        if (goalTemplateData) {
          Object.entries(goalTemplateData).reduce((a, [k, v]) => (v == null ? a : (a[k] = v, a)), {});
          wizard = { ...wizard, ...goalTemplateData };
          wizardProcessed = { ...wizardProcessed, ...goalTemplateData };
        }
      }
      sessionStorage.setItem("wizard", JSON.stringify(wizard));
      sessionStorage.setItem("wizardProcessed", JSON.stringify(wizardProcessed));
      sessionStorage.setItem("fieldsProcessed", JSON.stringify([]));
      this.dataShare.setPopulateMetadataModal({ 'isMetaDataSet': true, 'value': value });
      this.dataShare.closeDialogBox();
    }, err => {
      this.dataShare.setPopulateMetadataModal({ 'isMetaDataSet': true, 'value': value });
      this.dataShare.closeDialogBox();
    });
  }
  
  setcampaignAdTargetDefaults(event: any, meta: any, isEdit = false) {
    const valueChangeListner = meta['valueChangeListner'].split(",");
    if (event && event.controls && valueChangeListner) {
      let lookUpkeysChangeListner = [];
      lookUpkeysChangeListner = valueChangeListner.map(el => {
        if (el && event && event.controls && event.controls[el]) {
          if (event.controls[el].value) {
            return event.controls[el].valueChanges.pipe(startWith(event.controls[el].value));
          }
          return event.controls[el].valueChanges.pipe(startWith(""));
        }
      });
      if (lookUpkeysChangeListner.includes(undefined)) {
        return;
      }
      this.changeListnerSubscriber = combineLatest(lookUpkeysChangeListner)
        .pipe(startWith(1), pairwise())
        .subscribe(([prevValue, selectedValue]) => {
          if (isEdit && (prevValue === 1 || JSON.stringify(prevValue) === JSON.stringify(selectedValue))) {
            return;
          }
          const res = selectedValue;
        if (res && !this.isSetCampaignAdTargetDefaultsDFP) {
          let params = meta['lookUpKey'].split(",").reduce((o, key) => Object.assign(o, { [key]: event.controls[key].value && event.controls[key].value.hasOwnProperty("id") ? event.controls[key].value.id : event.controls[key].value }), {});
          this.isSetCampaignAdTargetDefaultsDFP = true;
          let wizard = JSON.parse(sessionStorage.getItem("wizard"));
          if (wizard && wizard[meta['lookUpServerKey']] && wizard[meta['lookUpServerKey']]['name'] === meta['lookUpServerValue']) {
            if (wizard && meta['lookUpForExtarparams']) {
              meta['lookUpForExtarparams'].forEach(param => {
                  if(wizard && wizard[param['key']] && wizard[param['key']].hasOwnProperty("id")) {
                       params[param['value']] = wizard[param['key']]['id'];
                  }
              });
            }
            this.service.getBaseURL(meta['url'] + res['id'] + '&' + this.service.toQueryParams(params)).subscribe(data => {
              if (data && data.results && data.results.length > 0) {
                let filterRes = data.results;
                let mappingObj = meta['mappingObj'];
                if (mappingObj && typeof (mappingObj) === 'object' && Object.keys(mappingObj).length > 0) {
                  let newMappingObj = Utility.renameKeyWithNewName(mappingObj, filterRes[0]);
                  filterRes[0] = { ...filterRes[0], ...newMappingObj };
                }
                if (filterRes && filterRes.length > 0) {
                  Object.keys(filterRes[0]).forEach(key => {
                    if (event.controls[key]) {
                      if ((filterRes && filterRes[0] && filterRes[0][key])) {
                        if (filterRes[0][key].hasOwnProperty("id") && filterRes[0][key].hasOwnProperty("name")) {
                          const value = {
                            'id': filterRes[0][key]['id'],
                            'name': filterRes[0][key]['name']
                          }
                          event.controls[key].setValue(value);
                        } else {
                          event.controls[key].setValue(filterRes[0][key]);
                        }
                      }
                    }
                  });
                  sessionStorage.removeItem('fixedValue');
                  if (sessionStorage.getItem('wizard')) {
                    let data = JSON.parse(sessionStorage.getItem('wizard'));
                    if (data?.vtr) {
                      delete data.vtr;
                    }
                    sessionStorage.setItem('wizard', JSON.stringify(data));
                  }
                  if (sessionStorage.getItem('wizardProcessed')) {
                    let dataProcessed = JSON.parse(sessionStorage.getItem('wizardProcessed'));
                    if (dataProcessed?.vtr) {
                      delete dataProcessed.vtr;
                    }
                    sessionStorage.setItem('wizardProcessed', JSON.stringify(dataProcessed));
                  }
                }
              }
              this.isSetCampaignAdTargetDefaultsDFP = false;
            }, (err) => {
              if (err) {
                this.isSetCampaignAdTargetDefaultsDFP = false;
              }
            });
          } else {
            this.isSetCampaignAdTargetDefaultsDFP = false;
          }
        }
      });
    }
  }

  ngOnDestroy() {
    if (this.changeListnerSubscriber) {
      this.changeListnerSubscriber.unsubscribe();
    }
  }
}
