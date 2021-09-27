import { Component, OnInit } from '@angular/core';
import { bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-dummy-tab',
  templateUrl: './dummy-tab.component.html',
  styleUrls: ['./dummy-tab.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class DummyTabComponent implements OnInit {

  public loaded: boolean = false;

  constructor() { }

  ngOnInit(): void {
    this.loaded = true;
  }

}
