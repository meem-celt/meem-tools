import { Component, OnInit, Input, Output, EventEmitter, AfterViewInit, AfterContentInit, ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-cell',
  templateUrl: './cell.component.html',
  styleUrls: ['./cell.component.scss']
})
export class CellComponent implements AfterViewInit {
  @Output() public changeCheckBox = new EventEmitter<Boolean>();
  @Input() cellValue: any;
  @Input() cellColumn: string;
  @Input() expandable: Boolean;
  @Input() checked: Boolean;
  @Input() rowIndex: number;
  @Input() endKey: number;
  @Input() columnKey: any;

  endAction: boolean;


  constructor(private cdref: ChangeDetectorRef) { }

  ngAfterViewInit() {
    this.reCalculateEndAction();  
  }

  reCalculateEndAction() {
    this.endAction = false;
    console.log(this.endKey);
    if (this.columnKey === this.endKey) {
      this.endAction = true;
    }
    this.cdref.detectChanges();
  }

  checkBox(event) {
    this.changeCheckBox.emit(event);
  }

}
