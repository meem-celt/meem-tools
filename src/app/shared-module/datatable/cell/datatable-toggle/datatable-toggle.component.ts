import { AfterViewInit, Component, Input, ViewChild, ElementRef, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'datatable-toggle',
  templateUrl: './datatable-toggle.component.html',
  styleUrls: ['./datatable-toggle.component.scss']
})
export class DatatableToggleComponent implements AfterViewInit {
  @ViewChild('toggle') toggleRef: ElementRef;
  @Output() valueChanged = new EventEmitter<boolean>();
  @Input() cellValue: boolean = false;
  @Input() currentPermission: string;
  active: boolean;
  isDisabled = false;
  width: number;

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    this.isDisabled = this.currentPermission != 'admin';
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

  change(event: any) {
    event.stopPropagation();
    this.isDisabled = true;
    this.active = !this.active;
    this.valueChanged.emit(this.active);
    setTimeout(() => {
      this.isDisabled = false;
      this.cdr.detectChanges();
    }, 500);
  }

  stopPropagation(event: any) {
    event.stopPropagation();
  }
}
