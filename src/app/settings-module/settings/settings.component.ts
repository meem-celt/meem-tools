import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  host: {
    class:'row col mx-0 flex-column align-content-center'
  }
})
export class SettingsComponent implements OnInit {

  title = 'Settings';

  constructor() { }

  ngOnInit(): void {
  }

}
