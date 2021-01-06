import { AfterViewInit, Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { EditButton } from './editButton';

@Component({
  selector: 'app-edit-button',
  templateUrl: './edit-button.component.html',
  styleUrls: ['./edit-button.component.scss']
})
export class EditButtonComponent implements AfterViewInit {
  editConfig: {};

  constructor(private router: Router,
    private dataShare: DataShareService) { }

  ngAfterViewInit(): void {
    this.config(this.router.url.split("/").splice(0, this.router.url.split("/").length - 1).join("/"));
    this.router.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.config(val.url.split("/").splice(0, val.url.split("/").length - 1).join("/"));
      }
    });
  }

  config(url) {
    console.log(url);
    if (url in EditButton.editButtons) {
      this.editConfig = EditButton.editButtons[url];
    } else {
      this.editConfig = null;
    }
  }

  toggleEdit() {
    if (this.router.url.includes('lineItem')) {
      let routes = this.router.url.split('/');
      let id = routes[routes.length - 1];
      this.dataShare.toggleWizardState({'open': true, 'id': id, 'type': 'lineItemWizard', 'title': 'Line Item', 'createAnother': false, 'customDisplayData': false });
    } else {
      this.dataShare.toggleEditPaneState({'isOpened': true, 'activeURL': this.router.url});
    }
  }

}
