import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-cell',
  templateUrl: './cell.component.html',
  styleUrls: ['./cell.component.scss']
})
export class CellComponent implements OnInit {
  @Output() public changeCheckBox = new EventEmitter<Boolean>();
  @Input() cellValue: any;
  @Input() cellColumn: string;
  @Input() expandable: Boolean;
  @Input() checked: Boolean;
  @Input() index: number;

  endAction: boolean = false;


  constructor() { }

  ngOnInit() {
  }

  checkBox(event) {
    this.changeCheckBox.emit(event);
  }

}
