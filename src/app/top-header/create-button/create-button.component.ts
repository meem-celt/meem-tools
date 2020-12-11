import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { CreateButton } from './createButton';

@Component({
  selector: 'app-create-button',
  templateUrl: './create-button.component.html',
  styleUrls: ['./create-button.component.scss']
})
export class CreateButtonComponent implements OnInit {
  createConfig = [];

  constructor(private dataShare: DataShareService,
    private router: Router) { }

  ngOnInit() {
    this.config(this.router.url);
    this.router.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.config(val.url);
      }
    });
  }

  config(url) {
    if (url in CreateButton.createButtons) {
      this.createConfig = CreateButton.createButtons[url];
    } else {
      this.createConfig = [];
    }
  }

  toggle(key) {
    // this.addToggle = !this.addToggle;
    this.dataShare.toggleAddState({ 'isOpened': true, 'activeURL': this.router.url, 'key': key });
  }

}
