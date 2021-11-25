import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-grid-container',
  templateUrl: './grid-container.component.html',
  styleUrls: ['./grid-container.component.scss']
})
export class GridContainerComponent implements OnInit {
  @Input() data_dict: any;
  @Input() metaCountDisplay: number;

  constructor() { }

  ngOnInit(): void {
  }

}
