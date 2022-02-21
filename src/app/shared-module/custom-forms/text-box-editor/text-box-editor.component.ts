import { ChangeDetectorRef, Component, Input, OnInit, SimpleChange, SimpleChanges } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-text-box-editor',
  templateUrl: './text-box-editor.component.html',
  styleUrls: ['./text-box-editor.component.scss']
})
export class TextBoxEditorComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() rowForm;
  @Input() reset;
  value: string;
  bold: boolean = false;
  italic: boolean = false;
  underline: boolean = false;
  isValueExist = false;
  selectedText='';
  selectedClick= false;
  static: any;
  constructor(private cdr: ChangeDetectorRef) {
    this.static = new FormGroup({
      comment: new FormControl()
    });
   }

  ngOnInit(): void {
  }

  ngOnChanges(changes:SimpleChanges){
    if(changes.reset && changes.reset.currentValue){
      this.static.reset();
    }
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
    this.selectedText='';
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
      value = '<b><i><u>' + this.urlify(value) + '</u></i></b>';
    } else if (this.bold && this.italic) {
      value = '<b><i>' + this.urlify(value) + '</i></b>';
    } else if (this.bold && this.underline) {
      value = '<b><u>' + this.urlify(value) + '</u></b>';
    } else if (this.italic && this.underline) {
      value = '<i><u>' + this.urlify(value) + '</u></i>';
    } else if (this.bold) {
      value = '<b>' + this.urlify(value) + '</b>';
    } else if (this.italic) {
      value = '<i>' + this.urlify(value) + '</i>';
    } else if (this.underline) {
      value = '<u>' + this.urlify(value) + '</u>';
    } else {
      value = this.urlify(value);
    }
    this.form.controls[this.fields.key].setValue(value);
  }

  urlify(text) {
    let urlRegex = /(((https?:\/\/)|(www\.))[^\s]+)/g;
    return text.replace(urlRegex, function (url, b, c) {
      let url2 = (c == 'www.') ? 'http://' + url : url;
      return '<a href="' + url2 + '" target="_blank">' + url + '</a>';
    })
  }
  
  selectedTextOnOff() {
    // (click)="selectedTextOnOff()" use it for part of text to make bold,italic
    if(!this.selectedClick){
      this.selectedText = '';
    }else{
      this.selectedClick = false;
    }
  }

  getSelectedText(event) {
    // (select)="getSelectedText($event)" use it for part of text to make bold,italic
    const start = event.target.selectionStart;
    const end = event.target.selectionEnd;
    this.selectedText = event.target.value.substr(start, end - start);
    this.selectedClick = true;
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
