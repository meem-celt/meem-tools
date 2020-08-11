import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms'
import { FieldControlService } from '../_service/field-control.service';

@Component({
  selector: 'app-video-position',
  templateUrl: './video-position.component.html',
  styleUrls: ['./video-position.component.scss']
})
export class VideoPositionComponent implements OnInit {
  @Input() form: FormGroup;
  @Input() arrayGroup: FormGroup;
  @Input() formArrayName: string;
  @Input() formFields: any;
  constructor() { }

  ngOnInit() {
  }

  deleteItem(index) { }

  addItem() { }


}
