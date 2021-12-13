import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-training-nav',
  templateUrl: './training-nav.component.html',
  styleUrls: ['./training-nav.component.scss']
})
export class TrainingNavComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    this.loadScript();
  }

  loadScript() {
    let body = <HTMLDivElement> document.body;
    let script = document.createElement('script');
    script.innerHTML = '';
    script.src = './assets/js/webflow.js';
    script.async = true;
    script.defer = true;
    body.appendChild(script);
  }
  
}
