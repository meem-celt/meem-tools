import { AfterViewInit, ChangeDetectorRef, Component, Input, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'datatable-field',
  templateUrl: './datatable-toggle.component.html',
  styleUrls: ['./datatable-toggle.component.scss']
})
export class DatatableToggleComponent implements AfterViewInit {

  width: number;
  active: boolean;
  isDisabled: boolean = false;

  @Input() cellValue: boolean = false;
  @Output() valueChanged = new EventEmitter<boolean>();

  @ViewChild('toggle') toggleRef: ElementRef;

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    this.active = Boolean(this.cellValue);
  }

  setFieldTransform() {
    let offsetWidth = parseInt(this.toggleRef.nativeElement.getBoundingClientRect().width);

    if (offsetWidth != 0) {
      this.toggleRef.nativeElement.style.setProperty('--toggleFieldTransformValue', (offsetWidth - 24).toString().concat('px'));
      this.width = offsetWidth;
    }
      
    if (offsetWidth == 0 || !this.width || this.width != offsetWidth) {
      setTimeout(() => {
        this.setFieldTransform();
      }, 150);
    }
  }

  change(event) {
    this.isDisabled = true;
    setTimeout(()=>{
      this.isDisabled = false;
      this.valueChanged.emit(event);
    },500);
  }

  get sliderProperty() {
    return (this.width - 25).toString().concat('px');
  }

}
