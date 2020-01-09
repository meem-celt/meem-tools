import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { Info } from './info';

@Component({
  selector: 'app-info',
  templateUrl: './info.component.html',
  styleUrls: ['./info.component.scss']
})
export class InfoComponent implements OnInit {
  data: Info;
  constructor(private service: ApiService) { }

  ngOnInit() {
    this.getData();
  }

  getData() {
    this.service.getSummaryInfo().subscribe(result => {
      // console.log(result);
      this.data = result;
    });
  }

}
