import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-sticky-header',
  templateUrl: './sticky-header.component.html',
  styleUrls: ['./sticky-header.component.scss']
})
export class StickyHeaderComponent implements OnInit {

  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'Learn', 'title': 'Training' });
  }
  
}
