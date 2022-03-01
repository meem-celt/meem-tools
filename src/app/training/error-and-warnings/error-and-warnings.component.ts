import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-error-and-warnings',
  templateUrl: './error-and-warnings.component.html',
  styleUrls: ['./error-and-warnings.component.scss']
})
export class ErrorAndWarningsComponent implements OnInit {

  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'Learn', 'title': 'Training' });
  }

}
