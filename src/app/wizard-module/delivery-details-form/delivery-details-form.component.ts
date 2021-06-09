import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'wizard-delivery-details-form',
  templateUrl: './delivery-details-form.component.html',
  styleUrls: ['./delivery-details-form.component.scss']
})
export class DeliveryDetailsFormComponent implements OnChanges {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public isFormValid = new EventEmitter<boolean>();
  
  @Input() id: number;
  @Input() submit: number;
  @Input() tabID: number;
  form: FormGroup;
  formName: string;
  externalData: any;

  constructor(private service: ApiService) {
    this.loadForm();
  }

  ngOnInit() {
    this.service.getRadioButtonOptions().subscribe(result => {
      let adServerName = result.results.find(item => item.id === this.externalData['adserver']).name;
      this.formName = `delivery_form_${adServerName}`;
    })
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.submit && changes.submit.currentValue > 0) {
      this.submit = changes.submit.currentValue;
    }
  }

  loadForm() {
    this.externalData = JSON.parse(sessionStorage.getItem("wizard"));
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
    if (!data) {
      data = {};
    }
    let changedFieldsArr = JSON.parse(sessionStorage.getItem("fieldsProcessed"));
    if (!changedFieldsArr) {
      changedFieldsArr = [];
    }
    changedFieldsArr = changedFieldsArr.concat(Object.keys(event));
    Object.assign(data, event);
    sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
    sessionStorage.setItem("fieldsProcessed", JSON.stringify(changedFieldsArr));
  }
} 
