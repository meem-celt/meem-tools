import { AfterViewInit, ChangeDetectorRef, Component, Input } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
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

  constructor(private cdr: ChangeDetectorRef, private service: ApiService) { }

  ngAfterViewInit() {
    if (this.fields.metaData && this.fields.metaData.disableByDefault) {
      const formArrayName = this.fields.key;
      this.form.controls[formArrayName].disable();
    }
    if (this.fields.metaData && this.fields.metaData.type) {
      this.fields.type = this.fields.metaData.type;
    }

    if (this.form.controls[this.fields.key].value) {
      if (typeof (this.form.controls[this.fields.key].value) === 'number') {
        //checking if value has decimal value or not
        const value = this.form.controls[this.fields.key].value % 1 === 0 ? this.form.controls[this.fields.key].value : (this.form.controls[this.fields.key].value).toFixed(2);
        this.form.controls[this.fields.key].setValue(value);
      }

    }

    //set email validator
    setTimeout(() => {
      if (this.fields.metaData && this.fields.metaData['checkIfEmail']) {
        this.form.controls[this.fields.key].setValidators(Validators.email);
      }
    }, 0);

    this.form.controls[this.fields.key].valueChanges.subscribe(res => {
      if (res) {
        this.checkIfAlreadyExist(res);
      }
    });
    this.cdr.detectChanges();
  }

  onInput(event) {  
    if (this.fields.metaData && this.fields.metaData.type) {
      switch (this.fields.metaData.type) {
        case 'number':
          this.form.controls[this.fields.key].setValue(Number(event.target.value));
          break;
      }
    } else {
      this.form.controls[this.fields.key].setValue(event.target.value);
    }
    this.form.controls[this.fields.key].markAsTouched();
  }

  get fieldControl() {
    return this.form.get(this.fields.key);
  }

  checkIfAlreadyExist(value) {
    if (this.form && this.form['isEditForm']) {
      // check if form is opened in edit state
      if(this.fields.metaData && this.fields.metaData.editValue ) {
        if (this.fields.metaData.editValue && value === this.fields.metaData.editValue) {
          this.isValueExist = false;
          this.form.setErrors(null);
          this.form.controls[this.fields.key].setErrors(null);
        } else {
          this.checkForValueAndSetErrors(value);
        }
      } else {
        // check for already saved value from API
        if (this.fields.metaData && this.fields.metaData['checkForExistingValue'] && this.fields.value) {
          if (this.fields.metaData['name']) {
            this.service.getAssociationsCount(this.fields.metaData['name'], this.fields.value).subscribe(res => {
              if (res > 0) {
                this.fields.metaData['editValue'] = this.fields.value;
                this.isValueExist = false;;
                  if (this.form.errors && this.form.errors['incorrect'] === true) {
                    this.form.setErrors(null);
                    this.form.controls[this.fields.key].setErrors(null);
                  }
              }
            });
          }
        }
      }
    } else {
      // if form is opened in create state
      this.checkForValueAndSetErrors(value);
    }
  }

  checkForValueAndSetErrors(value) {
    if (this.fields.metaData && this.fields.metaData['checkForExistingValue']) {
      if (this.fields.metaData && this.fields.metaData['checkForExistingValue']) {
        let url = this.fields.url + value;
        if (this.fields.metaData['checkForExistingValueParent']) {
          if (!this.fields.metaData['parentInLocalStorage'] && this.form.controls[this.fields.metaData['checkForExistingValueParent']]['value']) {
            if (this.fields.metaData['customParentField']) {
              url = url + `&${this.fields.metaData['customParentField']}=${this.form.controls[this.fields.metaData['checkForExistingValueParent']]['value']['id']}`;
            } else {
              url = url + `&${this.fields.metaData['checkForExistingValueParent']}=${this.form.controls[this.fields.metaData['checkForExistingValueParent']]['value']['id']}`;
            }
          } else if (this.fields.metaData['parentInLocalStorage']) {
            let val = localStorage.getItem(this.fields.metaData['parentInLocalStorageKey']);
            url = url + `&${this.fields.metaData['checkForExistingValueParent']}=${val}`;
          }
        }
        this.service.getBaseURL(url).subscribe(result => {
          if (result.results) {
            if (result.results.length > 0) {
              this.isValueExist = true;
              this.form.setErrors({ 'incorrect': true });
              this.form.controls[this.fields.key].setErrors({ 'incorrect': true });
            } else {
              this.isValueExist = false;
              this.form.setErrors(null);
              this.form.controls[this.fields.key].setErrors(null);
            }
          }
        });
      }
    }
  }
}