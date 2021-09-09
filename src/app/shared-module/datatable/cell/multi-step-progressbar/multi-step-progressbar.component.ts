import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-multi-step-progressbar',
  templateUrl: './multi-step-progressbar.component.html',
  styleUrls: ['./multi-step-progressbar.component.scss']
})
export class MultiStepProgressbarComponent implements OnInit {

  @Input() stepRatio : string;
  @Input() iconMeta : string= "";
  @Input() progressBarPercentage: number;
  constructor() { }


  ngOnInit(): void {
  }

}
