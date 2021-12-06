import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-history-loader',
  templateUrl: './history-loader.component.html',
  styleUrls: ['./history-loader.component.scss']
})
export class HistoryLoaderComponent implements OnInit {
  @Input() loaded = true;
  constructor() { }

  ngOnInit(): void {
  }

}
