import { Component, Input, OnChanges, SimpleChanges, ChangeDetectorRef, OnInit, Output, EventEmitter, HostBinding } from '@angular/core';
import { forkJoin, map, Observable, Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { Utility } from 'src/app/_helper/utils';
import { Router } from '@angular/router';

@Component({
  selector: 'app-meta-data-grid',
  templateUrl: './meta-data-grid.component.html',
  styleUrls: ['./meta-data-grid.component.scss'],
  host: {
    '[class.w-54]': 'metaDataConfig.isDetailPage'
  }
})
export class MetaDataGridComponent implements OnInit, OnChanges {
  @HostBinding('style.min-width') minWidth: any;
  @HostBinding('style.max-width') maxWidth: any;
  @Output() expandEvent = new EventEmitter<any>();
  @Output() outputData = new EventEmitter<any>();
  @Output() loaded = new EventEmitter<any>();
  @Output() configs = new EventEmitter<any>();
  @Input() data: any; //Pass the data if you have it in the component level
  @Input() entityId: any; //Pass the entityId and add the url in component config if data is not available in component level
  @Input() componentName: string = '';
  @Input() currentTab;
  @Input() noConfig: boolean = false;
  @Input() config: any;
  @Input() metaDataConfig: any = {
    'templateColumns': 2,
    'mode': 'light',
    'isDetailPage': false,
    'templateRows': 2,
    'mixPanelExpanded': false
  };
  data_dict: any[] = [];
  count = 0;
  metaCountDisplay = 6;
  gridContainerClass: string = 'light mt-3';
  divItemClass: string = 'd-color';
  maxMetaCount: number = 6;
  values = [];
  popUpData: any = {};
  position;
  renderBy: string = 'columns';
  itemsInOneFlow: number = 2;
  isExpanded: boolean = false;
  metaDataLoaded: boolean = false;
  detailPageGridItemWidth: string = 'calc((100% / 4) - 2px)'
  metaReloadSubscription: Subscription;

  constructor(private router: Router,
    private cdr: ChangeDetectorRef,
    private service: ApiService,
    private utilService: UtilsService,
    private dataShare: DataShareService
  ) { }

  ngOnInit() {
    this.setMetaGridMode();
    if (this.componentName) {
      this.getConfig();
    }
    if (this.metaDataConfig?.isDetailPage) {
      this.metaReloadSubscription = this.dataShare.getPageReload().subscribe(result => {
        if (result === true) {
          this.metaDataLoaded = false;
          this.getConfig();
        }
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.config && changes.config.currentValue !== undefined) {
      this.config = changes.config.currentValue;
      this.config?.['metaDataConfig'] ? this.metaDataConfig = this.config['metaDataConfig'] : '';
    }
    if (changes.data && changes.data.currentValue && this.config) {
      if (this.noConfig) {
        this.data_dict = this.data;
        this.metaDataLoaded = true;
      } else if (this.config) {
        this.metaDataLoaded = false;
        [this.data_dict, this.count] = this.utilService.getMetaDataConfigsFormat({ ...this.config }, this.data);
        this.setData();
      }
    }
    if (changes.entityId && changes.entityId.currentValue && !changes.entityId.firstChange) {
      this.metaDataLoaded = false;
      this.getMetaData();
    }
  }

  getConfig() {
    this.service.getConfiguration('type=ComponentConfig&name=' + this.componentName).subscribe(configs => {
      this.configs.emit(configs.length > 0 && configs[0]?.config ? configs[0].config : '');
      if (configs.length > 0 && configs[0].config.hasOwnProperty('url') && configs[0].config.hasOwnProperty('dataDict')) {
        this.config = configs[0].config;
        this.getMetaData();
      } else if (configs.length > 0 && configs[0].config.hasOwnProperty('dataDict')) {
        this.config = configs[0].config;
        [this.data_dict, this.count] = this.utilService.getMetaDataConfigsFormat({ ...this.config }, this.data);
        this.setData();
      }
    });
  }

  setData() {
    const dataCopy = [...this.data_dict];
    if (dataCopy.length % this.itemsInOneFlow != 0 || (dataCopy.length > 11 && dataCopy.length % this.itemsInOneFlow == 0)) {
      for (let i = 0; i < this.itemsInOneFlow - (dataCopy.length % this.itemsInOneFlow); i++) {
        this.data_dict.push({});
      }
    }

    if (this.metaDataConfig.isDetailPage) {
      if (this.data_dict.length < 12) {
        for (let j = this.data_dict.length; j < 12; j++) {
          this.data_dict.push({});
        }
      }
    }
    this.count = this.data_dict.length;
    this.metaCountDisplay = this.isExpanded ? this.data_dict.length : this.maxMetaCount;
    this.metaDataLoaded = true;
    this.loaded.emit(true);
    this.cdr.detectChanges();
  }

  setPopupData(event:any, isShowPopUp:boolean, popUpMeta:any) {
    let values =[];
    if (popUpMeta.values) {
      for (let i = 0; i < popUpMeta.values.length; i++) {
        values[i] = this.data[popUpMeta.values[i]];
      }
    }
    this.popUpData = {
      isShowPopUp: isShowPopUp,
      theme: popUpMeta.theme,
      popUpHeading: this.data[popUpMeta.title],
      columnHeading: popUpMeta.headings,
      values: values,
      currency: this.data.currency.shortForm
    }
    this.dataShare.setPopUpInfo({
      data: this.popUpData,
      event: event
    })
  }


  handleButtonClick(data) {
    if (data.config.showDialog) {
      if (data.config.dependantKey) {
        if (data.config.dependantKey.value === data.config.dependantKey.checkValue) {
          this.dataShare.showDialogBox({
            icon: "icon2-warning",
            title: data.config.buttonText,
            message: data.config.showDialog,
            actions: [
              {
                text: "Cancel",
                class: "btn btn-light btn-lg sbh-14 d-color me-2",
                onClick: () => {
                  this.dataShare.closeDialogBox();
                }
              }, {
                text: data.config.buttonActionText,
                class: "btn btn-primary sbh-14 btn-lg",
                onClick: () => {
                  this.handleButtonAPI(data.config.buttonFunc);
                }
              }
            ]
          });
        } else {
          this.utilService.setToast("The Lead has to be closed for the I/O Number to be generated.", "error");
        }
      }
    }
  }

  handleButtonAPI(buttonFunc) {
    this.service[buttonFunc](this.entityId).subscribe(result => {
      this.metaDataLoaded = false;
      this.getMetaData();
    }, (error: any) => {
      this.utilService.setToast(error.error, "error");
    }, () => {
      this.dataShare.closeDialogBox();
    });
  }

  expandView(event?: any) {
    this.isExpanded = !this.isExpanded;
    if (this.metaDataConfig.isDetailPage) {
      let columnCount = 4;
      if (this.isExpanded) {
        columnCount = Math.ceil(this.data_dict.length / this.itemsInOneFlow);
        this.maxWidth = 54 + ((columnCount - 4) * 13.5) + '%';
        this.minWidth = 54 + ((columnCount - 4) * 13.5) + '%';
      } else {
        this.maxWidth = '54%';
        this.minWidth = '54%';
      }
      this.detailPageGridItemWidth = 'calc((100% / ' + columnCount + ') - 2px)';
    }
    this.metaDataConfig.mixPanelExpanded = this.isExpanded;
    this.expandEvent.emit(this.isExpanded);
    this.metaCountDisplay = this.isExpanded ? this.data_dict.length : this.maxMetaCount;
  }

  getMetaData() {
    let api: Observable<any>;
    if (Array.isArray(this.config.url)) {
      let apiArray: Array<Observable<any>> = [];
      this.config.url.forEach((url: any) => {
        apiArray.push(this.service.getMetaData(url.entity, this.entityId, url.params).pipe(map(data => data?.results?.[0] ? data?.results?.[0] : data)));
      });
      api = forkJoin(apiArray);
    } else {
      api = this.service.getMetaData(this.config.url.entity, this.entityId, this.config.url.params);
    }
    api.subscribe({ next: result => {
      this.data = {};
      if (Array.isArray(result)) {
        this.data = Object.assign({}, ...result);
      } else {
        this.data = result;
      }
      this.outputData.emit(this.data);
      [this.data_dict, this.count] = this.utilService.getMetaDataConfigsFormat({ ...this.config }, this.data);
      this.setData();
    }, error: error => {
      if (this.metaDataConfig.isDetailPage) {
        if (error.status == 500) {
          this.router.navigateByUrl('systems/internalServerError');
        } else {
          this.router.navigateByUrl('systems/permissionDenied');
        }
      }
    }});
  }

  setMetaGridMode() {
    if (this.metaDataConfig?.isDetailPage) {
      this.divItemClass = 'w-color';
      if (this.metaDataConfig?.column) {
        this.gridContainerClass = 'dark detailPage d-flex flex-wrap';
        this.metaDataConfig.templateColumns = this.metaDataConfig.templateColumns || 2;
        this.renderBy = 'columns';
        this.detailPageGridItemWidth = 'calc((100%/' + this.metaDataConfig.templateColumns + ') - 2px)';
        this.itemsInOneFlow = this.metaDataConfig.templateColumns;
        this.maxMetaCount = this.metaDataConfig.templateColumns;
      } else {
        this.gridContainerClass = 'dark detailPage d-flex flex-wrap flex-column';
        this.itemsInOneFlow = this.metaDataConfig.templateRows;
        this.renderBy = 'rows';
        this.detailPageGridItemWidth = 'calc((100%/4) - 2px)';
        this.itemsInOneFlow = this.metaDataConfig.templateRows;
        this.maxMetaCount = 12;
      }
    } else {
      this.metaDataConfig.mode = this.metaDataConfig.mode || 'light';
      this.metaDataConfig.templateColumns = this.metaDataConfig.templateColumns || 2;
      this.gridContainerClass = this.metaDataConfig.mode + ' mt-3';
      this.divItemClass = (this.metaDataConfig.mode == 'light' ? 'd-color' : 'w-color');
      this.maxMetaCount = this.metaDataConfig.maxMetaCount ?? 6;
      this.itemsInOneFlow = this.metaDataConfig.templateColumns;
      this.renderBy = 'columns';
    }
  }

  toggleApprovalPane() {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': this.entityId, 'paneType': DatatableConfig.APPROVALPANE, 'showLeadSummary': false, 'tab': 'Approvals' });
  }

  isArray(value: any) {
    return Array.isArray(value);
  }

  checkIfImage(filename) {
    return Utility.checkIfImage(filename);
  }

  arrayTruncate(value: string) {
    let textArray = value.split(',');
    let returnText: string;
    if (textArray.length > 2) {
      returnText = `${textArray[0]} + ${textArray.length - 1} others`;
    } else if (textArray.length === 2) {
      returnText = `${textArray[0]} + 1 other`;
    } else if (textArray.length === 1) {
      returnText = `${textArray[0]}`;
    } else if (textArray.length === 0) {
      returnText = '-';
    }
    return returnText;
  }

  ngOnDestroy() {
    if (this.metaReloadSubscription) {
      this.metaReloadSubscription.unsubscribe();
    }
  }
}
