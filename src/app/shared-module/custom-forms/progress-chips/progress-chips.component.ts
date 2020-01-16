import { Component, Input, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { FormGroup }        from '@angular/forms';

@Component({
  selector: 'app-progress-chips',
  templateUrl: './progress-chips.component.html',
  styleUrls: ['./progress-chips.component.scss']
})
export class ProgressChipsComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  active: number;
  hoverIndex: number;

  constructor(private cdref: ChangeDetectorRef) {

  }

  ngAfterViewInit() {
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (!val) {
        this.active = 0;
        this.hoverIndex = 0;
      }
    });
    if (this.fields.value) {
      this.active = this.fields.options.findIndex(p => p.key == this.fields.value) + 1;
      this.hoverIndex = this.active;
      this.cdref.detectChanges();
    }
  }

  hoverChip(index) {
    this.active = index + 1;
  }

  mouseEnter(index) {
    this.hoverIndex = index + 1;
  }

  mouseLeave() {
    this.hoverIndex = this.active;
  }
}
