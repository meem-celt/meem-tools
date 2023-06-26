import { Component, ViewChild, Output, EventEmitter, Input, AfterViewInit, ChangeDetectorRef, SimpleChanges, OnChanges, HostListener, OnDestroy } from '@angular/core';
import { DatatableComponent, ColumnMode, SelectionType } from '@swimlane/ngx-datatable';
import { debounceTime, first } from 'rxjs/operators';
import { Subject, Subscription } from 'rxjs';
import { ApiService } from '../../_services/api.service';
import { Sorting } from './header-cell/header-cell.component';
import { ColumnReorder } from '../../_models/column-reorder.model';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { Router, ActivatedRoute } from '@angular/router';
import { DatatableUrlReform } from '../../_utility/DatatableUrlReform';
import { bottomHalfLoadingAnimation } from '../_shared-utility/dataLoadingAnimations';
import { DTMeta, RowAction } from '../../_models/datatable.model';
import { DtExtraFilterUtils } from '../../_utility/dtExtrafilter';
import { DatatableState } from './datatable-state';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Utility } from 'src/app/_helper/utils';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from '../../_services/mixpanel.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { environment } from 'src/environments/environment';
import { format, toDate, addDays } from 'date-fns/esm';
import { UserService } from 'src/app/_services/user.service';
import { MetricService } from 'src/app/_services/metric.service';
import { WizardComponent } from 'src/app/wizard-module/wizard/wizard.component';
import { BsModalService } from 'ngx-bootstrap/modal';
import { AppConfig } from './../../app.config';

@Component({
  selector: 'app-datatable',
  templateUrl: './datatable.component.html',
  styleUrls: ['./datatable.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class CommonDatatableComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Output() public expandTable = new EventEmitter<Boolean>();
  @Output() public rowCount = new EventEmitter<number>();
  @Output() public outputData = new EventEmitter<any>();
  @Output() public searchText = new EventEmitter<any>();
  @Output() public filterParams = new EventEmitter<any>();
  @Output() public dropDownActionEmitter = new EventEmitter<{}>();
  @Output() public selectedRows = new EventEmitter<any>();
  @Output() public enableSearch = new EventEmitter<Boolean>();
  @Input() public routerOutlet = '';
  @Input() public dataTableId: string;
  @Input() public footerTitle: string = 'Total';
  @Input() public datatableFilterParams;
  @Input() public customConfig;
  @Input() expand = false;
  @Input() limit = 10;
  @Input() externalData: any[];
  @Input() minHeight;
  @Input() darkBackground = true;
  @Input() rowIndicator: boolean;
  @Input() currentTab;
  @Input() simulationData;
  @Input() tableUniqueId: string = '0';
  @Input() defaultSelectAll: boolean = false;
  @Input() filterKeys;
  @Input() downloadUrl: string;
  @Input() externalParams: any;
  @Input() isTabInSidePane: Boolean;
  @Input() innerView = false;
  @ViewChild(DatatableComponent) table: DatatableComponent;

  columns: Array<any> = new Array<any>();
  backUpColumnsConfig: Array<any> = new Array<any>();
  dynamicColumns: Array<any> = new Array<any>();
  rows: Array<any> = new Array<any>();
  swapRows: Array<any> = new Array<any>();
  temp: Array<any> = new Array<any>();
  hoverIcons: Array<any> = new Array<any>();
  selectAllOnPage: any = {};
  internalFilter: boolean = false;
  pageComponentActions = [];
  approved: boolean = true;
  selected = [];
  searchInput = false;
  ColumnMode = ColumnMode;
  selectionType = SelectionType.checkbox;
  scrollBarHorizontal = false; //(window.innerWidth < 1200);
  count: number;
  offset: number = 0;
  end: number;
  page: number = 1;
  datas = [];
  next: boolean;
  previous: boolean;
  active = '';
  initialLoad: boolean = true;
  loadingIndicator: boolean = false;
  filters: {} = {};
  sortingFilter: Array<Sorting> = new Array<Sorting>();

  //dynamic fields
  tableApiURL: string;
  isCheckable: boolean = true;
  isBulkArchivable: boolean = false;
  isBulkEditable: boolean = false;
  isExpandable: boolean = false;
  isRowisExpandable: boolean = false;
  columnDraggable: boolean = false;
  minColumnsShowable: number = 0;
  maxColumnsShowable: number = 0;
  hiddenFields: string;
  dataTableTitle: string;
  dataTableDisplayName: string;
  searchShowable: boolean = false;
  downloadAble: boolean = false;
  filterAble: boolean = false;
  isMetrics: boolean = false;
  useExternalDataForDownload: boolean = false;
  customColumns = [];
  customPageHeader: string = '';
  columnSelectionAble: boolean = false;
  uiElement: string;
  searchValue: string = '';
  searchFields: string = '';
  dTMeta: DTMeta[];
  extraMetaFilters;
  rowAction: RowAction;
  userId: number;
  teamId: number;
  dataTableConfig: any;
  middleBtnClick: boolean = false;
  ctrlBtnHeld: boolean = false;

  //DT dropDownActions
  dropDown: boolean = false;
  dropDownOptions = [];
  show: boolean = false;
  selectedOption: any;
  // temp1: any;
  private subject: Subject<any> = new Subject();

  urlId: string;
  loaded = false;
  externalDatatableFilterParams;
  tableConfigAPI: any;
  dataAPI: any;
  dataURL: any;
  isCreateFromDatatable: boolean = false;
  buttonConfig = [];
  activeUrl;
  reloadSubscription: Subscription;
  disableCreateEntity = false;
  dataTableHeight: string;
  dataTableHeightClass: string;
  dataTableMeta: any = {};
  rightClickData: any;
  terminologyData: any = {};
  datatableWidth: number;
  globalFilterSubscription: Subscription;
  globalFilter: any;
  globalFilterChanged = 0;
  viewBy = "default";
  dynamicDimensions = [];
  lastColumn: any;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef,
    private dataShare: DataShareService,
    private router: Router,
    private route: ActivatedRoute,
    private pageConfig: PageComponentActionsService,
    private utilService: UtilsService,
    private mixpanelService: MixpanelService,
    private userService: UserService,
    private formUtilService: FormUtilService,
    private metricService: MetricService,
    private modalService: BsModalService,
    private config: AppConfig
  ) {
    this.dataTableHeight = this.minHeight ? document.documentElement.style.getPropertyValue('--minHeight') : document.documentElement.style.getPropertyValue('--height');
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result === true || result?.['tableUniqueId'] === this.tableUniqueId) {
        this.tableConfig();
        this.resetTable();
        this.cdr.detectChanges();
      }
    });
  }

  toggleExpandRow(row) {
    this.table.rowDetail.toggleExpandRow(row);
  }

  onDetailToggle(event) {

  }

  ngOnInit() {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
      if (this.externalData) {
        this.searchText.emit(searchTextValue);
      }
      if ((this.filters && this.filters['search'] && this.filters['search'] != searchTextValue.trim()) ||
        (!(this.filters && this.filters['search']) && searchTextValue.trim() != '')) {
        this.searchFilter(searchTextValue);
        this.mixpanelService.dataTableActions('Search');
      }
    });
    this.getButtonConfigForDatatable();
    this.getDataTableDropDown();
    this.loadingIndicator = true;
    this.pageComponent();
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(filters => {
      this.globalFilter = filters;
      this.viewBy = this.globalFilter?.view_by?.label ?? this.viewBy;
      this.fetch(this.offset);
    });
    this.cdr.detectChanges();
  }

  ngAfterViewInit() {
    this.toggleMinHeight();
    this.route.params.subscribe(params => {
      if ('id' in params) {
        this.urlId = params["id"];
        this.tableConfig();
        this.externalData ? true : this.resetTable();
      }
    });
    this.route.queryParams.subscribe(params => {
      if (params.hasOwnProperty('dtTabName') && params.hasOwnProperty('editId')) {
        this.searchInput = true;
        this.searchValue = params['editId'];
        this.onValueChanges(this.searchValue);
      }
    });

  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.externalParams?.currentValue) {
      if (changes.externalParams.currentValue?.report_parameters) {
        this.datas = [];
        this.searchValue = '';
        if (this.filters?.hasOwnProperty('search')) {
          delete this.filters['search'];
        }
        if (!changes.externalParams.firstChange) {
          this.fetch(0);
        }
      }
    }
    if ((changes.dataTableId && changes.dataTableId.currentValue !== undefined)
      || (changes.customConfig && changes.customConfig.currentValue !== undefined)) {
      this.tableConfig();
      this.resetTable();
      this.loadingIndicator = true;
      this.cdr.detectChanges();
      this.externalData ? this.setExternalData() : '';
    }
    if (changes.filters && changes.filters.currentValue) {
      this.filters = changes.filters.currentValue;
    }
    if (changes?.datatableFilterParams?.currentValue) {
      this.externalDatatableFilterParams = changes.datatableFilterParams.currentValue;

      // Show a column if a particular filter is set. 
      if (this.dTMeta && this.dTMeta['urlIncludesCheck']) {
        let url = this.service.toQueryParams(this.datatableFilterParams);
        if (url.includes(this.dTMeta['urlIncludesCheck'])) {
          this.dataTableId = this.dTMeta['dataTableId'];
          this.tableConfig();
        }
      }
      if (this.dTMeta && this.dTMeta['urlDoesNotIncludeCheck']) {
        let url = this.service.toQueryParams(this.datatableFilterParams);
        if (!url.includes(this.dTMeta['urlDoesNotIncludeCheck'])) {
          this.dataTableId = this.dTMeta['dataTableId'];
          this.tableConfig();
        }
      }

      if (this.tableApiURL) {
        if (this.externalParams) {
          this.datas = [];
        }
        this.fetch(0);
      }
    }

    if (changes.minHeight && changes.minHeight.currentValue) {
      this.minHeight = changes.minHeight.currentValue;
      this.toggleMinHeight();
    }

    if (changes.limit && changes.limit.currentValue) {
      this.limit = changes.limit.currentValue
    } else {
      if (!this.limit) {
        this.limit = this.expand ? 20 : 10;
      }
    }
    if (changes.externalData && changes.externalData.currentValue) {
      this.externalData = changes.externalData.currentValue;
      this.setExternalData();
    }

    if (changes.simulationData && changes.simulationData) {
      document.documentElement.style.setProperty(`--border_radius`, changes.simulationData.currentValue ? '0px' : '6px');
    }
  }

  setExternalData() {
    this.selected = [];
    this.selectedOption = undefined;
    this.fetch(this.offset);
  }

  getRowClass = (row) => {
    if (row.hasOwnProperty('customClass')) {
      let customClass = row['customClass'];
      if (customClass) {
        return customClass;
      }
    }
  }

  dropDownOptionChange(option) {
    this.selectedOption = (this.selectedOption && this.selectedOption == option.label) ? undefined : option.label;
    if (this.selectedOption) {
      let data = { rowData: this.selected, selectedOption: option.value };
      this.dropDownActionEmitter.emit(data);
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    if (this.table) {
      this.table.recalculate();
      this.table.recalculateColumns();
    }
  }

  getDataTableDropDown() {
    let fields = "id,name,display_name,value,label,orderingNumber";
    this.service.getDropdownOptions(fields, 'dataTables__id=' + this.dataTableId).subscribe((result) => {
      if (result.length > 0) {
        this.dropDown = true;
        this.dropDownOptions = result;
      }
    });
  }

  resetTable() {
    if (this.table && this.table.selected) {
      this.table.selected.splice(0, this.table.selected.length);
      this.selectAllOnPage = {};
      this.selected.splice(0, this.selected.length);
    }
    this.offset = 0;
    this.rows = [];
    this.datas = [];
    this.swapRows = [];
    this.count = 0;
    this.dataTableTitle = '';
    this.cdr.detectChanges();
    if (this.table?.rowDetail) {
      this.table.rowDetail.collapseAllRows();
    }
  }

  getIds(array) {
    return array.map(function (e) { return e.id; });
  }

  onValueChanges(e) {
    this.subject.next(e);
  }

  searchFilter(event: string) {
    const val = event.toLowerCase();
    if (val !== '') {
      this.filters['search'] = val;
      this.filters['search_fields'] = this.searchFields;
    } else {
      delete this.filters['search'];
      delete this.filters['search_fields'];
    }
    this.fetch(0);
  }

  reorderColumn(event) {
    let newOrderedColumns = [...this.columns];
    newOrderedColumns.splice(event.newValue - 1, 0, newOrderedColumns.splice(event.prevValue - 1, 1)[0]);
    let columnReorder = new Array<ColumnReorder>();
    let i = 0;
    newOrderedColumns.forEach(function (newColumn) {
      let col = new ColumnReorder;
      col.id = newColumn['id'];
      col.orderingNumber = 0;
      i++;
      columnReorder.push(col);
    });
    this.service.putDatatableReorder(this.dataTableId, { 'columns': columnReorder }).subscribe((result) => {
      this.tableConfig();
    });
  }

  columnSelection(event) {
    let columnSelections = new Array<ColumnReorder>();
    let newColumnsSelection = [...this.columns];
    event.forEach(function (newColumn) {
      const index = newColumnsSelection.findIndex(p => p.id == newColumn.id);
      if (index !== undefined && index > -1) {
        if (newColumn.isChecked) {
          // newColumnsSelection.splice(index, 0);
          let col = new ColumnReorder;
          col.id = newColumn.id;
          col.orderingNumber = newColumnsSelection[index].orderingNumber;
          columnSelections.push(col);
        }
      } else {
        if (newColumn.isChecked) {
          let col = new ColumnReorder;
          col.id = newColumn.id;
          col.orderingNumber = newColumnsSelection.length + 1;
          columnSelections.push(col);
        }
      }
    });
    columnSelections.sort(function (first, second) { return first.orderingNumber - second.orderingNumber; });
    let i = 0;
    columnSelections.forEach(function (col) {
      col['orderingNumber'] = i;
      i++;
    });
    this.service.putDatatableReorder(this.dataTableId, { 'columns': columnSelections }).subscribe((result) => {
      this.tableConfig();
    });
  }

  fieldFilter(event) {
    const val = event.target.value.toLowerCase();
    this.filters = [];
    if (val !== '') {
      this.filters['search'] = val;
    }
    this.fetch(0);
  }

  getWidth() {
    const datatableWidth = document.getElementsByClassName("phoenix-datatable");
    if (datatableWidth.length > 0 && this.columns.length > 0) {
      if (!this.datatableWidth || this.datatableWidth != datatableWidth[0].clientWidth) {
        this.datatableWidth = datatableWidth[0].clientWidth;
        setTimeout(() => {
          this.getWidth();
        }, 0);
        return;
      }
      let screenWidth = window.screen.availWidth;
      let widthTotal = 0;
      let columns = JSON.parse(JSON.stringify(this.getValidColumns()));
      columns.forEach(column => {
        if (screenWidth >= 1920) {
          column.width = column.width;
        } else if (screenWidth > 1440 && screenWidth < 1920) {
          if (column.width <= 150) {
            column.width = column.width;
          } else
            column.width = column.width * 0.8;
        } else if (screenWidth > 1366 && screenWidth <= 1440) {
          if (column.width <= 150)
            column.width = column.width;
          else
            column.width = column.width * 0.75;
        } else {
          if (column.width <= 150)
            column.width = column.width;
          else
            column.width = column.width * 0.625;
        }
        if (column.name == this.lastColumn.name) {
          column['min-width'] = column.width;
          column.width = null;
        }
        widthTotal += column.width;
      })
      if (this.isCheckable) {
        widthTotal += 32;
      }
      this.columns = columns;
      this.columns[this.columns.length - 1].width = Math.abs(datatableWidth[0].clientWidth - widthTotal);
      this.cdr.detectChanges();
    } else {
      setTimeout(() => {
        this.getWidth();
      }, 0);
    }
  }

  getUserDetails() {
    let data = { ...this.userService.userProfileDetails };
    this.userId = data?.id;
    this.teamId = data?.team;
  }

  tableConfig() {
    // let page_name = this.route.url['_value'][0].path;
    if (this.tableConfigAPI) {
      this.tableConfigAPI.unsubscribe();
    }
    if (this.dataTableId) {
      this.tableConfigAPI = this.service.getDataTableConfig(this.dataTableId).subscribe((result) => {
        if (result && result.columns) {
          if (result.dataURL) {
            // If you do not need urlId to be appended to the table API URL, add detachUrlId to meta of DT Config.
            if (this.urlId && !(result['meta'] && result['meta']['detachUrlId'])) {
              this.tableApiURL = DatatableUrlReform.urlReform(result.dataURL + this.urlId);
              this.dataURL = result.dataURL + this.urlId;
            } else if (this.customConfig) {
              if (result['meta'] && result['meta']['type'] && result['meta']['appendUserId']) {
                this.getUserDetails();
                this.tableApiURL = DatatableUrlReform.urlReform(result.dataURL + this.userId);
                this.dataURL = result.dataURL + this.userId + '&';
                this.fetch(this.offset);
              } else {
                this.tableApiURL = DatatableUrlReform.urlReform(this.customConfig['url']);
                this.dataURL = this.customConfig['url'];
              }
            }
            else {
              this.tableApiURL = DatatableUrlReform.urlReform(result.dataURL);
              //append date to URL
              if (result['meta'] && result['meta']['appendToQueryParams'] && result['meta']['param']) {
                this.dataURL = this.tableApiURL;
              } else if (result['meta']?.['setParamsByDateString']) {
                this.tableApiURL = this.utilService.setUrlByDateParams(result.meta, result.dataURL);
              } else {
                this.dataURL = result.dataURL;
              }
            }
            this.tableApiURL = this.tableApiURL.replace('$urlId', this.urlId);
          }
          this.dataTableConfig = result;
          this.dataTableTitle = result.name;
          this.dataTableDisplayName = result.displayName;
          this.columns = result.columns;
          this.backUpColumnsConfig = result.columns;
          this.dynamicColumns = [...this.backUpColumnsConfig.filter(col => col.isDimension && col.meta?.showInDynamicDimension)];
          this.dynamicDimensions = this.dynamicColumns.map(el => el.dataKey);
          this.hoverIcons = result.hoverIcons;
          this.isCheckable = result.isCheckBox;
          this.isExpandable = result.isExpandable;
          this.isBulkArchivable = result.isBulkArchivable;
          this.isBulkEditable = result.isBulkEditable;
          this.columnDraggable = result.isDraggable;
          this.minColumnsShowable = result.minColumnsShowable;
          this.maxColumnsShowable = result.maxColumnsShowable;
          this.footerTitle = result.footerTitle;
          this.hiddenFields = result.hiddenFields !== null ? result.hiddenFields : '';
          this.dTMeta = result.metaFilters;
          this.extraMetaFilters = DtExtraFilterUtils.getMetaFilter(this.dTMeta);
          this.rowAction = result.rowAction;
          this.dataTableMeta = result.meta;
          this.terminologyData = this.dataTableConfig.terminologyMeta || {};

          this.searchFields = '';
          this.columns.filter(column => column.isSearchable).forEach(column => {
            if (column.override_search_key && column.override_search_key.includes(',')) {
              column.override_search_key.split(',').forEach(col => {
                this.searchFields += ',$' + col.replace('.', '__');
              });
            } else {
              this.searchFields += ',$' + (column.override_search_key ? column.override_search_key : (column.override_data_key ? column.override_data_key : column.dataKey)).replace('.', '__');
            }
          });
          if (this.searchFields) {
            this.searchFields = this.searchFields.substring(1);
          }
          if (this.filters && this.filters['search_fields']) {
            if (this.searchFields) {
              this.filters['search_fields'] = this.searchFields;
            } else {
              delete this.filters['search_fields'];
            }
          }
          if (this.dataTableConfig?.['rightClickDropdownOptions']?.length) {
            this.rightClickData = { 'dropdownOptions': this.dataTableConfig?.['rightClickDropdownOptions'] };
          }

          this.searchShowable = result.search;
          this.downloadAble = result.download;
          this.filterAble = result.filters;
          this.columnSelectionAble = result.columnSelection;
          if (result.ui_element) {
            this.uiElement = result.ui_element.name;
          }
          this.columns.sort(function (first, second) { return first.orderingNumber - second.orderingNumber; });
          // Logic to make sure meta column is always the last column
          let meta_column = this.columns.find(column => column.columnType === 'meta');

          this.columns = this.columns.filter(column => column.columnType !== 'meta');

          if (result.meta && result.meta.hasOwnProperty('selectionType')) {
            this.selectionType = result.meta['selectionType'];
          }

          if (meta_column) {
            this.columns.push(meta_column);
          }

          if (this.tableApiURL && Object.keys(this.extraMetaFilters).length > 0) {
            this.tableApiURL = this.tableApiURL + '&' + this.service.toQueryParams(this.extraMetaFilters);
          }
          this.lastColumn = this.columns[this.columns.length - 1];
          this.loaded = true;
          this.getWidth();
          this.toggleMinHeight();

          if (this.externalDatatableFilterParams && Object.keys(this.externalDatatableFilterParams).length > 0) {
            this.fetch(0);
          } else {
            this.fetch(this.offset);
          }
        }
      });
    }
  }

  getSubmissionParams() {
    let submissionParams = {};
    switch (this.dTMeta['type']) {
      case 'programmatic-overall':
        submissionParams = {
          "reports": [
            {
              "view": "core.views.ProgrammaticPartnerDailyDeliveryViewSet",
              "report_parameters": {
                "date_range": {
                  "start_date": this.externalDatatableFilterParams['date__range'].split(',')[0],
                  "end_date": this.externalDatatableFilterParams['date__range'].split(',')[1]
                },
                "dimensions": [
                  "partner__name",
                  "partner_id"
                ],
                "metrics": [
                  "impressions",
                  "inventory",
                  "raw_revenue",
                  "translated_revenue"
                ],
                "dimension_filters": [
                  {
                    "filters": [
                      {
                        "field": "partner__is_active",
                        "value": true,
                        "operator_string": "=",
                        "include": true
                      }
                    ]
                  }
                ],
                "calculated_metrics": [
                  {
                    "name": "translated_ecpm",
                    "formula": "(translated_revenue__sum * 1000) / impressions__sum",
                    "returnType": "float"
                  },
                  {
                    "name": "raw_ecpm",
                    "formula": "(raw_revenue__sum * 1000) /impressions__sum",
                    "returnType": "float"
                  }
                ]
              }
            },
            {
              "view": "core.views.ProgrammaticPartnerDailyDeliveryViewSet",
              "report_parameters": {
                "date_range": {
                  "start_date": Utility.toISOLocal(toDate(addDays(new Date(), -7))).split('T')[0],
                  "end_date": Utility.toISOLocal(toDate(addDays(new Date(), -1))).split('T')[0]
                },
                "dimensions": [
                  "partner__name",
                  "partner_id"
                ],
                "dimension_filters": [
                  {
                    "filters": [
                      {
                        "field": "partner__is_active",
                        "value": true,
                        "operator_string": "=",
                        "include": true
                      }
                    ]
                  }
                ],
                "metrics": [
                  {
                    "name": "revenue",
                    "alias": "revenue_for_trend"
                  }
                ],
                "calculated_metrics": [
                  {
                    "name": "revenue__avg",
                    "formula": "revenue_for_trend / 7",
                    "returnType": "float"
                  }
                ]
              }
            },
            {
              "view": "core.views.ProgrammaticPartnerDailyDeliveryViewSet",
              "report_parameters": {
                "date_range": {
                  "start_date": Utility.toISOLocal(toDate(new Date())).split('T')[0],
                  "end_date": Utility.toISOLocal(toDate(new Date())).split('T')[0]
                },
                "dimensions": [
                  "partner__name",
                  "partner_id"
                ],
                "dimension_filters": [
                  {
                    "filters": [
                      {
                        "field": "partner__is_active",
                        "value": true,
                        "operator_string": "=",
                        "include": true
                      }
                    ]
                  }
                ],
                "metrics": [
                  {
                    "name": "revenue",
                    "alias": "today_revenue"
                  }
                ]
              }
            }
          ],
          "metrics": [
            {
              "name": "revenue_trend",
              "formula": "(today_revenue - revenue__avg) / ((revenue__avg + today_revenue) * 1.0 / 2) * 100",
              "returnType": "float"
            }
          ],
          "meta_in_response": true,
          "pagination": {
            "limit": this.limit,
            "offset": this.offset
          }
        };
        if (this.externalDatatableFilterParams['partner__name']?.length) {
          submissionParams['reports'][0]['report_parameters']['dimension_filters'][0]['filters'].push({
            'field': 'partner__name',
            'value': this.externalDatatableFilterParams['partner__name'],
            'operator_string': 'in',
            'include': true
          });
        }
        if (this.externalDatatableFilterParams['inventory_type']) {
          submissionParams['reports'][0]['report_parameters']['dimension_filters'][0]['filters'].push({
            'field': 'inventory_type',
            'value': this.externalDatatableFilterParams['inventory_type'],
            'operator_string': '=',
            'include': true
          });
        }
        break;
      case 'programmatic-partner':
        submissionParams = {
          "report_parameters": {
            "time_dimension": "day",
            "date_range": {
              "start_date": this.externalDatatableFilterParams['date__range'].split(',')[0],
              "end_date": this.externalDatatableFilterParams['date__range'].split(',')[1]
            },
            "dimensions": ["partner__name"],
            "order_by": [{ "field_name": "day" }],
            "metrics": ["impressions", "raw_revenue", "translated_revenue"],
            "calculated_metrics": [
              {
                "name": "ecpm",
                "formula": "(translated_revenue__sum * 1000) / impressions__sum",
                "returnType": "float"
              },
              {
                "name": "ecpm_in_dollars",
                "formula": "(raw_revenue__sum * 1000) / impressions__sum",
                "returnType": "float"
              }
            ],
            "dimension_filters": [
              {
                "filters": []
              }
            ],
            "meta_in_response": true,
            "pagination": {
              "limit": this.limit,
              "offset": this.offset
            }
          }
        }
        submissionParams['report_parameters']['dimension_filters'][0]['filters'].push({
          'field': 'partner__name',
          'value': this.customConfig['name'],
          'operator_string': '=',
          'include': true
        });
        if (this.externalDatatableFilterParams['inventory_type']) {
          submissionParams['report_parameters']['dimension_filters'][0]['filters'].push({
            'field': 'inventory_type',
            'value': this.externalDatatableFilterParams['inventory_type'],
            'operator_string': '=',
            'include': true
          });
        }
        break;
    }
    return submissionParams;
  }

  fetch(offset: number, updateAllCount?: boolean, pageChange?: boolean) {
    if (this.dataAPI) {
      this.dataAPI.unsubscribe();
    }
    if (this.tableApiURL) {
      this.startTime = new Date().getTime();
      this.loadingIndicator = true;
      this.offset = offset;
      if (offset === 0) {
        this.page = 1;
      }
      this.rows = [];
      if (this.externalDatatableFilterParams && Object.keys(this.externalDatatableFilterParams).length > 0) {
        this.tableApiURL = DatatableUrlReform.urlReform(this.dataURL) + this.service.toQueryParams(this.externalDatatableFilterParams);
      }
      // If fields do not need to be passed to the table API URL, set detachFields true in Datatable Meta Config. 
      let fields = ((this.externalDatatableFilterParams && Object.keys(this.externalDatatableFilterParams).length > 0) ? this.externalDatatableFilterParams : (this.dTMeta && this.dTMeta['type'] && this.dTMeta['type'].includes('detachFields'))) ? '' : '&fields=' + this.columns.map(el => el.dataKey.split('.').join("__")).join();
      fields = this.hiddenFields ? fields + ',' + this.hiddenFields : fields;
      if (this.dTMeta && this.dTMeta['isPostApi']) {
        if (this.externalParams && this.dTMeta.hasOwnProperty('pagination') && !this.dTMeta['pagination']) {
          delete this.externalParams['report_parameters']['download'];
          if (!pageChange) {
            let apiUrl = this.tableApiURL;
            if (this.filters?.['search'] && this.filters?.['search_fields']) {
              let filter = {
                search: this.filters['search'],
                search_fields: this.filters['search_fields']
              };
              apiUrl += (apiUrl.includes('?') ? '&' : '?') + this.service.toQueryParams(filter);
            }
            this.dataAPI = this.service.postBaseURL(apiUrl, this.externalParams)
              .subscribe((result) => {
                this.count = result.results.length;
                this.datas = [...result['results']];
                this.rows = this.datas.slice(0, this.limit);
                this.loadingIndicator = false;
                this.initialLoad = false;
                this.outputRowCount(updateAllCount);
                this.toggleMinHeight();
                this.checkCreateFromDataTable();
                this.endTime = new Date().getTime();
                this.mixPanelDataTableUpdatedEvent();
                this.cdr.detectChanges();
              });
          } else {
            this.rows = this.datas.slice(this.offset, this.offset + this.limit);
            this.toggleMinHeight();
            this.checkCreateFromDataTable();
          }
        } else if (this.dTMeta['isReportMetricAPI']) {
          // new report api support only "core/report"
          const report_parameters = JSON.parse(JSON.stringify(this.metricService.getViewByReportingParameters(JSON.parse(JSON.stringify(this.dataTableMeta.report_parameters)), this.viewBy)));
          const nonDynamicDimensionKey = this.backUpColumnsConfig.filter(col => col.isDimension && !col.meta?.showInDynamicDimension).map(el => el.dataKey);
          Object.assign(this.filters, { 'search': { "value": this.searchValue, 'searchFields': this.searchFields.replaceAll('$', '').split(',') } });
          const dt_report_params = this.metricService.setDatatableParams(
            report_parameters, this.globalFilter, this.filters, this.dynamicDimensions.concat(nonDynamicDimensionKey), this.sortingFilter,
            this.offset, this.limit);
          this.getDataForTableUsingPost(dt_report_params, updateAllCount)
        } else {
          let submissionParams = this.getSubmissionParams();
          this.isMetrics = true;
          if (submissionParams.hasOwnProperty('reports')) {
            this.getDataForTableUsingPost(submissionParams, updateAllCount);
          } else {
            this.dataAPI = this.service.getProgrammaticDeliveryDataMetricsForDataTable(submissionParams)
              .subscribe((result) => {
                this.count = result['recordsTotal'];
                this.rows = result?.['results'] ? [...result['results']] : [];
                this.loadingIndicator = false;
                this.initialLoad = false;
                this.outputRowCount(updateAllCount);
                this.toggleMinHeight();
                this.endTime = new Date().getTime();
                this.mixPanelDataTableUpdatedEvent();
                this.cdr.detectChanges();
              });
          }
        }
      } else {
        this.isMetrics = false;
        let urlWithoutInitialFilter;
        if (this.dataTableMeta?.['resetURLOnFilters']?.['url'] && Object.keys(this.filters).length > 0
          && Array.isArray(this.dataTableMeta['resetURLOnFilters']?.['filterKeys']) && this.dataTableMeta['resetURLOnFilters']['filterKeys'].some(el => this.filters.hasOwnProperty(el))) {
          const meta = this.dataTableMeta?.['resetURLOnFilters']
          urlWithoutInitialFilter = meta['url'] + (meta['urlIdKey'] ? meta['urlIdKey'] + '=' + this.urlId + '&' : '');
        }
        const finalURL = urlWithoutInitialFilter ?? this.tableApiURL;
        this.dataAPI = this.service.getDataTableRows(finalURL + fields, offset, this.filters, this.limit)
          .subscribe((result) => {
            this.count = result['recordsTotal'];
            this.rows = [...result['results']];
            this.loadingIndicator = false;
            this.initialLoad = false;
            this.outputRowCount(updateAllCount);
            this.toggleMinHeight();
            this.checkCreateFromDataTable();
            if (this.defaultSelectAll) {
              this.selectAll()
            }
            this.endTime = new Date().getTime();
            this.mixPanelDataTableUpdatedEvent();
            this.cdr.detectChanges();
          });
      }
    } else {
      if (this.dTMeta && this.dTMeta['useExternalDataForDownload']) {
        this.useExternalDataForDownload = true;
        this.customColumns = this.dTMeta['columns'];
        this.customPageHeader = this.dTMeta['customPageHeader'];
      }
      if (this.filters) {
        this.filterParams.emit(this.filters);
      }
      if (this.externalData && Array.isArray(this.externalData)) {
        this.count = this.externalData ? this.externalData.length : 0;
        this.rows = DtExtraFilterUtils.paginate(this.externalData, this.limit, this.page);
      }
      this.loadingIndicator = false;
    }

    if (this.table) {
      this.table.recalculate();
    }
    this.cdr.detectChanges();
  }

  getDataForTableUsingPost(submissionParams, updateAllCount) {
    this.dataAPI = this.service.postBaseURL('core/report/', submissionParams).subscribe((result) => {
      this.count = result['recordsTotal'];
      this.rows = [...result['results']];
      this.loadingIndicator = false;
      this.initialLoad = false;
      this.outputRowCount(updateAllCount);
      this.toggleMinHeight();
      this.endTime = new Date().getTime();
      this.mixPanelDataTableUpdatedEvent();
      this.cdr.detectChanges();
    });
  }

  outputRowCount(updateAllCount: boolean) {
    if (updateAllCount) {
      this.rowCount.emit(null);
    } else {
      this.rowCount.emit(this.count);
    }
  }

  getCellClass({ row, column, value }): any {
    return {
      'is-female is-circle': value === 'female'
    };
  }

  LoadInfo(offset) {
    // For pagination
    this.page = offset.page;
    this.fetch((this.page - 1) * this.limit, false, true);
  }

  sortCallback(event): void {
    this.sortingFilter = [];
    const i = this.sortingFilter.findIndex(_item => _item.orderingKey === event.dataKey);
    if (i > -1) {
      if (this.sortingFilter[i].order == event.order) {
        this.sortingFilter.splice(i, 1);
      } else {
        this.sortingFilter[i] = event;
      }
    } else {
      this.sortingFilter.push(event);
    }
    this.updateSortingFilter();
  }

  updateSortingFilter() {
    let data: Array<String> = Array<String>(); // varaible initialized to form the query value for order params
    if (this.dTMeta && this.dTMeta['isPostApi']) {
      let submissionParams = this.getSubmissionParams();
      this.isMetrics = true;

      if (this.externalParams) {
        this.externalParams['report_parameters']['order_by'] = [{ "field_name": this.sortingFilter[0].orderingKey, "sort_order": this.sortingFilter[0].order === '-' ? 'descending' : 'ascending' }]
        this.dataAPI = this.service.postBaseURL(this.tableApiURL, this.externalParams)
          .subscribe((result) => {
            this.count = result.results.length;
            this.datas = [...result['results']];
            this.rows = this.datas.slice(0, this.limit);
            this.loadingIndicator = false;
            this.initialLoad = false;
            this.toggleMinHeight();
            this.checkCreateFromDataTable();
            this.endTime = new Date().getTime();
            this.mixPanelDataTableUpdatedEvent();
          });
      } else if (this.dTMeta['isReportMetricAPI']) {
        this.fetch(this.offset);
      } else {
        if (submissionParams.hasOwnProperty('reports')) {
          this.loadingIndicator = false;
          this.initialLoad = false;
          return;
        }
        submissionParams['report_parameters']['order_by'] = [{ "field_name": this.sortingFilter[0].orderingKey, "sort_order": this.sortingFilter[0].order === '-' ? 'descending' : 'ascending' }]
        this.dataAPI = this.service.getProgrammaticDeliveryDataMetricsForDataTable(submissionParams)
          .subscribe((result) => {
            this.count = result['recordsTotal'];
            this.rows = [...result['results']];
            this.loadingIndicator = false;
            this.initialLoad = false;
            this.outputRowCount(false);
            this.toggleMinHeight();
          });
      }
    } else {
      this.isMetrics = false;
      this.sortingFilter.forEach(function (key) {
        data.unshift(key.order + '' + key.orderingKey);
      });
      this.filters['ordering'] = data.join(',');
      this.fetch(this.offset);
    }
  }

  toggleTableView(event) {
    this.expand = !this.expand;
    this.limit = this.expand ? 20 : 10;
    this.swapData();
    this.expandTable.emit(this.expand);
    this.toggleMinHeight();
    this.tableConfig();
    this.resetTable();
    this.loadingIndicator = true;
    this.mixpanelTabExpansion();
  }

  swapData() {
    this.temp = this.rows;
    this.rows = this.swapRows;
    this.swapRows = this.temp;
  }

  toggleMinHeight() {
    if (this.minHeight) {
      this.dataTableHeightClass = 'datatableWithMinHeight';
      document.documentElement.style.setProperty('--minHeight', this.minHeight);
    } else {
      this.dataTableHeightClass = 'regularDatatable';
      document.documentElement.style.setProperty('--height', this.expand ? '800px' : '400px');
    }
    this.setCustomHeight();
  }

  getEndActionUrl(): string {
    let url = this.tableApiURL.split('?')[0];
    if (this.dataTableMeta && this.dataTableMeta['coreDataURL']) {
      url = this.dataTableMeta['coreDataURL']
    }
    return url;
  }

  getBulkSelectedIds() {
    return this.selected.map(value => value.id);
  }

  bulkAction(event: string) {
    let id = this.getBulkSelectedIds();
    let url = this.getEndActionUrl();
    let capitalName = event.slice(0, 1).toUpperCase() + event.slice(1);
    this.mixpanelService.dataTableActions('Bulk ' + capitalName);
    switch (event) {
      case (DatatableConfig.ARCHIVE):
        this.dataShare.showDialogBox({
          icon: 'icon2-warning',
          title: capitalName + ' ' + this.footerTitle,
          message: 'Are you sure you want to ' + event + ' this ' + this.footerTitle + '?',
          actions: [
            {
              text: 'Cancel',
              class: 'btn btn-light btn-lg sbh-14 d-color me-2',
              onClick: () => { }
            }, {
              text: 'Archive',
              closeable: false,
              class: 'btn btn-primary sbh-14 btn-lg',
              onClick: () => {
                this.archive(id, url);
              }
            }
          ]
        });
        break;
    }
  }


  getPaneData(event) {
    if (this.hoverIcons) {
      let paneConfig = this.hoverIcons.filter(el => { return el.action === event.type })[0];
      if (paneConfig && paneConfig['metaData'] && paneConfig['metaData'].id && paneConfig['metaData'].name) {
        return { 'id': this.rows[event.id][paneConfig['metaData'].id], 'name': this.rows[event.id][paneConfig['metaData'].name] };
      }
    }
  }

  endAction(event: any, row: any) {
    let id = row['id'];
    let url = this.getEndActionUrl();

    switch (event.type) {
      case (DatatableConfig.ARCHIVE):
      case (DatatableConfig.DELETE):
      case (DatatableConfig.UNARCHIVE):
        this.showDialogBox(event.type, id, url);
        break;
      case (DatatableConfig.LEADRECON):
      case (DatatableConfig.GOALRECON):
      case (DatatableConfig.CAMPAIGNRECON):
        const configName = this.getPaneData(event);
        if (configName && configName.id && configName.name) {
          this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': configName.id, 'paneType': DatatableConfig.REVENUEPANE, 'name': configName.name, 'page': this.getReconType(event.type) });
        }
        break;

      case (DatatableConfig.APPROVALPANE):
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': id, 'paneType': DatatableConfig.APPROVALPANE, 'tab': 'Approvals' });
        break;

      case (DatatableConfig.DUPLICATE):
        this.formUtilService.setDuplicateEntityForm(this.getAddButtonId(this.dataTableConfig?.detailPageUrl, ''), id);
        break;

      case (DatatableConfig.TICKETPANE):
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, paneType: event.type, 'id': row?.ticket_ids ?? '' });
        break;
    }

    if ([DatatableConfig.LEADRECON, DatatableConfig.GOALRECON, DatatableConfig.CAMPAIGNRECON].includes(event.type)) {
      this.mixpanelHoverAction(DatatableConfig.REVENUEPANE);
    } else {
      this.mixpanelHoverAction(event.type);
    }
  }

  searchClickOutside() {
    if (this.searchValue.length === 0) {
      this.enableSearch.emit(false);
      this.searchInput = false;
    } else {
      this.searchInput = true;
    }
  }

  duplicateLead(param, config, id) {
    let copy_depth = 0;

    if (param && param.hasOwnProperty('targeting')) {
      if (param['targeting']) {
        copy_depth = 2;
      } else {
        copy_depth = 1;
      }
    }
    this.service.postBaseURL('core/lead/' + id + '/copy/', { copy_depth: copy_depth }).subscribe({
      next: result => {
        this.router.navigate(['/core/leadDetail', result.id]).then(() => {
          this.dataShare.closeDialogBox();
          this.utilService.setToast(config.success_snackbar.message);
        });
      }, error: () => {
        this.dataShare.closeDialogBox();
        this.utilService.setToast(config.error_snackbar.message);
      }
    });
  }

  getReconType(type: string) {
    switch (type) {
      case (DatatableConfig.LEADRECON): return 'leadDetail';
      case (DatatableConfig.CAMPAIGNRECON):
      case (DatatableConfig.REVENUEPANE): return (this.footerTitle.toLowerCase().includes('goal') ? 'goalDetail' : 'campaignDetail');
      case (DatatableConfig.GOALRECON): return 'goalDetail';
    }
  }

  getIdFromMetadData(event, action) {
    if (this.hoverIcons && this.hoverIcons[0] && this.hoverIcons[0].metaData && this.hoverIcons[0].metaData.id) {
      return event.row[this.hoverIcons[0].metaData.id];
    } else {
      return event.row[action.id_selector];
    }
  }

  onActivate(event) {
    if ((this.ctrlBtnHeld || this.middleBtnClick) && event.type == 'click' && event.cellIndex != 0 && this.dataTableConfig?.detailPageUrl) {
      this.middleBtnClick = this.middleBtnClick ? false : this.middleBtnClick;

      let detailPageUrl = this.dataTableConfig?.detailPageUrl;
      if (this.footerTitle == "Commitment") {
        detailPageUrl = detailPageUrl.replace('advertiserId', this.currentTab.id);
      }
      window.open(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + detailPageUrl + event.row[this.rowAction.id_selector]);

    } else if (event.type == 'click' && event.cellIndex != 0) {
      if (this.rowAction) {
        switch (this.rowAction.controlType) {
          case (DatatableConfig.LINK):
            if (event.row[this.rowAction.id_selector]) {
              this.router.navigateByUrl(this.rowAction.key + event.row[this.rowAction.id_selector]);
            } else {
              window.open(this.rowAction.key + this.getIdFromMetadData(event, this.rowAction), '_blank');
            }
            break;

          case (DatatableConfig.PANE):
            this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': event.row[this.rowAction.id_selector], 'paneType': this.rowAction.key, 'page': this.getReconType(this.rowAction.key), 'permission': event.row['current_user_permission'] });
            break;

          case (DatatableConfig.EDITPANE):
            if (event.row[this.rowAction.id_selector]) {
              let options = { 'paneType': DatatableConfig.FORMPANE };
              if (this.rowAction.key == 'editMeetingActionItems') {
                options['summary'] = 'ActionItemPaneSummary';
              }
              this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, ...options, 'data': { 'id': event.row[this.rowAction.id_selector], 'key': this.rowAction.key }, 'permission': event.row['current_user_permission'] });
            }
            break;

          case (DatatableConfig.REVENUEPANE):
            const id = event.row['id'] ? event.row['id'] : this.getIdFromMetadData(event, this.rowAction);
            if (id) {
              this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': id, 'paneType': (this.footerTitle.toLowerCase().includes('goal') ? DatatableConfig.GOALS : DatatableConfig.LINEITEM) });
            }
            break;

          case (DatatableConfig.OUTPUTDATA):
            if (event.row) {
              this.outputData.emit(event.row);
            }
            break;

          case (DatatableConfig.CREATIVESNEW):
            this.formUtilService.setCreateEntityForm({ type: 'creativesNewModal' }, false, {}, {});
            break;
        }
      }
    }
  }

  selectAll(event?) {
    if (this.isIndeterminate) {
      this.rows.map(user => {
        this.selected = this.selected.filter((selected) => selected.id !== user.id);
      });

      this.selectAllOnPage[this.page] = false;
    } else if (!this.selectAllOnPage[this.page]) {
      // Unselect all so we don't get duplicates.

      if (this.selected.length > 0) {
        this.rows.map(user => {
          this.selected = this.selected.filter((selected) => selected.id !== user.id);
        });
      }

      // Select all again
      this.selected.push(...this.rows);
      this.selectAllOnPage[this.page] = true;

    } else {
      // Unselect all
      this.rows.map(user => {
        this.selected = this.selected.filter((selected) => selected.id !== user.id);
      });

      this.selectAllOnPage[this.page] = false;
    }
    this.rows = [...this.rows];
    this.selectedRows.emit(this.selected);
  }

  getId(row) {
    if (row.hasOwnProperty('id')) {
      return row.id;
    } else {
      return row;
    }
  }

  get isHeaderChecked() {
    if (this.selectAllOnPage && this.page in this.selectAllOnPage) {
      return this.selectAllOnPage[this.page];
    }
    return false;
  }

  get isIndeterminate() {
    if (!this.isHeaderChecked) {
      const currentPageIds = this.rows.map(el => el.id);
      const selectedIds = this.selected.map(el => el.id);
      const isAnySelected = currentPageIds.some(el => selectedIds.includes(el));
      return !!this.selected?.length && !this.isHeaderChecked && isAnySelected;
    }
    return false;
  }

  onSelect({ selected }) {
    if (this.selectionType === SelectionType.single) {
      this.selected = selected;
    } else {
      this.selected.splice(0, this.selected.length);
      this.selected.push(...selected);

      const diff = this.getIds(this.rows).filter(e => this.getIds(this.selected).indexOf(e) !== -1);
      this.selectAllOnPage[this.page] = diff.length === this.rows.length ? true : false;
    }
    this.selectedRows.emit(this.selected);
  }

  get emptyMessage() {
    if (this.loadingIndicator && this.loaded) {
      return DatatableState.getLoadingState(this.utilService.setClientNameConvention(this.footerTitle), Object.keys(this.filters).length ? 'Fetching' : 'Finding', this.dataTableHeightClass);
    } else if (this.rows.length == 0 && !this.loadingIndicator && this.loaded) {
      if (Object.keys(this.filters).length === 0) {
        return DatatableState.getEmptyState(this.utilService.setClientNameConvention(this.footerTitle), this.isCreateFromDatatable, this.isTabInSidePane);
      } else if (this.filters['partner__name']) {
        return DatatableState.getEmptyState(this.utilService.setClientNameConvention(this.footerTitle), false, this.isTabInSidePane);
      } else {
        return DatatableState.getEmptyStateSearch();
      }
    }
  }

  createEntity(event: any) {
    if (this.rows.length == 0 && !this.loadingIndicator && this.loaded && this.isCreateFromDatatable
      && (event.target as HTMLElement).classList.contains('isButtonClick') && !this.disableCreateEntity) {
      if (this.footerTitle) {
        const config = this.buttonConfig.filter(el => el['meta']['title'] === this.footerTitle)[0];
        if (config && config.type) {
          this.formUtilService.setCreateEntityForm(config, true, {}, {});
        }

        setTimeout(() => {
          this.disableCreateEntity = false;
        }, 2000);
      }
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey) {
      this.ctrlBtnHeld = true;
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent) {
    if (event.key == "Control" || event.metaKey) {
      this.ctrlBtnHeld = false;
    }
  }

  @HostListener('mouseup', ['$event'])
  middleclickEvent(event) {
    if (event.which === 2) {
      this.middleBtnClick = true;
      event.target.click();
    }
  }

  onTableContextMenu(event: any) {
    if (this.dataTableConfig?.['rightClickDropdownOptions']?.length && event.type == 'body') {
      event['event'].preventDefault();
      this.rightClickData = {
        'data': event?.content,
        'event': event?.event
      };
    }
  }

  async handleRightClickSelection(event: any) {
    const url = this.getEndActionUrl();
    const rowData = event.data;
    let id = rowData[this.rowAction.id_selector];
    if (!id) {
      id = rowData.id;
    }
    let detailPageUrl = this.dataTableConfig?.detailPageUrl;
    const rightClickConfig = this.dataTableConfig?.meta?.rightClickConfig || {};
    if (this.footerTitle == "Commitment") {
      detailPageUrl = detailPageUrl.replace('advertiserId', this.currentTab.id);
    }
    if (rightClickConfig?.id_selector?.[event.option.name] && rowData[rightClickConfig.id_selector[event.option.name]]) {
      id = rowData[rightClickConfig.id_selector[event.option.name]];
    }
    this.dataShare.setRightClickEntityDetails({
      url: url, id: id, data: rowData
    });
    let addButtonId = this.dataTableConfig?.rowAction?.key;
    if (addButtonId.charAt(addButtonId.length - 1) == '/') {
      addButtonId = addButtonId.slice(0, -1);
    }
    let data = { id: id, name: event?.data?.name, content_type_name: event?.data?.content_type_name };
    let resolvedData = {};
    if (rightClickConfig?.keyMapping && typeof rightClickConfig?.keyMapping === "object" && event?.option?.name && rightClickConfig?.keyMapping?.[event.option.name]) {
      resolvedData = Utility.renameKeyWithNewName(rightClickConfig.keyMapping[event.option.name], rowData);
    }
    const checkIfAllowedActionMeta = rightClickConfig?.['checkIfAllowedAction']?.[event.option.name];
    let isActionAllowed = true;
    if (checkIfAllowedActionMeta) {
      isActionAllowed = await this.utilService.checkIfActionAllowed(checkIfAllowedActionMeta, rowData);
    }
    if (!isActionAllowed) {
      if (checkIfAllowedActionMeta['message']) {
        this.utilService.setToast(checkIfAllowedActionMeta['message']);
      }
      return;
    }
    switch (event.option?.actionType?.name) {
      case DatatableConfig.EDIT:
        if (['Meeting', 'Contact', 'Master Agencies', 'Action Item', 'Commitment'].includes(this.footerTitle) && id) {
          this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.FORMPANE, 'data': { 'id': id, 'key': this.rowAction.key, 'externalData': resolvedData } });
        } else {
          this.formUtilService.setCreateEditForm(id, this.getAddButtonId(detailPageUrl, addButtonId), event?.data?.current_user_permission);
        }
        break;

      case DatatableConfig.PREFILLSIDEPANE:
        this.dataShare.toggleCommonSidePaneState({
          'isOpened': true,
          'activeURL': this.router.url,
          'paneType': DatatableConfig.FORMPANE,
          'data': { 'key': this.rowAction.key, 'externalData': resolvedData }
        });
        break;

      case DatatableConfig.DUPLICATE:
        this.formUtilService.setDuplicateEntityForm(this.getAddButtonId(detailPageUrl, ''), id);
        break;

      case DatatableConfig.DELETE:
      case DatatableConfig.ARCHIVE:
        this.showDialogBox(event.option?.actionType?.name, id, url);
        break;

      case "openInNewTab":
        window.open(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + detailPageUrl + id);
        break;

      case "openInAdServer":
        //This feature will be integrated in future as it requires BE change.
        //Expect a key like adserver_url from BE, and then redirect to that URL.
        break;

      case "copyName":
        const fieldName = rightClickConfig?.copyNameField || "name";
        const snackbarFieldName = rightClickConfig?.copyNameSnackbarField || "name";
        navigator.clipboard.writeText(rowData[fieldName]);
        this.utilService.setToast(this.footerTitle + ' ' + snackbarFieldName + ' copied');
        break;

      case "copyLink":
        navigator.clipboard.writeText(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + detailPageUrl + id);
        this.utilService.setToast(this.footerTitle + ' link copied');
        break;

      case "viewApprovals":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': id, 'paneType': DatatableConfig.APPROVALPANE, 'tab': 'Approvals' });
        break;

      case "viewHistory":
        const historyEvent = event;
        if (rightClickConfig?.historyNameField) {
          historyEvent.data.name = rowData[rightClickConfig?.historyNameField]
          historyEvent.data.id = id;
        }
        this.showHistoryPane("changeHistory", historyEvent, this.getAddButtonId(detailPageUrl, addButtonId), id);
        break;

      case "comments":
        const commentEvent = event;
        if (rightClickConfig?.commentNameField) {
          commentEvent.data.name = rowData[rightClickConfig?.commentNameField]
          commentEvent.data.id = id;
        }
        this.showHistoryPane("commentsPane", commentEvent, this.getAddButtonId(detailPageUrl, addButtonId), id);
        break;

      case "reconcileRevenue":
        const reconId = rowData[rightClickConfig?.reconIdField] || id;
        const page = rightClickConfig?.reconPage || detailPageUrl.replace('core/', '').split('/')[0];
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'page': page, 'id': reconId, 'paneType': DatatableConfig.REVENUEPANE });
        break;

      case "managePermissions":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.PERMISSIONS, 'page': this.activeUrl.replace('/core/', ''), 'formName': 'permissions_groups', 'expandSidePane': true, 'data': data, 'permission': event?.data?.current_user_permission });
        break;

      case "manageAttributions":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'page': url, 'formName': 'reattributions', 'paneType': DatatableConfig.REATTRIBUTE, 'expandSidePane': true, 'data': data, 'permission': event?.data?.current_user_permission, 'confirmOnClose': true, fromCore: true });
        break;

      case "viewTicket":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, paneType: DatatableConfig.TICKETPANE, 'id': rowData?.ticket_ids ?? '' });
        break;

      case "createTicket":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, paneType: DatatableConfig.FORMPANE, data: { key: 'createTicketTabDisabled', isTab: true, externalData: { 'content_type': { 'id': rowData.content_type_id, 'name': data.content_type_name }, 'object_id': { 'id': data.id, 'name': data.name } } }, 'permission': event?.data?.current_user_permission });
        break;

      case "updateTicket":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, paneType: DatatableConfig.FORMPANE, data: { key: 'createTicketTabDisabled', isTab: true, 'id': rowData?.ticket_ids ?? '' }, 'permission': event?.data?.current_user_permission });
        break;
      case DatatableConfig.SIMPLEBULKWIZARD:
        this.modalService.show(WizardComponent, {
          id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
          ignoreBackdropClick: true, keyboard: false, initialState: { name: event.option.name, externalData: resolvedData }
        });
        break;
    }
    if (event.option?.actionType?.name) {
      this.mixpanelService.dataTableActions('rightClick-' + event.option.actionType.name);
    }
  }

  showHistoryPane(paneType, event, addButtonId, id) {
    this.pageConfig.getButtonConfig(paneType).subscribe(async result => {
      let config = result.reverse().find(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == addButtonId)));
      if (config && config.type) {
        this.dataShare.toggleCommonSidePaneState({
          'isOpened': true, 'activeURL': '/' + this.dataTableConfig?.detailPageUrl + id,
          config: config, paneType: 'HistoryPane', globalName: (paneType == "commentsPane" ? "Comments" : "Change history")
        });

        let name;
        const type = this.getRouteTypes(config['meta']?.routeTypes);
        switch (this.footerTitle) {
          case 'Meeting':
            name = format(new Date(event.data?.meetingDateTime), 'dd LLL yy') + ', ' + event.data?.meetingType?.name + ', ' + event.data?.salesPerson?.name;
            break;
          case 'Ticket':
            name = event.data.display_entity_name;
            break;
          case 'Action Item':
            name = event.data.action_summary;
            break;
          default:
            name = event?.data?.name
        }
        const data = {
          breadCrumb: [{ id: id, name: name, type: type }],
          disablePane: true,
          content_type_id: event?.data?.content_type_id,
          content_type_name: event?.data?.content_type_name,
          globalName: (paneType == "commentsPane" ? "Comments" : "Change history"),
          id: id,
          isOpened: "true",
          name: name,
          tab: config['meta']?.detailTab,
          type: type,
          fromDatatable: true
        }
        setTimeout(() => {
          this.dataShare.setHistoryPaneDetails(data);
        }, 500);
      }
    })
  }

  getAddButtonId(detailPageUrl: string, addButtonId: string): string {
    return (detailPageUrl ? ('/' + detailPageUrl.slice(0, -1)) : addButtonId);
  }

  getRouteTypes(routeTypes) {
    if (routeTypes && Array.isArray(routeTypes)) {
      let detailPageUrl = this.dataTableConfig?.detailPageUrl;
      if (detailPageUrl.charAt(detailPageUrl.length - 1) == '/') {
        detailPageUrl = detailPageUrl.slice(0, -1);
      }
      detailPageUrl = detailPageUrl.split("/")[1]

      if (['Meeting', 'Contact', 'Master Agencies', 'Action Item'].includes(this.footerTitle)) {
        detailPageUrl = this.footerTitle;
      }
      const routeType = routeTypes.filter(type => type.key == detailPageUrl);
      if (routeType && routeType.length) {
        return routeType[0]['type'];
      }
    }
  }

  showDialogBox(type, id, url) {
    switch (type) {
      case DatatableConfig.DELETE:
        this.dataShare.showDialogBox({
          icon: "icon2-warning",
          title: "Delete " + this.footerTitle,
          irreversible: true,
          message: 'Are you sure you want to delete this ' + this.footerTitle + '?',
          actions: [
            {
              text: "Cancel",
              class: "btn btn-light btn-lg sbh-14 d-color me-2",
              onClick: () => { }
            }, {
              text: "Delete",
              closeable: false,
              class: "btn btn-danger sbh-14 btn-lg",
              onClick: () => {
                this.delete(id, url);
              }
            }
          ]
        });
        break;
      case DatatableConfig.ARCHIVE:
        this.dataShare.showDialogBox({
          icon: "icon2-warning",
          title: "Archive " + this.footerTitle,
          message: 'Are you sure you want to archive this ' + this.footerTitle + '?',
          actions: [
            {
              text: "Cancel",
              class: "btn btn-light btn-lg sbh-14 d-color me-2",
              onClick: () => { }
            }, {
              text: "Archive",
              closeable: false,
              class: "btn btn-primary sbh-14 btn-lg",
              onClick: () => {
                this.archive(id, url);
              }
            }
          ]
        });
        break;
      case (DatatableConfig.UNARCHIVE):
        this.dataShare.showDialogBox({
          icon: "icon2-warning",
          title: "Unarchive " + this.footerTitle,
          message: 'Are you sure you want to unarchive this ' + this.footerTitle + '?',
          actions: [
            {
              text: "Cancel",
              class: "btn btn-light btn-lg sbh-14 d-color me-2",
              onClick: () => { }
            }, {
              text: "Unarchive",
              closeable: false,
              class: "btn btn-primary sbh-14 btn-lg",
              onClick: () => {
                this.unarchive(id, url);
              }
            }
          ]
        });
        break;
    }
  }

  getPluralForm(title) {
    switch (title) {
      case 'Agency':
        return 'Agencies';
      case 'Master Agency':
        return 'Master Agencies';
      default:
        return title + 's';
    }
  }

  getButtonConfigForDatatable() {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    this.pageConfig.getButtonConfig(this.activeUrl).subscribe(result => {
      if (result) {
        result.reverse().forEach(el => {
          if (el['meta'] && el['meta']['isCreateFromDatatable']) {
            this.buttonConfig.push(el);
          }
        });
      }
    });
  }

  checkCreateFromDataTable() {
    if (this.rows.length == 0 && !this.loadingIndicator && this.loaded) {
      this.isCreateFromDatatable = false;
      if (this.footerTitle) {
        const config = this.buttonConfig.filter(el => el['meta']['title'] === this.footerTitle)[0];
        if (config && config.hasOwnProperty('id')) {
          this.utilService.isCreateButtonHidden(config, this.activeUrl).then(isHidden => {
            this.isCreateFromDatatable = !isHidden;
          });
        }
      } else {
        this.isCreateFromDatatable = true;
      }
    }
  }

  archive(id: string | Array<string>, url: string) {
    if (id instanceof Array) {
      url += 'to_bulk_archive/';
      id = id.join(',');
      this.service.bulkArchiveDatatableEndActionsRow(url, id).subscribe({
        next: result => {
          this.dataShare.closeDialogBox();
          this.utilService.setToast(this.footerTitle + 's archived successfully');
          this.fetch(this.offset, true);
        }, error: error => {
          this.dataShare.closeDialogBox();
          this.fetch(this.offset, true);
          if (error && "status" in error && error["status"] == 405 && "error" in error && "message" in error["error"]) {
            this.utilService.setToast(error["error"]['message']);
          } else {
            this.utilService.setToast('Either Configurations missing or check for error');
          }
        }
      });
    } else {
      this.service.archiveDatatableEndActionsRow(url, id).subscribe({
        next: result => {
          this.dataShare.closeDialogBox();
          this.utilService.setToast(this.footerTitle + ' archived successfully');
          this.fetch(this.offset, true);
        }, error: error => {
          this.dataShare.closeDialogBox();
          if (error && "status" in error && error["status"] == 405 && "error" in error && "message" in error["error"]) {
            this.utilService.setToast(error["error"]['message']);
          } else {
            this.utilService.setToast('Either Configurations missing or check for error');
          }
        }
      });
    }
  }

  delete(id: string, url: string) {
    this.service.deleteDatatableEndActionsRow(url, id).subscribe({
      next: result => {
        this.dataShare.closeDialogBox();
        this.utilService.setToast(this.footerTitle + ' deleted successfully');
        this.fetch(this.offset, true);
      }, error: error => {
        this.dataShare.closeDialogBox();
        if (error && "status" in error && error["status"] == 405 && "error" in error && "message" in error["error"]) {
          this.utilService.setToast(error["error"]['message']);
        } else {
          this.utilService.setToast('Either Configurations missing or check for error');
        }
      }
    });
  }

  unarchive(id: string, url: string) {
    this.service.unArchiveDatatableEndActionsRow(url, id).subscribe({
      next: result => {
        this.dataShare.closeDialogBox();
        this.utilService.setToast(this.footerTitle + ' unarchived successfully');
        this.fetch(this.offset, true);
      }, error: error => {
        this.dataShare.closeDialogBox();
        if (error && "status" in error && error["status"] == 405 && "error" in error && "message" in error["error"]) {
          this.utilService.setToast(error["error"]['message']);
        } else {
          this.utilService.setToast('Either Configurations missing or check for error');
        }
      }
    });
  }

  pageComponent() {
    this.pageConfig.getPageComponentActions().subscribe(result => {
      this.pageComponentActions = result;
    });
  }

  setCustomHeight() {
    if (this.dataTableMeta && this.dataTableMeta['customHeight']) {
      document.documentElement.style.setProperty('--minHeight', this.expand ? '800px' : this.dataTableMeta['customHeight']);
      document.documentElement.style.setProperty('--height', this.expand ? '800px' : this.dataTableMeta['customHeight']);
    }
    if (this.dataTableMeta && this.dataTableMeta['customBorderRadius']) {
      document.documentElement.style.setProperty(`--border_radius`, this.dataTableMeta['customBorderRadius']);
    }
    this.cdr.detectChanges();
  }

  // Functions for Mixpanel Tracking
  mixPanelDataTableUpdatedEvent() {
    this.mixpanelService.dataTableUpdated(this.startTime, this.endTime);
  }

  mixpanelTabExpansion() {
    this.mixpanelService.tabExpanded(this.expand);
  }

  mixpanelHoverAction(action: string) {
    this.mixpanelService.hoverActionEvent(action);
  }

  setExtraParamsForSimulationTab(event: any) {
    if (event) {
      this.filters = event;
      this.initialLoad = false;
      this.fetch(event);
    }
  }

  getValidColumns() {
    if (this.dTMeta && this.dTMeta['isReportMetricAPI']) {
      const nonDynamicDimensionKey = this.backUpColumnsConfig.filter(col => col.isDimension && !col.meta?.showInDynamicDimension).map(el => el.dataKey);
      const allowed_keys = this.dynamicDimensions.concat(this.metricService.getSupportedMetrics(this.dynamicDimensions));
      return [...this.backUpColumnsConfig].filter(el => allowed_keys.concat(nonDynamicDimensionKey).includes(el.dataKey));
    } else {
      return [...this.backUpColumnsConfig];
    }
  }

  downloadTitle() {
    let title: string;
    if (this.customPageHeader) {
      this.dataShare.getHistoryPaneDetails().pipe(first()).subscribe(result => {
        title = this.customPageHeader + '_' + result['name'];
        this.download(title);
      });
    } else {
      this.dataShare.getStickyHeaderTitle().pipe(first()).subscribe(result => {
        title = this.customPageHeader + '_' + result['name'];
        let pageHeader = '';
        if (result['title']) {
          pageHeader = result['title'];
        }
        if (result['data'] && result['data'].name) {
          pageHeader = result['data'].name;
        }
        title = pageHeader + '_' + this.footerTitle;
        this.download(title);
      });
    }
  }

  download(title: string) {
    if (this.dTMeta?.['isReportMetricAPI']) {
      const report_parameters = JSON.parse(JSON.stringify(this.metricService.getViewByReportingParameters(this.dataTableMeta.report_parameters, this.viewBy)));
      const nonDynamicDimensionKey = this.backUpColumnsConfig.filter(col => col.isDimension && !col.meta?.showInDynamicDimension).map(el => el.dataKey);
      Object.assign(this.filters, { 'search': { 'value': this.searchValue, 'searchFields': this.searchFields.replaceAll('$', '').split(',') } });
      const dt_report_params = this.metricService.setDatatableParams(
        report_parameters, this.globalFilter, this.filters, this.dynamicDimensions.concat(nonDynamicDimensionKey), this.sortingFilter,
        this.offset, this.limit, true);

      this.dataShare.showDownloadPopup({
        title: title,
        url: 'core/report/',
        data: dt_report_params
      });
    } else if (!this.isMetrics) {
      let downloadUrl = this.downloadUrl ?? this.tableApiURL;
      if (this.externalParams) {
        let params = JSON.parse(JSON.stringify(this.externalParams))
        params['report_parameters']['download'] = true;

        this.dataShare.showDownloadPopup({
          title: title,
          url: downloadUrl,
          data: params
        });
      } else {
        let datatableURLFilters = '';
        downloadUrl = this.dTMeta?.['urlForDownload'] ?? downloadUrl;
        if (this.urlId) {
          let downloadUrlArr = downloadUrl.split('&');
          let paramString = downloadUrl.split('&').filter(el => el.includes(this.urlId));
          downloadUrl = downloadUrlArr.join('&');
          if (paramString && paramString[0]) {
            let param = paramString[0].split('=')[0];
            if (param?.includes('?')) {
              param = param.slice(param.indexOf('?') + 1, param.length);
            }
            this.filters[param] = this.urlId;
          }
        }
        if (downloadUrl.split('?')[1]) {
          datatableURLFilters = '&' + downloadUrl.split('?')[1];
        }
        downloadUrl = downloadUrl.split('?')[0];

        this.dataShare.showDownloadPopup({
          title: title,
          url: `${downloadUrl}datatableDownload/?dataTable=${this.dataTableId}&preference=true&download_format={format}&${this.service.toQueryParams(this.filters)}${datatableURLFilters}`
        });
      }
    } else {
      let downloadParams = this.getSubmissionParams();
      delete downloadParams['report_parameters']['format_currency'];
      delete downloadParams['report_parameters']['format_currency_configs'];
      downloadParams['report_parameters']['download'] = true;

      this.dataShare.showDownloadPopup({
        title: title,
        url: 'core/programmatic_delivery_data/metrics/?partner__is_active=true',
        data: downloadParams
      });
    }
  }

  updateDynamicColumn(event: any) {
    this.dynamicDimensions = event;
    this.getWidth();
    this.fetch(this.offset);
  }

  ngOnDestroy() {
    document.documentElement.style.setProperty('--height', this.dataTableHeight);
    this.reloadSubscription.unsubscribe();
  }
}
