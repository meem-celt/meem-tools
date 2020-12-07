import { Component, Input, ViewChild, ElementRef, HostListener, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-tags',
  templateUrl: './tags.component.html',
  styleUrls: ['./tags.component.scss']
})
export class TagsComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('dropDown') dropDown: ElementRef;

  options: any[];
  badges: any[] = [];

  show = false;
  constructor(private service: ApiService,
    private cdref: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    if(this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      this.badges = this.form.controls[this.fields.key].value;
    }
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (!val) {
        this.badges = [];
      } else {
        this.badges = val;
      }
    });
    // this.badges = this.form.controls[this.fields.key].value;
    this.cdref.detectChanges();
    this.search('');
  }

  toggle() {
    this.show = !this.show;
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (!this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    }
  }

  delete(id) {
    const index = this.form.controls[this.fields.key].value.findIndex(p => p.id == id);
    if (index !== -1)
    this.form.controls[this.fields.key].value.splice(index, 1);
    if (this.badges == null || this.badges.length == 0) {
      this.form.controls[this.fields.key].reset();
    }
  }

  search(search) {
    this.service.getTypeHeadSearch(this.fields.url + 'search=' + search).subscribe((result) => {
      this.options = result.results;
    });
  }

  addValue(value) {
    if (!this.isSelected(value)) {
      if (this.form.controls[this.fields.key].value == null || this.form.controls[this.fields.key].value.length == 0) {
        this.form.controls[this.fields.key].setValue([value]);
      } else {
        this.form.controls[this.fields.key].value.push(value);
      }
    } else {
      this.form.controls[this.fields.key].setValue(this.form.controls[this.fields.key].value.filter(el => el.id !== value.id));
    }
    this.show = false;
  }

  isSelected(option) {
    if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.length > 0) {
      if (this.form.controls[this.fields.key].value.map(el => el.id).includes(option.id)) {
        return true;
      }
    }
    return false;
  }
}
