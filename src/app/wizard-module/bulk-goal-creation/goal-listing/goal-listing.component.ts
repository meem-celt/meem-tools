import { Component, Input, OnInit, EventEmitter, Output, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'wizard-goal-listing',
  templateUrl: './goal-listing.component.html',
  styleUrls: ['./goal-listing.component.scss']
})
export class GoalListingComponent implements OnInit, OnChanges {
  @Output() public valueUpdate = new EventEmitter<boolean>();
  @Output() public goalChangeOutput = new EventEmitter<{"adserver": string, "index": number}>();
  @Input() data: any;
  existing = true;
  submit = true;
  showDFP = true;
  form: FormGroup = this.fieldCS.toFormGroup([]);
  fields: BaseInputField<any>[];
  mouseHover: {}  = {'dfp': []};

  goalSelected = {};

  constructor(private fieldCS: FieldControlService,
    private api: ApiService) { }

  ngOnInit(): void {
    this.createNewForm();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue) {
      this.data = changes.data.currentValue;
      Object.keys(this.goalSelected).forEach(key => {
        this.goalSelected[key] = undefined;
      });
    }
  }

  createNewForm() {
    this.api.getFormGroupConfiguration('goalTemplate').subscribe(result => {
      if (result.results && result.results.length > 0 && result.results[0]['fields'] && result.results[0]['fields'].length > 0) {
        this.fields = this.fieldCS.toFormFieldObjects(result.results[0]['fields']);
        this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
        this.form.controls['lineItemBulkUploadConfig'].valueChanges.subscribe(result => {
          if (result) {
            console.log(result);
          }
        });
      }
    });
  }

  submitForm(event) {

  }

  getCount(adserver) {
    if (this.data && this.data.hasOwnProperty("goals") && this.data['goals'].hasOwnProperty(adserver)) {
      return this.data['goals'][adserver].length;
    }
    return 0;
  }

  addGoal(adserver) {
    const name = "Goal ".concat((this.getCount(adserver) + 1).toString());
    this.data['goals'][adserver].push({'name': name});
    this.mouseHover[adserver].push(false);
  }

  getSelectedGoal(adserver) {
    if (this.goalSelected.hasOwnProperty(adserver)) {
      return this.goalSelected[adserver];
    } else {
      Object.assign(this.goalSelected, { [adserver]: undefined });
    }
  }

  setGoalSelected(adserver, index) {
    if (this.goalSelected.hasOwnProperty(adserver)) {
      this.goalSelected[adserver] = index;
    } else {
      Object.assign(this.goalSelected, {[adserver]: index});
    }
    this.goalChangeOutput.emit({adserver: adserver, index: index});
  }

  updateGoalName(event, adserver, index) {
    this.data['goals'][adserver][index]['name'] = event;
  }

  deleteTrigger(adserver, index) {
    if (this.goalSelected[adserver] === index) {
      this.goalSelected[adserver] = undefined;
      this.goalChangeOutput.emit({adserver: null, index: null});
      this.goalSelected = undefined;
    }
    this.data['goals'][adserver].splice(index, 1);
    this.valueUpdate.emit(true);
  }
}
