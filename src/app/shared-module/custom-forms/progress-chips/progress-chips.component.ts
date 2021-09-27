import { Component, Input, ChangeDetectorRef, AfterViewInit, ElementRef, ViewChildren, QueryList } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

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
  options: any[];
  maxWidth = 0;
  @ViewChildren('statusRef') statusRef: QueryList<ElementRef>;

  constructor(private api: ApiService,
    private cdref: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (!val) {
        this.active = 0;
        this.hoverIndex = 0;
      } else if(this.fields.value === val) {
        this.setActiveChip();
      }
    });
    this.getOptions();
    this.cdref.detectChanges();
    this.getMaxWidth();
  }

  getOptions() {
    this.api.getTypeHeadSearch(this.fields.url).subscribe((result) => {
      if (result.results) {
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
      this.cdref.detectChanges();
    } else {
      this.hoverIndex = this.options.length;
      this.active = this.options.length;
      if(this.fields && this.fields.metaData && this.fields.metaData['setByDefaultStatus']) {
        const status = this.fields.metaData['setByDefaultStatus']['status'];
        if(status && this.options) {
          const statusIndex = this.options.findIndex(el => el.name === status);
          if(statusIndex > -1) {
            this.hoverIndex = statusIndex;
            this.active = statusIndex;
            this.form.controls[this.fields.key].setValue(this.options[statusIndex].id);
          }
        }
      }
    }
  }

  hoverChip(index) {
    this.active = index;
  }

  mouseEnter(index) {
    this.hoverIndex = index;
  }

  mouseLeave() {
    this.hoverIndex = this.active;
  }

  getMaxWidth() {
    setTimeout(() => {
      if(this.statusRef) {
        this.statusRef.toArray().forEach(ref => {
          if(ref && ref.nativeElement) {
            if(this.maxWidth <= ref.nativeElement.offsetWidth) {
              this.maxWidth = ref.nativeElement.offsetWidth;
            }
          }
        });
      }
    }, 1200);
  }

  getElementWidth() {
    if(this.maxWidth > 0) {
      return this.maxWidth + 'px';
    } 
  }
  
   // Function to Check Whether User has Entered Value
   checkForUserInput(event: any) {
    if (!event.target.value) {
      if (this.fields.showIsRequired) {
        this.form.setErrors({ 'customError': 'This is a mandatory field' });
        this.form.controls[this.fields.key].setErrors({ 'customError': 'This is a mandatory field' });
      }
    }
  }
}