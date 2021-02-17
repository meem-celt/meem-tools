import { AfterViewInit, ChangeDetectorRef, Component, Input } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-text-box',
  templateUrl: './text-box.component.html',
  styleUrls: ['./text-box.component.scss']
})
export class TextBoxComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  isValueExist = false;

  constructor(private cdr: ChangeDetectorRef,private service:ApiService) { }
  
  ngAfterViewInit () {
    if(this.fields.metaData && this.fields.metaData.disableByDefault) {
      const formArrayName = this.fields.key;
      this.form.controls[formArrayName].disable();
    }
    if(this.fields.metaData && this.fields.metaData.type) {
      this.fields.type = this.fields.metaData.type;
    }

    if(this.form.controls[this.fields.key].value) {
      if(typeof(this.form.controls[this.fields.key].value) === 'number') {
        //checking if value has decimal value or not
        const value = this.form.controls[this.fields.key].value%1 === 0 ? this.form.controls[this.fields.key].value : (this.form.controls[this.fields.key].value).toFixed(2);
        this.form.controls[this.fields.key].setValue(value);
      }
    }

    this.form.controls[this.fields.key].valueChanges.subscribe(res => {
       if(res) {
         // check if form is opened in edit state
         if (this.fields.metaData.editValue && res === this.fields.metaData.editValue) {
           this.isValueExist = false;
           this.form.setErrors({});
         } else {
          if(this.fields.metaData && this.fields.metaData['checkForExistingValue']) {
            let url = this.fields.url + res;
           this.service.getBaseURL(url).subscribe(result => {
             if (result.results) {
               if(result.results.length > 0) {
                 this.isValueExist = true;
                 this.form.setErrors({ 'incorrect': true });
               } else {
                 this.isValueExist = false;
                 this.form.setErrors({});
               }
             }
           });
          }
         }
       }
    });
    this.cdr.detectChanges();
  }

  onInput(event){
    this.form.controls[this.fields.key].setValue(event.target.value);
    this.form.controls[this.fields.key].markAsTouched();
  }

  get fieldControl() {
    return this.form.get(this.fields.key);
  }
}
