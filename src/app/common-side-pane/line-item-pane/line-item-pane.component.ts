import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-line-item-pane',
  templateUrl: './line-item-pane.component.html',
  styleUrls: ['./line-item-pane.component.scss']
})

export class LineItemPaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() isEdit: boolean;
  @Input() data: any;
  id: number;
  lineItemdata: any;
  targetingCount: number;
  preset = 'LineItemTargetingPreset';
  targetingData: any;
  allLoaded = [false, false];
  permission: string;

  constructor (private router: Router, public cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.id = this.data.id;
  }

  getBaseData(result: any) {
    this.lineItemdata = result;
    this.targetingData = this.lineItemdata.targetingJSON;
    this.permission = this.lineItemdata.current_user_permission;
    this.allLoaded[0] = true;
    this.cdr.detectChanges();
  }

  closeNav(doRedirection = false) {
    this.closePane.emit(false);
    
    if (doRedirection) {
      this.router.navigate(['/core/lineItemDetail/', this.id]);
    }
  }
}
