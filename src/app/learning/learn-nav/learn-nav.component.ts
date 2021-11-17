import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-learn-nav',
  templateUrl: './learn-nav.component.html',
  styleUrls: ['./learn-nav.component.scss']
})
export class LearnNavComponent implements OnInit {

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
