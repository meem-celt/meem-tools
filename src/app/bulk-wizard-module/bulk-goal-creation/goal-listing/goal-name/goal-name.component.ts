import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'wizard-goal-name',
  templateUrl: './goal-name.component.html',
  styleUrls: ['./goal-name.component.scss']
})
export class GoalNameComponent {
  @Input() goal: any;
  @Input() goalName: any;
  @Input() isSelected = false;
  @Input() existing;
  @Output() public valueChanges = new EventEmitter<any>();
  @Output() public triggerDelete = new EventEmitter<boolean>();
  editMode = false;

  constructor() { }

  updateName(event) {
    this.valueChanges.emit(event);
  }

  delete() {
    this.triggerDelete.emit(true);
  }
}
