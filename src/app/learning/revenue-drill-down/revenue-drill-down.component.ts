import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-revenue-drill-down',
  templateUrl: './revenue-drill-down.component.html',
  styleUrls: ['./revenue-drill-down.component.scss']
})
export class RevenueDrillDownComponent implements OnInit {

  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'Learn', 'title': 'Learning' });
  }

}
