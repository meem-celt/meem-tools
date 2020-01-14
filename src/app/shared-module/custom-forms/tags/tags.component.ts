import { Component, Input, ViewChild, ElementRef, HostListener } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-tags',
  templateUrl: './tags.component.html',
  styleUrls: ['./tags.component.scss']
})
export class TagsComponent {
  t = [1,1,1,1,1,1,1,1,1,1,1,1,1,1];
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('dropDown', {static: false}) dropDown: ElementRef;

  show = false;
  constructor(private service: ApiService) { }

  toggle() {
    this.show = !this.show;
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (!this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    }
  }

  getValue() {
    // if (this.form.controls[this.fields.key].value) {
    //   if (!this.valueDropDown) {
    //     this.valueDropDown = this.form.controls[this.fields.key].value;
    //   }
    //   return this.valueDropDown['name'];
    // } else {
    //   this.form.controls[this.fields.key].reset();
    //   // return this.fields.placeHolder;
    // }
  }

  search(search) {
    this.service.getTypeHeadSearch(this.fields.url + 'search=' + search).subscribe((result) => {
      // this.options = result.results;
    });
  }

  setValue(value) {
    // this.valueDropDown = value;
    this.form.controls[this.fields.key].setValue(value.id);
    this.show = false;
  }

}
