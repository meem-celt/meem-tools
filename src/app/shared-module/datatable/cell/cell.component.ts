import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-cell',
  templateUrl: './cell.component.html',
  styleUrls: ['./cell.component.scss']
})
export class CellComponent implements OnChanges {
  @Output() endActionEmitter = new EventEmitter<{}>();
  @Output() dropDownActionEmitter = new EventEmitter<{}>();
  @Input() cellValue: any;
  @Input() endKey: number;
  @Input() endCellColumn: string;
  @Input() cellColumn: any;
  @Input() hoverIcons: any;
  @Input() hoverIcon: any;
  @Input() pageComponentActions = [];
  @Input() viewBy: string;
  @Input() data: any;
  endAction: boolean;
  reference_period: string;
  contentTypeValue: any;
  currency = '';
  rate: number;
  popUpData: any = {};
  quantity: number;
  dropDown = false;
  selectedOption: string;
  grantPermission: boolean;
  maximumFractionDigits = 0;
  isRightAliged = '';
  styleColor: string;
  isBoolean: boolean;
  tooltip: string;
  currentPermission: string;
  utility = Utility;
  textColor: string;

  constructor(
    private preferences: PrefrencesService,
    private service: ApiService,
    private dataShare: DataShareService,
    private util: UtilsService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.cellValue && changes.cellValue.currentValue !== undefined) {
      this.setFormats();
      this.setValues();
      this.setStyles();
      this.reCalculateEndAction();
    }
    if (changes?.viewBy?.currentValue) {
      if (this.cellColumn?.displayName && this.cellColumn?.meta?.['setColumnTypeByView']?.hasOwnProperty(this.viewBy)) {
        this.cellColumn.columnType = this.cellColumn.meta['setColumnTypeByView'][this.viewBy];
      }
    }
  }

  setValues() {
    if (['rawTextMultivalues', 'multiValues'].includes(this.cellColumn.columnType) && typeof this.cellColumn.value == 'string') {
      this.cellColumn.value = JSON.parse(this.cellColumn.value);
    }
    if (['rawTextMultivalues', 'multiValues'].includes(this.cellColumn.columnType) && this.cellColumn.value?.['lookUpColumn']) {
      this.cellColumn?.meta?.dropDown ? this.selectedOption = this.cellValue : '';
      this.contentTypeValue = this.data;
    }
    if (this.cellColumn?.meta?.currencyLookup) {
      this.currency = this.util.getValueFromInfiniteDepth(this.cellColumn.meta.currencyLookup, this.data);
    }
    if (this.cellColumn?.columnType === 'rateByQuantity') {
      if (this.cellColumn?.meta?.quantityLookup) {
        this.quantity = this.util.getValueFromInfiniteDepth(this.cellColumn.meta.quantityLookup, this.data);
      }
      if (this.cellColumn?.meta?.rateLookup) {
        this.rate = this.util.getValueFromInfiniteDepth(this.cellColumn.meta.rateLookup, this.data);
      }
    }
    if (['contentType', 'revenueInPercentage', 'currencyWithDependentField', 'statusWithIcon'].includes(this.cellColumn.columnType)) {
      this.contentTypeValue = this.data;
    }
    if (this.cellColumn.columnType === 'array' && this.cellValue?.length) {
      this.cellValue = this.getArrayCellValue(this.cellValue);
    }
    if (this.cellColumn.value !== null && this.cellColumn.value && typeof (this.cellColumn.value) === 'string') {
      this.cellColumn.value = JSON.parse(this.cellColumn.value);
    }
    if (this.hoverIcons?.length > 0) {
      this.contentTypeValue = this.data;
    }
    if (this.cellColumn.columnType === 'boolean') {
      this.isBoolean = this.cellValue instanceof Array ? Boolean(this.cellValue.length) : Boolean(this.cellValue);
    }
    if(this.cellColumn.columnType === 'rawText' && typeof this.cellValue === 'boolean'){
      let textArr = this.cellValue.toString();
      this.cellValue = textArr.charAt(0).toUpperCase() + textArr.slice(1);
    }
    if(this.cellColumn.columnType === 'meta' && Array.isArray(this.cellColumn?.meta?.displayIcons) && Array.isArray(this.cellValue)) {
      this.cellValue = this.cellValue.filter(meta => (this.cellColumn.meta.displayIcons).includes(meta.icon));
    }
    if(this.cellColumn?.meta?.setTextColorBasedOnValue) {
        this.textColor = this.getTextColorBasedOnValue(this.cellColumn.meta.setTextColorBasedOnValue);
    }
    
    if (!this.cellValue && this.cellValue !== 0 && !['datetimeNoTimezone'].includes(this.cellColumn.columnType)) {
      if (['revenueTrend', 'percentage'].includes(this.cellColumn.columnType)) {
        this.cellValue = 0;
      } else {
        this.cellValue = '-';
      }
    }
  }

  setStyles() {
    this.isRightAliged = this.cellColumn.isRightAliged ? 'justify-content-end' : '';
    if (this.cellColumn.columnType === 'revenueStatus') {
      this.styleColor = this.getStyleColor(this.cellValue);
    }
    if (this.cellColumn.columnType === 'statusWithIcon' && this.contentTypeValue) {
      this.tooltip = this.checkForTooltip(this.cellColumn);
    }
  }

  setFormats() {
    this.preferences.getPreferences().subscribe(result => {
      this.reference_period = result.find(x => x['name'] === "trade_marker_reference_period")['value'];
    });
    this.dataShare.getPermission().subscribe(permission => {
      this.grantPermission = (permission == 'edit' || permission == 'admin') ? true : false;
      this.currentPermission = permission;
    });
    this.maximumFractionDigits = this.cellColumn.meta?.maximumFractionDigits;
  }

  getArrayCellValue(value: any[] | string) {
    if (value && Array.isArray(value)) {
      if (this.cellColumn && this.cellColumn['override_data_key']) {
        if (this.cellColumn['override_data_key'].includes('.')) {
          let override_data_key = this.cellColumn['override_data_key'].split('.');
          override_data_key.shift();
          value = value.map(el => Utility.byString(el, override_data_key.join(".")));
        }
      }
      value = value.join(', ');
    }

    return value;
  }

  dropDownOptionChange(option: any) {
    this.selectedOption = option.value;
    let currentRowData = this.data;
    let data = { rowData: [currentRowData], selectedOption: this.selectedOption };
    this.dropDownActionEmitter.emit(data);
  }

  setPopupData(event: any, isShowPopUp: boolean) {
    event.stopPropagation();
    if (this.cellColumn.meta && this.cellColumn.meta['isShowPopUp']) {
      let popUpMeta = this.cellColumn.meta['isShowPopUp'];
      let currentRowData = this.data;
      let values =[];
      if (popUpMeta.values) {
        for (let i = 0; i < popUpMeta.values.length; i++) {
          values[i] = this.util.getValueFromInfiniteDepth(popUpMeta.values[i], currentRowData)
        }
      }
      const currencyShortFormValue = popUpMeta && popUpMeta.hasOwnProperty('currencyShortForm') ? this.util.getValueFromInfiniteDepth(popUpMeta['currencyShortForm'], currentRowData) : currentRowData.currency.shortForm; 
      this.popUpData = {
        isShowPopUp: isShowPopUp,
        theme: popUpMeta.theme,
        popUpHeading: currentRowData[popUpMeta.title],
        columnHeading: popUpMeta.headings,
        values: values,
        currency: currencyShortFormValue,
        datatable: true
      };
      this.dataShare.setPopUpInfo({
        data: this.popUpData,
        event: event
      })
    }
  }

  reCalculateEndAction() {
    this.endAction = false;
    if (this.cellColumn.name === this.endKey && this.endCellColumn === this.cellColumn.columnType && Array.isArray(this.hoverIcons) && this.hoverIcons?.length !== 0) {
      if (Object.keys(this.hoverIcons[0]).length > 0) {
        //check if hoverIcons array contains only metadata
        if (Object.keys(this.hoverIcons[0]).length === 1 && Object.keys(this.hoverIcons[0]).includes('metaData')) {
          this.endAction = false;
        } else {
          this.endAction = true;
        }
        if (this.cellColumn.columnType === 'meta' && typeof (this.cellValue) === 'object') {
          let buttonFound = this.cellValue.findIndex((el: any) => el.type === 'button');
          if (buttonFound > -1) {
            this.checkForButtonPermission(buttonFound);
          } else {
            this.endAction = true;
          }
        }
      }
    }
  }

  actionEmitter(event: any, type: string, formName?: any) {
    event.stopPropagation();
    this.endActionEmitter.emit({ 'type': type, 'formName': formName });
  }

  getStyleColor(data: string) {
    if (data === 'High Performance') {
      return '#19D27E';
    }
    if (data === 'At Risk') {
      return '#F40932';
    }
    if (data === 'On Track') {
      return '#979797';
    }
  }

  checkForButtonPermission(buttonFound: string) {
    if (this.cellValue && this.cellValue[buttonFound] && this.cellValue[buttonFound]['action'] && this.cellValue[buttonFound]['action'] === 'Approvals') {
      const isApproval = this.pageComponentActions.findIndex(el => el.name === "submitForApprovals");
      this.endAction = isApproval > -1 ? false : true;
    } else {
      this.endAction = true;
    }
  }

  goToDebugLog() {
    this.dataShare.toggleDebugLog({ 'isOpened': true, 'data': this.data });
  }

  handleToggleEvent() {
    const toggleConfig = this.cellColumn?.meta?.toggleConfig;

    if (toggleConfig) {
      const url = toggleConfig.url + this.data['id'] + '/';
      const params = { [toggleConfig.field]: !this.data[toggleConfig.field] };

      this.service.datatableToggleAPI(url, params).subscribe(result => {
        this.data[toggleConfig.field] = result?.[toggleConfig.field];
        const nameField = toggleConfig.successMsg.match(/{{(.*)}}/).pop(); //Getting name field from successMsg

        if (result?.[toggleConfig.field]) {
          this.util.setToast(toggleConfig.successMsg.replace('{{' + nameField + '}}', result[nameField]), 'succcess');
        } else {
          this.util.setToast(toggleConfig.errorMsg.replace('{{'+nameField+'}}', result[nameField]));
        }
      });
    }
  }

  checkForPriorityStatusIcon(lookUpColumn) {
    /**
      meta = {
        "checkForPriorityStatus":{
         "columnKey":"xyz",
         "subKey":"icon"
        }
      }
      This function looks if column key (xyz in this case) has value and return true.
      If true, value of key (xyz) will be final value of column
    */
    const meta = lookUpColumn?.['checkForPriorityStatus'] ?? {};
    let isPriorityStatus = false;
    if (meta?.['columnKey'] && meta?.['subKey'] && this.contentTypeValue.hasOwnProperty(meta['columnKey']) && this.contentTypeValue?.[meta['columnKey']]?.[meta['subKey']]) {
      this.cellValue = this.contentTypeValue[meta['columnKey']];
      isPriorityStatus = true;
    }
    return isPriorityStatus;
  }

  checkForTooltip(cellColumn: any) {
    let tooltip = '';
    if (this.contentTypeValue && cellColumn && cellColumn.value && cellColumn.value['lookUpColumn'] && cellColumn.value['lookUpColumn']['columnType'] === 'toolTip'
      && cellColumn.value['lookUpColumn']['columnKey']) {
      const lookUpColumn = cellColumn.value['lookUpColumn'];
      if (this.contentTypeValue[cellColumn.value['lookUpColumn']['columnKey']] && typeof (cellColumn.value['lookUpColumn']['columnKey']) === 'string') {
        if (lookUpColumn?.['subKey'] && this.contentTypeValue[lookUpColumn['columnKey']].hasOwnProperty(lookUpColumn['subKey'])) {
          tooltip = this.checkForPriorityStatusIcon(lookUpColumn) ? this.contentTypeValue[lookUpColumn['checkForPriorityStatus']['columnKey']][lookUpColumn['subKey']] : this.contentTypeValue[lookUpColumn['columnKey']][lookUpColumn['subKey']];
        } else {
          tooltip = this.contentTypeValue[cellColumn.value['lookUpColumn']['columnKey']];
        }
      } else if (Array.isArray(cellColumn.value['lookUpColumn']['columnKey'])) {
        cellColumn.value['lookUpColumn']['columnKey'].some(tooltipKey => {
          if (this.contentTypeValue[tooltipKey]) {
            tooltip = this.contentTypeValue[tooltipKey];
            return tooltip;
          }
        });
      }
    }
    return tooltip;
  }

  getTextColorBasedOnValue(meta) {
    if(meta?.logic && meta.logic === 'checkIfNegative') {
      return !isNaN(Number(this.cellValue)) && (Number(this.cellValue) < 0) && meta.color ? meta.color : '';
    }
  }

  openInNewTab(link: string) {
    window.open(link, '_blank');
  }

  arrayTruncate(value: string) {
    let textArray = value ? (Array.isArray(value) ? value : value.split(',')) : [];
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
}
