import { Component, Input, Output, EventEmitter, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-cell',
  templateUrl: './cell.component.html',
  styleUrls: ['./cell.component.scss']
})
export class CellComponent implements AfterViewInit {
  @Output() public changeCheckBox = new EventEmitter<Boolean>();
  @Output() public endActionEmitter = new EventEmitter<{}>();
  @Input() cellValue: any;
  @Input() cellColumn: string;
  @Input() rowIndex: number;
  @Input() endKey: number;
  @Input() columnKey: any;
  
  // 

  endAction: boolean;

  constructor(private cdref: ChangeDetectorRef,
    private dataShare: DataShareService,
    private service: ApiService) { }

  ngAfterViewInit() {
    this.reCalculateEndAction();  
  }

  reCalculateEndAction() {
    this.endAction = false;
    if (this.columnKey === this.endKey) {
      this.endAction = true;
    }
    this.cdref.detectChanges();
  }

  checkBox(event) {
    this.changeCheckBox.emit(event);
  }

  actionEmitter(event, type) {
    event.stopPropagation();
    this.endActionEmitter.emit({'type': type, 'id': this.rowIndex});
  }
}
