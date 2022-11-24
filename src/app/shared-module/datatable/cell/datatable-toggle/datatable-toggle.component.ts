import { AfterViewInit, ChangeDetectorRef, Component, Input, ViewChild, ElementRef, Output, EventEmitter, OnInit } from '@angular/core';
import { UtilsService } from 'src/app/_services/utils.service';
@Component({
  selector: 'datatable-toggle',
  templateUrl: './datatable-toggle.component.html',
  styleUrls: ['./datatable-toggle.component.scss']
})

export class DatatableToggleComponent implements AfterViewInit,OnInit {

  width: number;
  active: boolean;
  isDisabled: boolean = false;

  @Input() cellValue: boolean = false;
  @Input() className: string;
  @Input() buttonCSS: object = {};
  @Output() valueChanged = new EventEmitter<boolean>();

  defaultButtonCSS = {"switch_width": "32px", "switch_height": "18px", "slider_width": "10px", "slider_height": "10px", };
  
  @ViewChild('toggle') toggleRef: ElementRef;

  constructor(private cdr: ChangeDetectorRef,
    private utilsService: UtilsService) { }

  ngOnInit() {
    this.setStyleProperty();
  }

  ngAfterViewInit(): void {
    this.active = Boolean(this.cellValue);
    this.setFieldTransform();
  }

  setFieldTransform() {
    let offsetWidth = parseInt(this.toggleRef.nativeElement.getBoundingClientRect().width);
    if(this.buttonCSS?.['switch_width']) {
      offsetWidth = Number(this.buttonCSS['switch_width'].slice(0, this.buttonCSS['switch_width'].indexOf('px')));
    }
    if (offsetWidth != 0) {
      this.toggleRef.nativeElement.style.setProperty('--toggleFieldTransformValue', (offsetWidth - 18).toString().concat('px'));
      this.width = offsetWidth;
    }
      
    if (offsetWidth == 0 || !this.width || this.width != offsetWidth) {
      setTimeout(() => {
        this.setFieldTransform();
      }, 150);
    }
  }

  change(event) {
    event.stopPropagation();
    this.isDisabled = true;
    this.valueChanged.emit(this.active);
    setTimeout(()=>{
      this.isDisabled = false;
    },500);
  }
  
  stopPropagation(event) {
    event.stopPropagation();
  }

  setStyleProperty() {
    this.utilsService.setToggleButtonCSS(this.buttonCSS, this.defaultButtonCSS);
  }
  
  get sliderProperty() {
    return (this.width - 18).toString().concat('px');
  }

}
