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
    this.data = JSON.parse(localStorage.getItem('lineItem'));
    if (this.data && this.data.hasOwnProperty('targetingJSON')) {
      this.targetingJSON = this.data['targetingJSON'];
    } else if (this.id) {
      this.service.getTargetingTabLineItemDetails(this.id).subscribe(result => {
        this.targetingJSON = result.lineItemDetails;
      });
    }
  }

  submitForm(event) {
    let data = JSON.parse(localStorage.getItem("lineItem"));
    Object.assign(data, event);
    localStorage.setItem("lineItem", JSON.stringify(data));
    setTimeout(() => {
      this.valueUpdated.emit(true);
    }, 500);
  }
}
