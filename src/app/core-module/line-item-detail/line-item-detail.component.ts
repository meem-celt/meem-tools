import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-line-item-detail',
  templateUrl: './line-item-detail.component.html',
  styleUrls: ['./line-item-detail.component.scss']
})
export class LineItemDetailComponent implements OnInit {

  constructor( private service: ApiService ) {}

  ngOnInit() {
  }

}
