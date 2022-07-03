import { AfterViewInit, ChangeDetectorRef, Component, Input, ViewChild, ElementRef, Output, EventEmitter, OnInit } from '@angular/core';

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

  @ViewChild('toggle') toggleRef: ElementRef;

  constructor(private cdr: ChangeDetectorRef) { }

  ngOnInit() {
      document.documentElement.style.setProperty(`--switch_width`, this.buttonCSS?.['switch_width'] ? this.buttonCSS['switch_width'] : '32px');
      document.documentElement.style.setProperty(`--switch_height`, this.buttonCSS?.['switch_height'] ? this.buttonCSS['switch_height'] : '18px');
      document.documentElement.style.setProperty(`--slider_width`, this.buttonCSS?.['slider_width'] ? this.buttonCSS['slider_width'] : '10px');
      document.documentElement.style.setProperty(`--slider_height`, this.buttonCSS?.['slider_height'] ? this.buttonCSS['slider_height'] : '10px');
  }

  ngAfterViewInit(): void {
    this.active = Boolean(this.cellValue);
    this.setFieldTransform();
  }

  setFieldTransform() {
    let offsetWidth = parseInt(this.toggleRef.nativeElement.getBoundingClientRect().width);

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

  get sliderProperty() {
    return (this.width - 18).toString().concat('px');
  }

}
