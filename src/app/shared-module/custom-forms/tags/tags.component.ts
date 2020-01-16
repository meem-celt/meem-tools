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
  @ViewChild('dropDown', {static: false}) dropDown: ElementRef;

  options: any[];
  badges: any[];

  show = false;
  constructor(private service: ApiService,
    private cdref: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (!val) {
        this.badges = [];
      } else {
        this.badges = val;
      }
    });
    this.badges = this.fields.value;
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
    const index = this.fields.options.findIndex(p => p.key == id);
    this.fields.value.pop(index);
  }

  search(search) {
    this.service.getTypeHeadSearch(this.fields.url + 'search=' + search).subscribe((result) => {
      this.options = result.results;
    });
  }

  addValue(value) {
    if (this.badges.length == 0) {
      this.form.controls[this.fields.key].setValue([value]);
    } else {
      this.form.controls[this.fields.key].value.push(value);
    }
    this.show = false;
  }

}
