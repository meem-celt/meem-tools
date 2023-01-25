import { Component, Input, ChangeDetectorRef, AfterViewInit, ElementRef, ViewChildren, QueryList } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { lastValueFrom, delay } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-progress-chips',
  templateUrl: './progress-chips.component.html',
  styleUrls: ['./progress-chips.component.scss']
})
export class ProgressChipsComponent implements AfterViewInit {
  @ViewChildren('statusRef') statusRef: QueryList<ElementRef>;
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  active: number;
  hoverIndex: number;
  options: any[];
  maxWidth = 0;
  elementWidth: string;

  constructor(private api: ApiService,
    private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (!val) {
        this.active = 0;
        this.hoverIndex = 0;
      } else if (this.fields?.value?.id === val && this.options) {
        this.setActiveChip();
      } else if (this.fields?.value?.id === val) {
        this.getOptions();
      }
    });
    this.getOptions();
    this.getMaxWidth();
  }

  getOptions() {
    lastValueFrom(this.api.getTypeHeadSearch(this.fields.url).pipe(delay(1000))).then((result) => {
      if (result?.results) {
        this.options = result.results;
        this.setActiveChip();
      }
    });
  }

  setActiveChip() {
    if (this.fields.value) {
      if (this.fields.value.hasOwnProperty('id')) {
        this.active = this.options.findIndex(p => p.id == this.fields.value.id);
      } else {
        this.active = this.options.findIndex(p => p.id == this.fields.value);
      }
      this.hoverIndex = this.active;
      this.cdr.detectChanges();
    } else {
      this.hoverIndex = this.options.length;
      this.active = this.options.length;
      const status = this.fields?.metaData?.setByDefaultStatus?.status;
      if (status && this.options) {
        const statusIndex = this.options.findIndex(el => el.name === status);
        if (statusIndex > -1) {
          this.hoverIndex = statusIndex;
          this.active = statusIndex;
          this.form.controls[this.fields.key].setValue(this.options[statusIndex].id);
          this.form.controls[this.fields.key].markAsDirty();
        }
      }
    }
  }

  hoverChip(index: number) {
    this.active = index;
  }

  mouseEnter(index: number) {
    this.hoverIndex = index;
  }

  mouseLeave() {
    this.hoverIndex = this.active;
    this.form.controls[this.fields.key].markAsTouched();
  }

  getMaxWidth() {
    setTimeout(() => {
      if (this.statusRef) {
        this.statusRef.toArray().forEach(ref => {
          if (ref?.nativeElement && this.maxWidth <= ref.nativeElement.offsetWidth) {
            this.maxWidth = ref.nativeElement.offsetWidth;
          }
        });
        if (this.maxWidth > 0) {
          this.elementWidth = this.maxWidth + 10 + 'px';
          this.cdr.detectChanges();
        }
      }
    }, 750);
  }
}
