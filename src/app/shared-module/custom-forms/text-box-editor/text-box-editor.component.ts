import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { debounceTime } from 'rxjs/operators';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-text-box-editor',
  templateUrl: './text-box-editor.component.html',
  styleUrls: ['./text-box-editor.component.scss']
})
export class TextBoxEditorComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() rowForm;
  value: string;
  bold: boolean = false;
  italic: boolean = false;
  underline: boolean = false;
  isValueExist = false;
  constructor(private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
  }

  ngAfterViewInit() {
    if (this.fields.metaData && this.fields.metaData.disableByDefault) {
      const formArrayName = this.fields.key;
      this.form.controls[formArrayName].disable();
    }
    if (this.fields.metaData.defaultValue) {
      this.form.controls[this.fields.key].setValue(this.fields.metaData.defaultValue);
    }
    if (this.fields.metaData && this.fields.metaData.type) {
      this.fields.type = this.fields.metaData.type;
    }

    //set email validator
    setTimeout(() => {
      if (this.fields.metaData && this.fields.metaData['checkIfEmail']) {
        this.form.controls[this.fields.key].setValidators(Validators.email);
      }
    }, 0);

    this.form.controls[this.fields.key].valueChanges.pipe(debounceTime(500)).subscribe(res => {
      if (res !== undefined || res !== null) {
       
      }
    });
    this.cdr.detectChanges();
  }

  get fieldControl() {
    return this.form.get(this.fields.key);
  }

  onInput(event) {
    if (this.fields.metaData && this.fields.metaData.type) {
      switch (this.fields.metaData.type) {
        case 'number':
          this.form.controls[this.fields.key].setValue(Number(event.target.value));
          break;
      }
    } else {
        this.value = event.target.value;
        this.checkForTextDecorators(this.value);
      }
    this.form.controls[this.fields.key].markAsTouched();
  }

  checkForTextDecorators(value: string) {
    if (this.bold && this.italic && this.underline) {
      value = '<b><i><u>' + value + '</u></i></b>';
    } else if (this.bold && this.italic) {
      value = '<b><i>' + value + '</i></b>';
    } else if (this.bold && this.underline) {
      value = '<b><u>' + value + '</u></b>';
    } else if (this.italic && this.underline) {
      value = '<i><u>' + value + '</u></i>';
    } else if (this.bold) {
      value = '<b>' + value + '</b>';
    } else if (this.italic) {
      value = '<i>' + value + '</i>';
    } else if (this.underline) {
      value = '<u>' + value + '</u>';
    }
    this.form.controls[this.fields.key].setValue(value);
  }

  makeTextBold() {  
    this.bold = !this.bold;
    this.checkForTextDecorators(this.value);
  }

  makeTextItalic() {
    this.italic = !this.italic;
    this.checkForTextDecorators(this.value);
  }

  makeTextUnderline() { 
    this.underline = !this.underline;
    this.checkForTextDecorators(this.value);
  }
}
