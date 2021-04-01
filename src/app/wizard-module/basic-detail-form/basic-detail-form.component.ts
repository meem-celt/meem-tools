import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'wizard-basic-detail-form',
  templateUrl: './basic-detail-form.component.html',
  styleUrls: ['./basic-detail-form.component.scss']
})
export class BasicDetailFormComponent implements OnChanges {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public isFormValid = new EventEmitter<boolean>();

  @Input() id: number;
  @Input() formName: string;
  @Input() submit: number;
  @Input() tabID: number;
  form: FormGroup;
  externalData: any;
  formSubscription: any;

  constructor(private service: ApiService) {
    this.loadForm();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.submit && changes.submit.currentValue > 0) {
      this.submit = changes.submit.currentValue;
    }
  }


  loadForm() {
    this.externalData = JSON.parse(sessionStorage.getItem("wizard"));
    if (localStorage.getItem('leadId')) {
      const param = { 'fields': 'id,name,brand__id,brand__name', 'depth': 1 };
      this.service.getLead(localStorage.getItem('leadId'), param).subscribe(result => {
        if (result) {
          this.form.controls['lead'].setValue({ 'id': result.id, 'name': result.name });
          this.form.controls['brand'].setValue({ 'id': result.brand.id, 'name': result.brand.name })
        }
      });
    }
  }

  submitForm(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    Object.assign(data, event);
    sessionStorage.setItem("wizard", JSON.stringify(data));
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 200);
  }

  saveProcessedData(event) {
    let data = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    Object.assign(data, event);
    sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
  }
}
