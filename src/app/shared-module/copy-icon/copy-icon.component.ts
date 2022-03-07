import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'copy-icon',
  templateUrl: './copy-icon.component.html'
})
export class CopyIconComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

  getCopyIcon() {
    return document.getElementById('copy-icon').matches(':hover') ? './assets/icons/CopyWhite.svg': './assets/icons/Copy.svg'
  }

  get tooltipText() {
    return 'Copy to clipboard'; 
  }
}
