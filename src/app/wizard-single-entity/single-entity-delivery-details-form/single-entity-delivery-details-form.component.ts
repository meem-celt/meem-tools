import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'single-entity-delivery-details-form',
  templateUrl: './single-entity-delivery-details-form.component.html',
  styleUrls: ['./single-entity-delivery-details-form.component.scss']
})
export class SingleEntityDeliveryDetailsFormComponent implements OnInit {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Output() public isFormValid = new EventEmitter<boolean>();
  @Output() public outputDeliveryDetailsFormListener = new EventEmitter<boolean>();
  
  @Input() id: number;
  @Input() submit: number;
  @Input() sessionStorageUpdate: number;
  @Input() tabID: number;
  form: FormGroup;
  formName: string;
  externalData: any;

  constructor(private service: ApiService) {
    this.loadForm();
  }

  ngOnInit() {
    this.formName = `delivery_details_form_${this.externalData['server']['name']}`;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.submit && changes.submit.currentValue > 0) {
      this.submit = changes.submit.currentValue;
    }
    if (changes.sessionStorageUpdate && changes.sessionStorageUpdate.currentValue) {
      this.loadForm();
    }
  }

  loadForm() {
    this.externalData = JSON.parse(sessionStorage.getItem("wizard"));
  }

  submitForm(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    if (!data) {
      data = {};
    }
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