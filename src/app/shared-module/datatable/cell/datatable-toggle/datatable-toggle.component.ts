import { AfterViewInit, ChangeDetectorRef, Component, Input, ViewChild, ElementRef, Output, EventEmitter, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'datatable-toggle',
  templateUrl: './datatable-toggle.component.html',
  styleUrls: ['./datatable-toggle.component.scss']
})
export class DatatableToggleComponent implements AfterViewInit,OnInit {
  width: number;
  active: boolean;
  isDisabled: boolean = false;
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() cellValue: boolean = false;
  @Input() className: string;
  @Input() buttonCSS: object = {};
  @Output() valueChanged = new EventEmitter<boolean>();

  @ViewChild('toggle') toggleRef: ElementRef;
  extraLabel;

  constructor(private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    if (this.fields?.key && this.form?.controls?.[this.fields.key].value) {
      this.cellValue = this.form.controls[this.fields.key].value;
      this.active = Boolean(this.cellValue);
    }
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
    if(this.fields) {
      this.form.controls[this.fields.key].markAsDirty();
      this.form.controls[this.fields.key].markAsTouched();
      this.form.controls[this.fields.key].setValue(this.active);
    } else {
      this.valueChanged.emit(this.active);
    }
    setTimeout(()=>{
      this.isDisabled = false;
    },500);
  }
  
  stopPropagation(event) {
    event.stopPropagation();
  }

  setStyleProperty() {
    this.buttonCSS = this.fields?.metaData?.['buttonCSS'] ? this.fields.metaData['buttonCSS'] : this.buttonCSS;
    this.className = this.fields?.metaData?.['className'] ? this.fields.metaData['className'] : this.className;
    const labelByFormKey = this.fields?.metaData?.['lableByFormKey'] ? this.fields.metaData['lableByFormKey'] : '';
    this.extraLabel = labelByFormKey && this.form?.controls?.[labelByFormKey]?.value ? this.form.controls[labelByFormKey].value : ''; 
    document.documentElement.style.setProperty(`--switch_width`, this.buttonCSS?.['switch_width'] ? this.buttonCSS['switch_width'] : '32px');
    document.documentElement.style.setProperty(`--switch_height`, this.buttonCSS?.['switch_height'] ? this.buttonCSS['switch_height'] : '18px');
    document.documentElement.style.setProperty(`--slider_width`, this.buttonCSS?.['slider_width'] ? this.buttonCSS['slider_width'] : '10px');
    document.documentElement.style.setProperty(`--slider_height`, this.buttonCSS?.['slider_height'] ? this.buttonCSS['slider_height'] : '10px');
  }

  get sliderProperty() {
    return (this.width - 18).toString().concat('px');
  }

}
