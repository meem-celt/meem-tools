import { Component, Input, Output, EventEmitter, AfterViewInit, ChangeDetectorRef, ViewChild, ElementRef, AfterViewChecked, Renderer2 } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-cell',
  templateUrl: './cell.component.html',
  styleUrls: ['./cell.component.scss']
})
export class CellComponent implements AfterViewChecked {
  @ViewChild('cell', { static: false }) cell: ElementRef;
  @Output() public changeCheckBox = new EventEmitter<Boolean>();
  @Output() public endActionEmitter = new EventEmitter<{}>();
  @Input() cellValue: any;
  @Input() cellColumn: string;
  @Input() rowIndex: number;
  @Input() endKey: number;
  @Input() columnKey: any;  

  endAction: boolean;

  constructor(private cdref: ChangeDetectorRef,
    private renderer: Renderer2,
    private dataShare: DataShareService,
    private service: ApiService) { }

  ngAfterViewChecked() {
    this.reCalculateEndAction();
    this.updateText();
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

  updateText() {
    if (this.cellColumn === 'rawText') {
      const parentWidth = this.cell.nativeElement.offsetWidth;
      if (parentWidth < this.cell.nativeElement.firstElementChild.offsetWidth) {
        const text = this.cell.nativeElement.innerText;
        const textLength = text.toString().length;
        let length = Math.round((parentWidth)/6 - 10) - 1;
        let newText = text.toString().substring(0, length) + '...' + text.toString().substring(textLength -3, textLength);
        this.renderer.setProperty(this.cell.nativeElement.firstElementChild, 'innerHTML', '<span>' + newText + '</span>');
      }
    }
  }
}
