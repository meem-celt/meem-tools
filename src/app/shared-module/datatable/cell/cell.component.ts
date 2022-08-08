import { Component, Input, Output, EventEmitter, ChangeDetectorRef, ViewChild, ElementRef, AfterViewChecked, Renderer2, HostListener, OnChanges, SimpleChanges, OnInit } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { Utility } from 'src/app/_helper/utils';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ApiService } from 'src/app/_services/api.service';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';


@Component({
  selector: 'app-cell',
  templateUrl: './cell.component.html',
  styleUrls: ['./cell.component.scss']
})
export class CellComponent implements OnInit, AfterViewChecked, OnChanges {
  @ViewChild('cell') cell: ElementRef;
  @Output() public changeCheckBox = new EventEmitter<Boolean>();
  @Output() public endActionEmitter = new EventEmitter<{}>();
  @Output() public dropDownActionEmitter = new EventEmitter<{}>();
  @Input() cellValue: any;
  @Input() rowIndex: number;
  @Input() endKey: number;
  @Input() endCellColumn: string;
  @Input() cellColumn: any;
  @Input() hoverIcons: any;
  @Input() hoverIcon: any;
  @Input() changedData: any;
  @Input() pageComponentActions = [];


  endAction: boolean;
  tooltip: HTMLElement;
  offset = 10;
  text: string;
  truncatedText: string;
  isUpdated = false;
  cellRef: ElementRef;
  reference_period;
  contentTypeValue;
  decimalPlaces: number = 0;
  currencyFormat = '';
  currency: string = '';
  rate: number;
  quantity: number;
  dropDown: boolean = false;
  selectedOption: string;
  grantPermission: boolean;
  maximumFractionDigits: number = 0;
  constructor(private cdref: ChangeDetectorRef,
    private preferences: PrefrencesService,
    private renderer: Renderer2,
    private service: ApiService,
    private dataShare: DataShareService,
    private util: UtilsService,
    private formatNumber: FormatNumberPipe
    ) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.changedData) {
      this.isUpdated = false;
    }

    if (this.rowIndex >= 0) {
      this.getLookUpValues();
    }

    if (changes.rowIndex) {
      if (changes.rowIndex.currentValue >= 0 && this.cellColumn && this.cellColumn.columnType &&
        (this.cellColumn.columnType === 'contentType' || this.cellColumn.columnType === 'revenueInPercentage' || this.cellColumn.columnType === 'currencyWithDependentField' || this.cellColumn.columnType === 'statusWithIcon')) {
        this.contentTypeValue = this.changedData[this.rowIndex];
      }
      if (this.hoverIcons.length > 0) {
        this.contentTypeValue = this.changedData[this.rowIndex];
      }
    }

    if (changes.cellColumn && changes.cellColumn.currentValue && changes.cellColumn.currentValue !== undefined) {
        this.decimalPlaces = this.cellColumn.meta && this.cellColumn.meta.hasOwnProperty('decimalPlaces') ? Number(this.cellColumn.meta['decimalPlaces']) : 0;
        this.currencyFormat = this.cellColumn.meta && this.cellColumn.meta.hasOwnProperty('currencyFormat') ? this.cellColumn.meta['currencyFormat'] : '';
    }
  }

  ngOnInit() {
    this.preferences.getPreferences().subscribe(result => {
      this.reference_period = result.find(x => x['name'] === "trade_marker_reference_period")['value'];
    });
    this.dataShare.getPermission().subscribe(permission=>{
      this.grantPermission = (permission=='edit' || permission=='admin') ? true : false;
    })
  }


  ngAfterViewChecked() {
    if (this.cellColumn.value !== null && this.cellColumn.value
      && typeof (this.cellColumn.value) === 'string') {
      this.cellColumn.value = JSON.parse(this.cellColumn.value);
    }
    this.reCalculateEndAction();
    if (!this.isUpdated && this.cellColumn.columnType === 'rawText') {
      this.updateText();
    }
    if (this.cell) {
      this.cellRef = this.cell;
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.isUpdated = false;
  }

  getLookUpValues() {
    if(this.cellColumn.columnType && (this.cellColumn.columnType === 'rawTextMultivalues' || this.cellColumn.columnType === 'multiValues') 
    && typeof this.cellColumn.value == 'string'){
      this.cellColumn.value = JSON.parse(this.cellColumn.value);
    }
    if(this.rowIndex >=0 && this.cellColumn  && this.cellColumn.columnType &&
      (this.cellColumn.columnType === 'rawTextMultivalues'|| this.cellColumn.columnType === 'multiValues') &&  this.cellColumn.value && this.cellColumn.value['lookUpColumn']) {
        this.cellColumn?.meta?.dropDown ? this.selectedOption = this.cellValue : '';
        this.contentTypeValue = this.changedData[this.rowIndex];
    }
    if(this.cellColumn?.meta?.currencyLookup) {
      this.currency = this.util.getValueFromInfiniteDepth(this.cellColumn.meta.currencyLookup,this.changedData[this.rowIndex]);
    }
    if(this.cellColumn?.columnType==='rateByQuantity') {
      if(this.cellColumn?.meta?.quantityLookup) {
        this.quantity = this.util.getValueFromInfiniteDepth(this.cellColumn.meta.quantityLookup,this.changedData[this.rowIndex]);
      }
      if(this.cellColumn?.meta?.rateLookup) {
        this.rate = this.util.getValueFromInfiniteDepth(this.cellColumn.meta.rateLookup,this.changedData[this.rowIndex]);
      }
    }
    if(this.cellColumn?.meta?.maximumFractionDigits) {
      this.maximumFractionDigits = !isNaN(this.cellColumn.meta.maximumFractionDigits) ? this.cellColumn?.meta?.maximumFractionDigits : 0;
    }
  }

  getArrayCellValue(value) {
    if (value) {
      if (this.cellColumn && this.cellColumn['override_data_key']) {
        if (this.cellColumn['override_data_key'].includes('.')) {
          let override_data_key = this.cellColumn['override_data_key'].split('.');
          override_data_key.shift();
          if (value && value.length >= 1) {
            value = value.map(el => Utility.byString(el, override_data_key.join(".")));
          }
        }
      }

      if (value.length > 1) {
        this.truncatedText = value[0] + ' + ' + (value.length - 1) + ' others';
        this.text = value.join(', ');
        return value[0] + ' + ' + (value.length - 1) + ' others';
      } else if (value.length === 1) {
        return value[0];
      } else {
        return ''
      }
    }
  }
  
  getRowOperatedValue() {
    const data = this.changedData;
    const row = this.rowIndex;
    const operation  = this.cellColumn?.meta?.operation;
    const fields = this.cellColumn?.meta?.fields.split(',') || [];
    
    switch(operation) {
      case 'subtraction':
        return (Math.round(data?.[row]?.[fields[0]]) - Math.round(data?.[row]?.[fields[1]]));
      case 'addition':
        return (Math.round(data?.[row]?.[fields[0]]) + Math.round(data?.[row]?.[fields[1]]));
      case 'concatenation':
        return (data?.[row]?.[fields[0]] + ' ' + data?.[row]?.[fields[1]]);
      case 'currencySubtraction':
        const value = Math.round(data?.[row]?.[fields[0]]) - Math.round(data?.[row]?.[fields[1]])
        return this.formatNumber.transform(value, '', {'style':'currency', 'currency': this.currency})
    }
  }

  dropDownOptionChange(option) {
    this.selectedOption = option.value;
    let currentRowData = this.changedData[this.rowIndex];
    let data = {rowData: [currentRowData],selectedOption:this.selectedOption};
    this.dropDownActionEmitter.emit(data);
  }

  reCalculateEndAction() {
    this.endAction = false;
    if (this.cellColumn.name === this.endKey && this.endCellColumn === this.cellColumn.columnType && this.hoverIcons.length !== 0) {
      if (Object.keys(this.hoverIcons[0]).length > 0) {
        //check if hoverIcons array contains only metadata
        if (Object.keys(this.hoverIcons[0]).length === 1 && Object.keys(this.hoverIcons[0]).includes('metaData')) {
          this.endAction = false;
        } else {
          this.endAction = true;
        }
        if (this.cellColumn.columnType === 'meta' && typeof (this.cellValue) === 'object') {
          let buttonFound = this.cellValue.findIndex(el => el.type === 'button');
          if (buttonFound > -1) {
            this.checkForButtonPermission(buttonFound);
          } else {
            this.endAction = true;
          }
        }
      }
    }
    this.cdref.detectChanges();
  }

  checkBox(event) {
    this.changeCheckBox.emit(event);
  }

  get isRightAliged() {
    return this.cellColumn.isRightAliged ? 'justify-content-end' : '';
  }

  actionEmitter(event, type, formName?: any) {
    event.stopPropagation();
    this.endActionEmitter.emit({ 'type': type, 'id': this.rowIndex, 'formName': formName });
  }

  updateText() {
    const parentWidth = this.cell.nativeElement.offsetWidth;
    if (this.cellColumn.columnType === 'rawText') {
      this.cell.nativeElement.innerHTML = this.cellValue;
    } else {
      this.cell.nativeElement.innerHTML = this.getArrayCellValue(this.cellValue);
    }
    if (parentWidth !== 0) {
      if (this.cellColumn.columnType === 'rawText') {
        this.text = this.cellValue;
      } else {
        this.text = this.cellValue.map(el => el.name).join(', ');
      }
      let fontSize = window.getComputedStyle(this.cell.nativeElement, null).getPropertyValue('font-size');
      let element = document.createElement('canvas');
      let context = element.getContext("2d");
      context.font = `${fontSize} sans-serif`;
      let wordLength = context.measureText(this.text).width;
      let textLength = this.text.toString().length;
      if (textLength > 10 && parentWidth !== 0 && parentWidth < wordLength) {
        let length = Math.round((parentWidth) / 6 - 10) - 3;
        if (this.cellColumn.columnType !== 'array') {
          this.truncatedText = this.text.toString().substring(0, length) + '...' + this.text.toString().substring(textLength - 3, textLength);
          this.renderer.setProperty(this.cell.nativeElement, 'innerText', this.truncatedText);
        } else {
          let txt = this.getArrayCellValue(this.cellValue);
          textLength = txt.toString().length;
          this.truncatedText = txt.toString().substring(0, length) + '...' + txt.toString().substring(textLength - 3, textLength);
          this.renderer.setProperty(this.cell.nativeElement, 'innerText', this.truncatedText);
        }
      } else {
        this.cell.nativeElement.innerHTML = this.text.toString() ? this.text : '-';
        this.truncatedText = undefined;
      }
      this.isUpdated = true;
    }
  }

  @HostListener('mouseenter') onMouseEnter() {
    if (!this.tooltip && this.truncatedText) { this.show(); }
  }

  @HostListener('mouseleave') onMouseLeave() {
    if (this.tooltip && this.truncatedText) { this.hide(); }
  }

  @HostListener('click') onMouseClick() {
    if (this.tooltip && this.truncatedText) { this.hide(); }
  }

  show() {
    this.create();
    this.setPosition();
    this.renderer.addClass(this.tooltip, 'tooltip');
    this.renderer.addClass(this.tooltip, 'ng-tooltip-show');
  }

  hide() {
    this.renderer.removeClass(this.tooltip, 'ng-tooltip-show');
    window.setTimeout(() => {
      if (this.tooltip) {
        this.renderer.removeChild(document.body, this.tooltip);
        this.tooltip = null;
      }
    }, 500);
  }

  create() {
    this.tooltip = this.renderer.createElement('span');
    this.renderer.appendChild(
      this.tooltip,
      this.renderer.createText(this.text) // textNode
    );
    this.renderer.appendChild(document.body, this.tooltip);
    this.renderer.addClass(this.tooltip, 'ng-tooltip');
  }

  setPosition() {
    let paddingTop = 0;
    const hostPos = this.cell.nativeElement.getBoundingClientRect();
    const tooltipPos = this.tooltip.getBoundingClientRect();
    const scrollPos = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    let style = getComputedStyle(this.cell.nativeElement);
    if (style.paddingTop) {
      paddingTop = parseInt(style.paddingTop.split('p')[0]);
    }
    //topPosition
    let topForTopTooltip = hostPos.top - tooltipPos.height - this.offset + scrollPos + paddingTop;
    let leftForTopTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

    // bottom position    
    let topForBottomTooltip = hostPos.top + scrollPos + paddingTop + parseInt(style.height);
    let leftForBottomTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

    // right position
    let topForRightTooltip = hostPos.top - this.offset + scrollPos + paddingTop;
    let leftForRightTooltip = hostPos.left + parseInt(style.width);

    //left position
    let topForLeftTooltip = hostPos.top - this.offset + scrollPos + paddingTop;
    let leftForLeftTooltip = hostPos.left + (hostPos.width - tooltipPos.width) - parseInt(style.width);

    if (topForTopTooltip > 0 && leftForTopTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForTopTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForTopTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-top`);
    } else if (topForBottomTooltip > 0 && leftForBottomTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForBottomTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForBottomTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-bottom`);
    } else if (topForLeftTooltip > 0 && leftForLeftTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForLeftTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForLeftTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-right`);
    } else if (topForRightTooltip > 0 && leftForRightTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForRightTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForRightTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-left`);
    }
  }

  checkIsBoolean(value) {
    if (value instanceof Array) {
      return Boolean(value.length)
    } else {
      return Boolean(value);
    }
  }


  getContentValue(content,size:number = 15) {
    let currentValue: any,truncatedText: string;
    currentValue = content;
    if (currentValue && currentValue.length > size) {
       truncatedText = currentValue.toString().substring(0, size-5) + '...' + currentValue.toString().substring(currentValue.length - 3, currentValue.length);
    } else {
      truncatedText = undefined;
    }
    return truncatedText ? truncatedText : currentValue;
  }

  getStyleColor(data) {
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

  checkForButtonPermission(buttonFound) {
    if (this.cellValue && this.cellValue[buttonFound] && this.cellValue[buttonFound]['action'] && this.cellValue[buttonFound]['action'] === 'Approvals') {
      const isApproval = this.pageComponentActions.findIndex(el => el.name === "submitForApprovals");
      this.endAction = isApproval > -1 ? false : true;
    } else {
      this.endAction = true;
    }
  }

  goToDebugLog(cellValue) {
    if (this.rowIndex >= 0 && this.changedData) {
      let data = this.changedData[this.rowIndex];
      this.dataShare.toggleDebugLog({ 'isOpened': true, 'data': data });
    }
  }

  handleToggleEvent() {
    if (this.cellColumn?.meta?.toggleAPIFunction) {
      this.service[this.cellColumn.meta.toggleAPIFunction](this.changedData[this.rowIndex]).subscribe(result => {
        if (this.cellColumn?.meta?.toggleAPIFunctionHandler) {
          this[this.cellColumn?.meta?.toggleAPIFunctionHandler](result);
        } else {
          return;
        }
      })
    }
  }

  toggleIndirectPartnerResponseHandler(result) {
    if (result["is_active"]) {
      this.util.setToast(`${result["name"]} has been successfully activated as a yield partner`, 'succcess');
    } else {
      this.util.setToast(`${result["name"]} has been successfully inactivated as a yield partner`, 'success');
    }
  } 

  checkForTooltip(cellColumn) {
    let tooltip = '';
    if (this.contentTypeValue && cellColumn && cellColumn.value && cellColumn.value['lookUpColumn'] && cellColumn.value['lookUpColumn']['columnType'] === 'toolTip'
      && cellColumn.value['lookUpColumn']['columnKey']) {
      if (this.contentTypeValue[cellColumn.value['lookUpColumn']['columnKey']] && typeof (cellColumn.value['lookUpColumn']['columnKey']) === 'string') {
        tooltip = this.contentTypeValue[cellColumn.value['lookUpColumn']['columnKey']];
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

  openInNewTab(link) {
    window.open(link, '_blank');
  }
}