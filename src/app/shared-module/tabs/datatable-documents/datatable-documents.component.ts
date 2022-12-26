import { Component, OnInit, OnDestroy, Input, ChangeDetectorRef } from '@angular/core';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { LEAD_UPLOAD_DEAL_GRID, LEAD_UPLOAD_RO, LEAD_UPLOAD_SUPPORTING } from 'src/app/_config/uploadConstants.config';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { lastValueFrom, Subscription } from 'rxjs';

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

  reloadSubscription: Subscription;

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
  originalLineItems: any;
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
  externalData = {};
  componentsConfigs = {};
  docLoader = false;
  docMetaInfoLoader = false;
  roDocsData = {};
  originalRoDocsData = {};
  roDocsDict = {};
  roLineItemGroupingData = {};
  roDocsMeta = {}

  constructor(private service: ApiService, private route: ActivatedRoute, private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService, private utilsService: UtilsService, private router: Router,
    private cdr: ChangeDetectorRef) {
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result === true) {
        this.disabledConfig();
        this.getDocuments();
      }
    });
  }

  ngAfterViewInit() {
    this.route.params.subscribe(params => {
      if ('id' in params) {
        this.urlId = params["id"];
        this.getDocuments();
      }
    });
  }

  ngOnInit(): void {
    this.disabledConfig();
    this.loaded = true;
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    });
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

  onValueChanges(search: string, tableSearch = false) {
    search = search.trim();
    if (!tableSearch) {
      if (search) {
        switch (this.group) {
          case 'RO Document':
            this.roDocuments = this.originalDocList.filter(doc => doc.name.toLowerCase().includes(search.toLowerCase()) || doc.roBrandName.toLowerCase().includes(search.toLowerCase()) || doc.id.toString().includes(search.toString()));
            this.roDocsData['roDocuments'] = this.originalRoDocsData?.['roDocuments'] ? this.originalRoDocsData['roDocuments'].filter(doc => doc.name.toLowerCase().includes(search.toLowerCase()) || doc.roBrandName.toLowerCase().includes(search.toLowerCase()) || doc.id.toString().includes(search.toString())) : [];
            break;
          case 'Line Item':
            this.lineItems = this.originalLineItems.filter(doc => doc.name.toLowerCase().includes(search.toLowerCase()) || doc.id.toString().includes(search.toString()));
            this.roDocsData['lineItems'] = this.originalRoDocsData?.['lineItems'] ? this.originalRoDocsData['lineItems'].filter(doc => doc.name.toLowerCase().includes(search.toLowerCase()) || doc.id.toString().includes(search.toString())) : [];
            break;
          case 'Brand':
            this.groupByBrand = this.originalGroupByBrand.filter(doc => doc.name.toLowerCase().includes(search.toLowerCase()));
            this.roDocsData['brands'] = this.originalRoDocsData?.['brands'] ? this.originalRoDocsData['brands'].filter(doc => doc.name.toLowerCase().includes(search.toLowerCase())) : [];
            break;
        }
      } else {
        this.reset();
      }
      this.updateSelectedDocs();
    } else {
      if (search) {
        switch (this.group) {
          case 'RO Document':
            this.externalData['LineItemRoDocs'] = this.selectedLineItems = this.originalSelectedLineItems.filter(lineItem => lineItem.name.toLowerCase().includes(search.toLowerCase()) || lineItem.id.toString().includes(search.toString()));
            break;
          case 'Line Item':
            this.externalData['roDocuments'] = this.selectedRODocs = this.originalSelectedRODocs.filter(doc => doc.name.toLowerCase().includes(search.toLowerCase()) || doc.id.toString().includes(search.toString()));
            break;
          case 'Brand':
            this.externalData['roDocumentsBrand'] = this.selectedBrands = this.originalSelectedBrands.filter(val => (val?.ro_id && val.ro_id.toString().includes(search)) || val?.lineItem_id && (val.lineItem_id.toString().includes(search) || val.lineItem_name.toString().includes(search)));
            break;
        }
      } else {
        this.reset();
        this.updateSelectedDocs();
      }
    }
  }

  reset() {
    this.roDocuments = this.originalDocList;
    this.lineItems = this.originalLineItems;
    this.groupByBrand = this.originalGroupByBrand;
    this.roDocsData['roDocuments'] = this.originalRoDocsData?.['roDocuments'] ? this.originalRoDocsData?.['roDocuments'] : [];
    this.roDocsData['lineItems'] = this.originalRoDocsData?.['lineItems'] ? this.originalRoDocsData?.['lineItems'] : [];
    this.roDocsData['brands'] = this.originalRoDocsData?.['brands'] ? this.originalRoDocsData?.['brands'] : [];
  }

  handleDownload(document) {
    this.service.getRoAndSupportDocs(document['id']).subscribe(
      {
        next: () => {
          this.utilsService.setToast("Successfully downloaded the RO and its associated supporting documents", "success");
        },
        error: () => {
          this.utilsService.setToast("RO and its associated supporting documents could not be downloaded");
        }
      });
  }

  groupBy(value: any) {
    this.group = value.roDoc;
    const meta = {'RO Document' : 'roDocuments', 'Line Item' : 'lineItems', 'Brand' : 'brands'};
    this.activeIndex = this.roDocsData?.[meta[this.group]] ? [this.roDocsData?.[meta[this.group]][0].id] : [];
    this.updateSelectedDocs();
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
    this.docMetaInfoLoader = true;
    switch (this.group) {
      case 'RO Document':
        this.activeGroupName = 'LineItemRoDocs';
        params['ro_doc_id'] = this.activeIndex.join(',');
        const getLineItemGroupingDataByRo = async() => await this.getRoLineItemGroupingData('ro_li_grouping_table_for_line_item', this.service.toQueryParams(params));
        getLineItemGroupingDataByRo().then(res=> {
          this.roLineItemGroupingData['LineItemRoDocs'] = res;
          this.docMetaInfoLoader = false;
          this.cdr.detectChanges();
        });
        let lineItemIds = [];
        if (this.activeIndex.length == 1) {
          let ind = this.roDocuments.findIndex(ele => ele.id == this.activeIndex[0]);
          if (ind > -1) {
            this.selectedDocs = this.roDocuments[ind];
            lineItemIds.push(this.selectedDocs.id);
            this.selectedLineItems = this.lineItems.filter(item => item?.roDoc && lineItemIds.includes(item.roDoc.id));
            let consumed = this.selectedLineItems.length>0 ? this.selectedLineItems.map(ele => ele.value).reduce((a, b) => a + b) : 0;
            let exhausted = consumed<this.selectedDocs['roValue'] ? consumed :this.selectedDocs['roValue'];
            this.metaData = {
              "icon": "icon2-ro-doc",
              "image" : this.selectedDocs['documentName'] || this.selectedDocs['name'], 
              "url": this.selectedDocs['file'] || this.selectedDocs['url'] || this.selectedDocs['documentUrl'] || this.selectedDocs['document'],
              "name": this.selectedDocs['name'],
              "date": this.selectedDocs['roDate'] || this.selectedDocs['roStartDate'],
              "RO Value": this.selectedDocs['roValue'],
              "Exhausted Value": exhausted,
              "Remaining value": this.selectedDocs['roValue'] - exhausted,
              "currency": this.currency
            }
          }
        } else if (this.activeIndex.length > 1) {
          let docs = this.roDocuments.filter(ele => this.activeIndex.includes(ele.id));
          docs.forEach(doc => { lineItemIds.push(doc.id) });
          this.selectedLineItems = this.lineItems.filter(item => item?.roDoc && lineItemIds.includes(item.roDoc.id));
          let value = docs.map(i => i.roValue).reduce((a, b) => a + b);
          let consumed = this.selectedLineItems.length>0 ? this.selectedLineItems.map(ele => ele.value).reduce((a, b) => a + b) : 0;
          let exhausted = consumed<value ? consumed :value;
          this.metaData = {
            "icon": "icon2-ro-doc",
            "Multiple Documents selected":"",
            "RO Value": value,
            "Exhausted Value": exhausted,
            "Remaining value": value - exhausted,
            "currency": this.currency
          }
        }
        
        this.externalData['LineItemRoDocs'] = this.selectedLineItems;
        this.selectedLineItems.map(ele => ele['ro_id'] = ele.roDoc.id);
        this.originalSelectedLineItems = [...this.selectedLineItems];
        break;
      case 'Line Item':
        this.activeGroupName = 'roDocuments';
        let roIds = [];
        params['lineItem'] = this.activeIndex.join(',');
        const getRoGroupingDataByLineItem = async() => await this.getRoLineItemGroupingData('ro_li_grouping_table_for_ro', this.service.toQueryParams(params));
        getRoGroupingDataByLineItem().then(res=> {
          this.roLineItemGroupingData['roDocuments'] = res;
          this.docMetaInfoLoader = false;
          this.cdr.detectChanges();
        });
        if (this.activeIndex.length == 1) {
          let ind = this.lineItems.findIndex(ele => ele.id == this.activeIndex[0]);
          if (ind > -1) {
            this.selectedDocs = this.lineItems[ind];
            roIds.push(this.selectedDocs['roDoc']?.id);
            let value = this.selectedDocs['value'];
            let roValue = this.selectedDocs?.['roDoc']?.['roValue'] ? this.selectedDocs['roDoc']['roValue'] : 0;
            this.metaData = {
              "icon" : "icon2-line-item",
              "name": this.selectedDocs['name'],
              "date": this.selectedDocs['created_date'],
              "Line Item Value": value,
              "Consumed Value": value,
              "Remaining value": roValue - value > 0 ? roValue - value : roValue,
              "currency": this.currency
            }
          }
        } else if (this.activeIndex.length > 1) {
          let docs = this.lineItems.filter(ele => this.activeIndex.includes(ele.id));
          docs.forEach(doc => { roIds.push(doc['roDoc']?.id) });
          let value = docs.map(i => i?.value).reduce((a, b) => a + b);
          let roValue = docs.map(i => i?.roDoc?.roValue).reduce((a, b) => a + b);
          this.metaData = {
            "icon" : "icon2-line-item",
            "Multiple Documents selected": '',
            "Line Item Value": value,
            "Consumed Value": value,
            "Remaining value": roValue - value > 0 ? roValue - value : roValue,
            "currency": this.currency
          }
        }
        this.externalData['roDocuments'] = this.selectedRODocs = this.roDocuments.filter(rodoc => roIds.includes(rodoc.id));
        this.originalSelectedRODocs = this.roDocuments.filter(rodoc => roIds.includes(rodoc.id));
        this.selectedRODocs.map(ele => ele['ro_id'] = ele.id);
        break;
      case 'Brand':
        this.activeGroupName = 'roDocumentsBrand';
        this.selectedBrands = [];
        params['brand'] = this.activeIndex.join(',');
        const getRoGroupingDataByBrand = async() => await this.getRoLineItemGroupingData('ro_li_grouping_table_for_line_item', this.service.toQueryParams(params));
        getRoGroupingDataByBrand().then(res=> {
          this.roLineItemGroupingData['roDocumentsBrand'] = res;
          this.docMetaInfoLoader = false;
          this.cdr.detectChanges();
        });
        if (this.activeIndex.length == 1) {
          let ind = this.groupByBrand.findIndex(ele => ele.id == this.activeIndex[0]);
          if (ind > -1) {
            this.selectedDocs = this.groupByBrand[ind];
            this.metaData = {
              "icon": "icon2-brand",
              "RO document name": this.selectedDocs['name'],
              "RO Value": this.selectedDocs['roValue'],
              "Total RO": this.selectedDocs['totalRO'],
              "currency": this.currency
            }
            this.selectedBrands = this.selectedDocs.value.map(value => {
              value['ro_id'] = value.id;
              value['lineItem_id'] = value.lineItems.map(el => el['id']).join(",");
              value['lineItem_name'] = value.lineItems.map(el => el['name']).join(",");
              let lineItemValue = 0;
              value.lineItems.map((item) => {
                let ind = this.lineItems.findIndex(ele => ele.id == item.id);
                if (ind > -1) {
                  lineItemValue += this.lineItems[ind].value;
                }
              });
              value['currency'] = this.currency;
              value['value'] = lineItemValue;
              return value;
            });
            this.externalData['roDocumentsBrand'] = this.selectedBrands;
            this.originalSelectedBrands = [...this.selectedBrands];
          }
        } else if (this.activeIndex.length > 1) {
          let docs = this.groupByBrand.filter(ele => this.activeIndex.includes(ele.id));
          this.metaData = {
            "icon": "icon2-brand",
            "Multiple Documents selected": '',
            "RO Value": docs.map(ele => ele.roValue).reduce((a, b) => a + b),
            "Total RO": docs.map(ele => ele.totalRO).reduce((a, b) => a + b),
            "currency": this.currency
          }
          docs.forEach(doc => {
            doc.value.map(value => {
              value['ro_id'] = value.id;
              value['lineItem_id'] = value.lineItems.map(el => el['id']).join(",");
              value['lineItem_name'] = value.lineItems.map(el => el['name']).join(",");
              let lineItemValue = 0;
              value.lineItems.map((item) => {
                let ind = this.lineItems.findIndex(ele => ele.id == item.id);
                if (ind > -1) {
                  lineItemValue += this.lineItems[ind].value;
                }
              });
              value['currency'] = this.currency;
              value['value'] = lineItemValue;
              this.selectedBrands.push(value);
            });
          });
          this.externalData['roDocumentsBrand'] = this.selectedBrands;
          this.originalSelectedBrands = [...this.selectedBrands];
        }
        break;  
    }
  }

  setActiveIndex(id: number) {
    if (this.activeIndex.length == 1) {
      this.activeIndex.pop();
      this.activeIndex.push(id);
      this.selectedDocs = this.roDocuments[this.roDocuments.findIndex(ele => ele.id == id)];
    } else if (this.activeIndex.length > 1) {
      this.activeIndex.includes(id) ? this.activeIndex.splice(this.activeIndex.findIndex(ele => ele == id), 1) : this.activeIndex.push(id);
    }
    this.updateSelectedDocs();
  }

  getDocuments() {
    this.roDocuments = [];
    this.dealGridDocuments = [];
    this.supportingDocuments = [];
    this.clientDocName = this.utilsService.setClientNameConvention("RO");
    this.componentsConfigs = this.getComponentConfig('RoDocComponent');
    this.roDocsMeta = this.getComponentConfig('RoDocDetailedComponent');
    this.docLoader = true;
    if (this.urlId) {
      if (this.filters?.['roDocUrl']) {
        this.service.getDocumentsArray(this.filters['roDocUrl'], this.urlId).subscribe(result => {
          this.roDocuments = [...result.results];
          this.originalRoDocsData['roDocuments'] = this.roDocsData['roDocuments'] = [...result.results];
          this.docLoader = false;
          this.originalGroupByBrand = [];
          this.groupByBrand = [];
          this.roDocuments.forEach(()=>this.docPreviewHover.push(false));
          this.originalDocList = [...result.results];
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
            });
          } else {
            this.originalRoDocsData['brands'] = this.roDocsData['brands'] = [];
          }
          this.roDocuments.length > 0 ? this.activeIndex.push(this.roDocuments[0]['id']) : true;
          this.roDocuments.forEach((doc, index) => {
            this.service.getSupportingDocsForRODoc(doc.id).subscribe(result => {
              this.roDocuments?.[index] ? this.roDocuments[index]['supportingDocs'] = result.results : '';
              this.cdr.detectChanges();
            });
          });
          if (this.filters?.['lineItemUrl']) {
            this.service.getLIneItemsByLeadId(this.urlId, 'fields=id,name,rate,value,roDoc,currency,created_date,rate_card_dimension_name,rateDetails&depth=2').subscribe(result => {
              this.lineItems = [...result.results];
              this.currency = this.lineItems.length > 0 ? this.lineItems[0].currency : 'INR';
              this.originalLineItems = [...result.results];
              this.originalRoDocsData['lineItems'] = this.roDocsData['lineItems'] = [...result.results];
              this.updateSelectedDocs();
              this.cdr.detectChanges();
            });
          }
          this.cdr.detectChanges();
        }, err => this.docLoader = false);
      }
      if (this.filters?.['dealGridUrl']) {
        this.service.getDocumentsArraySupporting(this.filters['dealGridUrl'], this.urlId).subscribe(result => {
          this.dealGridDocuments = [...result.results];
          this.docLoader = false;
          this.dealGridDocuments.map(()=>this.dealGridPreviewHover.push(false));
          this.cdr.detectChanges();
        }, err => this.docLoader = false);
      }
      if (this.filters?.['supportingDocsUrl']) {
        this.service.getDocumentsArraySupporting(this.filters['supportingDocsUrl'], this.urlId).subscribe(result => {
          this.supportingDocuments = [...result.results];
          this.docLoader = false;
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

  async getRoLineItemGroupingData(type, params) {
    let roLineItemGroupingData = [];
    await lastValueFrom(this.service.getRoLineItemGroupingData(type, params)).then(res => {
      roLineItemGroupingData = res.results ? res.results : [];
    });
    return roLineItemGroupingData;
  }

  async getBrandDataByLead(advertiser) {
    let brands = [];
    await lastValueFrom(this.service.getBaseURL('core/brand/?advertiser='+advertiser)).then(res => {
      brands = res.results ? res.results : [];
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

  ngOnDestroy() {
    this.reloadSubscription.unsubscribe();
  }
}
