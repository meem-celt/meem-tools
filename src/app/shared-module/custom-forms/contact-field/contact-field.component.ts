import { AfterViewInit, Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FieldControlService } from '../_service/field-control.service';

@Component({
  selector: 'app-contact-field',
  templateUrl: './contact-field.component.html',
  styleUrls: ['./contact-field.component.scss']
})
export class ContactFieldComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  prefix: string = "+91";
  
  constructor(private fieldCS: FieldControlService) { }

  ngAfterViewInit(): void {
    if (this.fields.metaData.hasOwnProperty("prefix") && this.fields.metaData['prefix'].length > 0) {
      this.prefix = this.fields.metaData['prefix'];
    }
    if (this.form.controls[this.fields.key].value) {
      const phone = this.form.controls[this.fields.key].value.split(this.prefix);
      this.form.controls[this.fields.key].setValue(phone.length === 1 ? phone[0] : phone[1]);
    }
  }

  onInput(event){
    this.form.controls[this.fields.key].setValue(event.target.value.toString());
    this.form.controls[this.fields.key].markAsTouched();
  }

   // Function to Check Whether User has Entered Value
   checkForUserInput() {
    this.fieldCS.checkInput(this.form, this.fields);
  }
}
