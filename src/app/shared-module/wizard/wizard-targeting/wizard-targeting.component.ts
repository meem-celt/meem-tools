import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'wizard-targeting',
  templateUrl: './wizard-targeting.component.html'
})
export class WizardTargetingComponent implements OnInit {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() targetingLoad = new EventEmitter<boolean>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Input() submit: number;
  @Input() id: string;
  @Input() isDuplicateData: boolean;
  @Input() loaderPosition: number;
  targetingJSON: any;
  data: any;

  constructor(private service: ApiService) { }

  ngOnInit(): void {
    this.data = JSON.parse(sessionStorage.getItem('wizard'));
    if (this.data && this.data.hasOwnProperty('targetingJSON')) {
      this.targetingJSON = this.data['targetingJSON'];
    } else if (this.id) {
      this.service.getTargetingTabLineItemDetails(this.id).subscribe(result => {
        this.targetingJSON = result.lineItemDetails;
      });
    }
  }

  submitForm(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    Object.assign(data, event);
    sessionStorage.setItem("wizard", JSON.stringify(data));
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 500);
  }

  saveProcessedData(event) {
    let data = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    Object.assign(data, event);
    sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
  }
}
