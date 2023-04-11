import { Component, OnInit, OnDestroy, Input, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, lastValueFrom, Observable, Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Utility } from 'src/app/_helper/utils';
import { LEAD_UPLOAD_DEAL_GRID, LEAD_UPLOAD_RO, LEAD_UPLOAD_SUPPORTING } from 'src/app/_config/uploadConstants.config';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-datatable-documents',
  templateUrl: './datatable-documents.component.html',
  styleUrls: ['./datatable-documents.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class DatatableDocumentsComponent implements OnInit, OnDestroy {
  loaded: boolean = false;
  urlId: string;
  activeTab = 'roDocs';
  routeSubscription: Subscription;
  reloadSubscription: Subscription;
  dataSubscription: Subscription;
  // Document Arrays
  roDocuments = [];
  originalDocList = [];
  selectedDocs: any;
  dealGridDocuments = [];
  supportingDocuments = [];
  selectedLineItems = [];
  originalSelectedLineItems = [];
  selectedRODocs = [];
  originalSelectedRODocs = [];
  selectedBrands = [];
  originalSelectedBrands = [];
  activeIndex: Array<number> = [];
  currentDocArray = [];
  metaData = {};
  groupByBrand = [];
  originalGroupByBrand = [];
  // For File Preview
  docView: boolean = true;
  currentFormGroup = '';
  docPreviewHover = [];
  dealGridPreviewHover = [];
  additionalGridPreviewHover = [];
  @Input() filters;
  lineItems: any;
  uploadFormGroup: string = '';
  permission: string;
  isConfigDisabled = false;
  disabledMessage: string;
  typeRo = false;
  clientDocName: string;
  currency: any;
  //search
  group = '';
  searchValue = '';
  searchInput = false;
  activeGroupName = '';
  componentsConfigs = {};
  docLoader = false;
  docMetaInfoLoader = false;
  roDocsData = {};
  originalRoDocsData = {};
  roDocsDict = {};
  roLineItemGroupingData = {};
  originalRoLineItemGroupingData = {};
  roDocsMeta = {};
  groupByMeta = {};
  groupByDataLoader = false;
  additionalRoWorkflow = false;

  constructor(private service: ApiService, private route: ActivatedRoute, private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService, private utilsService: UtilsService, private router: Router,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.routeSubscription = this.route.params.subscribe(params => {
      if ('id' in params) {
        this.urlId = params["id"];
        this.getDocuments();
      }
    });
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result === true) {
        this.disabledConfig();
        this.getDocuments();
      }
    });
    this.disabledConfig();
    this.loaded = true;
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    });
    this.additionalRoWorkflow = this.utilsService.isPageComponentActions('roSupportingDocs');
  }

  disabledConfig() {
    if (this.router.url.includes('leadDetail')) {
      this.isConfigDisabled = false;

      this.pageConfig.getButtonConfig('/core/leadDetail').subscribe(result => {
        if (result) {
          let buttonConfig = [];
          let editConfig = {};

          buttonConfig = result.reverse().filter(el => el['name'] == 'Upload IO Documents' );
          editConfig = buttonConfig[0];
          this.utilsService.disableCreateorEditButton(editConfig, 'isEdit').then(res => {
            if (res?.isDisabled) {
              this.isConfigDisabled = true;
              this.disabledMessage = res.snackbarMessage;
            }
            this.loaded = true;
            this.cdr.detectChanges();
          });
        }
      });
    } else {
      this.loaded = true;
    }
  }

  setActiveTab(tab) {
    this.activeTab = tab;
  }

  checkIfImage(filename) {
    if (filename) {
      if (!filename.match(/.(jpg|jpeg|png|gif)$/i)) {
        return false;
      } else {
        return true;
      }
    }
  }

  setActiveIndexOnSearch(data) {
    let activeIndex = data.length > 0 && data?.[0]?.['id'] ? data[0].id : '';
    if (activeIndex) {
      this.activeIndex = [activeIndex];
      this.updateSelectedDocs();
    } else {
      this.metaData = {};
    }
  }

  onValueChanges(search: string, tableSearch = false) {
    search = search.trim().toLowerCase();
    if (!tableSearch) {
      if (search) {
        switch (this.group) {
          case 'RO Document':
            this.roDocsData['roDocuments'] = this.originalRoDocsData?.['roDocuments'] ? this.originalRoDocsData['roDocuments'].filter(doc => doc.name.toLowerCase().includes(search) || doc.roBrandName.toLowerCase().includes(search) || doc.id.toString().includes(search.toString())) : [];
            this.setActiveIndexOnSearch(this.roDocsData['roDocuments']);
            break;
          case 'Line Item':
            this.roDocsData['lineItems'] = this.originalRoDocsData?.['lineItems'] ? this.originalRoDocsData['lineItems'].filter(doc => doc.name.toLowerCase().includes(search) || doc.id.toString().includes(search.toString())) : [];
            this.setActiveIndexOnSearch(this.roDocsData['lineItems']);
            break;
          case 'Brand':
            this.roDocsData['brands'] = this.originalRoDocsData?.['brands'] ? this.originalRoDocsData['brands'].filter(doc => doc.name.toLowerCase().includes(search)) : [];
            this.setActiveIndexOnSearch(this.roDocsData['brands']);
            break;
        }
      } else {
        this.reset();
        this.updateSelectedDocs();
      }
    } else {
      if (search) {
        switch (this.group) {
          case 'RO Document':
            this.roLineItemGroupingData['LineItemRoDocs'] = this.originalRoLineItemGroupingData?.['LineItemRoDocs'] ? this.originalRoLineItemGroupingData['LineItemRoDocs'].filter(lineItem => (lineItem?.lineItem_name && lineItem.lineItem_name.toLowerCase().includes(search)) || (lineItem?.lineItem_id && lineItem.lineItem_id.toString().includes(search.toString()))) : [];
            break;
          case 'Line Item':
          this.roLineItemGroupingData['roDocuments'] = this.originalRoLineItemGroupingData?.['roDocuments'] ? this.originalRoLineItemGroupingData['roDocuments'].filter(doc => (doc?.ro_name && doc.ro_name.toLowerCase().includes(search)) || (doc?.ro_id && doc.ro_id.toString().includes(search.toString()))) : [];
            break;
          case 'Brand':
          this.roLineItemGroupingData['roDocumentsBrand'] = this.originalRoLineItemGroupingData?.['roDocumentsBrand'] ? this.originalRoLineItemGroupingData['roDocumentsBrand'].filter(val => (val?.ro_id && val.ro_id.toString().includes(search)) || val?.lineItem_id && (val.lineItem_id.toString().includes(search) || val.lineItem_name.toLowerCase().toString().includes(search))) : [];
            break;
        }
      } else {
        this.reset();
        this.updateSelectedDocs();
      }
    }
  }

  reset() {
    this.roDocsData['roDocuments'] = this.originalRoDocsData?.['roDocuments'] ? this.originalRoDocsData?.['roDocuments'] : [];
    this.roDocsData['lineItems'] = this.originalRoDocsData?.['lineItems'] ? this.originalRoDocsData?.['lineItems'] : [];
    this.roDocsData['brands'] = this.originalRoDocsData?.['brands'] ? this.originalRoDocsData?.['brands'] : [];
  }

  handleDownload(document) {
    this.service.getRoAndSupportDocs(document['id']).subscribe(
      {
        next: (res) => {
          if (res?.body) {
            const blob = new File([res.body], document.name, { type: 'application/zip' })
            const downloadedFile = window.URL.createObjectURL(blob);
            window.open(downloadedFile, "_self");
            this.utilsService.setToast("Successfully downloaded the " + this.clientDocName +  " and its associated supporting documents", "success");
          }
        },
        error: (err) => {
          this.utilsService.setToast(this.clientDocName + " and its associated supporting documents could not be downloaded");
        }
      });
  }

  groupBy(value: any) {
    this.group = value.roDoc;
    this.groupByMeta = {'RO Document' : 'roDocuments', 'Line Item' : 'lineItems', 'Brand' : 'brands'};
    this.activeIndex = this.roDocsData?.[this.groupByMeta[this.group]] && this.roDocsData?.[this.groupByMeta[this.group]]?.[0]?.id ? [this.roDocsData?.[this.groupByMeta[this.group]][0].id] : [];
    this.searchValue = '';
    this.updateSelectedDocs();
    this.groupByDataLoader = true;
  }

  onCheckboxChangeFn(checked: boolean, id: number) {
    checked ? this.activeIndex.includes(id) ? '' : this.activeIndex.push(id) : this.activeIndex.length > 1 ? this.activeIndex.splice(this.activeIndex.findIndex(ele => ele == id), 1) : '';
    this.updateSelectedDocs();
  }

  updateSelectedDocs() {
    this.metaData = {};
    this.currency = this.lineItems?.length > 0 ? this.lineItems[0].currency : 'INR';
    let params = {};
    this.roLineItemGroupingData = {};
    switch (this.group) {
      case 'RO Document':
        this.activeGroupName = 'LineItemRoDocs';
        params['ro_doc_id'] = this.activeIndex.join(',');
        this.selectedDocs = this.roDocsData?.['roDocuments'] ? this.roDocsData['roDocuments'].filter(el => this.activeIndex.includes(el.id)) : [];
        this.selectedDocs?.length > 0 ? this.setRoLineItemGroupingApi(this.service.toQueryParams(params), 'LineItemRoDocs', 'icon2-ro-doc') : this.docMetaInfoLoader = false;
        break;
      case 'Line Item':
        this.activeGroupName = 'roDocuments';
        params['lineItem'] = this.activeIndex.join(',');
        this.selectedDocs = this.roDocsData?.['lineItems'] ? this.roDocsData['lineItems'].filter(el => this.activeIndex.includes(el.id)) : [];
        this.selectedDocs?.length > 0 ? this.setRoLineItemGroupingApi(this.service.toQueryParams(params), 'roDocuments', 'icon2-line-item') : this.docMetaInfoLoader = false;
        break;
      case 'Brand':
        this.activeGroupName = 'roDocumentsBrand';
        params['brand'] = this.activeIndex.join(',');
        params['lead_id'] = this.urlId;
        this.selectedDocs = this.roDocsData?.['brands'] ? this.roDocsData['brands'].filter(el => this.activeIndex.includes(el.id)) : [];
        this.selectedDocs?.length > 0 ? this.setRoLineItemGroupingApi(this.service.toQueryParams(params), 'roDocumentsBrand', 'icon2-brand') : this.docMetaInfoLoader = false;
        break;  
    }
  }

  setActiveIndex(id: number) {
    if (this.activeIndex.length == 1) {
      if(!this.activeIndex.includes(id)) {
        this.activeIndex.pop();
        this.activeIndex.push(id);
        this.selectedDocs = this.roDocuments[this.roDocuments.findIndex(ele => ele.id == id)];
      } else {
        return;
      }
    } else if (this.activeIndex.length > 1) {
      this.activeIndex.includes(id) ? this.activeIndex.splice(this.activeIndex.findIndex(ele => ele == id), 1) : this.activeIndex.push(id);
    }
    this.updateSelectedDocs();
  }

  getDocuments() {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.roDocuments = [];
    this.dealGridDocuments = [];
    this.supportingDocuments = [];
    this.clientDocName = this.utilsService.setClientNameConvention("RO");
    this.componentsConfigs = this.getComponentConfig('RoDocComponent');
    this.roDocsMeta = this.getComponentConfig('RoDocDetailedComponent');
    this.docLoader = true;
    if (this.urlId) {
      if (this.filters?.['roDocUrl']) {
        this.dataSubscription = this.service.getDocumentsArray(this.filters['roDocUrl'], this.urlId).subscribe(result => {
          result  = this.roDocsMeta?.['renameKeyWithNewName'] && result?.length > 0 ? result.map( el => el = {...el,...(Utility.renameKeyWithNewName(this.roDocsMeta['renameKeyWithNewName'], el)) }) : result;
          this.roDocuments = result;
          this.originalRoDocsData['roDocuments'] = this.roDocsData['roDocuments'] = result;
          this.originalGroupByBrand = [];
          this.groupByBrand = [];
          this.roDocuments.forEach(()=>this.docPreviewHover.push(false));
          this.originalDocList = result;
          const groupBrand = this.roDocuments.reduce((group, product) => {
            const { roBrandName } = product;
            group[roBrandName] = group[roBrandName] ?? [];
            group[roBrandName].push(product);
            return group;
          }, {});
          Object.entries(groupBrand).forEach(([key, value]: [string, []], index) => {
            this.groupByBrand.push({ id: index, name: key, value: value, roValue: value.map((i: any) => i.roValue).reduce((a, b) => a + b), totalRO: value.length });
          });
          this.originalGroupByBrand = [...this.groupByBrand];
          const advertiser = this.originalRoDocsData?.['roDocuments']?.[0]?.lead?.advertiser?.id ? this.originalRoDocsData?.['roDocuments'][0].lead.advertiser?.id : '';
          if(advertiser) {
            const getBrandDataByLead = async () => await this.getBrandDataByLead(advertiser);
            getBrandDataByLead().then(res => {
              this.originalRoDocsData['brands'] = this.roDocsData['brands'] = res;
              this.docLoader = false;
            });
          } else {
            this.originalRoDocsData['brands'] = this.roDocsData['brands'] = [];
            this.docLoader = false;
          }
          if (this.filters?.['lineItemUrl']) {
            this.service.getLIneItemsByLeadId(this.urlId, 'fields=id,name,rate,value,roDoc,currency,created_date,rate_card_dimension_name,rateDetails&depth=2&noPagination=true').subscribe(result => {
              this.lineItems = result;
              this.currency = this.lineItems.length > 0 ? this.lineItems[0].currency : 'INR';
              this.originalRoDocsData['lineItems'] = this.roDocsData['lineItems'] = result;
              this.cdr.detectChanges();
            });
          }
          this.cdr.detectChanges();
        }, err => this.docLoader = false);
      }
      if (this.filters?.['dealGridUrl']) {
        this.dataSubscription = this.service.getDocumentsArraySupporting(this.filters['dealGridUrl'], this.urlId).subscribe(result => {
          this.dealGridDocuments = result;
          this.dealGridDocuments.map(()=>this.dealGridPreviewHover.push(false));
          this.cdr.detectChanges();
        }, err => this.docLoader = false);
      }
      if (this.filters?.['supportingDocsUrl']) {
        this.dataSubscription = this.service.getDocumentsArraySupporting(this.filters['supportingDocsUrl'], this.urlId).subscribe(result => {
          this.supportingDocuments = result;
          this.dealGridDocuments.map(()=>this.additionalGridPreviewHover.push(false));
          this.cdr.detectChanges();
        }, err => this.docLoader = false);
      }
    }
  }

  getTruncatedText(val: number){
    return val.toString().length > 5 ? val.toString().substring(0,3)+'..'+val.toString().substring(val.toString().length-2,val.toString().length-1):val;
  }

  searchClickOutside() {
    if (this.searchValue.length === 0) {
      this.reset();
      this.searchInput ? this.updateSelectedDocs() : '';
      this.searchInput = false;
    } else {
      this.searchInput = true;
    }
  }

  openUploadModal(form) {
    switch (form) {
      case 'uploadRODocuments':
        if (this.isConfigDisabled) {
          this.utilsService.setToast(this.disabledMessage);
        } else {
          this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': LEAD_UPLOAD_RO });
        }
        break;
      case 'uploadDealGrid':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': LEAD_UPLOAD_DEAL_GRID });
        break;
      case 'uploadSupportingDocs':
        this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': LEAD_UPLOAD_SUPPORTING });
        break;
      default:
        break;
    }
  }

  openFilePreviewModal(index, type) {
    switch (type) {
      case 'uploadRODocuments':
        this.typeRo = true;
        this.currentDocArray = [...this.roDocuments];
        this.currentFormGroup = LEAD_UPLOAD_RO;
        this.dataShare.setFilePreviewModalState({ state: true, index });
        break;
      case 'uploadDealGrid':
        this.typeRo = false;
        this.currentDocArray = [...this.dealGridDocuments];
        this.currentFormGroup = LEAD_UPLOAD_DEAL_GRID;
        this.dataShare.setFilePreviewModalState({ state: true, index });
        break;
      case 'uploadSupportingDocs':
        this.typeRo = false;
        this.currentDocArray = [...this.supportingDocuments];
        this.currentFormGroup = LEAD_UPLOAD_SUPPORTING;
        this.dataShare.setFilePreviewModalState({ state: true, index });
        break;
      default:
        break;
    }
  }

  async getBrandDataByLead(advertiser) {
    let brands = [];
    const params = {
      'ordering' : 'name',
      'advertiser' : advertiser,
      'lead_id' : this.urlId,
      'noPagination' : true
    }
    await lastValueFrom(this.service.getBaseURL('core/brand/?' + this.service.toQueryParams(params))).then(res => {
      brands = res && Array.isArray(res) ? res.filter(el => el.roDocs_count > 0)  : [];
    });
    return brands;
  }

  getComponentConfig(componentName) {
    let meta = {};
    this.service.getComponentConfig(componentName).subscribe({
      next: (configs) => {
        meta = configs?.[0]?.config ? configs[0].config : {};
      }
    });
    return meta;
  }

  setOverallRoLiGroupingData(data, icon) {
    const isSingleEntity = this.activeIndex?.length === 1 ? true : false;
    this.metaData = { "icon": icon, "currency": this.currency };
    const dictMeta = this.componentsConfigs?.[this.activeGroupName]?.['keyValueConfig'] ? this.componentsConfigs[this.activeGroupName]['keyValueConfig'] : {};
    if (dictMeta?.['dataDict'] && isSingleEntity) {
      const data = this.selectedDocs.filter(el => el.id === this.activeIndex[0])[0];
      Object.keys(dictMeta?.['dataDict']).forEach(key => {
        this.metaData[key] = Array.isArray(dictMeta['dataDict']?.[key]) ? data[dictMeta['dataDict'][key].filter(el => data[el])[0]] : data[key];
      });
    }
    !isSingleEntity ? this.metaData = { ...this.metaData, ...{ "Multiple Documents selected": "" } } : '';
    if(dictMeta?.['setCountValueByKey']) {
      this.metaData[dictMeta['setCountValueByKey']] = data.length;
    }
    if(dictMeta?.['dataDictByValue']) {
      data.reduce((acc, current) => {
        for (let prop in current) {
          if (current.hasOwnProperty(prop) && dictMeta?.['dataDictByValue'].includes(prop)) {
            !isNaN(this.metaData[prop]) ? this.metaData[prop] += current[prop] : this.metaData[prop] = current[prop];
          }
        }
        return acc;
      }, {});
    }
  }

  async setRoLineItemGroupingApi(params, groupingDataType, icon) {
    let api: Observable<any>;
    let apiArray: Observable<any>[] = [];
    apiArray.push(this.service.getRoLineItemGroupingData('ro_li_grouping_table_for_line_item', params), this.service.getRoLineItemGroupingData('ro_li_grouping_table_for_ro', params))
    api = forkJoin(apiArray);
    this.docMetaInfoLoader = true;
    return await lastValueFrom(api).then(result => {
      if(Array.isArray(result) && result.length === 2 ) {
        this.originalRoLineItemGroupingData[groupingDataType] = this.roLineItemGroupingData[groupingDataType] = result[0]?.results ? result[0].results : [];
        result[1]?.results?.length === 0 ? this.metaData = {} : this.setOverallRoLiGroupingData(result[1]?.results, icon);
        this.docMetaInfoLoader = false;
        this.cdr.detectChanges();
      }
    }, (error) => {
      this.originalRoLineItemGroupingData[groupingDataType] = this.roLineItemGroupingData[groupingDataType] = [];
      this.metaData = {};
      this.cdr.detectChanges();
      this.docMetaInfoLoader = false;
    });
  }

  ngOnDestroy(): void {
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
    if (this.reloadSubscription) {
      this.reloadSubscription.unsubscribe();
    }
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
